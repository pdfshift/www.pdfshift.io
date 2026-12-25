---
title: "Bolt.new PDF Export: Add a Download PDF Button | PDFShift"
description: "Add a Download PDF button to your Bolt app with one prompt. The PDF keeps your design and its text stays searchable. See the PDFs it made in our test."
heading: "PDF export for your Bolt app"
navLabels: ["Add the button", "See the PDFs", "PDFShift or html2pdf.js", "Change the PDF", "Key and access", "Fix a problem", "FAQ"]
resources:
  - title: "PDFShift API Doc"
    description: "Complete API reference with every parameter, option, and example."
    cta: "View API Docs"
    href: "https://docs.pdfshift.io"
  - title: "Bolt server functions"
    description: "How Bolt writes, deploys and logs the function that calls PDFShift, from Bolt's help center."
    cta: "View Bolt Docs"
    href: "https://support.bolt.new/bolt-cloud/database/server-functions"
faq:
  - question: "How do I export my whole Bolt project as a PDF?"
    answer: "On desktop, Bolt downloads a project as a ZIP file with its code, not as a PDF. If you made a slide deck with Bolt Slides, click Download in its toolbar and choose PDF. For a page inside your app, like an invoice or a schedule, add a Download PDF button."
  - question: "Is PDF export free in Bolt?"
    answer: "PDF export in Bolt is free to start. Bolt Database, which runs the function, comes with every Bolt plan, and PDFShift gives you 50 credits a month without a credit card. One credit covers a PDF of up to 5 MB, and test PDFs don't use any. Paid plans start at $9 a month for 500 credits."
  - question: "Does this work with Lovable or Base44 too?"
    answer: "PDFShift works with Lovable and Base44 too. Each one stores your API key in its own place, so we wrote a separate guide for Lovable and one for Base44."
---

The PDF your customers download should look like the app you built in Bolt, and with PDFShift it takes one prompt. We open your page in a real browser and print it, so your colors, columns and logo come through. The text stays searchable too, so someone can copy a phone number right out of the file. We've run PDFShift for our customers since 2018, and there's no browser for you to set up.

::guide-figure{caption="A workshop handout in the app, and the PDF behind its Download PDF button."}
<div class="screen-and-pdf">
<div><p>In the app</p><img src="/images/agents/bolt/handout-on-screen.webp" width="1400" height="1207" alt="The app on a laptop screen: a handout called Twelve days of bread with a logo, a Download PDF button and twelve yellow cards in three columns"></div>
<div><p>In the PDF</p><img src="/images/agents/bolt/handout-pdf.webp" width="1100" height="1556" alt="The PDF: one A4 page with the same logo, title and twelve yellow cards in three columns, without the menu and the button"></div>
</div>
::

## How do I add a PDF button to my Bolt app?

To add a Download PDF button to your Bolt app, [create a free PDFShift account](/register/) and copy your API key. Hold onto it for a minute and keep it out of the chat. You'll save it in Bolt's Secrets instead.

Now open your project in Bolt and paste this prompt:

```
Add a "Download PDF" button to my app using PDFShift, an API that turns HTML into a PDF. If the app already makes PDFs with jsPDF, html2canvas, html2pdf.js or window.print(), replace that code and remove the packages it no longer needs.

1. Secret
Use Bolt Database. My PDFShift API key goes in a secret named PDFSHIFT_API_KEY. Ask me to add it on the Secrets page. Never put it in .env, in frontend code or in a response.

2. Server function "generate-pdf"
- Accept a POST with { "html": "<the full HTML page>" }.
- If the app has sign-in, return a 401 to anyone who isn't signed in.
- POST to https://api.pdfshift.io/v3/convert/pdf with the headers "X-API-Key: <the secret>" and "Content-Type: application/json", and this JSON body: { "source": html, "format": "A4", "margin": "16mm", "sandbox": true }
- PDFShift answers with the PDF file itself. Return it with "Content-Type: application/pdf".
- If PDFShift answers with an error, log its status and message, and return a 502 with a short message.
- Handle CORS so the app can call the function.

3. "Download PDF" button
- Put it on the page that shows the document.
- Copy the document only, without menus or buttons, into a full HTML page that starts with <!DOCTYPE html>.
- Put the app's compiled CSS, read from document.styleSheets, in a <style> tag so the PDF looks like the screen.
- Keep the desktop layout. An A4 page is only about 670px wide, so responsive styles would switch to the phone layout. Unwrap the min-width @media rules up to 1024px in the copied CSS so they always apply.
- Load the app's web font with a <link> tag. If the app only uses system fonts, load Inter from Google Fonts and use it in the PDF.
- Embed images as data URIs, because PDFShift can't load files from Bolt's preview.
- Remove the shadow, rounded corners and padding around the document, since the PDF has its own margins.
- Keep bold, italics and lists as HTML. Don't turn them into plain text.
- Add "break-inside: avoid" to table rows and cards so none is cut in half at a page break, and to thead so the header row repeats on every page.
- Show a loading state, then download the file. If it fails, show a short message.
```

When Bolt asks for your key, click the database icon at the top, open **Secrets**, and save the key as `PDFSHIFT_API_KEY`. Then open your document in the app and click **Download PDF**.

Your first PDFs will carry a PDFShift watermark in the top right corner. That's `sandbox` at work, our free test mode, which the prompt turns on. Once you like what you see, ask Bolt to remove `"sandbox": true` from the function and the watermark disappears.

## What does the PDF look like?

The PDF comes out looking like the page it was made from, and it breaks cleanly when it needs a second sheet. We ran the prompt on two React apps of the kind Bolt builds. Claude wrote the button and its server function on our own machine, not inside Bolt, so your results may vary a little.

The first app is a wedding planner. Its 28-row schedule came out as two A4 pages, with no row split in half and the header row repeated on page 2, so whoever ends up with the second sheet can still read it. The bold and italic notes are still bold and italic too.

::guide-figure{caption="Both pages of the wedding schedule, made with the prompt above."}
<div class="two-pages">
<div><img src="/images/agents/bolt/run-sheet-page-1.webp" width="1100" height="1556" alt="Page 1 of the PDF: Lindqvist wedding, run sheet for Saturday, May 15, 2027, and a table with time, what, who and notes from 08:00 to 17:30"></div>
<div><img src="/images/agents/bolt/run-sheet-page-2.webp" width="1100" height="1556" alt="Page 2 of the PDF: the same header row, then the last rows from 18:15 to 01:00"></div>
</div>
::

The second app, the bread workshop at the top of this page, held onto its three columns. Columns are easy to lose. An A4 sheet is narrower than a laptop screen, so a responsive page can fall back to its phone layout in the PDF. The prompt tells Bolt to keep the desktop one, and all twelve cards fit on a single page.

## Should I use PDFShift or html2pdf.js in Bolt?

Use PDFShift for any PDF a customer will open. They get a real document with your design intact. html2pdf.js is a free library that runs in the visitor's browser and saves a picture of your page instead. Here's the same wedding schedule through both:

| | PDFShift | html2pdf.js |
|---|---|---|
| Design | Same as the app | Text slipped down inside the name tags |
| Text | You can search and copy it | You can't search or copy it |
| Header row | On both pages | On page 1 only |
| Price | Free to start, then from $9 a month | Free |

::guide-figure{caption="The first rows of both PDFs, on A4 with 16 mm margins. We used html2pdf.js 0.14.0 in December 2026."}
<div class="stacked">
<div><p>PDFShift</p><img src="/images/agents/bolt/schedule-pdfshift.webp" width="1300" height="437" alt="Four schedule rows from the PDFShift PDF. Each name sits in the middle of its yellow tag"></div>
<div><p>html2pdf.js</p><img src="/images/agents/bolt/schedule-html2pdf.webp" width="1300" height="437" alt="Three schedule rows from the html2pdf.js PDF. The names sit at the bottom edge of their yellow tags, and Harlow Hire wraps out of its tag"></div>
</div>
::

If Bolt recommended jsPDF or the browser's print window, our [JavaScript PDF guide](/guides/html-to-pdf-javascript/) compares those with an API, using the same invoice for each.

## How do I change the page size or add page numbers?

The page size and page numbers are settings in the request your app sends to PDFShift, so you change them by asking Bolt. This prompt turns the pages sideways and numbers them at the bottom, like "Page 1 of 3":

```
Change the generate-pdf server function so the PDF is landscape and has page numbers. Add these two lines to the JSON body it sends to PDFShift:
"landscape": true,
"footer": { "source": "<div style='font: 10px Arial; text-align: center; padding-bottom: 8mm'>Page {{page}} of {{total}}</div>", "height": "16mm" }
```

For a letter-size page, ask Bolt to change `"A4"` to `"Letter"`. Colors and columns come from your app, so change those there and the next PDF will follow.

## Is my API key safe, and who can make PDFs?

Your PDFShift key stays safe in Bolt's Secrets. Only your server functions can read it, and Bolt doesn't write it into your code or your published site.

Who can make PDFs depends on whether your app has sign-in. If it does, the prompt has the function turn away anyone who isn't signed in. If it doesn't, anyone who finds the function's address can make PDFs with your credits. Before you go live, add sign-in and tell Bolt:

```
Only let signed-in users call the generate-pdf function. Return a 401 to everyone else.
```

## What if the PDF doesn't work?

| What you see | What to do |
|---|---|
| An error message and no file | Click the database icon, open **Server Functions**, then **View Logs**. The past hour's logs have PDFShift's reason. For a wrong key, it's "The provided API Key was not found." |
| `<b>` tags in the PDF | An older PDF button is still writing your HTML out as plain text. Ask Bolt to remove it and send the page's HTML to `generate-pdf`. |
| A picture is missing | Ask Bolt to embed it in the HTML as a data URI. PDFShift can't load files from Bolt's preview. |
| You edited the function yourself and nothing changed | Tell Bolt: "Deploy the server functions only. Don't change any files." |
| It worked last week, and now it doesn't | Bolt may have paused your database after six or more quiet days. Open the project in Bolt to wake it up, and give it a few minutes. Apps published with Bolt hosting don't get paused. |

## Frequently asked questions

### How do I export my whole Bolt project as a PDF?

On desktop, Bolt downloads a project as a ZIP file with its code, not as a PDF. If you made a slide deck with Bolt Slides, click **Download** in its toolbar and choose **PDF**. For a page inside your app, like an invoice or a schedule, add a Download PDF button.

### Is PDF export free in Bolt?

PDF export in Bolt is free to start. Bolt Database, which runs the function, comes with every Bolt plan, and PDFShift gives you 50 credits a month without a credit card. One credit covers a PDF of up to 5 MB, and test PDFs don't use any. [Paid plans](/pricing/) start at $9 a month for 500 credits.

### Does this work with Lovable or Base44 too?

PDFShift works with Lovable and Base44 too. Each one stores your API key in its own place, so we wrote a separate guide for [Lovable](/agents/lovable/) and one for [Base44](/agents/base44/).
