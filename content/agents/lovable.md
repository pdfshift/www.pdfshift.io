---
title: "Lovable PDF Export: Generate PDFs in One Prompt | PDFShift"
description: "Add PDF export to a Lovable app with one prompt: Lovable stores your PDFShift key as a secret, writes an Edge Function and adds an Export as PDF button."
---

# Generate PDFs in your Lovable app

To add PDF export to a Lovable app, paste one prompt into your project. Lovable stores your PDFShift API key as a secret, writes a server-side Edge Function that sends the document's HTML to PDFShift, and adds an "Export as PDF" button. Invoices, reports, receipts and certificates then download as real PDF files.

## Quick Start: the one-shot prompt

The fastest way to integrate PDFShift into your Lovable app is to paste the prompt below into your Lovable project, or click **Build with Lovable** to open Lovable with it pre-filled. It sets up the secret, the server-side Edge Function, and the "Export as PDF" button in a single pass.

```text
Add PDF export to my app using PDFShift (an HTML-to-PDF API).
Keep my PDFShift API key secret and make every PDFShift call from the server, never from the browser.

1. Secret
Add a secret in Lovable Cloud named PDFSHIFT_API_KEY. Never expose it in frontend code or return it to the client.

2. Edge Function "generate-pdf"
Create a server-side Edge Function named "generate-pdf" that:
- Accepts a POST request with a JSON body: { "source": "<raw HTML string>", "options": { ...optional PDFShift options } }.
- Calls the PDFShift API:
  - URL: https://api.pdfshift.io/v3/convert/pdf
  - Method: POST
  - Headers: "X-API-Key: <PDFSHIFT_API_KEY>" and "Content-Type: application/json"
  - JSON body: { "source": <source>, "sandbox": true, ...options }
- When no "filename" or "webhook" is set, PDFShift returns the binary PDF in the response body.
- Return that binary PDF to the client with "Content-Type: application/pdf".
- If PDFShift returns a non-2xx status, read its JSON error and return the same status code and message to the client. Never leak the API key.
- Enable CORS so the frontend can call the function.

3. "Export as PDF" button
Add an "Export as PDF" button to the main document view. When clicked, it:
- Builds a complete, self-contained HTML string for the current document, with all CSS inlined so the PDF renders correctly.
- POSTs { "source": html } to the generate-pdf function.
- Receives the response as a Blob and triggers a browser download named "document.pdf".
- Shows a loading state while generating and a friendly error message if it fails.

PDFShift notes:
- "source" can be raw HTML or a publicly accessible URL.
- Keep "sandbox": true while testing (free, watermarked). Remove it for production.
- Options you can add to the JSON body later: "landscape", "format" (e.g. "A4"), "margin", "header", "footer", "css", "filename", "webhook".
```

Lovable pre-fills the prompt but never sends it automatically. You review it and click send. Add your own project details first if you have any.

## Why not a print button or Puppeteer?

A print button calls `window.print()`, which opens the browser's print dialog. Each visitor then has to pick "Save as PDF" themselves, and the file stays on their computer, so your app can't email it or store it. Our [guide to making a PDF in JavaScript](/guides/html-to-pdf-javascript/) runs browser print, jsPDF and a server API on the same invoice, if you want to see the difference.

Puppeteer needs a full Chromium browser next to your code. Lovable's built-in backend runs on Supabase, and [Supabase's docs](https://supabase.com/docs/guides/functions/examples/screenshots) say running Puppeteer inside an Edge Function is hard because of its size limits. A function gets 256 MB of memory and 2 seconds of CPU time per request ([Supabase limits](https://supabase.com/docs/guides/functions/limits)).

With PDFShift, the Edge Function only sends HTML and waits for the PDF. We run Chromium on our servers, so the function stays small, and waiting on the API doesn't count toward that CPU limit. If you'd rather write the function yourself, our [Supabase guide](/agents/supabase/) has the code. Building in Base44 instead? Our [Base44 PDF export guide](/agents/base44/) does the same with a backend function.

## Step-by-Step Guide

### 1. Get your PDFShift API key

Create a PDFShift account and copy your API key. Do not paste it into your Lovable prompt.

[Register for Free](/register/)

### 2. Ask Lovable to integrate PDFShift

Open your Lovable project and enter the one-shot prompt from the Quick Start section above. Lovable will detect that PDFShift is an authenticated third-party API and prompt you to configure a secret.

### 3. Add your PDFShift API key as a secret

In your Lovable project, open **Cloud → Secrets** and create a secret named: `PDFSHIFT_API_KEY`

Set its value to your PDFShift API key. The key is then available to the server-side function without being exposed to visitors using your application.

### 4. Generate the HTML

PDFShift accepts either a publicly accessible URL or raw HTML through the `source` parameter. For dynamically generated documents, sending raw HTML is usually best as it also lets you convert content that isn't public.

Your app might build something like this:

```html
<!doctype html>
<html>
<head>
    <style>
        body { font-family: Arial, sans-serif; padding: 40px; }
        h1 { margin-bottom: 30px; }
    </style>
</head>
<body>
    <h1>Invoice #1234</h1>
    <p>Customer: Acme Inc.</p>
    <p>Total: $149.00</p>
</body>
</html>
```

That HTML becomes the `source` passed to PDFShift. Inline your CSS so the document renders exactly as you expect. A sheet of A4 is narrower than a laptop screen, so a responsive design can switch to its phone layout in the PDF. The prompt in our [Bolt guide](/agents/bolt/) has a line you can copy to keep the desktop layout instead.

### 5. Download the PDF

Your Lovable frontend calls the `generate-pdf` function rather than PDFShift directly. The flow looks like this:

```text
Lovable application
       |
generate-pdf Edge Function
       |
PDFShift API
       |
PDF document
       |
Browser download
```

This separation matters because the browser never receives your PDFShift API key.

## Customizing the generated PDF

Once the basic integration works, ask Lovable to expose more PDFShift options. For example:

```text
Update the PDFShift integration so generated PDFs
use A4 pages and include our custom header and footer.
```

PDFShift supports a wide range of options you can wire into your app:

- Headers and footers
- Custom CSS
- Page margins and formats
- Landscape documents
- Custom JavaScript
- Delayed rendering
- Saving generated files
- Webhooks for async jobs

Just tell Lovable which options you want the application to use.

## Generating a PDF from an existing page

PDFShift can also convert a publicly accessible URL. Ask Lovable:

```text
Change the PDF export feature so it sends the URL of the
current document page to PDFShift instead of building the HTML manually.
```

PDFShift will load the page and convert it. For authenticated or private pages, sending raw HTML is usually preferable as PDFShift can't reach a page that requires a login without additional configuration.

## Who can call your PDF function?

The prompt keeps your API key in Lovable Cloud as `PDFSHIFT_API_KEY`, and only the `generate-pdf` function reads it. The browser calls your function, never PDFShift, so the key never reaches a visitor's device.

Once the export works, make sure only your own users can call the function, so strangers can't spend your credits. Ask Lovable:

```text
Only let signed-in users call the generate-pdf function.
Return a 401 error to anyone who isn't signed in.
```

## Is PDF export free to try?

Yes. Keep `"sandbox": true` while you build: sandbox PDFs use no credits and carry a watermark. After that, the free plan gives you 50 credits a month with no credit card, and one credit covers a PDF of up to 5 MB. Paid plans start at $9 a month for 500 credits ([pricing](/pricing/)).

## Related Resources

- [Lovable Documentation](https://docs.lovable.dev): Learn about Lovable Cloud, secrets, and Edge Functions to power your integration.
- [PDFShift API Doc](https://docs.pdfshift.io): Complete API reference with every parameter, option, and example.
