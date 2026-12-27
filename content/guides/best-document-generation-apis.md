---
title: "Best Document Generation APIs: Pick the Template First"
description: "With 60 items, our contract grew to three pages from an HTML template and stopped at item ten in a PDF form. See 14 APIs compared by the template you fill."
date: "2026-12-24"
dateModified: "2026-12-24"
author: "Cyril Nicodème"
---

When you choose a document generation API, you're choosing a kind of template you'll live with for years, so decide on that before you compare prices. If your app creates the document, keep the template in HTML and use PDFShift to fill it in. Your developers can then own the template the way they own the rest of the code, and the document can grow with your data. We tried this on a hire agreement for rented equipment: we stored it at PDFShift as an HTML template and filled it with an order of 60 items. It came back as a three-page PDF, with the column headers repeated on every page and both signature lines together at the end. The same order in a one-page PDF form stopped at item ten.

## Which document generation APIs are worth a look?

| API | What you fill | What you get back | Free each month | 1,000 documents a month |
| --- | --- | --- | --- | --- |
| **PDFShift** | **HTML** | **PDF, PNG, JPEG, WebP or HTML** | **50 credits** | **$24 (covers 2,500)** |
| PDFMonkey | HTML or its visual builder | PDF or image | 20 | €15 (covers 3,000) |
| APITemplate.io | HTML, Markdown or its visual editor | PDF, PNG or JPEG | 50 | $24 (covers 3,000) |
| DocRaptor | No template, finished HTML | PDF, XLS or XLSX | 5 | $75 (covers 1,250) |
| Gotenberg | No template, finished HTML | PDF | Free software | Your own server |
| Nutrient | Word, or finished HTML | PDF | $5 of usage | $37.50 of usage from HTML, about $135 from Word |
| Carbone | Office files or HTML | PDF, Office files and more | 100 | €29 (covers 1,000) |
| Docmosis | Word or LibreOffice Writer | PDF, Word or ODT | 30-day trial | $49 (covers 4,000 pages) |
| Adobe | Word | PDF or Word | 500 | Sales quote |
| Foxit | Word | PDF or Word | 500 a year | $4,500 a year (covers 15,000) |
| CraftMyPDF | Its drag-and-drop editor | PDF or image | 50 | $29 (covers 1,200) |
| PDF Generator API | Its drag-and-drop editor | PDF or HTML | 14-day trial | $59 (covers 1,000 credits) |
| DocSpring | A PDF form, HTML or Word | PDF, PNG, Word or ODT | 200 credits | $89 for filled forms |
| Anvil | A PDF form, HTML or Markdown | PDF | Free test PDFs | $100 |

These prices are for short documents as of December 24, 2026, billed monthly wherever the vendor offers it. Euro prices don't include VAT.

## What happens when the list grows from 8 items to 60?

Most templates look fine in the demo, because the demo only has three line items. So we took one hire agreement, filled it with 8 items, then sent the same agreement again with 60.

**The HTML template** went from one page to three. Nobody told it to do that: a browser lays out HTML and starts a new page when the old one is full. With two lines of CSS, the column headers came back at the top of pages 2 and 3, and the signature block moved to the last page in one piece.

**The Word template** grew too. We filled it with Carbone's npm package on our own machine, and all 60 rows were there in the Word file that came out. So a long list isn't a reason to pick HTML over Word.

**The PDF form** is the one that worries us. It had ten item rows, because that's how many we drew, so ten items went in and the other 50 had no field to go to. The total at the bottom still added up all 60, and a customer would end up signing for a price that doesn't match the list above it. Some form APIs can repeat a page for a long list once you set it up, but a form is really meant for paper that never changes.

<figure style="margin:1.5rem 0">
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px">
<div><img src="/images/guides/best-docgen-pdfshift-1.webp" width="640" height="905" alt="Page 1 of hire agreement HA-2031 from PDFShift: customer, dates and items 1 to 25 under the column headers" loading="lazy" style="display:block;width:100%;height:auto;border:1px solid #DBE4F2;border-radius:8px"><p style="margin:.4rem 0 0;font-size:.875rem;text-align:center"><strong>PDFShift, page 1</strong></p></div>
<div><img src="/images/guides/best-docgen-pdfshift-2.webp" width="640" height="905" alt="Page 2 of the same agreement: the column headers again, then items 26 to 54" loading="lazy" style="display:block;width:100%;height:auto;border:1px solid #DBE4F2;border-radius:8px"><p style="margin:.4rem 0 0;font-size:.875rem;text-align:center"><strong>Page 2</strong></p></div>
<div><img src="/images/guides/best-docgen-pdfshift-3.webp" width="640" height="905" alt="Page 3 of the same agreement: the column headers, items 55 to 60, the total per day of $9307.80, the damage waiver, the return clause and two signature lines" loading="lazy" style="display:block;width:100%;height:auto;border:1px solid #DBE4F2;border-radius:8px"><p style="margin:.4rem 0 0;font-size:.875rem;text-align:center"><strong>Page 3</strong></p></div>
<div><img src="/images/guides/best-docgen-form.webp" width="640" height="906" alt="The same agreement as a one-page PDF form: ten items in ten rows, and a total per day of $9307.80 under them" loading="lazy" style="display:block;width:100%;height:auto;border:1px solid #DBE4F2;border-radius:8px"><p style="margin:.4rem 0 0;font-size:.875rem;text-align:center">The PDF form</p></div>
</div>
<figcaption style="margin-top:.5rem;font-size:.875rem;color:#4C556D">One hire agreement, the same 60 items: three pages from an HTML template, and one page from a form with ten rows. Both show the total for all 60.</figcaption>
</figure>

## Should your template be HTML, Word or a PDF form?

Which one you pick comes down to who has to change the template. HTML belongs to your developers: they write it, review it and ship it like the rest of the app. A Word file belongs to anyone with Word, which is what you want when the legal team rewrites a clause twice a year. A PDF form usually belongs to somebody else, like a tax office or an insurer, and your only job is to put the right value in the right box.

<figure style="margin:1.5rem 0">
<div style="display:flex;flex-wrap:wrap;gap:12px;align-items:stretch">
<div style="flex:1 1 228px;min-width:0;border:1px solid #DBE4F2;border-radius:8px;overflow:hidden;background:#fff;display:flex;flex-direction:column"><div style="padding:.5rem .75rem;border-bottom:1px solid #DBE4F2;font-size:.875rem;font-weight:600">agreement.html</div><div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.8125rem;line-height:1.6;white-space:pre;overflow-x:auto;padding:.75rem;margin:0;background:#0A0C3D;color:#fff;flex:1"><div>&#123;% for item in items %&#125;</div><div>&lt;tr&gt;</div><div>  &lt;td&gt;&#123;&#123; item.name &#125;&#125;&lt;/td&gt;</div><div>  &lt;td&gt;&#123;&#123; item.qty &#125;&#125;&lt;/td&gt;</div><div>&lt;/tr&gt;</div><div>&#123;% endfor %&#125;</div></div></div>
<div style="flex:1 1 292px;min-width:0;border:1px solid #DBE4F2;border-radius:8px;overflow:hidden;background:#fff"><div style="padding:.5rem .75rem;border-bottom:1px solid #DBE4F2;font-size:.875rem;font-weight:600">agreement.docx</div><div style="padding:.75rem"><div style="display:grid;grid-template-columns:11fr 10fr"><div style="padding:.5rem .4rem;border:1px solid #DBE4F2;font-size:.75rem;white-space:nowrap;font-weight:600">Item</div><div style="padding:.5rem .4rem;border:1px solid #DBE4F2;font-size:.75rem;white-space:nowrap;font-weight:600">Quantity</div><div style="padding:.5rem .4rem;border:1px solid #DBE4F2;font-size:.75rem;white-space:nowrap">&#123;d.items[i].name&#125;</div><div style="padding:.5rem .4rem;border:1px solid #DBE4F2;font-size:.75rem;white-space:nowrap">&#123;d.items[i].qty&#125;</div><div style="padding:.5rem .4rem;border:1px solid #DBE4F2;font-size:.75rem;white-space:nowrap">&#123;d.items[i+1].name&#125;</div><div style="padding:.5rem .4rem;border:1px solid #DBE4F2;font-size:.75rem;white-space:nowrap">&#123;d.items[i+1].qty&#125;</div></div></div></div>
<div style="flex:1 1 176px;min-width:0;border:1px solid #DBE4F2;border-radius:8px;overflow:hidden;background:#fff"><div style="padding:.5rem .75rem;border-bottom:1px solid #DBE4F2;font-size:.875rem;font-weight:600">agreement.pdf</div><div style="padding:.75rem;display:grid;grid-template-columns:3fr 2fr;gap:.4rem"><div style="font-size:.8125rem;font-weight:600">Item</div><div style="font-size:.8125rem;font-weight:600">Quantity</div><div style="border:1px solid #9AA5C4;background:#F1EEFF;padding:.4rem .5rem;font-size:.8125rem;border-radius:2px">name_1</div><div style="border:1px solid #9AA5C4;background:#F1EEFF;padding:.4rem .5rem;font-size:.8125rem;border-radius:2px">qty_1</div><div style="border:1px solid #9AA5C4;background:#F1EEFF;padding:.4rem .5rem;font-size:.8125rem;border-radius:2px">name_2</div><div style="border:1px solid #9AA5C4;background:#F1EEFF;padding:.4rem .5rem;font-size:.8125rem;border-radius:2px">qty_2</div><div style="border:1px solid #9AA5C4;background:#F1EEFF;padding:.4rem .5rem;font-size:.8125rem;border-radius:2px">name_3</div><div style="border:1px solid #9AA5C4;background:#F1EEFF;padding:.4rem .5rem;font-size:.8125rem;border-radius:2px">qty_3</div></div></div>
</div>
<figcaption style="margin-top:.5rem;font-size:.875rem;color:#4C556D">The item table of the hire agreement in three templates: HTML with a loop, a Word table with Carbone tags, and a PDF form where every row has its own named fields.</figcaption>
</figure>

A drag-and-drop editor is the fourth option. The template lives in the vendor's app, and whoever changes it has to work there too.

## What prints when a value is missing?

A missing value prints as a blank, and the document gets made anyway. When we left the customer's name out of the data, PDFShift and Carbone's npm package both made the document with a blank where the name goes. On a contract, that means a signature line that says "For" and stops.

In a PDFShift template, one small change makes the gap impossible to miss:

```html
<div>For {{ customer|default("NO CUSTOMER") }}</div>
```

<figure style="margin:1.5rem 0">
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px">
<div><img src="/images/guides/best-docgen-sign-nocust.webp" width="680" height="190" alt="The signature line of the agreement with the word For and nothing after it" loading="lazy" style="display:block;width:100%;height:auto;border:1px solid #DBE4F2;border-radius:8px"><p style="margin:.4rem 0 0;font-size:.875rem;text-align:center">No customer in the data</p></div>
<div><img src="/images/guides/best-docgen-sign-default.webp" width="680" height="190" alt="The same signature line, now reading For NO CUSTOMER" loading="lazy" style="display:block;width:100%;height:auto;border:1px solid #DBE4F2;border-radius:8px"><p style="margin:.4rem 0 0;font-size:.875rem;text-align:center">No customer, with a default in the template</p></div>
</div>
<figcaption style="margin-top:.5rem;font-size:.875rem;color:#4C556D">The customer&#39;s signature line in two PDFs from PDFShift. Neither request had a customer name in it.</figcaption>
</figure>

That default is your safety net. The first check should live in your app: look at the fields the document can't go out without, and don't send the request if one is empty. Do that with any API on this page. Anvil, for one, answers `200` whether or not every value made it in.

## Which APIs fill an HTML template?

HTML template APIs are for developers who already build web pages, because the document is just one more web page. PDFShift, PDFMonkey and APITemplate.io fill the template for you. DocRaptor, Gotenberg and Nutrient take finished HTML, so your code puts the data in first. If your HTML is already filled in and you only want to know which API prints it well, we sent one set of test pages to seven other APIs and engines in our [PDF generation API tests](/guides/best-pdf-generation-apis/).

### PDFShift

PDFShift is the one to pick when your app makes the document and your team writes HTML. You store the template once, send the data for each document, and the PDF comes back as the response. It prints in Chromium, so you can design the document in Chrome like any other web page. You don't run that browser yourself, though. We do, and we have since 2018. Our customers give us [4.8 stars from 65 reviews](https://www.capterra.com/p/184246/PDFShift/reviews/) on Capterra.

Store the template:

```bash
curl https://api.pdfshift.io/v3/templates \
  -H "X-API-Key: $PDFSHIFT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "slug": "hire-agreement",
    "name": "Hire agreement",
    "content": "<!DOCTYPE html><html><body><h1>Agreement {{ number }}</h1><table><thead><tr><th>Item</th><th>Quantity</th></tr></thead><tbody>{% for item in items %}<tr><td>{{ item.name }}</td><td>{{ item.qty }}</td></tr>{% endfor %}</tbody></table></body></html>"
  }'
```

Then make a document from it:

```bash
curl https://api.pdfshift.io/v3/templates/hire-agreement.pdf \
  -H "X-API-Key: $PDFSHIFT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "data": {
      "number": "HA-2031",
      "items": [
        { "name": "Folding table, 180 cm", "qty": 12 },
        { "name": "Patio heater, gas", "qty": 4 }
      ]
    }
  }' \
  -o agreement.pdf
```

The tags are Jinja2, so if you've written a Flask template you already know them: `{% for %}`, `{% if %}`, and filters like `|upper` and `|length`. For money, `{{ "{:,.2f}".format(total) }}` prints 9,307.80. The two lines of CSS from our test go in the template's own stylesheet: `thead { break-inside: avoid; }` repeats the column headers on each page, and `break-inside: avoid` on the signature block keeps it whole.

Storing the template with us doesn't take it out of your repo. Treat the copy at PDFShift as a deploy target, and send the new HTML each time the file changes. If you'd rather fill the template yourself, that works too: send us the finished HTML and skip the stored one.

<figure style="margin:1.5rem 0">
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px">
<div style="border:1px solid #DBE4F2;border-radius:8px;padding:.85rem;background:#fff"><p style="margin:0;font-weight:600">Your repo</p><p style="margin:.35rem 0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.8125rem;overflow-wrap:anywhere">agreement.html</p><p style="margin:0;font-size:.875rem">A developer changes the template, and you review it like any other file.</p></div>
<div style="border:1px solid #DBE4F2;border-radius:8px;padding:.85rem;background:#fff"><p style="margin:0;font-weight:600">Your deploy</p><p style="margin:.35rem 0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.8125rem;overflow-wrap:anywhere">PUT /v3/templates/hire-agreement</p><p style="margin:0;font-size:.875rem">The new HTML replaces the old one at PDFShift.</p></div>
<div style="border:1px solid #DBE4F2;border-radius:8px;padding:.85rem;background:#fff"><p style="margin:0;font-weight:600">Your app</p><p style="margin:.35rem 0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.8125rem;overflow-wrap:anywhere">POST /v3/templates/hire-agreement.pdf</p><p style="margin:0;font-size:.875rem">It sends the data for one customer, and the PDF is the response.</p></div>
</div>
<figcaption style="margin-top:.5rem;font-size:.875rem;color:#4C556D">Where a stored template lives: the file stays in your repo, and each deploy sends the latest version to PDFShift.</figcaption>
</figure>

We charge one credit for every 5 MB, so the three-page agreement cost the same as the one-page version. You start with 50 credits a month, with no card, and the first paid plan is $9 for 500.

Contracts are full of names and addresses, so it matters where they go. Our servers are in France, and we don't keep the PDF unless you ask us to.

Your AI agent can do this too. Our [hosted MCP server](/agents/mcp/) lets it create a template and fill it in. The PDF comes back as a download link that's valid for about 2 days. In n8n, your workflow puts the data in first, and then our [n8n node](/agents/n8n/) turns the finished HTML, or a URL, into a PDF.

### PDFMonkey

PDFMonkey keeps the template, the preview and the finished documents in one app. You write HTML and CSS with Liquid tags, or use its visual builder, and it prints the result with a Chrome-based browser on European servers.

Getting the PDF usually takes a second step. The normal flow is asynchronous: you create a document, then poll for it or wait for a webhook. There's also an endpoint that waits for you, up to six minutes. Node.js and Ruby have SDKs, and it connects to Zapier, Make and n8n.

Check the limits before you choose a plan. Starter, at €5, covers 300 documents, keeps each one for a day and stops any that take longer than 30 seconds. On the free plan, templates can't load images, fonts, CSS or JavaScript from outside, so test your real template on the 30-day trial instead. If you're already on PDFMonkey and want your templates back in your repo, we've [moved a PDFMonkey invoice over](/alternatives/pdfmonkey/) step by step.

### APITemplate.io

APITemplate.io makes PDFs and images, so you could use it for a certificate and the social card that goes with it. It takes HTML, Markdown or a design from its visual editor, with Jinja2 tags such as `{{name}}`. The call waits for the file, and if you'd rather get a webhook, you need a paid plan.

Pay attention to the address you're calling, because it decides where your data goes. Singapore is the default, and you can pick Frankfurt, Virginia or Sydney instead. If your data has to stay in Europe, change that address before your first real document.

You'll probably run out of templates before you run out of documents. The free plan holds 3 and PDF Basic, at $24, holds 20. The next step up, with 180 templates and team accounts, is $89.

### DocRaptor

DocRaptor runs Prince, a print engine for books, reports and catalogs. It doesn't store or fill a template: your code builds the full HTML and sends it, and a PDF or an Excel file comes back. There are libraries for PHP, Python, Node, Ruby, Java and .NET.

A slow document needs some extra code. A normal call has 60 seconds to finish. The asynchronous one has 600, and it can call your server when the document is ready, but it doesn't call when the document fails, so your code has to check the status too.

Prince isn't a browser, so a template you built in Chrome needs checking again. When we [sent one page to both DocRaptor and PDFShift](/alternatives/docraptor/) in November, DocRaptor stacked our CSS grid into a single column. Test documents are free, unlimited and watermarked, and real ones are priced by the document, whatever their length.

### Gotenberg

Gotenberg is software you run yourself: a Docker image with Chromium for HTML and LibreOffice for Office files, free under the MIT license. You upload files, with the page named `index.html`, and it answers with a PDF. The documents stay on your own network.

The software is free, but you're the one looking after it. There's no template step and no account, so filling in the data, storing the results and locking the port down are your work. So is keeping it running. One container that's always on, with 1 GB of memory, comes to about $47 a month on Google Cloud Run in Iowa after the free tier, before anyone's time.

At PDFShift, that job is ours. The $24 plan covers 2,500 credits a month, we fill the templates, and nobody on your team gets a call about Chromium.

### Nutrient

Nutrient sells document generation as one operation among dozens, next to signing, redacting and reading documents. Its cloud API fills Word templates and turns HTML into PDF, with samples for JavaScript, Python, Java, C# and PHP.

You pay for usage, and Word costs four times as much as HTML. A thousand PDFs cost $37.50 of usage from HTML and $150 from Word. The $75 Starter plan comes with $90 of usage, so the HTML job fits, and the Word job takes another $60 from a prepaid wallet.

The $5 of free usage makes PDFs with a watermark until you add money to the wallet, so top it up before you show a sample to a customer.

## Which APIs fill a Word file?

Word template APIs are for documents whose wording belongs to people outside your team. They open the template in Word, change a clause and save it. All four APIs below can send back a finished PDF, or a Word file that someone keeps editing.

### Carbone

Carbone fills Office files, and not only Word. The template can be a Word, Excel, PowerPoint or LibreOffice file, or HTML, and the result can stay in that format or come out as a PDF, so the same data can become a PDF for the customer and a real spreadsheet for finance.

Lists take a little learning. A single value is just `{d.customer}`, but for a list you write the first row with `[i]` and the second with `[i+1]`, and Carbone repeats it. By default a render gives you an ID to fetch the file with, and adding `download=true` sends the file straight back. It has SDKs for seven languages and connects to Zapier, Make and n8n.

Watch the size of your data if you send photos along, because anything over 1 MB counts as more than one document. The free plan also makes one document at a time.

The cloud version runs in France and Germany. You can host it yourself for free too, but that edition leaves out charts, barcodes and dynamic images.

### Docmosis

Docmosis is built for steady business paperwork from Word or LibreOffice Writer: letters, quotes, policies. Tags look like `<<firstName>>`, the data goes in as JSON or XML, and the same call returns a PDF, Word or ODT file.

It charges by the page, so the length of your documents sets the price. The $49 Professional plan has about 4,000 pages a month, which is 1,000 documents if they average four pages or less. Take that average from your real files, since a four-page template can fill out to eight. Going over isn't billed, but after two months over they'll ask you to move up a plan. The 30-day trial doesn't ask for a card, and there's no free plan after it.

You can pick the US, the EU or Australia. Docmosis also sells a version for your own servers as a one-time license, from $3,795.

### Adobe Document Generation API

Adobe's API turns a tagged Word file and your JSON into a PDF or a Word file. The tags go between `{{ }}` and use JSONata, so you can add up or filter a list inside the template.

One document takes a few calls: upload the template, start a job, then ask for the result. The SDKs for Java, .NET, Node.js and Python do most of that for you. Files are processed in the US by default, and you can only switch to Europe once you've bought the API.

Adobe's price past the free tier is the part you can't plan for yet. The free tier is enough to build and test the whole thing, with no card, and a document of up to 50 pages counts as one. After 500 documents a month, the price comes from Adobe's sales team, so get that number before you build on it. We've compared the HTML side on our [Adobe PDF Services page](/alternatives/adobe-pdf-services/).

### Foxit

Foxit sells one pool of credits that pays for document generation and for its e-signature and PDF tools. You send a Word template as Base64 with your JSON, and the PDF or Word file comes back as the response.

Simple tags look like `{{name}}`. Lists go in a Word table between `{{TableStart:items}}` and `{{TableEnd:items}}`, which will look familiar if you've ever done a mail merge.

The credits are sold by the year, so you have to guess your volume twelve months ahead. At 1,000 documents a month you need 12,000. Startup, at $1,750 a year, has 5,000, so you'd end up on Business, at $4,500 for 15,000.

## Which APIs come with a drag-and-drop editor?

Drag-and-drop editors are for teams where a designer or an office manager builds the document and a developer only sends the data.

### CraftMyPDF

CraftMyPDF moves the layout out of your code and into its editor, where you build the template by dragging boxes around. Your code sends JSON and the template's ID, and gets a PDF or an image, either right away or through a webhook. Zapier, Make and Bubble are on every plan, including the free one.

As with APITemplate.io, the default address is in Singapore, so switch to Frankfurt, Virginia or Sydney if your data belongs there.

The number of templates decides your plan more than the number of documents does. Lite, at $29, has only 6, so a company with an invoice, a quote and a delivery note in two languages has already used all six. Plus has 15 for $49, and the free plan has 3. Saving files to your own storage and putting passwords on PDFs start on Professional, at $99.

### PDF Generator API

PDF Generator API is made for software companies that want their own customers to edit the templates. Its editor can sit inside your app, and each customer gets a separate workspace, so one of them can move a logo without touching anyone else's invoice. It can also turn an existing PDF into a template to start from.

On the code side, tags for nested data use two colons, like `{customer::name}`, and the result is PDF or HTML, right away or later. There are libraries for eight languages, including PHP, C#, Go and Ruby.

If every customer needs a workspace, workspaces are the limit you'll hit first: Starter, at $59 a month, has 10 of them, with 25 templates. You're less likely to run short of its 1,000 credits, since one covers five pages. After the 14-day trial, there's no free plan.

## Which APIs fill a PDF form?

PDF form APIs are for paper you're not allowed to redesign, because a government office or an insurer made it and won't take anything else.

### DocSpring

DocSpring starts from the PDF you were given. You upload it, draw fields on top and send the values. It also handles XFA, the older kind of form that some government offices still use, and it can fill HTML and Word templates if you need a cover letter with the form.

Calls wait for the PDF by default, or you can turn that off and get a webhook. You choose the US or the EU, and there are clients for Node.js, Python, Ruby, PHP and Java.

Filled forms are the expensive kind of document here: each one costs 20 credits, and a PDF from HTML costs 4. So the 200 free credits are about ten filled forms, and 1,000 forms a month need the 20,000-credit plan at $89.

Test PDFs are free, with a watermark, so try a few on your longest customer name and address. Text that's too long for its box can be cut off if the field is set to truncate.

### Anvil

Anvil puts a web form, a filled PDF and a signature in one flow, the kind you meet when you open an account or buy insurance. You upload the PDF, name its fields, and send JSON with those names. The same call returns the filled PDF.

If your list is longer than the form, Anvil can repeat the page, once you've set the fields up as a list. It can also make a PDF from HTML or Markdown, but that engine doesn't run JavaScript, so charts have to go in as images.

You can build and test your integration before you pay. Every account includes a free test mode, where you fill as many PDFs as you like with a development key, and each one comes back with a watermark. There are SDKs for C#, Java, JavaScript, Python, Ruby and TypeScript.

Real documents need a production key. The free plan covers Anvil's web app only, so to get that key you add a card or move to a paid plan. With the card, there's no monthly tier to choose. Your first 2,500 fills are free, as starter credits, and each one after that is $0.10. So once the starter credits are used up, 1,000 documents a month cost $100.

## Where should you start?

Start with one document your app creates, and build its template in HTML. Fill it at PDFShift with a normal order, then with the biggest order you have on record, then once more with the customer's name taken out. Look at the list, the total and the signature line each time, since no error will tell you when one of them is wrong. Add `"sandbox": true` to the requests while you're testing, and the PDFs are free, with a small PDFShift badge on the page. The free plan gives each PDF 30 seconds to finish. If your biggest order needs longer, ask us once you're on a paid plan, and we can raise that to as much as 15 minutes. When all three PDFs look right, take the setting out and use your [50 free credits](/register/).
