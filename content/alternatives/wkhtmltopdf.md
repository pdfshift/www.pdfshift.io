---
title: "wkhtmltopdf alternative: keep your HTML, change the call"
description: "wkhtmltopdf is archived. Move to PDFShift without rewriting templates: your flags as JSON fields, with code for Snappy, pdfkit, wicked_pdf and Rotativa."
date: "2026-12-09"
dateModified: "2026-12-09"
author: "Cyril Nicodème"
faq:
  - question: "Is wkhtmltopdf safe to use?"
    answer: "Not with HTML you don't fully control. Its own status page says: \"Do not use wkhtmltopdf with any untrusted HTML – be sure to sanitize any user-supplied HTML/JS, otherwise it can lead to complete takeover of the server it is running on!\" Moving to PDFShift takes the renderer off your servers entirely."
  - question: "Is there a drop-in replacement for wkhtmltopdf?"
    answer: "Close to one. With PDFShift your templates stay as they are, your flags become JSON fields, and the switch is a short list: rewrite the call, swap [page] and [topage] for {{page}} and {{total}}, set your margins and a delay, and delete the subst() script if your header has one."
---

PDFShift replaces wkhtmltopdf without touching your templates. You keep your HTML, put nearly every setting you pass in flags today into [one JSON request](/pdf-generator-api/), and get the PDF back from Chromium 142 or newer, grid and flexbox included. wkhtmltopdf won't ever add them, because its repository has been read-only since January 2023.

## wkhtmltopdf is no longer maintained

wkhtmltopdf's GitHub repository was [archived on January 2, 2023](https://github.com/wkhtmltopdf/wkhtmltopdf), so nothing in it changes again. The engine stopped moving long before that, as the project's own [status page](https://wkhtmltopdf.org/status.html) says: "Qt 4 (which wkhtmltopdf uses) hasn’t been supported since 2015, the WebKit in it hasn’t been updated since 2012." The issues asking for CSS grid (#3661, #4649) and working flexbox (#4921, #5016) are still open, and now they'll stay that way.

The security hole stays too. [CVE-2022-35583](https://nvd.nist.gov/vuln/detail/CVE-2022-35583) is a server-side request forgery in 0.12.6, rated 9.8 out of 10, and nobody will patch it.

Even installing it is getting harder. A Laracasts user finds it ["more and more difficult to find builds"](https://laracasts.com/discuss/channels/laravel/alternatives-to-wkhtmltopdf), and the last packaged build, 0.12.6.1-3, came out in May 2023.

<div role="img" aria-label="Timeline of wkhtmltopdf: its WebKit last updated in 2012, Qt 4 unsupported since 2015, CVE-2022-35583 published August 22, 2022, last push November 22, 2022, repository archived January 2, 2023, last packaged build May 22, 2023, and the grid and flexbox issues still open today." style="margin:24px 0;padding:20px 24px;border:1px solid #DBE4F2;border-radius:12px;background:#FFFFFF">
<div style="font-weight:600;color:#0A0C3D;margin-bottom:16px">wkhtmltopdf since its engine stopped moving</div>
<ol style="list-style:none;margin:0 0 0 6px;padding:0;border-left:2px solid #DBE4F2">
<li style="position:relative;margin:0 0 16px;padding-left:22px"><span style="position:absolute;left:-7px;top:5px;width:12px;height:12px;border-radius:50%;background:#4C556D"></span><strong style="display:block;color:#0A0C3D">2012</strong><span style="color:#0A0C3D">The last update to the WebKit engine inside it</span></li>
<li style="position:relative;margin:0 0 16px;padding-left:22px"><span style="position:absolute;left:-7px;top:5px;width:12px;height:12px;border-radius:50%;background:#4C556D"></span><strong style="display:block;color:#0A0C3D">2015</strong><span style="color:#0A0C3D">Qt 4, the toolkit it runs on, loses support</span></li>
<li style="position:relative;margin:0 0 16px;padding-left:22px"><span style="position:absolute;left:-7px;top:5px;width:12px;height:12px;border-radius:50%;background:#4C556D"></span><strong style="display:block;color:#0A0C3D">August 22, 2022</strong><span style="color:#0A0C3D">CVE-2022-35583 is published: a server-side request forgery in 0.12.6, rated 9.8 out of 10</span></li>
<li style="position:relative;margin:0 0 16px;padding-left:22px"><span style="position:absolute;left:-7px;top:5px;width:12px;height:12px;border-radius:50%;background:#4C556D"></span><strong style="display:block;color:#0A0C3D">November 22, 2022</strong><span style="color:#0A0C3D">The last change is pushed to the repository</span></li>
<li style="position:relative;margin:0 0 16px;padding-left:22px"><span style="position:absolute;left:-7px;top:5px;width:12px;height:12px;border-radius:50%;background:#4C556D"></span><strong style="display:block;color:#0A0C3D">January 2, 2023</strong><span style="color:#0A0C3D">The repository is archived and becomes read-only</span></li>
<li style="position:relative;margin:0 0 16px;padding-left:22px"><span style="position:absolute;left:-7px;top:5px;width:12px;height:12px;border-radius:50%;background:#4C556D"></span><strong style="display:block;color:#0A0C3D">May 22, 2023</strong><span style="color:#0A0C3D">The last packaged build, 0.12.6.1-3</span></li>
<li style="position:relative;margin:0;padding-left:22px"><span style="position:absolute;left:-7px;top:5px;width:12px;height:12px;border-radius:50%;background:#6C47FF"></span><strong style="display:block;color:#0A0C3D">Today</strong><span style="color:#0A0C3D">The CSS grid and flexbox issues are still open</span></li>
</ol>
</div>

## Your wkhtmltopdf call, rewritten

However you call wkhtmltopdf (CLI, Snappy, pdfkit, wicked_pdf, Rotativa), you're passing it its flags. So the move looks the same in every stack: you take the values out of the flags and put them in one JSON body. Below, the same job runs in five stacks. It prints on Letter paper with 20 mm top and bottom margins, a centered "Page [page] of [topage]" footer from `--footer-center`, print CSS, and a 500 ms wait for JavaScript. Here's the body PDFShift gets for it:

```json
{
  "source": "<!DOCTYPE html><html>...</html>",
  "format": "Letter",
  "margin": {"top": "20mm", "bottom": "20mm"},
  "footer": {
    "source": "<div style=\"font-size:10px;text-align:center;width:100%\">Page {{page}} of {{total}}</div>",
    "height": "20mm"
  },
  "use_print": true,
  "delay": 500
}
```

Send it to `POST https://api.pdfshift.io/v3/convert/pdf` with your key in the `X-API-Key` header, and the response body is the PDF. `source` takes the full HTML document you render today, or a URL.

### The command line

```bash
# Before
wkhtmltopdf --page-size Letter --margin-top 20mm --margin-bottom 20mm \
  --footer-center "Page [page] of [topage]" --print-media-type \
  --javascript-delay 500 report.html report.pdf

# After: jq reads report.html into the JSON body, curl sends it
jq -n --rawfile html report.html '{source: $html, format: "Letter",
  margin: {top: "20mm", bottom: "20mm"},
  footer: {source: "<div style=\"font-size:10px;text-align:center;width:100%\">Page {{page}} of {{total}}</div>", height: "20mm"},
  use_print: true, delay: 500}' |
curl https://api.pdfshift.io/v3/convert/pdf \
  -H "X-API-Key: $PDFSHIFT_API_KEY" -H "Content-Type: application/json" \
  --data-binary @- -o report.pdf
```

### Laravel, with laravel-snappy

```php
// Before
$pdf = PDF::loadView('reports.quarterly', $data)
    ->setPaper('letter')
    ->setOption('margin-top', '20mm')
    ->setOption('margin-bottom', '20mm')
    ->setOption('footer-center', 'Page [page] of [topage]')
    ->setOption('print-media-type', true)
    ->setOption('javascript-delay', 500);

// After
$pdf = Http::withHeaders(['X-API-Key' => config('services.pdfshift.key')])
    ->post('https://api.pdfshift.io/v3/convert/pdf', [
        'source' => view('reports.quarterly', $data)->render(),
        'format' => 'Letter',
        'margin' => ['top' => '20mm', 'bottom' => '20mm'],
        'footer' => [
            'source' => '<div style="font-size:10px;text-align:center;width:100%">Page {{page}} of {{total}}</div>',
            'height' => '20mm',
        ],
        'use_print' => true,
        'delay' => 500,
    ])
    ->throw()
    ->body();
```

Your Blade view doesn't change. If you'd rather call `Pdf::view()` and queue your PDFs, add [our driver for spatie/laravel-pdf](/guides/laravel-pdf/). More on calling PDFShift from PHP is in our [HTML to PDF in PHP guide](/guides/html-to-pdf-php/).

### Python, with pdfkit

```python
# Before
import pdfkit

pdfkit.from_file('report.html', 'report.pdf', options={
    'page-size': 'Letter',
    'margin-top': '20mm',
    'margin-bottom': '20mm',
    'footer-center': 'Page [page] of [topage]',
    'print-media-type': None,
    'javascript-delay': '500',
})

# After
import os
import requests

with open('report.html') as f:
    html = f.read()

r = requests.post('https://api.pdfshift.io/v3/convert/pdf',
    headers={'X-API-Key': os.environ['PDFSHIFT_API_KEY']},
    json={
        'source': html,
        'format': 'Letter',
        'margin': {'top': '20mm', 'bottom': '20mm'},
        'footer': {
            'source': '<div style="font-size:10px;text-align:center;width:100%">Page {{page}} of {{total}}</div>',
            'height': '20mm',
        },
        'use_print': True,
        'delay': 500,
    })
r.raise_for_status()
with open('report.pdf', 'wb') as f:
    f.write(r.content)
```

### Rails, with wicked_pdf or the pdfkit gem

```ruby
# Before: wicked_pdf
render pdf: 'report',
       page_size: 'Letter',
       margin: { top: 20, bottom: 20 },
       footer: { center: 'Page [page] of [topage]' },
       print_media_type: true,
       javascript_delay: 500

# Before: the pdfkit gem
PDFKit.new(html, page_size: 'Letter', margin_top: '20mm', margin_bottom: '20mm',
  footer_center: 'Page [page] of [topage]', print_media_type: true, javascript_delay: 500)

# After
require 'net/http'
require 'json'

html = render_to_string(template: 'reports/show')
res = Net::HTTP.post(URI('https://api.pdfshift.io/v3/convert/pdf'), {
  source: html,
  format: 'Letter',
  margin: { top: '20mm', bottom: '20mm' },
  footer: {
    source: '<div style="font-size:10px;text-align:center;width:100%">Page {{page}} of {{total}}</div>',
    height: '20mm'
  },
  use_print: true,
  delay: 500
}.to_json, 'X-API-Key' => ENV['PDFSHIFT_API_KEY'], 'Content-Type' => 'application/json')
send_data res.body, filename: 'report.pdf', type: 'application/pdf'
```

### .NET, with Rotativa or DinkToPdf

```csharp
// Before: Rotativa.AspNetCore, with raw wkhtmltopdf flags
return new ViewAsPdf("Report", model) {
    CustomSwitches = "--page-size Letter --margin-top 20mm --margin-bottom 20mm " +
        "--footer-center \"Page [page] of [topage]\" --print-media-type --javascript-delay 500"
};

// After: html is your rendered view (or send a URL as source)
using var http = new HttpClient();
http.DefaultRequestHeaders.Add("X-API-Key", Environment.GetEnvironmentVariable("PDFSHIFT_API_KEY"));
var res = await http.PostAsJsonAsync("https://api.pdfshift.io/v3/convert/pdf", new {
    source = html,
    format = "Letter",
    margin = new { top = "20mm", bottom = "20mm" },
    footer = new {
        source = "<div style=\"font-size:10px;text-align:center;width:100%\">Page {{page}} of {{total}}</div>",
        height = "20mm"
    },
    use_print = true,
    delay = 500
});
res.EnsureSuccessStatusCode();
return File(await res.Content.ReadAsByteArrayAsync(), "application/pdf", "report.pdf");
```

If many of your controllers return `ViewAsPdf`, you don't have to rewrite each one like this. [One class makes Rotativa print through PDFShift](/alternatives/rotativa/), and its page shows where your `CustomSwitches` flags go.

DinkToPdf moves the same way. The paper and margins in its `GlobalSettings` and the footer and delay in its `ObjectSettings` become the same JSON fields.

<div role="img" aria-label="What runs on your server after the move: your app and its HTML templates stay; the Snappy, pdfkit, wicked_pdf or Rotativa wrapper, the wkhtmltopdf 0.12.6 binary, and Qt 4 with its 2012 WebKit go; one HTTPS POST to PDFShift, which runs Chromium for you, is new." style="margin:24px 0;padding:20px 24px;border:1px solid #DBE4F2;border-radius:12px;background:#FFFFFF">
<div style="font-weight:600;color:#0A0C3D">What runs on your server after the move</div>
<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 16px;border-radius:8px;margin-top:8px;border:1px solid #DBE4F2;background:#FFFFFF;color:#0A0C3D"><span>Your app and its HTML templates</span><span style="text-decoration:none;font-size:14px;font-weight:600;color:#4C556D;white-space:nowrap">Stays</span></div>
<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 16px;border-radius:8px;margin-top:8px;border:1px dashed #B8C2D6;background:#F5F7FB;color:#4C556D;text-decoration:line-through"><span>Snappy, pdfkit, wicked_pdf or Rotativa</span><span style="text-decoration:none;font-size:14px;font-weight:600;color:#4C556D;white-space:nowrap">Goes</span></div>
<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 16px;border-radius:8px;margin-top:8px;border:1px dashed #B8C2D6;background:#F5F7FB;color:#4C556D;text-decoration:line-through"><span>The wkhtmltopdf 0.12.6 binary</span><span style="text-decoration:none;font-size:14px;font-weight:600;color:#4C556D;white-space:nowrap">Goes</span></div>
<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 16px;border-radius:8px;margin-top:8px;border:1px dashed #B8C2D6;background:#F5F7FB;color:#4C556D;text-decoration:line-through"><span>Qt 4 and its 2012 WebKit</span><span style="text-decoration:none;font-size:14px;font-weight:600;color:#4C556D;white-space:nowrap">Goes</span></div>
<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 16px;border-radius:8px;margin-top:8px;border:2px solid #6C47FF;background:#FFFFFF;color:#0A0C3D"><span>One HTTPS POST to PDFShift, which runs Chromium for you</span><span style="text-decoration:none;font-size:14px;font-weight:600;color:#6C47FF;white-space:nowrap">New</span></div>
</div>

After the move, there's no binary on your servers to find builds for, patch or restart. Running the renderer is our job now. We've run PDFShift since 2018, and it's rated [4.8 out of 5 from 65 reviews on Capterra](https://www.capterra.com/p/184246/PDFShift/reviews/). Your HTML renders on our servers in France, and we don't store your documents by default. [Create a free account](/register/), which gives you 50 credits a month with no card needed, then take one template you print today and send it with the body above.

## The wkhtmltopdf flags you use, and their PDFShift parameters

Defaults are in parentheses.

| wkhtmltopdf | PDFShift | Note |
|---|---|---|
| `-s`, `--page-size` (A4) | `format` (A4) | Letter, Legal, Tabloid, Ledger, A0 to A5, or a custom width x height in in, cm or mm |
| `-O`, `--orientation` (Portrait) | `landscape: true` (false) | |
| `-T`, `-B`, `-L`, `-R`, the `--margin-*` flags | `margin`, with `top`, `right`, `bottom`, `left` | |
| `--header-left`, `--header-center`, `--header-right`, and the same three `--footer-*` flags | `header` and `footer`, each with its own `source` | One HTML snippet holds all three positions |
| `[page]`, `[topage]` | `{{page}}`, `{{total}}` | |
| `[date]`, `[title]`, `[webpage]` | `{{date}}`, `{{title}}`, `{{url}}` | `[section]` and `[subsection]` have no match |
| `--header-html`, `--footer-html` | `source` in `header` or `footer`: HTML or a URL | Drop the `subst()` script |
| `--header-font-name`, `--footer-font-size` (Arial, 12), `--header-line`, `--footer-line` | CSS inside the header or footer source | |
| `--header-spacing`, `--footer-spacing` (0 mm) | `height` in `header` or `footer` | |
| `--print-media-type` (screen) | `use_print: true` (screen) | Same default |
| `--no-background` (backgrounds print) | `disable_backgrounds: true` (backgrounds print) | Same default |
| `--javascript-delay` (200 ms) | `delay` (0 ms, up to 10,000) | Default differs |
| `--window-status` | `wait_for` | Names a function, not a status string |
| `-n`, `--disable-javascript` | `disable_javascript: true` | |
| `--run-script` | `javascript`: code or a URL | |
| `--user-style-sheet` | `css`: rules or a URL | |
| `--zoom` (1) | `zoom` (1, from 0.1 to 2) | |
| `--enable-smart-shrinking` (on) | No parameter | Sizes can change |
| `--cookie name value` | `cookies`, a list of `name` and `value` | |
| `--custom-header name value` | `http_headers` | |
| `--username`, `--password` | `auth`, with `username` and `password` | |
| `--title` | `title` in `metadata` | |
| `toc`, `cover` | No parameter | Build them in your HTML |

## Moving your header and footer templates

If your page numbers come from the text flags, like `--footer-center "Page [page] of [topage]"` with `--header-left` and `--header-right` for a title and a date, the header and the footer each become a small piece of HTML. What you put at the left, center and right becomes three elements in one row of that HTML, and the footer source in the examples above replaces the whole `--footer-center` flag.

If you used `--header-html` or `--footer-html`, your file probably carries the `subst()` script from wkhtmltopdf's manual. wkhtmltopdf sends the page numbers to that file ["in get fashion"](https://wkhtmltopdf.org/usage/wkhtmltopdf.txt), as query parameters, and the script copies them into spans:

```html
<!DOCTYPE html>
<html><head><script>
function subst() {
    var vars = {};
    var query_strings_from_url = document.location.search.substring(1).split('&');
    // ...splits each pair and writes it into the elements with the class
    // 'page', 'topage', 'section', 'date', 'title' and so on
}
</script></head><body style="border:0; margin: 0;" onload="subst()">
  <div style="text-align:right">Page <span class="page"></span> of <span class="topage"></span></div>
</body></html>
```

PDFShift fills the numbers in itself, so you can delete the script and turn the spans into variables:

```html
<div style="font-size:10px;text-align:right;width:100%">Page {{page}} of {{total}}</div>
```

The header and footer don't get your page's CSS, which was already true of a `--header-html` file, so keep their styles inside their own source, in a `<style>` tag or on the elements. To keep the header off your first page, set `start_at` to 2 in `header`. That page then looks like a wkhtmltopdf `cover` page, which never had a header.

## What changes in the PDF when you switch

Most flags in the table map one to one. These are the places where the same HTML can come out differently.

**The JavaScript wait.** PDFShift adds no fixed wait unless you send `delay`. If a chart or a script filled your page during wkhtmltopdf's default 200 ms wait, set `delay` to give it the time it needs.

**`--window-status`.** wkhtmltopdf waits until `window.status` equals the string you gave it. PDFShift's `wait_for` takes the name of a global function and waits until it returns something truthy, for up to 30 seconds. Keep the `window.status = 'ready'` your page already sets, and add one line next to it:

```js
window.pdfReady = () => window.status === 'ready';
```

Then send `"wait_for": "pdfReady"` where you used to pass `--window-status ready`.

**Smart shrinking.** wkhtmltopdf turns on WebKit's ["intelligent shrinking strategy"](https://wkhtmltopdf.org/usage/wkhtmltopdf.txt) by default, which "makes the pixel/dpi ratio non-constant". PDFShift has no parameter for it, so text and boxes can print at a different size than you're used to. If a page now runs long, use `zoom` to scale it. To see a template at A4 width with its print CSS before you send it, open it in our [HTML viewer](/tools/html-viewer/).

**Margins.** wkhtmltopdf's left and right margins default to 10 mm. If you never set them, add `"left": "10mm", "right": "10mm"` to `margin` to keep the same text width.

**Grid and flexbox, finally.** We sent the JSON body from "Your wkhtmltopdf call, rewritten" on December 9, 2026, with a test page holding a CSS grid, a flexbox row, a CSS variable, a modern script and a print stylesheet. All of it printed as written, on one Letter page with "Page 1 of 1" centered at the bottom. When we made the same page three pages long, the footer read "Page 1 of 3", "Page 2 of 3" and "Page 3 of 3".

<div style="border:2px solid #6C47FF;background:#FFFFFF;border-radius:12px;padding:14px;max-width:420px;margin:8px auto">
<img src="/images/alternatives/wkhtmltopdf-pdfshift-render.png" width="1020" height="1320" alt="Page 1 of a three-page Letter PDF made by PDFShift: a purple Quarterly report heading, a three-column grid of six cells in two rows, three purple Flex labels spread across one row, the lines JS-WRITTEN: hello Ada and PRINT-STYLESHEET-ACTIVE, and Page 1 of 3 centered in the footer." loading="lazy" style="display:block;width:100%;height:auto;border-radius:8px;border:1px solid #DBE4F2">
</div>

*Page 1 of 3 from the December 9, 2026 call: Letter paper, 20 mm margins, and the footer numbered by PDFShift.*

## Other wkhtmltopdf alternatives

| Option | What you run | Engine | Free tier and cheapest plan |
|---|---|---|---|
| **PDFShift** | **Nothing: one POST with your HTML or a URL** | **Chromium** | **50 credits a month, no card; Starter, $9 a month for 500 credits ([pricing](/pricing/))** |
| PDFBolt | Nothing | — | 50 documents a month; Basic, $19 a month for 2,000 documents |
| Doppio | Nothing | Managed Chromium | 400 docs a month; Premium, $16 a month for 4,000 docs |
| html2pdf.app | Nothing | Chromium | 100 credits a month; Startup, $9 a month for 1,000 credits |
| pdf4.dev | Nothing | Headless Chromium (Playwright) | 50 renders a month; Pro, $29 a month for 5,000 renders |
| APITemplate.io | Nothing: templates, raw HTML or a URL | — | 50 PDFs or images a month; PDF Basic, $24 a month billed monthly for 3,000 PDFs |
| Api2Pdf | Nothing | Headless Chrome, or wkhtmltopdf | One month of free credit; then $1 a month plus $0.001 per MB and $0.00019551 per second of compute |
| [DocRaptor](/alternatives/docraptor/) | Nothing | Prince | 5 documents a month; Basic, $15 a month for 125 documents |
| [Browserless](/alternatives/browserless/) | Your Puppeteer or Playwright code on its browsers, or a call to its `/pdf` endpoint | A browser driven by Puppeteer | 1,000 units a month; Prototyping, $25 a month billed yearly |
| [Gotenberg](/alternatives/gotenberg/) | A Docker container | Chromium, and LibreOffice for Office files | Open source (MIT), plus your servers |
| [Puppeteer or Playwright](/alternatives/puppeteer/) | A browser on your servers | Chromium | No plan: you pay for your servers |
| Browsershot (Laravel) | Puppeteer and Chrome on your servers | Headless Chrome | No plan: you pay for your servers |
| Grover (Rails) | Puppeteer and Chromium on your servers | Chromium | Open source (MIT), plus your servers |
| PuppeteerSharp (.NET) | A browser it downloads, on your servers | Headless Chrome | Open source (MIT), plus your servers |
| IronPDF (.NET) | A .NET library on your servers | "Chromium-grade", in its own words | 30-day trial; Lite, $999 for 1 developer |
| [WeasyPrint](/alternatives/weasyprint/) (Python) | A Python library on your servers | Its own layout engine, no JavaScript | No plan: you pay for your servers |
| [Prince](/alternatives/prince/) | Prince on your servers | Its own print engine | From about $2,000 a year for startups |
| PDFreactor (Java) | A Java library on your servers | Its own print-CSS engine | Pro, $2,388 a year ($199 a month, billed yearly) |

Prices as listed on December 9, 2026.

In Laravel, spatie/laravel-pdf runs on Browsershot, or on Gotenberg, Cloudflare Browser Run, WeasyPrint, DOMPDF or chrome-php. None of its drivers is wkhtmltopdf.

Some names come up in the same searches but don't get you off wkhtmltopdf. Python pdfkit, the Ruby pdfkit gem, wicked_pdf, Snappy and laravel-snappy, Rotativa and DinkToPdf all call wkhtmltopdf, so its old engine and its unpatched security hole come with them. DinkToPdf ships wkhtmltopdf 0.12.4, and its repository hasn't changed since April 2020. Paged.js paginates print CSS inside a browser, and its command-line tool runs on Puppeteer, so you still run Chromium.

## Frequently asked questions

### Is wkhtmltopdf safe to use?

Not with HTML you don't fully control. Its own status page says: "Do not use wkhtmltopdf with any untrusted HTML – be sure to sanitize any user-supplied HTML/JS, otherwise it can lead to complete takeover of the server it is running on!" Moving to PDFShift takes the renderer off your servers entirely.

### Is there a drop-in replacement for wkhtmltopdf?

Close to one. With PDFShift your templates stay as they are, your flags become JSON fields, and the switch is a short list: rewrite the call, swap `[page]` and `[topage]` for `{{page}}` and `{{total}}`, set your margins and a `delay`, and delete the `subst()` script if your header has one.
