---
title: "PDFCrowd Alternative: 250 PDFs a Minute on Every Plan"
description: "PDFCrowd limits conversions per minute by plan: 30 on its $35 plan. PDFShift allows 250 a minute on every plan. Batch times, bills and the move."
date: "2026-11-29"
dateModified: "2026-11-29"
author: "Cyril Nicodème"
faq:
  - question: "Is PDFCrowd free?"
    answer: "PDFCrowd has no free plan. A free trial gives you 100 test credits that last one month. PDFShift's free plan gives you 50 credits every month, and you don't need a card to sign up."
  - question: "Do unused credits roll over?"
    answer: "Not on either. PDFCrowd's credits reset on your billing date, and PDFShift's unused credits don't carry over to the next month."
---

A month-end run of 5,000 invoices takes at least 2 hours 47 minutes on PDFCrowd's $35 Medium plan, which converts 30 PDFs a minute, two at a time. PDFShift allows 250 a minute on every plan and 50 at once on paid plans, so the same run takes at least 20 minutes. To get close on PDFCrowd, you'd need its $331 plan.

## How long a batch of 5,000 takes on each plan

PDFCrowd sells speed by the plan: each one caps how many conversions you can start a minute and how many can run at once. On PDFShift every paid plan gets the same limits, so you pick a plan by how many PDFs you make, not by how fast you need them. These are the plans on each side with credits for 5,000 a month:

| Plan | Price a month | PDFs a minute | At once | 5,000 PDFs take at least |
|---|---|---|---|---|
| **PDFShift, any plan from 5,000 credits** | **from $39** | **250** | **50, with `webhook`** | **20 min** |
| PDFCrowd Medium | $35 | 30 | 2 | 2 h 47 min |
| PDFCrowd Large | $61 | 60 | 2 | 1 h 23 min |
| PDFCrowd Ultimate | $106 | 120 | 4 | 42 min |
| PDFCrowd Enterprise 50 | $221 | 180 | 6 | 28 min |
| PDFCrowd Enterprise 100 | $331 | 240 | 8 | 21 min |
| PDFCrowd Enterprise 175 | $455 | 270 | 9 | 19 min |

PDFCrowd's plans above Enterprise 175 go up to 480 a minute.

To run 50 at once on PDFShift, [send each request with a `webhook` URL](/guides/batch-pdf-generation-webhooks/). PDFShift replies right away with a 202, then calls your URL with a link to each finished PDF. Without a webhook, each request waits for its PDF. Need more than 50 at a time? [Tell us](/contact/) and we'll set up a custom plan.

## What the same volumes cost

PDFCrowd counts one credit per 0.5 MB of PDF, so a 1.5 to 2 MB report uses 4 credits. PDFShift counts one credit per file up to 5 MB. For small PDFs, like a one-page invoice, both use one credit each:

| Small PDFs a month | PDFShift | PDFCrowd |
|---|---|---|
| 500 | **$9** | $23 (Small) |
| 2,500 | **$24** | $35 (Medium) |
| 5,000 | **$39** | $35 (Medium) |
| 25,000 | **$99** | $221 (Enterprise 50) |
| 100,000 | **$249** | $331 (Enterprise 100) |

Monthly list prices on November 29, 2026, assuming you stay inside each plan's credits. Bigger PDFs change the math: 5,000 reports of 1.5 to 2 MB a month use 20,000 PDFCrowd credits, its $106 Ultimate plan, and 5,000 of ours, still $39.

## Moving a PDFCrowd call to PDFShift

On November 29, 2026, we sent one invoice to both APIs: a three-column grid, a three-row table and a short script that writes a line. Both answered with a one-page Letter PDF, kept the grid, ran the script and charged one credit.

<figure>
<div style="display:flex;flex-wrap:wrap;gap:16px;margin:8px 0">
<div style="flex:1 1 240px;border:2px solid #6C47FF;background:#FFFFFF;border-radius:12px;padding:14px">
<div style="font-weight:700;margin-bottom:8px">PDFShift</div>
<img src="/images/alternatives/pdfcrowd-test-pdfshift.png" width="1020" height="1320" alt="Page 1 of the test invoice made by PDFShift with a 0.4 inch margin: the Invoice 1042 heading, three boxes in one row, the item table, and the line JS-WRITTEN that the script added. A small Created via PDFShift box sits at the top right." loading="lazy" style="display:block;width:100%;height:auto;border-radius:8px;border:1px solid #DBE4F2">
</div>
<div style="flex:1 1 240px;border:1px solid #DBE4F2;background:#FFFFFF;border-radius:12px;padding:14px">
<div style="font-weight:700;margin-bottom:8px">PDFCrowd</div>
<img src="/images/alternatives/pdfcrowd-test-pdfcrowd.png" width="1020" height="1320" alt="Page 1 of the same invoice made by PDFCrowd: the same heading, three boxes in one row, item table and JS-WRITTEN line, set slightly smaller, with a large diagonal pdfcrowd.com watermark and a Created by PDFCrowd badge." loading="lazy" style="display:block;width:100%;height:auto;border-radius:8px;border:1px solid #DBE4F2">
</div>
</div>
<figcaption>The same invoice from each API, November 29, 2026. Both test modes stamp a watermark: PDFShift's Created via PDFShift box, and PDFCrowd's diagonal mark and badge.</figcaption>
</figure>

Two defaults change how a moved template looks:

| On the page | PDFShift | PDFCrowd |
|---|---|---|
| Margin | **None until you send `margin`.** `"margin": "0.4in"` put our invoice in the same place | 0.4 in on each side by default |
| Text size | **The sizes in your CSS.** `zoom`, from 0.1 to 2, scales the page | Its default viewport printed our CSS slightly smaller |

PDFShift needs no client library: it's one JSON POST from the HTTP client you already use. Whether you call PDFCrowd through one of its seven language libraries or its command-line tool, the move is mostly renaming fields:

| PDFShift | Replaces this in PDFCrowd |
|---|---|
| `POST https://api.pdfshift.io/v3/convert/pdf` with a JSON body, API key in the `X-API-Key` header | `POST https://api.pdfcrowd.com/convert/24.04/` with form fields, username and API key as HTTP Basic auth |
| `source`, which takes HTML or a URL | `text` or `url` |
| `format` (A4 by default, or `Letter`, `Legal` and more) | `page_size` |
| `margin` | `margin_top`, `margin_right`, `margin_bottom`, `margin_left` |
| `header` and `footer`, each with its own `source` | `header_html` and `footer_html` |
| `delay` (up to 10 seconds), or `wait_for` to wait for your own function | `javascript_delay` |
| `javascript` | `custom_javascript` |
| `use_print: true` | `use_print_media` |

Here are the two calls from our test, ready for your own keys:

```bash
# PDFCrowd
curl -u "your_username:your_api_key" \
  -F "text=<invoice.html" -F page_size=Letter \
  https://api.pdfcrowd.com/convert/24.04/ -o invoice.pdf

# PDFShift
curl -X POST https://api.pdfshift.io/v3/convert/pdf \
  -H "X-API-Key: your_api_key" \
  -H "Content-Type: application/json" \
  -d '{"source": "<!DOCTYPE html><html>...</html>", "format": "Letter", "margin": "0.4in"}' \
  -o invoice.pdf
```

We've run PDFShift since 2018, and it holds 4.8 stars from 63 reviews on Capterra. [Create a free account](/register/) and send one of your PDFCrowd templates through it. To check a template at page width before you send it, open it in our [HTML viewer](/tools/html-viewer/).

## Other PDFCrowd alternatives

**Hosted HTML-to-PDF APIs**, like PDFShift and PDFCrowd: Api2Pdf bills per megabyte and per second of compute, ConvertAPI converts HTML to PDF among many other formats and has SDK libraries, PDFLayer is APILayer's HTML-to-PDF API, html2pdf.app renders with Chromium and gives 100 free credits a month, html2pdfapi has an open-source core you can host yourself, PDFBolt is another hosted converter, and CloudConvert converts files between many formats, HTML to PDF among them. [DocRaptor](/alternatives/docraptor/) renders with the [Prince](/alternatives/prince/) engine instead of a browser.

**Template platforms**: [PDFMonkey](/alternatives/pdfmonkey/) uses Liquid templates and bills per document, APITemplate and CraftMyPDF have template editors, and PDF Generator API fills templates with JSON from your app, with an editor you can give your own customers.

**Tools you run yourself**: [Gotenberg](/alternatives/gotenberg/) is a Docker container, [Puppeteer and Playwright](/alternatives/puppeteer/) drive Chromium from your own code, IronPDF is a .NET library, and wkhtmltopdf's repository was archived in January 2023.

**Hosted browsers**: [Browserless](/alternatives/browserless/) runs Puppeteer and Playwright for you and has a REST endpoint for PDFs, and [Cloudflare Browser Run](/alternatives/cloudflare/) does the same on Workers.

**PDF suites**: Nutrient, Foxit and Adobe PDF Services edit, extract and sign PDFs as well as make them. That's a bigger job than turning HTML into a PDF.

## Frequently asked questions

### Is PDFCrowd free?

PDFCrowd has no free plan. A free trial gives you 100 test credits that last one month. PDFShift's free plan gives you 50 credits every month, and you don't need a card to sign up.

### Do unused credits roll over?

Not on either. PDFCrowd's credits reset on your billing date, and PDFShift's unused credits don't carry over to the next month.
