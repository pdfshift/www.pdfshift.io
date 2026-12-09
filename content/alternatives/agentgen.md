---
title: "AgentGen Alternative: One HTML Document, Every Page Numbered"
description: "Send PDFShift one HTML document, get a multi-page PDF with Page N of M on each page. Links, images, MCP and pricing next to AgentGen's."
date: "2026-12-09"
dateModified: "2026-12-09"
author: "Cyril Nicodème"
faq:
  - question: "Is AgentGen free?"
    answer: "There are two free routes. Without an API key, AgentGen renders single-page PDFs and images with a small agent-gen.com badge, at 1 request a minute per IP. Or you sign up and get 50 tokens once, with no card and no watermark. PDFShift's free plan gives you 50 credits every month, and you don't need a card."
  - question: "How hard is it to switch from AgentGen to PDFShift?"
    answer: "Most of a request carries over. AgentGen's html becomes PDFShift's source. format (A4, Letter, A3, Legal), landscape and margin, with top, right, bottom and left, keep their names. Drop print_background, since PDFShift prints backgrounds by default, and drop optimize, which has no PDFShift field. If your code reads a url from the response, add filename. A pages array becomes one HTML document: join the strings, and put break-before: page on any element that must start a new page."
---

PDFShift takes one HTML document of any length, breaks it into pages and prints "Page N of M" on each one. AgentGen, an HTML-to-PDF and image API for AI agents, has you split it yourself, because its docs take one HTML string per page. AgentGen also has a post on [the best alternatives to PDFShift](https://www.agent-gen.com/blog/best-alternatives-to-pdfshift-for-ai-agents), which says teams look elsewhere for a hosted link, PDFs and images from one API, and a better fit for agents. PDFShift does all three, and we tested the link and the images on a 90-row invoice on December 9, 2026.

## Documents longer than one page

An agent that writes an invoice doesn't know how many rows it'll have, so it can't know how many pages the PDF needs. PDFShift doesn't ask. You send one HTML document, and Chromium breaks it into pages the way a browser prints. Add a `footer` with `{{page}}` and `{{total}}`, and each page prints "Page N of M". Our 90-row invoice came back as 3 pages, each with its footer. No row was cut in half, because the invoice's CSS sets `break-inside: avoid` on table rows. To check your HTML before you send it, paste it into our [free HTML viewer](/tools/html-viewer/).

AgentGen's docs build a multi-page PDF from a `pages` array instead, which takes up to 100 pages but needs an API key, so without a key you only get single-page PDFs. Its MCP tool describes the `html` field as "HTML for a single-page PDF". Headers, footers and page numbers aren't in its docs. If you build that array, your code decides where page 1 ends, before anything is rendered.

<figure>
<div role="img" aria-label="Two ways to request a 3-page invoice. PDFShift: one request whose source is the whole 90-row invoice, plus a footer with page and total placeholders. It came back as 3 pages, each ending with INV-2026-1209 · Page N of 3, for 1 credit. AgentGen: the multi-page shape in its API docs, a pages array with one HTML string per page, up to 100 pages, API key required. Not rendered." style="display:flex;flex-direction:column;gap:16px;margin:8px 0;font-family:'DM Sans',sans-serif;font-size:15px;line-height:1.45;color:#0A0C3D">
<div style="border:2px solid #6C47FF;background:#FFFFFF;border-radius:12px;padding:16px 18px">
<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:4px 16px;margin-bottom:10px"><span style="font-weight:700">PDFShift: one request</span><span>Rendered: 3 pages, <strong>1 credit</strong></span></div>
<div style="margin:0 0 12px;padding:12px 14px;background:#F5F7FB;border:1px solid #DBE4F2;border-radius:8px;overflow-x:auto;white-space:pre;font-family:'Source Code Pro',ui-monospace,monospace;font-size:14px;line-height:1.5;color:#0A0C3D">&#123;&#10;  "source": "&lt;html&gt;…the whole 90-row invoice…&lt;/html&gt;",&#10;  "footer": &#123; "source": "INV-2026-1209 · Page &#123;&#123;page&#125;&#125; of &#123;&#123;total&#125;&#125;" &#125;&#10;&#125;</div>
<img src="/images/alternatives/agentgen-pdfshift-3-pages.png" width="1850" height="853" alt="The 3 pages PDFShift made from the invoice, side by side. Page 1 holds the title and rows 1 to 29, page 2 rows 30 to 63, page 3 rows 64 to 90 and the total due. Each page ends with the footer INV-2026-1209 · Page N of 3." loading="lazy" style="display:block;width:100%;height:auto;border-radius:8px">
</div>
<div style="border:1px solid #DBE4F2;background:#FFFFFF;border-radius:12px;padding:16px 18px">
<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:4px 16px;margin-bottom:10px"><span style="font-weight:700">AgentGen: the multi-page shape</span><span style="color:#4C556D">From its API docs, not rendered</span></div>
<div style="margin:0 0 12px;padding:12px 14px;background:#F5F7FB;border:1px solid #DBE4F2;border-radius:8px;overflow-x:auto;white-space:pre;font-family:'Source Code Pro',ui-monospace,monospace;font-size:14px;line-height:1.5;color:#0A0C3D">&#123;&#10;  "pages": [&#10;    &#123; "html": "&lt;html&gt;…page 1…&lt;/html&gt;" &#125;,&#10;    &#123; "html": "&lt;html&gt;…page 2…&lt;/html&gt;" &#125;,&#10;    &#123; "html": "&lt;html&gt;…page 3…&lt;/html&gt;" &#125;&#10;  ]&#10;&#125;</div>
<div style="color:#4C556D">One HTML string per page, up to 100 pages, API key required.</div>
</div>
</div>
<figcaption>The same 3-page invoice, asked for two ways. PDFShift: our call on December 9, 2026. AgentGen: the pages field in its API docs.</figcaption>
</figure>

## A link, an image and an MCP server

### A hosted link, or the file itself

By default, [PDFShift's API](/pdf-generator-api/) sends the PDF back in the response, so your code has the file right away. Add `filename` and you get JSON with a link instead, to a file we keep on AWS S3 in Paris for 2 days before deleting it. If your file has to last longer, send `s3_destination` and the PDF goes to your own bucket. With `webhook`, we post the link to your URL when the file is ready. AgentGen's docs show only a link in the response, kept for 30 days. Here's the call from our test, trimmed:

```bash
# PDFShift API v3 (docs.pdfshift.io), December 2026
curl https://api.pdfshift.io/v3/convert/pdf \
  -H "X-API-Key: $PDFSHIFT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "source": "<html>...the 90-row invoice...</html>",
    "format": "A4",
    "margin": {"top": "20mm", "bottom": "20mm", "left": "15mm", "right": "15mm"},
    "footer": {"source": "<div style=\"font-size:9px;text-align:center;width:100%\">INV-2026-1209 · Page {{page}} of {{total}}</div>", "height": "15mm"},
    "filename": "inv-2026-1209.pdf"
  }'
```

It returned:

```json
{
  "success": true,
  "url": "https://pdfshift.s3.amazonaws.com/d/2/2026-12/…/inv-2026-1209.pdf",
  "filesize": 42575,
  "pdf_pages": 3
}
```

### Images from the same HTML

Send the same `source` to `/v3/convert/png`, or to `/v3/convert/jpeg` or `/v3/convert/webp`. Our invoice came back as a full-page PNG, 1200 x 2594, for 1 credit. AgentGen also renders PNG, JPEG and WebP, and it can capture one element by CSS selector. PDFShift does the same with `css_selector`.

### Agents

PDFShift and AgentGen both run a hosted MCP server and publish an OpenAPI spec. Our MCP server takes HTML or a URL, and our [MCP page](/agents/mcp/) shows how to connect Claude, Cursor and other clients to it.

## Pricing, input and where it renders

| | PDFShift | AgentGen |
|---|---|---|
| Billing unit | **1 credit per document, per 5 MB of output** | 2 tokens per PDF page, 1 per image |
| What you pay up front | **A monthly plan, from $9 for 500 credits. Unused credits reset each month** | A one-time pack: $9 for 500 tokens, $39 for 2,500, $129 for 10,000. Tokens never expire |
| Input | **Raw HTML or a URL, in `source`** | An HTML string, up to 500 KB |
| Where it renders | **OVH servers in Gravelines and Strasbourg, France** | No region stated. Its privacy page names Google Cloud for its workers |
| Who runs it | **PDFShift SASU, a French company in Paris, running since 2018. DPA available for GDPR** | Its founder, Yair Levi. No company address stated; its terms follow Delaware law |

Our 3-page invoice costs 1 credit on PDFShift, while at 2 tokens a page, the same 3 pages would cost 6 tokens on AgentGen. Both start at $9. On PDFShift, that covers 500 of these invoices a month. On AgentGen, the $9 pack covers 83. Our [pricing page](/pricing/) lists every plan.

## Other options

- [DocRaptor](/alternatives/docraptor/) suits print layouts written for its Prince engine.
- [PDFMonkey](/alternatives/pdfmonkey/) suits teams that keep Liquid templates inside PDFMonkey and send it data.
- [Gotenberg](/alternatives/gotenberg/) suits you if you'd rather run a free Chromium container on your own servers.
- [PDF.co](/alternatives/pdf-co/) suits jobs beyond HTML to PDF, like OCR and data extraction. It bills HTML to PDF by the page.
- [Browserless](/alternatives/browserless/) suits scripting a whole hosted browser, for scraping or agents that browse.
- Api2Pdf suits you if you also convert Office files, since it runs LibreOffice next to Chrome.
- PDF Generator API, CraftMyPDF and APITemplate are template-editor tools, for teams where non-developers edit the layout.

## Frequently asked questions

### Is AgentGen free?

There are two free routes. Without an API key, AgentGen renders single-page PDFs and images with a small agent-gen.com badge, at 1 request a minute per IP. Or you sign up and get 50 tokens once, with no card and no watermark. PDFShift's free plan gives you 50 credits every month, and you don't need a card.

### How hard is it to switch from AgentGen to PDFShift?

Most of a request carries over. AgentGen's `html` becomes PDFShift's `source`. `format` (A4, Letter, A3, Legal), `landscape` and `margin`, with `top`, `right`, `bottom` and `left`, keep their names. Drop `print_background`, since PDFShift prints backgrounds by default, and drop `optimize`, which has no PDFShift field. If your code reads a `url` from the response, add `filename`. A `pages` array becomes one HTML document: join the strings, and put `break-before: page` on any element that must start a new page.
