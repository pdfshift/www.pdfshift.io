---
title: "HTML to PDF in Ruby on Rails: Replace wicked_pdf"
description: "Your wicked_pdf views are already HTML, so send them to the PDFShift API, or run Chromium from Ruby with Ferrum. We tested both on a 45-row invoice."
date: "2026-12-14"
dateModified: "2026-12-14"
author: "Cyril Nicodème"
faq:
  - question: "Can I make PDFs from Rails for free?"
    answer: "Grover, Ferrum and Prawn are free gems, so with those you pay only for the servers that run them. PDFShift works without a key for tests, with a small watermark, and a free account gives you 50 credits a month with no watermark and no card."
  - question: "How do you attach the PDF to a record with Active Storage?"
    answer: "Attach the bytes as an IO: invoice.pdf_file.attach(io: StringIO.new(pdf), filename: \"invoice.pdf\", content_type: \"application/pdf\"). The pdf string is what PDFShift's response body or Ferrum's page.pdf(encoding: :binary) returns."
  - question: "How do you make many PDFs from a background job?"
    answer: "Queue one Active Job per document so web requests never wait on a render. With PDFShift, add a webhook URL to the request: the API answers right away and POSTs a link to the finished PDF to your app when it's done."
---

If you use wicked_pdf to generate PDFs in Rails, you can leave it without rewriting your views: render your existing ERB view to a string and pass it to the PDFShift API, which will render it in Chromium on our servers, so you don't need to run anything new on yours. wicked_pdf has [90 million downloads](https://rubygems.org/gems/wicked_pdf), but the wkhtmltopdf engine that it uses has stopped getting updates: the GitHub repo is archived, and its [status page](https://wkhtmltopdf.org/status.html) mentions that the WebKit version it includes hasn't been updated since 2012. Below are a controller that sends your view to PDFShift and a table of wicked_pdf options with their PDFShift equivalents. If you'd rather run Chromium yourself, two gems do that from Ruby, Grover and Ferrum: the table covers Ferrum's options too, and we explain why we'd recommend it over Grover.

## How do you generate a PDF in Rails without wicked_pdf?

A typical wicked_pdf action looks like this, with a `show.pdf.erb` view and a `pdf.pdf.erb` layout:

```ruby
def show
  respond_to do |format|
    format.html
    format.pdf do
      render pdf: "invoice", layout: "pdf"
    end
  end
end
```

Here's the equivalent action using PDFShift. You use the same view and layout, but you call `render_to_string` to get the HTML. You send the HTML in a single POST request, and use `send_data` to send the PDF back to the browser.

```ruby
require "net/http"

def show
  @invoice = Invoice.find(params[:id])

  respond_to do |format|
    format.html
    format.pdf do
      html = render_to_string(template: "invoices/show", layout: "pdf", formats: [:pdf])

      uri = URI("https://api.pdfshift.io/v3/convert/pdf")
      request = Net::HTTP::Post.new(uri, "Content-Type" => "application/json",
                                         "X-API-Key" => Rails.application.credentials.pdfshift_api_key)
      request.body = { source: html, format: "A4", use_print: true }.to_json
      response = Net::HTTP.start(uri.host, uri.port, use_ssl: true) { |http| http.request(request) }
      raise "PDFShift error #{response.code}: #{response.body}" unless response.is_a?(Net::HTTPSuccess)

      send_data response.body, filename: "invoice-#{@invoice.number}.pdf",
                               type: "application/pdf", disposition: "inline"
    end
  end
end
```

`source` is the HTML, `format` is the page size, and `use_print` applies your print styles. If you're already using Faraday or HTTParty, the same request with those and other libraries is in [our Ruby guides](/guides/ruby/).

We tested this action using Rails 8.1's ActionPack and an invoice of ours with 45 rows, and it returned a 38 KB, two-page PDF served inline. The page break left all the rows intact, and the table header was repeated on page 2, because that's what the invoice's CSS specifies.

::guide-figure{caption="The PDFShift conversion of our invoice, at the end of page 1 and the start of page 2. December 14, 2026."}
<div style="display:grid;gap:12px">
<div style="background:#FFFFFF;border:1px solid #DBE4F2;border-radius:8px;overflow:hidden"><p style="margin:0;padding:.5rem .75rem;font-size:.875rem;font-weight:600;color:#0A0C3D;border-bottom:1px solid #DBE4F2">Bottom of page 1</p><img src="/images/guides/html-to-pdf-ruby-page1-bottom.webp" width="1191" height="356" alt="The last rows of page 1, from QA testing to Analytics setup, each row whole." style="display:block;width:100%;height:auto;margin:0;border-radius:0"></div>
<div style="background:#FFFFFF;border:1px solid #DBE4F2;border-radius:8px;overflow:hidden"><p style="margin:0;padding:.5rem .75rem;font-size:.875rem;font-weight:600;color:#0A0C3D;border-bottom:1px solid #DBE4F2">Top of page 2</p><img src="/images/guides/html-to-pdf-ruby-page2-top.webp" width="1191" height="392" alt="The top of page 2: the gray Description, Qty, Unit price and Amount header row again, then Backup configuration and the rows after it." style="display:block;width:100%;height:auto;margin:0;border-radius:0"></div>
</div>
::

You do have to change one thing in the `pdf.pdf.erb` layout. wicked_pdf layouts use helpers like `wicked_pdf_stylesheet_link_tag` to include CSS and images, which point wkhtmltopdf to files on your disk. Since PDFShift runs on our servers, those files aren't available to us. Instead, you can add the CSS in a `<style>` tag in the layout, or reference it and your images by `https://` URLs that we can load. In our invoice's CSS, the `tr { break-inside: avoid; }` and `thead { display: table-header-group; }` rules are what kept the rows whole and repeated the header on page 2. We have more details in [our page breaks guide](/guides/html-to-pdf-page-breaks/).

## Which wicked_pdf options map to PDFShift and Ferrum?

Most of wicked_pdf's `render pdf:` options have a direct equivalent in PDFShift and Ferrum, and the [API reference](https://docs.pdfshift.io/) covers the rest of PDFShift's options. On PDFShift, they are keys in the JSON body, and on Ferrum, they are keyword arguments to `page.pdf` which it passes to Chrome:

| wicked_pdf | PDFShift API | Ferrum `page.pdf` |
|---|---|---|
| `page_size: "A4"` | `format: "A4"` | `format: :A4` |
| `orientation: "Landscape"` | `landscape: true` | `landscape: true` |
| `margin: { top: 20 }` (millimeters) | `margin: { top: "20mm" }` | `margin_top: 0.8` (inches) |
| `header: { html: { template: "invoices/header" } }` | `header: { source: render_to_string(...), height: "12mm" }` | `display_header_footer: true, header_template: render_to_string(...)` |
| `footer: { html: { template: "invoices/footer" } }` | `footer: { source: ..., height: ... }` | `footer_template: ...` |

On PDFShift, `print_media_type: true` becomes `use_print: true`, and `javascript_delay: 1000` becomes `delay: 1000`, which is in milliseconds and can go up to 10 seconds. On both, `disposition: "attachment"` goes to `send_data` instead, like in the controller above.

Headers and footers work on both. In our test, the PDFShift header with `{{page}}` and `{{total}}` showed "page 1 of 2" and "page 2 of 2", and Ferrum's `header_template` and `footer_template` printed on both pages as well. On PDFShift, your page's CSS doesn't apply to the header or footer, so style them in their own HTML.

## Should you use Grover or Ferrum to run Chromium from Ruby?

If you'd rather run Chromium from Ruby yourself, use Ferrum. Both Grover and Ferrum print using Chromium, and the PDFs they produced in our test were the same size to the byte, 185,456 bytes, with the same content (all rows whole and header repeated). The difference is in how they run Chromium.

Grover uses Puppeteer, so you need Node and an `npm install puppeteer` (33 MB of packages in our install) on every server, alongside your Gemfile. We made two `Grover.new(html, format: "A4").to_pdf` calls in our test, and they took 1.3 to 1.5 seconds each, because each call starts a browser. Ferrum controls Chrome over the DevTools protocol directly from Ruby, without Node. You can start a browser once and reuse it, where each PDF is a new page in it:

```ruby
require "ferrum"

browser = Ferrum::Browser.new
page = browser.create_page
page.content = html
pdf = page.pdf(format: :A4, print_background: true, encoding: :binary)
page.close
```

The first PDF took 0.29 seconds, which includes starting the browser. The second, in the same browser, took 18 milliseconds. If you want to use Ferrum with Rails views, look at the ferrum_pdf gem, which the README of Prawn (the PDF gem covered below) mentions.

::::guide-figure{caption="Two PDFs in a row from the same invoice HTML, same Mac and same Chromium (Chrome for Testing 159). One run each, December 14, 2026."}
:::guide-bar-chart
---
title: Seconds to make each PDF
label: "Seconds to make each PDF. Ferrum: first PDF 0.289 s including the browser launch, second PDF 0.018 s in the same browser. Grover: first PDF 1.539 s, second PDF 1.325 s, each call starting a browser."
max: 1.6
unit: s
rows:
  - name: Ferrum, first PDF
    base: 0.289
    barLabel: 0.289 s
    note: Includes starting the browser.
  - name: Ferrum, second PDF
    base: 0.018
    barLabel: 0.018 s
    note: A new page in the browser that's already running.
  - name: Grover, first PDF
    base: 1.539
    barLabel: 1.539 s
    note: Starts a browser for the call.
  - name: Grover, second PDF
    base: 1.325
    barLabel: 1.325 s
    note: Starts a browser again.
---
:::
::::

We tested with Ruby 3.4.13 on an Apple Silicon Mac, grover 2.0.1 with puppeteer 26.1.0, ferrum 1.0.0, Chrome for Testing 159 headless. PDFShift calls used Chromium 142.

With either one, you're responsible for running Chromium in your app. That means shipping it with every deploy (the headless version we used was 206 MB on disk) and, if you use Ferrum, managing a browser process, restarting it if it crashes or grows too big, and managing how many pages it processes at once (the largest process in our run was using about 160 MB). When you call PDFShift, like the controller at the top of this page does, we do that for you. You give us HTML and we run Chromium, and we've been doing this since 2018. If you'd rather manage it yourself from Node, see the [Puppeteer in production guide](/guides/puppeteer-pdf-in-production/).

## When is Prawn better than HTML for a Ruby PDF?

Prawn is better if you want to generate the PDF in code instead of HTML. It's not an HTML-to-PDF converter, as [the README](https://github.com/prawnpdf/prawn) says: "One thing Prawn is not, and will never be, is an HTML to PDF generator." You define the content of each line and table cell in Ruby:

```ruby
require "prawn"
require "prawn/table"

Prawn::Document.generate("invoice.pdf", page_size: "A4") do |pdf|
  pdf.text "Invoice INV-2026-014", size: 14, style: :bold
  pdf.table([["Description", "Qty", "Unit price", "Amount"]] + rows, header: true)
end
```

It worked well for our invoice. It took 39 lines of code and 0.06 seconds to create the 35 KB PDF, and `header: true` repeated the header row on page 2. Tables are where Prawn is weaker, as they're provided by prawn-table, another gem that had its last release in 2015, and that [the Prawn maintainers say](https://github.com/prawnpdf/prawn-table) they don't actively maintain.

Prawn is a good choice for a PDF you generate based on data, like a receipt or a label, that never had an HTML view. But if your PDF is already an ERB template styled in HTML and CSS, using Prawn would mean maintaining a duplicate version of it in Ruby and making any changes twice. You're better off sticking with the view and [creating a free account](/register/) to use it with the PDFShift controller above.

## Frequently asked questions

### Can I make PDFs from Rails for free?

Grover, Ferrum and Prawn are all free to use. So with those, the only thing you're paying for is the servers running them. PDFShift works without an API key, for testing, and adds a small watermark. If you sign up for a free account, you'll get 50 credits per month, without a watermark and without a card.

### How do you attach the PDF to a record with Active Storage?

You can attach the PDF bytes as an IO: `invoice.pdf_file.attach(io: StringIO.new(pdf), filename: "invoice.pdf", content_type: "application/pdf")`. The `pdf` string is what you get from PDFShift's response body or Ferrum's `page.pdf(encoding: :binary)`.

### How do you make many PDFs from a background job?

You can put a separate Active Job in the queue for each document, so that web requests don't have to wait for a PDF render. If you're using PDFShift, you can add a `webhook` URL to your request. That way, the API will respond immediately, and send a link to the finished PDF to your app via a POST request when it's done. [Our batch and webhooks guide](/guides/batch-pdf-generation-webhooks/) explains the receiving side of that.
