---
title: "Markdown to PDF converter"
seoTitle: "Markdown to PDF Converter: Free, with Page Numbers | PDFShift"
description: "Paste Markdown or open a .md file and get a PDF back, with page numbers and your page size. See the HTML it becomes and the API call that makes the same PDF."
lead: "Paste Markdown or open a .md file, and get it back as a PDF."
date: "2026-12-05"
dateModified: "2026-12-05"
author: "Cyril Nicodème"
faq:
  - question: "How can I convert a Markdown file to a PDF for free?"
    answer: "Open it in the converter on this page and press Convert to PDF. No account needed. You get 10 conversions a day, each up to 2 MB and 30 seconds, and every page carries a small Created via PDFShift badge. From your own code, the free plan gives you 50 credits a month with no badge and no credit card."
  - question: "What is the best Markdown to PDF converter?"
    answer: "One that shows you what sits between your Markdown and the PDF, the HTML and the print settings, and lets you change both. This page does that for one file. The PDFShift API takes the same HTML and settings for every PDF your app or your agent makes, and prints them the same way every time."
  - question: "How can I convert a Markdown file to PDF on Windows?"
    answer: "In your browser, on this page. Click Open a .md file, pick the file and convert. Nothing to install, and it works the same on Windows, Mac and Linux."
  - question: "Does it render math or Mermaid diagrams?"
    answer: "No. The converter turns Markdown into plain HTML, so a math or mermaid block prints as code. Turn the diagram or formula into an SVG or PNG first and add it as an image with a full https:// address."
---

Markdown has no pages. It knows headings, lists, tables and code, and nothing about paper size, page breaks, page numbers or where to find an image. A PDF gets those from the step after Markdown: the HTML your Markdown is turned into, and the print settings. This converter shows you that step.

## What Markdown can't say, and where you set it

| What the PDF needs | Where it's decided |
|---|---|
| Paper size | `format` in the API call, the Page size buttons here. A4 unless you pick another. |
| Orientation | `landscape`, the Landscape box. |
| A page break | A `<div style="break-after: page"></div>` line in your Markdown, with an empty line above and below it. |
| Page numbers | The API's `footer`, with `{{page}}` and `{{total}}` where the numbers go. The Page numbers box adds one. |
| Images | A full `https://` address in the Markdown. |
| Fonts, colors and spacing | The stylesheet in the HTML document. |

The sample in the box has one break line, so it comes out as two pages, with "Page 1 of 2" and "Page 2 of 2" at the bottom.

::::guide-figure{caption="The sample report from the converter, made with an API key."}
:::guide-page-pair{:names='["Page 1", "Page 2"]'}
![Page 1 of the sample weekly report as a PDF: the title, a summary line, a five-row table of PDFs per day, a list of changes, a task list with one item ticked and a quote, with Page 1 of 2 centered at the bottom.](/images/tools/markdown-to-pdf/sample-report-page-1.webp){width="596" height="843"}

![Page 2 of the same PDF: the heading The call we make and a JSON code block on a gray background, with Page 2 of 2 at the bottom.](/images/tools/markdown-to-pdf/sample-report-page-2.webp){width="596" height="843"}
:::
::::

The PDF is printed on our server, which can't see your disk, so `![logo](./images/logo.png)` prints as a broken-image icon with its alt text. The same image at `https://pdfshift.io/images/logo.png` prints.

::guide-figure{caption="Two lines Markdown can't do on its own: the page break, and an image our server can fetch."}
<svg viewBox="0 0 560 236" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="md2pdf-lines-title md2pdf-lines-desc" style="max-width:560px;min-width:420px;display:block;margin:0 auto" font-family="DM Sans, sans-serif">
<title id="md2pdf-lines-title">The page break line and a full image address in a Markdown file</title>
<desc id="md2pdf-lines-desc">A Markdown editor with six numbered lines. Line 3 is a div with style break-after: page, marked "Page 2 starts here". Line 5 is an image with a relative path, ./images/logo.png, marked "Broken icon in the PDF". Line 6 is the same image at https://pdfshift.io/images/logo.png, marked "Prints".</desc>
<rect x="10" y="10" width="540" height="216" rx="10" fill="#FFFFFF" stroke="#DBE4F2"/>
<rect x="10" y="10" width="540" height="34" rx="10" fill="#F3EFFF"/>
<rect x="10" y="34" width="540" height="10" fill="#F3EFFF"/>
<text x="28" y="32" fill="#0A0C3D" style="font-size:13px;font-weight:700">report.md</text>
<g style="font-size:12px;font-family:Source Code Pro, monospace">
<g fill="#4C556D">
<text x="28" y="70">1</text>
<text x="28" y="96">2</text>
<text x="28" y="122">3</text>
<text x="28" y="148">4</text>
<text x="28" y="174">5</text>
<text x="28" y="200">6</text>
</g>
<g fill="#0A0C3D">
<text x="52" y="70">&gt; We'll watch it.</text>
<text x="52" y="148">## The call we make</text>
</g>
<rect x="46" y="107" width="300" height="22" rx="4" fill="#F3EFFF" stroke="#6C47FF"/>
<text x="52" y="122" fill="#0A0C3D">&lt;div style="break-after: page"&gt;&lt;/div&gt;</text>
<rect x="46" y="159" width="300" height="22" rx="4" fill="#FFF4E6" stroke="#FF9D28"/>
<text x="52" y="174" fill="#0A0C3D">![logo](./images/logo.png)</text>
<rect x="46" y="185" width="300" height="22" rx="4" fill="#F3EFFF" stroke="#6C47FF"/>
<text x="52" y="200" fill="#0A0C3D">![logo](https://pdfshift.io/images/…)</text>
</g>
<g style="font-size:12px" fill="#0A0C3D">
<line x1="350" y1="118" x2="372" y2="118" stroke="#6C47FF" style="stroke-width:1.5"/>
<text x="378" y="122">Page 2 starts here</text>
<line x1="350" y1="170" x2="372" y2="170" stroke="#FF9D28" style="stroke-width:1.5"/>
<text x="378" y="174">Broken icon in the PDF</text>
<line x1="350" y1="196" x2="372" y2="196" stroke="#6C47FF" style="stroke-width:1.5"/>
<text x="378" y="200">Prints</text>
</g>
</svg>
::

## The HTML your Markdown becomes

The HTML tab above shows the exact document we send. Your browser turns the Markdown into HTML with [marked](https://marked.js.org/), using GitHub Flavored Markdown, so tables, task lists and fenced code blocks come through. It wraps that in a full HTML document with a print stylesheet, then sends it to the PDFShift API with no key. Our Chromium prints it and the PDF comes back in the response. We don't keep a copy.

To change how it looks, copy the HTML, edit the stylesheet at the top and send it from your code. The [HTML viewer](/tools/html-viewer/) shows the result at A4 width before you spend a conversion.

## From your code or your agent

It's the same two steps: Markdown to HTML with your language's library, then one call. In Node:

```javascript
import { marked } from 'marked'
import { writeFile } from 'node:fs/promises'

const markdown = '# Weekly report\n\n| Day | PDFs |\n|---|---:|\n| Monday | 412 |'
const html = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body>${marked.parse(markdown)}</body></html>`

const response = await fetch('https://api.pdfshift.io/v3/convert/pdf', {
  method: 'POST',
  headers: { 'X-API-Key': process.env.PDFSHIFT_API_KEY, 'Content-Type': 'application/json' },
  body: JSON.stringify({
    source: html,
    footer: { source: '<div style="font-size:9px;text-align:center;width:100%">Page {{page}} of {{total}}</div>' }
  })
})
await writeFile('report.pdf', Buffer.from(await response.arrayBuffer()))
```

Send a full document that starts with `<!DOCTYPE html>`, not just the fragment marked returns. In Python, the `markdown` package does the first step, and the [Python HTML to PDF guide](/guides/html-to-pdf-python/) covers the call. The [Node guide](/guides/html-to-pdf-node/) has more on the request.

AI agents write their answers and reports in Markdown already. Have the agent convert it to HTML and call PDFShift, directly or through our [MCP server](/agents/mcp/), and the report lands as a PDF without a browser on your side.

For PDFs your app or agent makes on demand, PDFShift is one HTTP call, and we run the Chromium behind it. We've run PDFShift since 2018, and we hold [4.8 stars from 65 reviews on Capterra](https://www.capterra.com/p/184246/PDFShift/reviews/). [Create a free account](/register/) to get your key.

## Frequently asked questions

### How can I convert a Markdown file to a PDF for free?

Open it in the converter on this page and press Convert to PDF. No account needed. You get 10 conversions a day, each up to 2 MB and 30 seconds, and every page carries a small Created via PDFShift badge. From your own code, the free plan gives you 50 credits a month with no badge and no credit card.

### What is the best Markdown to PDF converter?

One that shows you what sits between your Markdown and the PDF, the HTML and the print settings, and lets you change both. This page does that for one file. The PDFShift API takes the same HTML and settings for every PDF your app or your agent makes, and prints them the same way every time.

### How can I convert a Markdown file to PDF on Windows?

In your browser, on this page. Click Open a .md file, pick the file and convert. Nothing to install, and it works the same on Windows, Mac and Linux.

### Does it render math or Mermaid diagrams?

No. The converter turns Markdown into plain HTML, so a math or mermaid block prints as code. Turn the diagram or formula into an SVG or PNG first and add it as an image with a full https:// address.
