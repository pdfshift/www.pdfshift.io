---
title: "Laravel PDF Without Chrome on Your Server"
description: "Print your Blade and Tailwind views to PDF with one PDFShift driver for spatie/laravel-pdf. Your web servers and queue workers don't need Node or Chrome."
date: "2026-12-22"
dateModified: "2026-12-22"
author: "Cyril Nicodème"
---

Laravel can turn a Blade view into a PDF with its Tailwind styles intact, and you don't need Chrome on your server to do it. Keep the view you have, install the spatie/laravel-pdf package and add the PDFShift driver below. From then on `Pdf::view()` sends your HTML to our Chromium and gets the PDF back. The usual choice is between two other drivers. Dompdf installs with Composer, but in our test it left out every Tailwind 4 style. Browsershot, the package's default, keeps the styles but needs Node and Chrome on each machine that makes a PDF.

::::guide-figure{caption="Page 1 of the same Blade view, printed by the PDFShift driver and by the package's Dompdf driver. Our test, December 22, 2026."}
:::guide-page-pair{:names='["PDFShift driver", "Dompdf driver"]'}
![The invoice printed by PDFShift: a purple company name, the invoice number on the right, three shaded cards for the customer, due date and amount due, and a table with prices lined up on the right.](/images/guides/laravel-pdf-pdfshift-invoice.webp){width="1280" height="1254"}

![The invoice printed by Dompdf: plain black serif text down the left side, with no colors, no cards and the table columns pushed together.](/images/guides/laravel-pdf-dompdf-invoice.webp){width="1280" height="1254"}
:::
::::

## Laravel to PDF: which driver fits your app?

Your Laravel code barely changes from one driver to the next. You call `Pdf::view()`, and version 2 of spatie/laravel-pdf hands the printing to whichever driver you set. What changes is how much of your CSS makes it into the PDF and what you have to install. If your views use Tailwind and you don't want a browser on the server, use PDFShift.

| Driver | What your server needs | Flexbox and grid |
|---|---|---|
| **PDFShift (the class below)** | **An API key** | **Yes** |
| Browsershot, the default | Node.js, Puppeteer and Chrome | Yes |
| Chrome | Chrome or Chromium 65 or newer | Yes |
| Gotenberg | A Gotenberg server you run | Yes |
| Cloudflare | A Cloudflare account ID and API token | Yes |
| WeasyPrint | The WeasyPrint program | Yes, through its own layout engine |
| Dompdf | One more Composer package | No |

With Browsershot, you're the one looking after a browser. Every web server and queue worker that prints needs [Node 22](https://spatie.be/docs/browsershot/v5/requirements) or newer, Puppeteer 23 or newer and a Chrome that matches, and all three versions have to stay compatible. One Laravel developer [put it this way on Reddit](https://www.reddit.com/r/laravel/comments/1qa6hgh/): "it feels so easy for the puppeteer version to get out of sync with the underlying headless chrome version." With PDFShift, that's our job. We've been running Chromium for other people's PDFs since 2018. You have no version to match and no browser in your deploy.

Dompdf reads CSS 2.1 and some newer properties, so your layout has to be built with tables or floats. A view you styled with Tailwind would need a second version just for the PDF, and then you have two layouts to keep in sync. PDFShift prints the classes you already use, so there's only ever one layout.

PDFShift can also do more with your document than Cloudflare, the other driver on this list that runs the browser for you. Adding a `watermark` takes one more key in the array our class sends. For health records, add `is_hipaa` the same way and sign our [Business Associate Agreement (BAA)](/legal/hipaa/). Cloudflare's docs for its PDF endpoint list neither option. We're also a French company with servers in France, and we don't store your documents by default, so you have a good answer when a customer asks where their invoices go. There's more in our page on [PDFShift and Cloudflare Browser Rendering](/alternatives/cloudflare/).

## Add the PDFShift driver to Laravel PDF

You need PHP 8.2 or newer and Laravel 11, 12 or 13. We ran everything below on Laravel 13 with version 2.14 of the package.

1\. Install the package:

```bash
composer require spatie/laravel-pdf
```

2\. [Create a free PDFShift account](/register/) and put your API key in `.env`, along with the driver's name:

```
PDFSHIFT_API_KEY=your_api_key
LARAVEL_PDF_DRIVER=pdfshift
```

3\. Read the key in `config/services.php`:

```php
'pdfshift' => [
    'key' => env('PDFSHIFT_API_KEY'),
],
```

4\. Save the driver as `app/Pdf/PdfShiftDriver.php`:

```php
<?php

namespace App\Pdf;

use Illuminate\Support\Facades\Http;
use Spatie\LaravelPdf\Drivers\PdfDriver;
use Spatie\LaravelPdf\PdfOptions;

class PdfShiftDriver implements PdfDriver
{
    public function generatePdf(string $html, ?string $headerHtml, ?string $footerHtml, PdfOptions $options): string
    {
        $paper = $options->paperSize;
        $margins = $options->margins;
        $unit = $margins['unit'] ?? 'mm';

        return Http::withHeaders(['X-API-Key' => config('services.pdfshift.key')])
            ->timeout(55)
            ->post('https://api.pdfshift.io/v3/convert/pdf', array_filter([
                'source' => $html,
                'use_print' => true,
                'sandbox' => app()->isLocal(),
                'format' => $paper
                    ? "{$paper['width']}{$paper['unit']}x{$paper['height']}{$paper['unit']}"
                    : ucfirst($options->format ?? 'A4'),
                'landscape' => $options->orientation === 'Landscape',
                'margin' => $margins ? [
                    'top' => $margins['top'].$unit,
                    'right' => $margins['right'].$unit,
                    'bottom' => $margins['bottom'].$unit,
                    'left' => $margins['left'].$unit,
                ] : null,
                'pages' => $options->pageRanges,
                'zoom' => $options->scale,
                'header' => $this->band($headerHtml),
                'footer' => $this->band($footerHtml),
            ]))
            ->throw()
            ->body();
    }

    public function savePdf(string $html, ?string $headerHtml, ?string $footerHtml, PdfOptions $options, string $path): void
    {
        file_put_contents($path, $this->generatePdf($html, $headerHtml, $footerHtml, $options));
    }

    // @pageNumber and @totalPages print empty spans. PDFShift fills {{page}} and {{total}}.
    private function band(?string $html): ?array
    {
        return $html ? ['source' => str_replace(
            ['<span class="pageNumber"></span>', '<span class="totalPages"></span>'],
            ['{{page}}', '{{total}}'],
            $html,
        )] : null;
    }
}
```

5\. Register it in your `AppServiceProvider`:

```php
use App\Pdf\PdfShiftDriver;
use Spatie\LaravelPdf\Drivers\PdfDriver;

public function register(): void
{
    $this->app->singleton('laravel-pdf.driver.pdfshift', PdfShiftDriver::class);
    $this->app->singleton(PdfDriver::class, PdfShiftDriver::class);
}
```

Keep both lines, because a PDF you queue finds its driver in a different way from one you download or save right away. For a queued PDF, the package takes the name `pdfshift` from `LARAVEL_PDF_DRIVER` in your `.env`, and the first line ties that name to our class. For all the others, the second line makes our class the default. You can't skip it, because for those PDFs the package only recognizes the names of its own six drivers, and `pdfshift` isn't one of them.

If PDFShift refuses a request, `throw()` turns the answer into a Laravel `RequestException` with our message in it. A mistyped key gives you a 401 with "The provided API Key was not found."

The array in the class is where you add any other option from our [API reference](https://docs.pdfshift.io/api-reference/convert-to-pdf). If your view draws a chart with JavaScript, for instance, add `wait_for` with the name of a function that returns true once the chart is done, and PDFShift holds the page until then, for up to 30 seconds. Use it instead of the package's `waitUntilReady()`, which only works with some of the package's own drivers.

### Test it without using credits

While your app runs with `APP_ENV=local`, the `sandbox` line asks PDFShift for test conversions. They don't use credits, they carry a watermark, and you can make 10 of them a minute. In production the line does nothing, so your customers get clean PDFs.

In your automated tests, call `Pdf::fake()` first and no request leaves your machine, so your CI doesn't need an API key. `Pdf::assertRespondedWithPdf()` then checks the PDF your route sent back, including its file name.

## Laravel PDF example: a Tailwind invoice in Blade

The invoice in the picture at the top is one Blade view, saved as `invoice.blade.php` in `resources/views/pdf`:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>Invoice {{ $invoice['number'] }}</title>
    <style>{!! Vite::content('resources/css/app.css') !!}</style>
</head>
<body class="font-sans text-sm text-slate-800">
    <header class="flex items-start justify-between border-b-4 border-indigo-600 pb-6">
        <div>
            <p class="text-xl font-bold text-indigo-700">Northwind Studio</p>
            <p class="text-slate-500">12 Rue des Lices, 35000 Rennes</p>
        </div>
        <div class="text-right">
            <p class="text-2xl font-bold">Invoice {{ $invoice['number'] }}</p>
            <p class="text-slate-500">Issued {{ $invoice['date'] }}</p>
        </div>
    </header>

    <section class="my-6 grid grid-cols-3 gap-4">
        @foreach ($invoice['summary'] as $label => $value)
            <div class="rounded-lg bg-indigo-50 p-4">
                <p class="text-xs text-slate-500">{{ $label }}</p>
                <p class="text-lg font-semibold">{{ $value }}</p>
            </div>
        @endforeach
    </section>

    <table class="w-full">
        <thead class="border-b-2 border-slate-300 text-left">
            <tr><th class="py-2">Item</th><th class="py-2 text-right">Qty</th><th class="py-2 text-right">Price</th><th class="py-2 text-right">Amount</th></tr>
        </thead>
        <tbody>
            @foreach ($invoice['lines'] as $line)
                <tr class="break-inside-avoid border-b border-slate-200">
                    <td class="py-2">{{ $line['item'] }}</td>
                    <td class="py-2 text-right">{{ $line['qty'] }}</td>
                    <td class="py-2 text-right">${{ number_format($line['price'], 2) }}</td>
                    <td class="py-2 text-right">${{ number_format($line['qty'] * $line['price'], 2) }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <div class="mt-6 ml-auto w-64 break-inside-avoid">
        @foreach ($invoice['totals'] as $label => $value)
            <div class="flex justify-between py-1 last:border-t-2 last:border-indigo-600 last:font-bold">
                <span>{{ $label }}</span><span>{{ $value }}</span>
            </div>
        @endforeach
    </div>
</body>
</html>
```

The `<style>` line puts your compiled Tailwind file inside the HTML, so run `npm run build` first, on your machine or in your deploy. The `break-inside-avoid` classes keep a table row or the totals from splitting across two pages.

The footer is its own small view, `footer.blade.php`, in the same folder. It prints outside the page's stylesheet, so its styles go inline:

```html
<div style="width: 100%; padding: 0 15mm; font-size: 10px; color: #64748b; display: flex; justify-content: space-between;">
    <span>Northwind Studio</span>
    <span>Page @pageNumber of @totalPages</span>
</div>
```

Then one route or controller puts them together:

```php
use Spatie\LaravelPdf\Facades\Pdf;

return Pdf::view('pdf.invoice', ['invoice' => $invoice])
    ->footerView('pdf.footer')
    ->format('a4')
    ->margins(15, 15, 20, 15)
    ->download('invoice-1042.pdf');
```

With 28 items, the invoice runs to a second page, and `@pageNumber` and `@totalPages` fill in the footer on both:

::guide-figure{caption="Page 2 of the invoice, from the PDFShift driver. Our test, December 22, 2026."}
<div style="display:flex;gap:4px;max-width:600px;margin:0 auto;font-size:14px;line-height:20px;color:#0A0C3D"><div style="flex:none;width:64%"><img src="/images/guides/laravel-pdf-page-2.webp" width="1000" height="1414" alt="Page 2 of the invoice PDF. The table header with Item, Qty, Price and Amount is at the top again, followed by the last 8 items, then the subtotal, tax and total due in one block on the right. The footer reads Northwind Studio on the left and Page 2 of 2 on the right." style="display:block;width:100%;height:auto;margin:0;border:1px solid #DBE4F2;background:#FFFFFF"></div><div style="position:relative;flex:1"><div style="position:absolute;top:4.6%;left:0;right:0;display:flex;align-items:flex-start;gap:8px"><span style="flex:none;width:18px;height:1px;background:#6C47FF;margin-top:10px"></span><span>The header row prints again</span></div><div style="position:absolute;top:36%;left:0;right:0;display:flex;align-items:flex-start;gap:8px"><span style="flex:none;width:18px;height:1px;background:#6C47FF;margin-top:10px"></span><span>The totals stay together</span></div><div style="position:absolute;bottom:2.5%;left:0;right:0;display:flex;align-items:flex-end;gap:8px"><span style="flex:none;width:18px;height:1px;background:#6C47FF;margin-bottom:10px"></span><span>The footer counts the pages</span></div></div></div>
::

The header row prints again on page 2 because the class sets `use_print`, which prints the page with its print styles. The package's own layout calls work through our driver too. Put `@pageBreak` in the view to start a new page, say before the terms and conditions. `landscape()` turns a wide report on its side, and `paperSize(100, 150)`, in millimeters, prints a shipping label. For numbering and long tables, see our guide to [invoice PDFs from HTML](/guides/invoice-pdf-from-html/).

## Download, save or queue your Laravel PDF

`download()` sends the PDF to the visitor. To keep a copy instead, name one of your disks and a path:

```php
Pdf::view('pdf.invoice', ['invoice' => $invoice])
    ->format('a4')
    ->disk('s3')
    ->save('invoices/1042.pdf');
```

The invoice above took about 2.1 seconds through PDFShift, network trip included. For a month-end batch, or anytime a visitor shouldn't wait that long for a page, queue it by changing the last call:

```php
Pdf::view('pdf.invoice', ['invoice' => $invoice])
    ->format('a4')
    ->disk('s3')
    ->saveQueued('invoices/1042.pdf');
```

The package renders the Blade view right away and leaves the PDF to a queue worker. That worker runs the same PHP as the rest of your app, so there's no Chrome to add to it. Our class gives up after 55 seconds because a Laravel worker stops a job after 60 by default. PDFShift has a limit of its own. It's 30 seconds on the free plan, and paid plans can go up to 15 minutes on request. For a document that needs more than 55 seconds, use a paid plan and raise both of the Laravel numbers. If the worker's limit goes past 90 seconds, raise `retry_after` in `config/queue.php` above it too, or Laravel can run the same job twice.

To email the invoice, return it from the `attachments()` method of your Mailable:

```php
public function attachments(): array
{
    return [
        Pdf::view('pdf.invoice', ['invoice' => $this->invoice])
            ->format('a4')
            ->name('invoice-1042.pdf')
            ->toMailAttachment(),
    ];
}
```

Queue the Mailable and the PDF gets made on the worker too, so your visitor doesn't wait for it.

## Images or styles missing from your Laravel PDF

When a logo shows in your browser but not in your Laravel PDF, look at its address first. PDFShift opens your HTML from our servers, so it can't load a file from `http://localhost`. In our test, `asset('logo.png')` printed the browser's broken-image icon while the app ran locally.

Put the file inside the HTML and it prints from anywhere. For images, the package has a Blade directive:

```html
@inlinedImage(public_path('logo.png'))
```

Leave a space between a word and the `@`, or Blade prints it as text. For CSS, use the `Vite::content()` line from the invoice above instead of `@vite`, which links to the file. Once your app is online, public URLs work as well.

Your brand font needs the same treatment. When the font file can't load, the text still prints, only in a fallback font, so the problem is easy to miss. Keep a copy of the font in `resources/fonts` and write it into the view's `<style>`:

```html
<style>
    @font-face {
        font-family: 'Instrument Sans';
        src: url('data:font/woff2;base64,{{ base64_encode(file_get_contents(resource_path('fonts/instrument-sans.woff2'))) }}');
    }
</style>
```

## Moving from laravel-dompdf

Moving from barryvdh/laravel-dompdf takes a new import and two new method names. Your Blade views stay where they are:

```php
// Before
use Barryvdh\DomPDF\Facade\Pdf;

return Pdf::loadView('pdf.invoice', $data)->setPaper('a4')->download('invoice.pdf');

// After
use Spatie\LaravelPdf\Facades\Pdf;

return Pdf::view('pdf.invoice', $data)->format('a4')->download('invoice.pdf');
```

Both packages can live in the same app, so move one document at a time. Start with the one whose layout gives you the most trouble, and rebuild it with the flexbox and grid classes you use elsewhere.

If you have a PHP app without Laravel, our [PHP guide](/guides/html-to-pdf-php/) makes the same request with curl.

A PDF up to 5 MB costs one credit, and a free account comes with 50 credits a month, no card needed. [Get your API key](/register/) and print the view you already have.
