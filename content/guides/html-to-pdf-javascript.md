---
title: "Generate a PDF in JavaScript: print, jsPDF or a server"
description: "How you make a PDF in JavaScript depends on who keeps the file: browser print when a person saves it, a server when your code has to email or store it."
date: "2026-12-11"
dateModified: "2026-12-11"
author: "Cyril Nicodème"
---

You have an invoice or a report in HTML, and JavaScript has to turn it into a PDF. The method you choose depends on who has to end up with the file. When the person on the page saves it, the browser's own print is the way to go, or jsPDF once you've set it not to cut table rows in half. When the file goes to your backend, so you can email it after a payment or store it, you'll need to render the HTML on a server. We converted the same invoice with each method, and each method's section has the code we used and what came out.

## How do you convert HTML to PDF in JavaScript with jsPDF?

jsPDF is a popular library for this, with about [23 million downloads](https://api.npmjs.org/downloads/point/last-week/jspdf) in the week to December 10, 2026. It gives you two ways in. The first places text where you tell it to, which is fine for a receipt you lay out in code:

```js
// jsPDF 4.2.1, from the README: https://github.com/parallax/jsPDF
import { jsPDF } from "jspdf";

const doc = new jsPDF();
doc.text("Hello world!", 10, 10);
doc.save("a4.pdf");
```

The second, `doc.html()`, takes an element from your page and needs the html2canvas library installed next to it. Here's the call we ran on an invoice page whose 45-row table runs onto a second A4 page:

```js
// jsPDF 4.2.1 html() options: https://github.com/parallax/jsPDF/blob/master/src/modules/html.js
const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });

doc.html(document.body, {
  margin: [16, 16, 16, 16],
  width: 178,          // A4 width minus both margins, in mm
  windowWidth: 673,    // the CSS width the invoice is laid out at, in px
  autoPaging: "text",  // without it, rows get cut at the page break
  callback: (doc) => doc.save("invoice.pdf"),
});
```

The good news is that jsPDF 4.2.1 writes real text, so you can search the PDF for the invoice number and copy a total out of it. The font changed on the way, though: everything came out in Helvetica, one of the fonts built into every PDF, and the invoice number lost its bold. Those built-in fonts only cover ASCII, so a customer name with accents or in another alphabet needs a custom font added to the document.

The page break is where the default lets you down. Without `autoPaging: "text"`, jsPDF slices the page at a fixed height, and our "Analytics setup - phase 2" row ended page 1 as a top half and started page 2 as a bottom half. Copy the text and that row shows up twice. Our CSS asked for whole rows with `tr { break-inside: avoid }`, and jsPDF ignored it. The `"text"` mode tries "not to cut text in half across page breaks", in the words of [jsPDF's source](https://github.com/parallax/jsPDF/blob/master/src/modules/html.js), and it moved that row to page 2 in one piece. Neither run put the table's header row back at the top of page 2.

::guide-figure{caption="The bottom of page 1 from jsPDF's html(), same invoice and same options, with the default paging and with autoPaging set to text. Our test, December 11, 2026."}
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px">
<div><p style="margin:0 0 .5rem;font-size:.875rem;font-weight:600;color:#0A0C3D">Default: the last row is cut in half</p><img src="/images/guides/html-to-pdf-javascript-jspdf-default.webp" width="1070" height="400" alt="Bottom of page 1 from jsPDF's html() with default paging: eight whole invoice rows, then the Analytics setup - phase 2 row sliced through its text at the page edge" loading="lazy" style="display:block;width:100%;height:auto;border:1px solid #DBE4F2;border-radius:8px;background:#FFFFFF"></div>
<div><p style="margin:0 0 .5rem;font-size:.875rem;font-weight:600;color:#0A0C3D">autoPaging: "text": the page ends on a whole row</p><img src="/images/guides/html-to-pdf-javascript-jspdf-text.webp" width="1070" height="400" alt="Bottom of page 1 from jsPDF's html() with autoPaging text: the same rows, ending on the whole Email templates - phase 2 row, with blank space below it" loading="lazy" style="display:block;width:100%;height:auto;border:1px solid #DBE4F2;border-radius:8px;background:#FFFFFF"></div>
</div>
::

## Can window.print save a PDF?

`window.print()` can save a PDF, but the person on the page does the saving. It opens the browser's print dialog, they pick Save as PDF as the destination, and the browser's own layout engine draws the page. Of the ways to make a PDF in the browser, it's the one that follows your CSS best, and it needs no library at all. Give the page a few print rules and a button:

```
/* @page and break-inside: https://developer.mozilla.org/en-US/docs/Web/CSS/break-inside */
@page { size: A4; margin: 16mm; }
tr { break-inside: avoid; }
thead { display: table-header-group; }

@media print {
  .print-button { display: none; }
}
```

```js
// https://developer.mozilla.org/en-US/docs/Web/API/Window/print
document.querySelector(".print-button").addEventListener("click", () => window.print());
```

We printed the same invoice with Chrome's print engine, the one behind that dialog. No row was cut, the header row repeated at the top of page 2, and every word could be selected. [Our page breaks guide](/guides/html-to-pdf-page-breaks/) covers more print rules like these. To hide your site's menu, keep background colors or stop the phone layout from printing, see [our print CSS guide](/guides/print-css/).

::guide-figure{caption="Page 2 of the invoice printed by Chrome with the rules above: the header row repeats and the first row is whole. The settings stand in for the print dialog the person sees."}
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;align-items:start;background:#FFFFFF;border:1px solid #DBE4F2;border-radius:12px;padding:16px">
<div style="background:#F1F3F6;border-radius:8px;padding:12px"><img src="/images/guides/html-to-pdf-javascript-print-page-2.webp" width="600" height="849" alt="Page 2 of the printed invoice: the Description, Qty, Unit price and Amount header row at the top, then rows from Analytics setup - phase 2 to Documentation - phase 3 - final handover, then the subtotal, tax and total of $13,176.00" loading="lazy" style="display:block;width:100%;height:auto;border:1px solid #DBE4F2;border-radius:4px;background:#FFFFFF"></div>
<div style="font-size:.875rem;color:#0A0C3D">
<p style="margin:0 0 .75rem;font-size:1.125rem;font-weight:600">Print</p>
<div style="display:flex;justify-content:space-between;gap:12px;padding:.5rem 0;border-top:1px solid #DBE4F2"><span>Destination</span><span style="font-weight:600">Save as PDF</span></div>
<div style="display:flex;justify-content:space-between;gap:12px;padding:.5rem 0;border-top:1px solid #DBE4F2"><span>Pages</span><span style="font-weight:600">All</span></div>
<div style="display:flex;justify-content:space-between;gap:12px;padding:.5rem 0;border-top:1px solid #DBE4F2"><span>Paper size</span><span style="font-weight:600">A4</span></div>
<div style="display:flex;justify-content:space-between;gap:12px;padding:.5rem 0;border-top:1px solid #DBE4F2"><span>Headers and footers</span><span style="font-weight:600">Off</span></div>
<div style="display:flex;justify-content:flex-end;gap:8px;padding-top:.75rem;border-top:1px solid #DBE4F2"><span style="padding:.4rem .9rem;border:1px solid #DBE4F2;border-radius:6px">Cancel</span><span style="padding:.4rem .9rem;border-radius:6px;background:#6C47FF;color:#FFFFFF;font-weight:600">Save</span></div>
</div>
</div>
::

The catch is that the person holds the file, not you. They choose whether the browser adds its own date and address lines at the top and bottom. And `window.print()` returns nothing to your script, so your code can't email the PDF, upload it or keep a copy.

## Which JavaScript PDF library takes HTML?

Two of the popular JavaScript PDF libraries take HTML: jsPDF and html2pdf.js, which is jsPDF and html2canvas wrapped in one call. pdfmake and PDFKit build a PDF from code you write in JavaScript, and pdf-lib edits PDFs that already exist, like filling in a form.

html2pdf.js is the shortest route from a page to a download. Here it is with the option names from its README:

```js
// html2pdf.js 0.14.0, option names from the README: https://github.com/eKoopmans/html2pdf.js
html2pdf().set({
  margin: 16,
  filename: "invoice.pdf",
  image: { type: "jpeg", quality: 0.98 },
  html2canvas: { scale: 2 },
  jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
  pagebreak: { mode: ["css", "legacy"] },
}).from(document.body).save();
```

What you give up is the text. html2pdf.js turns the page into a picture and puts the picture in a PDF, so our invoice came out at 795 KB with no text in it: you can't search it for the invoice number or copy a total from it. It did keep every row whole, since it reads `break-inside: avoid`, which jsPDF's own `html()` ignored. [Our React to PDF guide](/guides/react-to-pdf/) shows what the same image route does to a React component.

pdfmake works the other way around. It takes no HTML, so you write the whole document in code. We wrote the invoice again as a pdfmake document definition, and the table part looks like this:

```js
// pdfmake 0.3.16, tables: https://pdfmake.github.io/docs/0.3/document-definition-object/tables/
const docDefinition = {
  pageSize: "A4",
  content: [
    { text: "Invoice INV-2026-014", fontSize: 14, bold: true },
    {
      table: {
        headerRows: 1,
        widths: ["*", 40, 70, 70],
        body: [
          ["Description", "Qty", "Unit price", "Amount"],
          ...items.map((i) => [i.description, i.qty, money(i.price), money(i.qty * i.price)]),
        ],
      },
    },
  ],
};

pdfMake.createPdf(docDefinition).download("invoice.pdf");
```

That rewrite gave the smallest file, 27 KB, with real text and whole rows, and `headerRows: 1` put the header back on page 2. But it's a different document from your HTML, so the 27 KB isn't a fair comparison with the others, and every change to the invoice's design has to be made in both places.

## How do you generate a PDF in JavaScript on the server?

You'll want to generate the PDF on a server when your backend needs the file and there's no user on the page: an invoice that's sent after a payment, a batch of reports at night, or a file that a webhook requests. jsPDF's `html()`, html2pdf.js and `window.print()` all need a visitor's browser tab to run in. If you want to keep your HTML and CSS as it is, you'll need a real browser on the server.

You can use Chromium with Puppeteer's `page.pdf()`, but then you're running the browser, which means you have to install, patch and keep it alive, as described in our [Puppeteer production guide](/guides/puppeteer-pdf-in-production/). Or you can send us the HTML. We've run PDFShift since 2018. It converts HTML to PDF with Chromium on servers in France, and we don't store your documents by default. In Node, it's one request:

```js
// Node with built-in fetch (we ran it on Node 26). API: https://docs.pdfshift.io/api-reference/convert-to-pdf
import { readFile, writeFile } from "node:fs/promises";

const html = await readFile("invoice.html", "utf8");

const response = await fetch("https://api.pdfshift.io/v3/convert/pdf", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "X-API-Key": process.env.PDFSHIFT_API_KEY,
  },
  body: JSON.stringify({ source: html, format: "A4", use_print: true }),
});
if (!response.ok) throw new Error(`${response.status} ${await response.text()}`);
await writeFile("invoice.pdf", Buffer.from(await response.arrayBuffer()));
```

Sent without the key, the invoice came back as a watermarked 64 KB, 2-page PDF with all the text selectable, no rows cut and the header row on page 2. With `use_print: true`, the HTML is rendered with its print styles, so the CSS from the `window.print()` section works the same way. Our [Node.js guide](/guides/html-to-pdf-node/) shows how to use the API in an Express route.

Make the request from your server (on Supabase, [an Edge Function](/agents/supabase/) does the job). If the API key is in JavaScript that runs in a browser, anyone who opens the page can read it. You can make requests without an API key to test it out, but they're watermarked and limited to 10 a day. If you [create a free account](/register/), you get 50 credits a month without a card, and without a watermark.

## Which JavaScript PDF method should you use?

Use the method that gets the PDF to whoever needs it, without rewriting your HTML or cutting rows:

| Method | Who gets the file | Real text | Whole rows | Header on page 2 | Size |
|---|---|---|---|---|---|
| **PDFShift API, from your server** | **Your backend** | **Yes** | **Yes** | **Yes** | **64 KB** |
| Browser print, `window.print()` | The person, through the print dialog | Yes | Yes | Yes | 181 KB |
| jsPDF `html()` with `autoPaging: "text"` | Your page's script | Yes | Yes | No | 176 KB |
| jsPDF `html()`, default paging | Your page's script | Yes | No, one row cut | No | 180 KB |
| html2pdf.js | Your page's script | No, it's an image | Yes | No | 795 KB |
| pdfmake | Your code, in the page or in Node | Yes | Yes | Yes | 27 KB, from a rewritten invoice |

We ran every method on the same invoice on December 11, 2026, on an Apple Silicon Mac with Node 26.11.1. The invoice has a flex header, a CSS grid for the two addresses and a 45-row table that goes onto a second A4 page, with the three print rules above. For browser print, we used Playwright to control Chrome for Testing 159's print engine instead of clicking through the dialog. jsPDF 4.2.1 and html2pdf.js 0.14.0 ran in that Chrome with the options shown here, and pdfmake 0.3.16 in Node. The PDFShift request is the one we ran differently: we sent it without the `X-API-Key` header, so the 64 KB PDF in the table is watermarked. With the key, as in the server section's code, the PDF comes back without the watermark.
