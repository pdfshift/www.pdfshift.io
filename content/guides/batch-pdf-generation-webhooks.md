---
title: "Batch PDF Generation API: Webhooks and Async Calls"
description: "We sent 40 invoices to PDFShift 10 at a time with webhooks: every PDF back in 6.3 s, against 108.8 s one at a time. Code to queue, match and receive them."
date: "2026-11-30"
dateModified: "2026-12-01"
author: "Cyril Nicodème"
faq:
  - question: "Does PDFShift have a batch endpoint?"
    answer: "Not a separate one. A batch is one request per document, and each request with a webhook is queued and handled on its own. On accounts with parallel conversions enabled, source can also be an array of documents."
  - question: "Can I use webhooks on the free plan?"
    answer: "Yes. Webhooks need an API key, and the free plan gives you one with 50 credits a month, no card."
  - question: "Can I get PNG, JPEG or WebP images in a batch the same way?"
    answer: "Yes. The /v3/convert/png, /jpeg and /webp endpoints take the same parameters as /v3/convert/pdf, webhook included."
  - question: "Can the PDFs go straight to my own S3 bucket?"
    answer: "Yes. Allow PDFShift to write to the bucket in its policy, then add s3_destination with a path like s3://your-bucket/invoices/INV-1000.pdf. With is_hipaa set to true, a webhook request needs s3_destination."
---

For a batch, call PDFShift asynchronously: add a webhook URL to each request, the call answers "queued" at once, and PDFShift posts a link to each finished PDF to your server. In our test, 40 invoices sent 10 at a time with webhooks were all back in 6.3 seconds. Sending them one by one and waiting for each took 108.8 seconds.

## How does async PDF generation with a webhook callback work?

You send the same request you'd send for one PDF, plus a `webhook` parameter. Three things happen:

1. PDFShift answers `202` with `{"success": true, "queued": true}`. In our test that took about half a second.
2. PDFShift renders the page in Chromium, the same as a normal call.
3. PDFShift sends a `POST` to your webhook URL with a JSON body like this one, from our test:

```json
{
  "success": true,
  "url": "https://pdfshift.s3.amazonaws.com/d/2/2026-11/a9d36db7f02846bead80bb3a69a78d1c/a19c3826-b61c-4f50-be1f-8fe992bb7e6c.pdf",
  "filesize": 20120,
  "duration": 2043,
  "response": { "status-code": 200, "content-length": 0, "requests": 0, "duration": 1992.71 },
  "executed": "2026-11-30T20:11:36.250014+00:00",
  "pdf_pages": 1
}
```

The `url` points to the PDF on Amazon S3 in Paris, kept for 2 days and then deleted, so download it when the webhook arrives.

`webhook` takes either a URL string or an object with `url`, `method`, `auth` and `headers`. For a batch, use the object.

## How long does batch PDF generation take with webhooks?

We made 40 one-page invoices (a 30-row table, about 20 KB each as a PDF) and sent them to PDFShift three ways on November 30, 2026, from one machine:

::guide-figure{caption="Invoice INV-1007, one of the 40, as the PDF PDFShift posted to our webhook. Our test, November 30, 2026."}
<img src="/images/guides/batch-pdf-generation-webhooks-invoice.webp" width="720" height="1019" alt="Page 1 of invoice INV-1007: the title Invoice INV-1007, the line Bill to: Customer 7, a table of 30 rows of consulting hours with a quantity and a price on each row, and the line Total due in 30 days." loading="lazy" style="display:block;max-width:360px;width:100%;height:auto;margin:0 auto;border:1px solid #DBE4F2;border-radius:8px">
::

| How we sent 40 invoices | All 40 PDFs back after | Per call (median) |
|---|---|---|
| **10 at a time, each with a webhook** | **6.3 s** | **0.48 s to get `202`; 2.8 s from call to webhook** |
| 10 at a time, waiting for each PDF | 10.9 s | 2.69 s |
| One at a time, waiting for each PDF | 108.8 s | 2.69 s |

::::guide-figure{caption="40 one-page invoices, one machine. Our test, November 30, 2026."}
:::guide-bar-chart
---
title: Seconds until all 40 PDFs were back
label: "Seconds until all 40 invoice PDFs were back. With a webhook, 10 calls at a time: 6.3 seconds. 10 at a time, waiting for each PDF: 10.9 seconds. One at a time: 108.8 seconds."
max: 120
unit: s
rows:
  - name: Webhook, 10 calls at a time
    ours: true
    base: 6.3
    barLabel: 6.3 s
    note: All 40 calls answered "queued" within 2.1 s.
  - name: 10 at a time, waiting for each PDF
    base: 10.9
    barLabel: 10.9 s
    note: Each call holds a connection open for about 2.7 s.
  - name: One at a time
    base: 108.8
    barLabel: 108.8 s
    note: 40 renders in a row.
---
:::
::::

The render didn't get faster: each invoice took about 2.1 seconds of PDFShift's time in every run. What changed is who waits. When you wait for each PDF, your 10 connections set the pace. With a webhook, our script was done in seconds and PDFShift rendered many invoices at once.

Use webhooks for any batch that starts from a web request, a serverless function or a no-code step with a 30-second limit. It hands off the whole batch and returns, and Chromium stays on our servers, where we've run it at scale since 2018.

## How do I send a large batch of PDF requests asynchronously?

PDFShift runs up to 50 conversions at once on every plan and takes up to 250 documents a minute. At about 2.7 seconds a call, 50 at once could start roughly 1,100 a minute, so plan around the 250. Past it, PDFShift answers `429`.

So pace the sends instead of firing them all. This sender starts one call every 250 ms, which is 240 a minute, and puts your invoice ID in the webhook's headers. It needs Node 18 or later for the built-in `fetch`, and it follows the [convert reference](https://docs.pdfshift.io/api-reference/convert-to-pdf) for API v3:

```javascript
const API_KEY = process.env.PDFSHIFT_API_KEY;
const WEBHOOK_URL = 'https://example.com/pdfshift-webhook';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function queuePdf(invoice) {
  while (true) {
    const res = await fetch('https://api.pdfshift.io/v3/convert/pdf', {
      method: 'POST',
      headers: { 'X-API-Key': API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        source: invoice.html,
        webhook: {
          url: WEBHOOK_URL,
          headers: { 'X-Invoice-Id': invoice.id },
        },
      }),
    });
    if (res.status === 202) return; // queued: the PDF will be POSTed to WEBHOOK_URL
    if (res.status === 429) { await sleep(60_000); continue; } // over 250 a minute: wait, then resend
    throw new Error(`${invoice.id}: ${res.status} ${await res.text()}`);
  }
}

export async function sendBatch(invoices) {
  const calls = [];
  for (const invoice of invoices) {
    calls.push(queuePdf(invoice));
    await sleep(250); // 4 a second = 240 a minute, under the 250 limit
  }
  const results = await Promise.allSettled(calls);
  return results.filter((r) => r.status === 'rejected').map((r) => r.reason.message);
}
```

`sendBatch` returns the invoices that failed to queue, with the API's answer, so you can fix and resend just those. The same sender in Python 3.9 or later, with `requests`:

```python
import os
import time
from concurrent.futures import ThreadPoolExecutor

import requests

API_KEY = os.environ["PDFSHIFT_API_KEY"]
WEBHOOK_URL = "https://example.com/pdfshift-webhook"


def queue_pdf(invoice):
    while True:
        r = requests.post(
            "https://api.pdfshift.io/v3/convert/pdf",
            headers={"X-API-Key": API_KEY},
            json={
                "source": invoice["html"],
                "webhook": {
                    "url": WEBHOOK_URL,
                    "headers": {"X-Invoice-Id": invoice["id"]},
                },
            },
            timeout=30,
        )
        if r.status_code == 202:  # queued: the PDF will be POSTed to WEBHOOK_URL
            return
        if r.status_code == 429:  # over 250 a minute: wait, then resend
            time.sleep(60)
            continue
        r.raise_for_status()


def send_batch(invoices):
    with ThreadPoolExecutor(max_workers=10) as pool:
        calls = []
        for invoice in invoices:
            calls.append(pool.submit(queue_pdf, invoice))
            time.sleep(0.25)  # 4 a second = 240 a minute, under the 250 limit
        return [c.exception() for c in calls if c.exception()]
```

If your invoices already sit in a job queue (BullMQ, SQS, Celery), set its worker to the same rate, 4 jobs a second, and call `queuePdf` from the job. In Laravel, `saveQueued()` with our [driver for spatie/laravel-pdf](/guides/laravel-pdf/) makes the PDF on your queue worker.

Here's a month-end run of 10,000 one-page invoices, worked through:

- At 240 a minute, sending takes about 42 minutes.
- The PDFs arrive as you go, a few seconds after each call (5.8 seconds at most in our test).
- Each of our one-page invoices cost 1 credit, so the run needs 10,000 credits. The $99 plan has 25,000 a month.

## How do I match each webhook callback to its PDF job?

Put your own ID in the webhook's `headers`. The body PDFShift posts has the file's URL, size and timings, but no request ID and nothing of yours, and the webhooks don't come back in the order you sent them. The headers you set on the `webhook` object come back on the `POST`: in our runs, all 80 webhooks carried the right `X-Invoice-Id`.

If your endpoint can't read headers, put the ID in the URL's query string (`?invoice=INV-1000`).

## How do I verify that a webhook came from PDFShift?

Check the signature. Every webhook PDFShift sends carries two headers of its own:

- `X-PDFShift-Timestamp`: when the webhook was sent, in Unix seconds.
- `X-PDFShift-Signature`: an HMAC-SHA256 in hex, with your API key as the key, of the timestamp followed by your API key.

So with the key `sk_abcde` and the timestamp `1796133034`, the signature is the HMAC of `1796133034sk_abcde`. Work it out on your server and compare. Also refuse a timestamp more than 5 minutes old, so a webhook someone copied can't be sent to you again later. Retries are safe: in our test, each new try came with a new timestamp and signature.

The signature covers the timestamp, not the body, so keep the endpoint on HTTPS. To add basic auth as well, the `webhook` object takes `auth` with a username and password.

## What happens when the webhook callback fails?

We pointed one webhook at an endpoint that always answered `500`. PDFShift sent the same `POST`, with the same file URL, 4 times: once, then again 30, 60 and 90 seconds later. After that it stopped. We watched for 5 minutes.

::guide-figure{caption="One webhook to an endpoint that answered 500 every time. Our test, November 30, 2026."}
<svg viewBox="0 0 360 168" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="bpw-retry-title bpw-retry-desc" style="max-width:360px;display:block;margin:0 auto" font-family="DM Sans, sans-serif">
<title id="bpw-retry-title">PDFShift delivered the same webhook 4 times, 30 seconds apart, then stopped</title>
<desc id="bpw-retry-desc">Timeline from 0 to 300 seconds after the PDF was ready. Deliveries 1 to 4 at 0, 30, 60 and 90 seconds, each answered 500 by our endpoint. No delivery from 90 to 300 seconds.</desc>
<text x="16" y="22" style="font-size:13px;font-weight:600" fill="#0A0C3D">4 deliveries, 30 s apart</text>
<text x="16" y="42" style="font-size:13px" fill="#FF9D28">Each answered 500</text>
<line x1="16" y1="100" x2="344" y2="100" stroke="#4C556D" stroke-width="2"/>
<rect x="126" y="86" width="218" height="28" rx="4" fill="#DBE4F2"/>
<text x="235" y="105" text-anchor="middle" style="font-size:13px" fill="#0A0C3D">None in the next 3.5 minutes</text>
<g fill="#6C47FF">
<circle cx="16" cy="100" r="7"/>
<circle cx="49" cy="100" r="7"/>
<circle cx="82" cy="100" r="7"/>
<circle cx="114" cy="100" r="7"/>
</g>
<g style="font-size:13px;font-weight:600" fill="#0A0C3D">
<text x="16" y="80" text-anchor="middle">1</text>
<text x="49" y="80" text-anchor="middle">2</text>
<text x="82" y="80" text-anchor="middle">3</text>
<text x="114" y="80" text-anchor="middle">4</text>
</g>
<g style="font-size:13px" fill="#4C556D">
<text x="16" y="134" text-anchor="start">0 s</text>
<text x="82" y="134" text-anchor="middle">60 s</text>
<text x="147" y="134" text-anchor="middle">120 s</text>
<text x="213" y="134" text-anchor="middle">180 s</text>
<text x="278" y="134" text-anchor="middle">240 s</text>
<text x="344" y="134" text-anchor="end">300 s</text>
<text x="16" y="160">Seconds after the PDF was ready</text>
</g>
</svg>
::

So the receiver has three jobs:

- **Save each PDF once.** An error answer gets the same PDF sent again, so saving it must be safe to repeat.
- **Answer first.** Reply `200` before you download and store the file, so a slow download or a storage error never turns into an error answer.
- **Chase the PDFs that never arrive.** If your server is down for longer than those 90 seconds, don't count on another delivery. Keep the ID as pending until the file is saved, and every few minutes resend the invoices still pending after 10 minutes, with the same `sendBatch`.

Here's a receiver in Express 4 that handles all three and checks the signature first. `db` and `storage` stand for your own database and file storage:

```javascript
import crypto from 'node:crypto';
import express from 'express';
import { db, storage } from './your-app.mjs'; // your own database and file storage

const API_KEY = process.env.PDFSHIFT_API_KEY;

function fromPdfshift(req) {
  const timestamp = req.get('X-PDFShift-Timestamp') ?? '';
  const signature = req.get('X-PDFShift-Signature') ?? '';
  const expected = crypto.createHmac('sha256', API_KEY).update(timestamp + API_KEY).digest('hex');
  const recent = Math.abs(Date.now() / 1000 - Number(timestamp)) < 300; // sent in the last 5 minutes
  return recent && signature.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}

const app = express();
app.use(express.json());

app.post('/pdfshift-webhook', async (req, res) => {
  if (!fromPdfshift(req)) return res.sendStatus(401);
  res.sendStatus(200); // answer at once: an error answer gets the same PDF sent again

  const invoiceId = req.get('X-Invoice-Id');
  if (await db.isDone(invoiceId)) return; // a repeat delivery of a PDF we already saved
  if (req.body.error) return db.markFailed(invoiceId, req.body.error.error);

  const pdf = Buffer.from(await (await fetch(req.body.url)).arrayBuffer()); // the link expires after 2 days
  await storage.save(`invoices/${invoiceId}.pdf`, pdf);
  await db.markDone(invoiceId);
});

app.listen(3000);
```

We tested it with real webhooks on December 1, 2026: a fresh one got `200`, a wrong or missing signature and a webhook from the day before got `401`, the PDF was saved once, the repeat delivery was skipped, and an error body marked the invoice as failed. This follows the [webhook events](https://docs.pdfshift.io/docs/webhook-events) page for API v3.

## What does a failed async conversion send to the webhook?

When a conversion fails, the webhook still gets a `POST`, with an `error` key in place of `url`:

```json
{
  "error": {
    "code": 400,
    "error": "The requested page took too long to load.",
    "identifier": "A74",
    "success": false
  }
}
```

Check for `error` before anything else. Mark the invoice as failed with the message, fix the cause (a page that loads too slowly, for example), and resend only that invoice. If you send a URL as the source, add `"raise_for_status": true` so a page that answers 404 or 500 isn't turned into a PDF of the error page.

## Frequently asked questions

**Does PDFShift have a batch endpoint?**

Not a separate one. A batch is one request per document, and each request with a webhook is queued and handled on its own. On accounts with parallel conversions enabled, `source` can also be an array of documents.

**Can I use webhooks on the free plan?**

Yes. Webhooks need an API key, and the free plan gives you one with 50 credits a month, no card.

**Can I get PNG, JPEG or WebP images in a batch the same way?**

Yes. The `/v3/convert/png`, `/jpeg` and `/webp` endpoints take the same parameters as `/v3/convert/pdf`, webhook included.

**Can the PDFs go straight to my own S3 bucket?**

Yes. Allow PDFShift to write to the bucket in its policy (the [S3 setup](https://docs.pdfshift.io/docs/saving/to-s3) shows it), then add `s3_destination` with a path like `s3://your-bucket/invoices/INV-1000.pdf`. With `is_hipaa` set to `true`, a webhook request needs `s3_destination`.

To try the whole flow, [create a free account](/register/) and push 5 invoices through the sender and your receiver before the month-end run.
