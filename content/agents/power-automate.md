---
title: "Power Automate HTML to PDF: One HTTP Action | PDFShift"
description: "Convert HTML to PDF in Power Automate with one HTTP action to PDFShift: landscape pages, page numbers and a table header on every page."
---

# Power Automate HTML to PDF with PDFShift

To turn HTML into a PDF in a Power Automate cloud flow, add an HTTP action that POSTs the HTML to PDFShift with your API key, then pass the action's Body to Create file. We run the Chromium that prints it. Landscape, page numbers and a table header on every page are one field each in the request.

## Power Automate HTML to PDF: step-by-step setup

There's no PDFShift connector, and you don't need one: the built-in **HTTP** action sends the same POST the [Make HTTP module](/agents/make/) does. HTTP actions are a premium feature, so the flow needs a license that covers them, like Power Automate Premium. A Microsoft 365 seeded license [doesn't cover them](https://learn.microsoft.com/en-us/power-automate/assign-user-license-service-principal-flow).

Here's the flow we'll build: Get items (SharePoint) → Create HTML table → Compose → HTTP → Create file. The HTTP action is the only step that talks to PDFShift.

### 1. Get your PDFShift API key

Create a PDFShift account and copy your API key from the [dashboard](https://app.pdfshift.io/). The free plan gives you 50 credits a month with no card, and one conversion costs 1 credit for every 5 MB of PDF.

### 2. Build the HTML with Compose

Put the data you want in the PDF into an HTML page. For a list or a spreadsheet, add **Create HTML table** and give it the rows from **Get items** (SharePoint) or **List rows present in a table** (Excel). Then add a **Compose** action that wraps the table in a full page with your styles:

```html
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  body { font-family: Arial, sans-serif; font-size: 11px; color: #0a0c3d; }
  table { width: 100%; border-collapse: collapse; }
  th { background: #6c47ff; color: #fff; text-align: left; padding: 6px; }
  td { padding: 5px 6px; border-bottom: 1px solid #dbe4f2; }
</style>
</head>
<body>
  <h1>Open purchase orders</h1>
  <!-- here: Output of Create HTML table, from the dynamic content list -->
</body>
</html>
```

Start the page with `<!DOCTYPE html>` and keep the styles in a `<style>` block. Flexbox works too.

### 3. Add the HTTP action

Add an **HTTP** action after Compose and fill it in like this:

```
Method:  POST
URI:     https://api.pdfshift.io/v3/convert/pdf
Headers: X-API-Key      YOUR_PDFSHIFT_API_KEY
         Content-Type   application/json
Body:
{
  "source": "@{outputs('Compose')}"
}
```

Type the body as JSON and pick the Compose output for `source` from the dynamic content list. To print a live page instead, put its URL in `source`. Don't paste the key into the flow as plain text if others can open it: keep it in an environment variable or a secure input.

### 4. Save the PDF with Create file

PDFShift answers with the PDF itself: no base64 step, no Parse JSON. Add **Create file** (SharePoint or OneDrive for Business), set **File Name** to something ending in `.pdf`, and set **File Content** to the **Body** of the HTTP action.

Want a link instead of a file? Add `"filename": "orders.pdf"` to the body. We then store the PDF for two days and answer with JSON that holds its `url`, which you can drop into a Teams message or an email.

## Create a PDF from HTML in Power Automate with page numbers

We sent a 60-row, 7-column table, the kind Create HTML table gives you, with a body like this on December 8, 2026:

```json
{
  "source": "@{outputs('Compose')}",
  "landscape": true,
  "use_print": true,
  "format": "A4",
  "margin": "12mm 10mm 18mm 10mm",
  "footer": {
    "source": "<div style='font-family:Arial;font-size:9px;text-align:right;padding-right:10mm'>Page {{page}} of {{total}}</div>",
    "height": "12mm"
  }
}
```

It came back as 3 landscape A4 pages with "Page 1 of 3" to "Page 3 of 3" at the bottom right, in about 2 seconds, for 1 credit.

- `landscape: true` turns the page sideways, so a wide table keeps its columns.
- `use_print: true` prints with the page's print styles, and that's what repeated the `<thead>` row at the top of each page. Without it, page 2 started on a bare data row. Our [invoice guide](/guides/invoice-pdf-from-html/) covers long tables in more depth.
- `footer` takes its own HTML. `{{page}}` and `{{total}}` become the page number and the page count. The footer doesn't use the page's styles, so style it inline.

![Page 2 of the PDF from our test: a landscape A4 page that starts with the purple header row PO, Site, Item, Qty, Unit price, Total and Status above rows PO-2425 to PO-2450, with Page 2 of 3 at the bottom right.](/images/agents/power-automate/power-automate-page-2-use-print.webp)

Page 2 of the PDF, with the header row repeated and the page number in the footer. Our test, December 8, 2026.

## Convert HTML to PDF in Power Automate without OneDrive

You don't need OneDrive to make the PDF. The HTTP action returns it, ready to save or send with any connector, and you don't create or delete a temporary .html file.

OneDrive's own route takes three actions: save the HTML as a file, run **Convert file** (a Preview action) on it, save the result. One walkthrough says it prints portrait only, and people report footers that [overlap the body](https://learn.microsoft.com/en-us/answers/questions/5325717/power-automate-html-code-to-convert-to-pdf-footer) and page breaks it ignores.

## Frequently asked questions

### Can I convert HTML to PDF in Power Automate without Premium?

Yes, with OneDrive's Convert file action, which runs on the standard OneDrive for Business connector. PDFShift goes through the HTTP action, which needs a Premium license.

### Why is my PDF from Power Automate blank or broken?

Open the HTTP action's run history first. A 401 means PDFShift didn't recognize the key in the X-API-Key header. A 400 names the field PDFShift rejected. If the call succeeded, check that Create file gets the Body of the HTTP action and that the file name ends in .pdf.

## Related Resources

- [PDFShift API Doc](https://docs.pdfshift.io): Complete API reference with every parameter, option, and example.
- [Headers and footers](https://docs.pdfshift.io/docs/header-footer): Every variable you can put in a PDFShift header or footer, with examples.
