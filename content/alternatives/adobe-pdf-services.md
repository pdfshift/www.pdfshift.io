---
title: "Adobe PDF Services Alternative: HTML to PDF in One Call"
description: "PDFShift returns the PDF itself from one request, where Adobe PDF Services takes six for your first PDF from HTML. Plans from $9 a month."
date: "2026-12-21"
dateModified: "2026-12-21"
author: "Cyril Nicodème"
faq:
  - question: "Is the Adobe PDF Services API free?"
    answer: "Adobe's free tier gives you 500 Document Transactions a month with no credit card, and it covers all of its PDF Services, Document Generation included. By Adobe's rule, one HTML to PDF document up to 50 pages counts as one transaction. Past the free tier, paid credentials go through Adobe's sales team under a separate written agreement. PDFShift's free plan gives you 50 credits a month, also without a card, and paid plans start at $9 a month."
  - question: "How hard is it to switch from Adobe PDF Services to PDFShift?"
    answer: "If your PDFs start as HTML, your HTML stays as it is, unless it reads Adobe's json data. You replace the token, upload, job, polling and download with one POST to PDFShift, then map a handful of options: the page layout becomes format, the default header and footer become header and footer HTML, and the load timer becomes wait_for or delay. Word templates from Document Generation take longer, because each one has to be rebuilt as an HTML page."
  - question: "Can PDFShift wait for my JavaScript before it prints?"
    answer: "PDFShift can wait for your JavaScript in three ways. Name a global function in wait_for and PDFShift waits until it returns a truthy value, for up to 30 seconds. By default, PDFShift also waits until no network request has run for 500 ms. Or set delay for a fixed wait of up to 10 seconds. Adobe uses a fixed timer, waitTimeToLoad, which defaults to 100 ms."
  - question: "Where does PDFShift process documents?"
    answer: "Every conversion runs on our servers at OVH in Gravelines and Strasbourg, France, and we don't store your documents by default. If you ask for a link with filename or a webhook, the file is kept on Amazon S3 in Paris for 2 days. With s3_destination, it goes straight to your own bucket. A GDPR data processing agreement is available."
  - question: "Does PDFShift replace Adobe's Extract, OCR or e-seal APIs?"
    answer: "PDFShift makes PDFs and images (JPEG, PNG or WebP) from HTML or a URL. If your app uses Adobe for those jobs, they can stay on Adobe while your PDF generation moves to PDFShift."
---

If you're using Adobe PDF Services to turn HTML into PDFs, PDFShift does that with a single request. Plans start at $9 a month, and you can buy them without going through sales. Adobe works differently: its flow is three steps (upload, job, fetch), which add up to six HTTP requests for your first PDF from HTML, and paid plans require talking to Adobe's sales team. PDFShift's answer to that one request is the PDF itself, while Adobe's job answers with a 201, a status to poll and a download link that lasts 1 hour.

## PDFShift and Adobe PDF Services, side by side

The big differences are in how the PDF comes back and how you pay for it.

| | PDFShift | Adobe PDF Services |
|---|---|---|
| What you send | **Raw HTML or a URL, in the request body** | A ZIP with `index.html` and its files, one HTML file with inline CSS, or an HTTPS URL |
| HTTP requests per PDF from your HTML | **1** | 6 for your first PDF: upload (token, asset, file), job, fetch (status poll, download) |
| How the PDF comes back | **In the response. Or posted to your webhook, kept 2 days behind a link, or written to your own S3 bucket** | A status URL to poll, then a download link that lasts 1 hour |
| Waiting for your JavaScript | **Until a function in your page returns true, until the network goes quiet, or for a set delay** | A timer, 100 ms by default. When it runs out, the page is printed whether it's finished or not |
| Free tier | **50 credits a month, no card** | 500 Document Transactions a month, no card. The signup form asks for a business phone number |
| Paid plans | **$9 to $999 a month, listed on our pricing page. Yearly costs 10 times the monthly price** | Through sales, under a separate written agreement. No price on Adobe's pricing page |
| What one unit buys | **1 credit per file up to 5 MB, however many pages** | 1 transaction per document up to 50 pages. Each chained operation counts again |
| Rate limit | **Up to 250 documents a minute with an API key** | 25 requests a minute on the free tier, 100 on enterprise |
| Where it runs | **OVH in France. Documents aren't stored unless you ask** | The United States by default. A Europe region once you've bought. Uploaded files kept 24 hours |
| Templates | **HTML templates stored at PDFShift: send the data, get the PDF. Or fill the HTML in your own code, with Handlebars, Jinja, Liquid or JSX** | HTML, or Word templates through Document Generation, out as PDF or .docx |

## Adobe's default header and footer, rebuilt in one request

Turn on Adobe's `includeHeaderFooter` switch and it prints a short date and the document's title at the top, and the file name and "page n/m" at the bottom. With PDFShift, you write the header and footer as small HTML blocks, and PDFShift fills in `{{title}}`, `{{date}}`, `{{page}}` and `{{total}}` on each page, so they can say whatever your documents need.

To test it, we rebuilt Adobe's header and footer on the 75-row invoice from our [PDF API roundup](/guides/best-pdf-generation-apis/). One request returned the 3-page PDF in 1.76 seconds, and its last page is below. The header and footer cost next to nothing: the same file without them and without margins took 1.72 to 1.86 seconds over three runs, on 2 pages. We didn't run Adobe's side of the test, so every Adobe step on this page comes from its docs.

Here's the request, following our [convert API docs](https://docs.pdfshift.io/api-reference/convert-to-pdf). The `X-Processor-Version` header picks Chromium 142, which new accounts already get by default:

```bash
# PDFShift convert API: https://docs.pdfshift.io/api-reference/convert-to-pdf
curl https://api.pdfshift.io/v3/convert/pdf \
  -H "X-API-Key: $PDFSHIFT_API_KEY" \
  -H "X-Processor-Version: 142" \
  -H "Content-Type: application/json" \
  -d '{
    "source": "<html>...your invoice...</html>",
    "format": "A4",
    "margin": "60px 40px 50px 40px",
    "header": {"source": "<div style=\"font-family:Arial,sans-serif;font-size:9px;width:100%;text-align:center;color:#555\">{{title}} &middot; {{date}}</div>", "height": "40"},
    "footer": {"source": "<div style=\"font-family:Arial,sans-serif;font-size:9px;width:100%;text-align:center;color:#555\">Page {{page}} of {{total}}</div>", "height": "40"}
  }' \
  -o invoice.pdf
```

Style the header and footer inside their own HTML, because the CSS in your page doesn't reach them.

<figure>
<div style="background:#FFFFFF;border:1px solid #DBE4F2;border-radius:12px;padding:16px;margin:8px 0">
<img src="/images/alternatives/adobe-pdf-services-pdfshift-page-3.png" width="1821" height="2576" alt="Page 3 of the invoice PDF from PDFShift, a whole A4 sheet. A small centered header at the top reads Invoice INV-2026-0042, 12/21/26, 1:22 PM. Below it, the last five table rows and Total due: $50,266.00. The rest of the sheet is blank down to a small centered footer that reads Page 3 of 3." loading="lazy" style="display:block;width:100%;max-width:520px;height:auto;margin:0 auto;border:1px solid #DBE4F2">
</div>
<figcaption>Page 3 of 3, as PDFShift returned it on December 21, 2026, on Chromium 142. The header still prints above the last rows, and the footer counts the final page.</figcaption>
</figure>

If you'd like to see one of your own pages printed before you write any code, paste its address into our free [URL to PDF tool](/tools/url-to-pdf/).

## From six requests to one POST

For HTML your app builds, Adobe's [REST reference](https://developer.adobe.com/document-services/docs/apis/) lays out three steps for one PDF (upload, job, fetch), and they take six requests:

1. Trade your client ID and client secret for an access token. Every later request also sends your client ID as an API key.
2. Create an asset. Adobe returns an asset ID and an upload link that lasts one hour.
3. Upload your file to that link: a ZIP with `index.html` at the top and its images and CSS next to it, or one HTML file with inline CSS.
4. Start the HTML to PDF job with the asset ID and your options. Adobe answers 201 with a `location` header.
5. Poll that location until the job is done.
6. Download the PDF from its download link.

Six is the count for your first PDF from HTML your app builds. After that, you can save the first request by reusing your token. A public HTTPS page sent as `inputUrl` skips the upload too. But you still start a job, poll it and download the result, so the polling loop stays in your code. On PDFShift, all six steps become the one POST above, and the PDF is in the response.

<figure>
<div role="img" aria-label="What comes back from the request that makes the PDF. PDFShift: POST /v3/convert/pdf answers 200 OK with x-credits-cost 1, and the body is the PDF itself, starting with %PDF-1.4, 37,229 bytes. Adobe PDF Services: POST /operation/htmltopdf answers 201 Created with a location header and no PDF. You GET that status URL until the status is done, then GET the download link, which lasts 1 hour, to get the PDF." style="display:flex;flex-direction:column;gap:16px;margin:8px 0;font-family:'DM Sans',sans-serif;font-size:15px;line-height:1.45;color:#0A0C3D">
<div style="border:2px solid #6C47FF;background:#FFFFFF;border-radius:12px;padding:16px 18px">
<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:4px 16px;margin-bottom:10px"><span style="font-weight:700">PDFShift: the answer is the PDF</span><span>1 request</span></div>
<div style="margin:0;padding:12px 14px;background:#F5F7FB;border:1px solid #DBE4F2;border-radius:8px;overflow-x:auto;white-space:pre;font-family:'Source Code Pro',ui-monospace,monospace;font-size:14px;line-height:1.5;color:#0A0C3D">POST /v3/convert/pdf&#10;→ 200 OK&#10;  x-credits-cost: 1&#10;  %PDF-1.4 …</div>
<div style="margin-top:10px">The body is the PDF itself, 37,229 bytes for our 3-page invoice.</div>
</div>
<div style="border:1px solid #DBE4F2;background:#FFFFFF;border-radius:12px;padding:16px 18px">
<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:4px 16px;margin-bottom:10px"><span style="font-weight:700">Adobe PDF Services: a job to follow</span><span style="color:#4C556D">From its REST reference, not run</span></div>
<div style="margin:0;padding:12px 14px;background:#F5F7FB;border:1px solid #DBE4F2;border-radius:8px;overflow-x:auto;white-space:pre;font-family:'Source Code Pro',ui-monospace,monospace;font-size:14px;line-height:1.5;color:#0A0C3D">POST /operation/htmltopdf&#10;→ 201 Created&#10;  location: &lt;status URL&gt;&#10;&#10;GET &lt;status URL&gt;&#10;→ "status": "done"&#10;&#10;GET &lt;download link&gt;&#10;→ the PDF</div>
<div style="margin-top:10px">No PDF in the first answer. You poll until the job is done, then download from a link that lasts 1 hour.</div>
</div>
</div>
<figcaption>What comes back from the request that makes the PDF. PDFShift: our header and footer call of December 21, 2026. Adobe: its PDF Services REST reference, read December 21, 2026.</figcaption>
</figure>

Most of Adobe's options have a PDFShift name, and your HTML doesn't change unless it reads Adobe's `json` data:

| PDFShift | Replaces this in Adobe's HTML to PDF |
|---|---|
| `source`, which takes HTML or a URL | `assetID` from the upload, or `inputUrl` |
| `format`: `"A4"`, `"Letter"` or a size in in, cm or mm. `landscape: true` turns the page | `pageLayout` with `pageWidth` and `pageHeight` in inches |
| `header` and `footer`, each an HTML block and a `height` | `includeHeaderFooter: true` |
| `wait_for` a function in your page (up to 30 s), `wait_for_network` (on by default), or `delay` (up to 10 s) | `waitTimeToLoad`, in milliseconds |
| Store the page as a template and send your data to `/templates/{slug}.pdf`. Or fill the data into the HTML before you send it, or inject a script with `javascript` | `json`, which your page reads as global variables |
| `webhook`: PDFShift posts the result to your URL, and posts an error if the conversion fails | `notifiers` |
| `s3_destination`, to write the PDF to your own bucket | Your own storage with signed URLs |
| Nothing: the PDF comes back in the response | The asset, the upload, the polling and the download link |

The `json` row is the one that changes code, because Adobe hands your data to the page as JavaScript globals. With PDFShift, you can keep the page and the data apart: store the page once as a template, then send only the data and get the PDF back. Or render the data into the HTML on your server first, the way our [invoice PDF guide](/guides/invoice-pdf-from-html/) does, so the page arrives complete.

## Coming from Document Generation and Word templates

Adobe's Document Generation API starts from a Word template, not from HTML: you tag it with Adobe's Word add-in, send it JSON, and get back a PDF or a .docx. On PDFShift, you rebuild each template once as an HTML page and store it with us. Then you send your data to `/templates/{slug}.pdf` and get the PDF back, the same template-and-data shape you have now. You can also fill the HTML in your own code with Handlebars, Jinja, Liquid or JSX, where repeated rows become a loop. Either way, from then on the template is edited by whoever edits your HTML, not by someone in Word.

That move pays off when your documents already exist as pages in your app: invoices, reports, receipts. Your team already writes that HTML and CSS, so the PDF comes from the same page.

## Best Adobe PDF Services alternatives in 2026, by what you're replacing

<div style="border:2px solid #6C47FF;background:#FFFFFF;border-radius:12px;padding:16px 18px;margin:8px 0 16px;color:#0A0C3D">
<div style="font-weight:700;margin-bottom:6px">PDFShift</div>
<div>Send your HTML or a URL, and the PDF comes back in the same response. PDFShift bills 1 credit per file up to 5 MB, however many pages. The free plan gives you 50 credits a month with no card, and plans start at $9 a month for 500 credits. It suits you if your PDFs start as HTML and you'd rather make one request than run a job.</div>
</div>

The rest are grouped by the part of Adobe you'd replace. Prices are as of December 21, 2026.

### HTML to PDF APIs

- **[DocRaptor](/alternatives/docraptor/)** bills per document. Its free plan makes 5 documents a month, test documents are free and watermarked, and Basic is $15 a month for 125. It suits you if you also need Excel files from the same HTML.
- **[PDF.co](/alternatives/pdf-co/)** bills credits per call, with HTML to PDF listed at 25 credits a call. You start with 10,000 free credits and no card, and Basic is $8.99 a month billed yearly, for 16,500 credits. It suits you if your app already uses PDF.co for other document jobs.
- **[Gotenberg](/alternatives/gotenberg/)** is an open-source Docker API under the MIT license, with no price. It runs Chromium for HTML and LibreOffice for Word, Excel and PowerPoint files. It suits you if you'd rather run the converter on your own servers.

Our [best PDF generation APIs](/guides/best-pdf-generation-apis/) roundup shows what came back when we sent our own test pages to several HTML to PDF APIs.

### Keep your Word templates

- **Foxit Document Generation API** takes .docx templates with data tags written in Word, plus a JSON payload. It bills 1 credit per operation from one pool shared across Foxit's APIs, gives 500 free credits a year, and its Startup plan is $1,750 a year for 5,000 credits. It suits you if business users keep editing the .docx and you still need .docx out.
- **Carbone** takes DOCX, ODT, PPTX, HTML and Markdown templates and bills by document. Its cloud has a free plan, Essential is €29 a month, and there's an on-premise version with a 30-day trial. It suits you if you want the same templates in the cloud now and on your own servers later.
- **Docmosis** takes Word or LibreOffice templates and makes PDF, DOCX, ODT and TXT. Its cloud bills by pages made each month, with a free trial and no card, from $49 a month. Tornado, the version you host, is a one-off license from $3,795. It suits you if you'd rather pay once and run it yourself.

### Template editors with an API

- **[PDFMonkey](/alternatives/pdfmonkey/)** bills per document: 20 free a month, and Starter at €5 a month for 300, before VAT.
- **CraftMyPDF** bills per PDF or image: 50 free a month with 3 templates and no card, and Lite at $29 a month for 1,200.
- **APITemplate.io** bills per PDF: 50 free a month, and paid plans from $19 a month.

All three suit you if someone who doesn't code designs the layout in an editor, and your app only sends the data.

### Full PDF suites

Nutrient DWS API meters usage per 1,000 operations, with HTML to PDF at $37.50 per 1,000 pay-as-you-go. It gives $5 of usage a month free, and Starter is $75 a month with $90 of usage. Apryse, pdfRest, ConvertAPI, CloudConvert, Aspose and Foxit PDF Services also sell one API for many PDF jobs. They suit you if you're replacing all of Adobe's API, extraction and OCR included, with one vendor.

## What it costs

Our prices are public, and one credit covers a file up to 5 MB, whether it has one page or forty:

| PDFShift plan, monthly | Credits a month | Paid yearly |
|---|---|---|
| **$9** | 500 | $90 |
| **$24** | 2,500 | $240 |
| **$39** | 5,000 | $390 |
| **$99** | 25,000 | $990 |
| **$149** | 50,000 | $1,490 |
| **$249** | 100,000 | $2,490 |
| **$499** | 250,000 | $4,990 |
| **$799** | 500,000 | $7,990 |
| **$999** | 1,000,000 | $9,990 |

<figure>
<div role="img" aria-label="Price per 1,000 credits on each PDFShift monthly plan, with 1 credit covering a PDF up to 5 MB: $9 plan $18.00, $24 plan $9.60, $39 plan $7.80, $99 plan $3.96, $149 plan $2.98, $249 plan $2.49, $499 plan $2.00, $799 plan $1.60, $999 plan $1.00." style="background:#FFFFFF;border:1px solid #DBE4F2;border-radius:12px;padding:16px;margin:8px 0;color:#0A0C3D">
<div style="font-weight:700;font-size:15px;margin-bottom:8px">Price per 1,000 credits on each plan</div>
<div style="display:grid;grid-template-columns:76px 1fr 60px;align-items:center;gap:10px;padding:6px 0;border-top:1px solid #DBE4F2"><span style="font-size:14px;color:#0A0C3D">$9 plan</span><span style="display:block;height:14px;border-radius:3px;background:#6C47FF;width:100.0%"></span><span style="font-size:14px;color:#0A0C3D;text-align:right">$18.00</span></div>
<div style="display:grid;grid-template-columns:76px 1fr 60px;align-items:center;gap:10px;padding:6px 0;border-top:1px solid #DBE4F2"><span style="font-size:14px;color:#0A0C3D">$24 plan</span><span style="display:block;height:14px;border-radius:3px;background:#6C47FF;width:53.3%"></span><span style="font-size:14px;color:#0A0C3D;text-align:right">$9.60</span></div>
<div style="display:grid;grid-template-columns:76px 1fr 60px;align-items:center;gap:10px;padding:6px 0;border-top:1px solid #DBE4F2"><span style="font-size:14px;color:#0A0C3D">$39 plan</span><span style="display:block;height:14px;border-radius:3px;background:#6C47FF;width:43.3%"></span><span style="font-size:14px;color:#0A0C3D;text-align:right">$7.80</span></div>
<div style="display:grid;grid-template-columns:76px 1fr 60px;align-items:center;gap:10px;padding:6px 0;border-top:1px solid #DBE4F2"><span style="font-size:14px;color:#0A0C3D">$99 plan</span><span style="display:block;height:14px;border-radius:3px;background:#6C47FF;width:22.0%"></span><span style="font-size:14px;color:#0A0C3D;text-align:right">$3.96</span></div>
<div style="display:grid;grid-template-columns:76px 1fr 60px;align-items:center;gap:10px;padding:6px 0;border-top:1px solid #DBE4F2"><span style="font-size:14px;color:#0A0C3D">$149 plan</span><span style="display:block;height:14px;border-radius:3px;background:#6C47FF;width:16.6%"></span><span style="font-size:14px;color:#0A0C3D;text-align:right">$2.98</span></div>
<div style="display:grid;grid-template-columns:76px 1fr 60px;align-items:center;gap:10px;padding:6px 0;border-top:1px solid #DBE4F2"><span style="font-size:14px;color:#0A0C3D">$249 plan</span><span style="display:block;height:14px;border-radius:3px;background:#6C47FF;width:13.8%"></span><span style="font-size:14px;color:#0A0C3D;text-align:right">$2.49</span></div>
<div style="display:grid;grid-template-columns:76px 1fr 60px;align-items:center;gap:10px;padding:6px 0;border-top:1px solid #DBE4F2"><span style="font-size:14px;color:#0A0C3D">$499 plan</span><span style="display:block;height:14px;border-radius:3px;background:#6C47FF;width:11.1%"></span><span style="font-size:14px;color:#0A0C3D;text-align:right">$2.00</span></div>
<div style="display:grid;grid-template-columns:76px 1fr 60px;align-items:center;gap:10px;padding:6px 0;border-top:1px solid #DBE4F2"><span style="font-size:14px;color:#0A0C3D">$799 plan</span><span style="display:block;height:14px;border-radius:3px;background:#6C47FF;width:8.9%"></span><span style="font-size:14px;color:#0A0C3D;text-align:right">$1.60</span></div>
<div style="display:grid;grid-template-columns:76px 1fr 60px;align-items:center;gap:10px;padding:6px 0;border-top:1px solid #DBE4F2"><span style="font-size:14px;color:#0A0C3D">$999 plan</span><span style="display:block;height:14px;border-radius:3px;background:#6C47FF;width:5.6%"></span><span style="font-size:14px;color:#0A0C3D;text-align:right">$1.00</span></div>
</div>
<figcaption>Each plan's monthly price divided by the credits it includes, with each PDF a file up to 5 MB. Prices from our pricing API, read December 21, 2026.</figcaption>
</figure>

Custom plans start above a million credits. Overage rates and plan details are on our [pricing page](/pricing/).

With those numbers, you can work out next year's PDFShift bill before you sign up. Adobe's pricing page shows no price, only the free tier's 500 Document Transactions a month. Past that, the price comes from Adobe's sales team, under a separate written agreement.

Your Adobe setup can keep running while you try us. Take the HTML from one of your `htmltopdf` jobs, swap `includeHeaderFooter` for the `header` and `footer` above, and send it from a [free account](/register/): 50 credits a month, no card. If it comes back right, you'd be moving to a service that's turned HTML into PDFs since 2018, and that 65 reviewers on Capterra rate [4.8 out of 5](https://www.capterra.com/p/184246/PDFShift/reviews/).

## Frequently asked questions

### Is the Adobe PDF Services API free?

Adobe's free tier gives you 500 Document Transactions a month with no credit card, and it covers all of its PDF Services, Document Generation included. By Adobe's rule, one HTML to PDF document up to 50 pages counts as one transaction. Past the free tier, paid credentials go through Adobe's sales team under a separate written agreement. Our free plan gives you 50 credits a month, also without a card, and paid plans start at $9 a month.

### How hard is it to switch from Adobe PDF Services to PDFShift?

If your PDFs start as HTML, your HTML stays as it is, unless it reads Adobe's `json` data. You replace the token, upload, job, polling and download with one POST to PDFShift, then map a handful of options: the page layout becomes `format`, the default header and footer become `header` and `footer` HTML, and the load timer becomes `wait_for` or `delay`. Word templates from Document Generation take longer, because each one has to be rebuilt as an HTML page.

### Can PDFShift wait for my JavaScript before it prints?

We can wait for your JavaScript in three ways. Name a global function in `wait_for` and we wait until it returns a truthy value, for up to 30 seconds. By default, we also wait until no network request has run for 500 ms. Or set `delay` for a fixed wait of up to 10 seconds. Adobe uses a fixed timer, `waitTimeToLoad`, which defaults to 100 ms.

### Where does PDFShift process documents?

Every conversion runs on our servers at OVH in Gravelines and Strasbourg, France, and we don't store your documents by default. If you ask for a link with `filename` or a webhook, the file is kept on Amazon S3 in Paris for 2 days. With `s3_destination`, it goes straight to your own bucket. A GDPR [data processing agreement](/legal/dpa/) is available.

### Does PDFShift replace Adobe's Extract, OCR or e-seal APIs?

We make PDFs and images (JPEG, PNG or WebP) from HTML or a URL. If your app uses Adobe for those jobs, they can stay on Adobe while your PDF generation moves to PDFShift.
