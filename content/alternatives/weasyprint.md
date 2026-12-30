---
title: "Best WeasyPrint alternatives for HTML to PDF in 2026"
description: "PDFShift prints your WeasyPrint templates with Chromium, so charts and Tailwind show up. A small module keeps your Python calls, but a few print rules change."
date: "2026-12-30"
dateModified: "2026-12-30"
author: "Cyril Nicodème"
---

PDFShift is the WeasyPrint alternative to pick if you want to keep your Jinja or Django templates and your Python calls. Chromium prints the templates on our servers, so charts and Tailwind show up in the PDF. You add one small module and change one import, and calls like `HTML(string=html).write_pdf("report.pdf")` stay as they are. There's no browser and no Pango to install, but you'll have a short list of print rules to change.

## Best HTML to PDF libraries and APIs to replace WeasyPrint

Most WeasyPrint alternatives print with a real browser, so what separates them is who keeps that browser running. With PDFShift, that's us.

| Option | What prints your templates | Runs JavaScript | Price |
|---|---|---|---|
| **PDFShift** | **Chromium, on our servers** | **Yes** | **50 free credits a month, no card; $9 a month for 500** |
| Playwright or Puppeteer | Chromium, on your servers | Yes | Free and open source |
| [Gotenberg](/alternatives/gotenberg/) | Chromium, in a Docker container you run | Yes | Free and open source |
| Browserless | A browser they host | Yes | 1,000 free units a month; $25 a month for 20,000, billed yearly |
| Api2Pdf | Chrome, on their servers | Yes | $1 a month plus usage |
| PDFBolt | Chromium, on their servers | Yes | 50 free documents a month; $19 a month for 2,000 |
| [DocRaptor](/alternatives/docraptor/) | Prince, on their servers | If you turn it on | 5 free documents a month; $15 a month for 125 |
| [Prince](/alternatives/prince/) | Its own print engine, on your servers | If you turn it on | From about $2,000 a year for startups |
| xhtml2pdf | ReportLab, in your Python app | No | Free and open source |
| ReportLab | No templates: you draw the page in Python | No | Free and open source |

Prices as listed on December 30, 2026. One [PDFShift credit](/pricing/) covers a PDF of up to 5 MB, and a Browserless unit is up to 30 seconds of browser time.

You may also see pdfkit on lists like this one. We left it out because it calls wkhtmltopdf, whose repository has been archived since January 2023, and pdfkit is deprecated too. If your templates run on pdfkit, our [wkhtmltopdf alternatives](/alternatives/wkhtmltopdf/) page is the one you want.

## Does WeasyPrint support JavaScript and modern CSS?

WeasyPrint doesn't run JavaScript, and it prints only part of modern CSS. It has its own layout engine, made for print, so a page that looks right in Chrome can lose pieces in the PDF.

To see which pieces go missing, we printed the same coffee report with PDFShift and with WeasyPrint. It's a Jinja template with Tailwind 4 and a Chart.js chart.

<figure>
<div style="display:flex;gap:16px;margin:8px 0">
<img src="/images/alternatives/weasyprint-same-template-pdfshift.png" width="1242" height="1756" alt="The coffee report printed by PDFShift on one page: three tinted cards with borders, a radar chart of the flavor profile, and a table of five cups with a line under each row." loading="lazy" style="flex:1 1 0;min-width:0;width:50%;height:auto;border:1px solid #DBE4F2;border-radius:8px">
<img src="/images/alternatives/weasyprint-same-template-weasyprint.png" width="1241" height="1754" alt="Page 1 of 2 of the same report printed by WeasyPrint: the cards have no borders or tint, the space for the chart is empty, and the table has no lines and stops at cup 4." loading="lazy" style="flex:1 1 0;min-width:0;width:50%;height:auto;border:1px solid #DBE4F2;border-radius:8px">
</div>
<figcaption>The same template. Left: PDFShift, on one page. Right: WeasyPrint 70.0, page 1 of 2, with the fifth cup on page 2.</figcaption>
</figure>

The chart is missing because Chart.js never ran. The borders are missing because Tailwind 4 sets its border style through `@property`, a CSS rule WeasyPrint doesn't know. The light card colors use `color-mix()`, which WeasyPrint doesn't know either.

When you print a chart with PDFShift, give its box a fixed width that fits the paper, like `width: 640px` on A4. Chart.js sizes a chart to the browser window, which is wider than the page, so without that width the right side gets cut off.

WeasyPrint 70.0 also left out container queries, `aspect-ratio`, subgrid, `<canvas>` drawings, and effects like `filter`, `clip-path`, `text-shadow` and `conic-gradient()`. A grid with `repeat(auto-fit, ...)` came out as one column. Chromium 142, the version PDFShift gives new accounts, printed all of them.

To check your own template, read WeasyPrint's log. Each CSS rule it skips gets a line with "Unknown rule", "Ignored" or "unsupported". Fixed-column grids, flex gaps, `:has()`, CSS nesting, `oklch()` colors and box shadows will be fine, because both engines print them.

## How to move from WeasyPrint to an HTML to PDF API

Moving from WeasyPrint to PDFShift takes one new file and one changed import. Save the module below as `pdfshift_html.py`, and a call like this one stays as it is:

```python
# was: from weasyprint import HTML, CSS
from pdfshift_html import HTML, CSS

HTML(string=html, base_url="static").write_pdf(
    "report.pdf",
    stylesheets=[CSS(filename="print.css")],
)
```

This is the whole module. It needs `requests`, and it reads your API key from `PDFSHIFT_API_KEY`. You get that key with a [free account](/register/). A free account converts files of up to 15 MB and gives each PDF up to 30 seconds. On paid plans, there's no file size limit and the time can go up to 15 minutes on request.

```python
import base64
import mimetypes
import os
import re
from pathlib import Path

import requests

# src="...", a stylesheet's href="...", and url(...) inside CSS
LINKS = re.compile(r"""(\bsrc=|\bhref=|url\()(["']?)([^"'()<>\s]+)\2""")
# Everything up to the start of the page's <head>
HEAD = re.compile(r"\s*(<!doctype[^>]*>)?\s*(<html[^>]*>)?\s*(<head[^>]*>)?", re.I)


def inline_files(text, folder, root):
    """Put local images, fonts, scripts and stylesheets inside the HTML."""
    def replace(match):
        start, quote, link = match.groups()
        path = (folder / link.split("?")[0].split("#")[0]).resolve()
        if not path.is_relative_to(root) or not path.is_file():
            return match[0]  # a web address, an anchor or a file outside base_url
        if start == "href=" and path.suffix != ".css":
            return match[0]  # a normal link
        data = path.read_bytes()
        if path.suffix == ".css":
            data = inline_files(data.decode(), path.parent, root).encode()
        kind = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
        return f"{start}{quote}data:{kind};base64,{base64.b64encode(data).decode()}{quote}"

    return LINKS.sub(replace, text)


class CSS:
    def __init__(self, *, string=None, filename=None, base_url=None):
        if filename:
            string = Path(filename).read_text(encoding="utf-8")
            base_url = base_url or Path(filename).parent
        root = Path(base_url or ".").resolve()
        self.text = inline_files(string, root, root) if base_url else string


class HTML:
    def __init__(self, *, string=None, filename=None, url=None, base_url=None):
        self.url, self.head, self.html = url, "", string
        if filename:
            self.html = Path(filename).read_text(encoding="utf-8")
            base_url = base_url or Path(filename).parent
        if str(base_url or "").startswith(("http://", "https://")):
            self.head = f'<base href="{base_url}">'
        elif base_url and not url:
            root = Path(base_url).resolve()
            self.html = inline_files(self.html, root, root)

    def write_pdf(self, target=None, stylesheets=(), **options):
        sheets = [s if isinstance(s, CSS) else CSS(filename=s) for s in stylesheets or ()]
        css = "\n".join(sheet.text for sheet in sheets)
        if self.url:
            source = self.url
            options = {"css": css, **options} if css else options
        else:
            # First in <head>, so the template's own rules win, as in WeasyPrint
            start = HEAD.match(self.html).end()
            head = self.head + (f"<style>{css}</style>" if css else "")
            source = self.html[:start] + head + self.html[start:]
        response = requests.post(
            "https://api.pdfshift.io/v3/convert/pdf",
            headers={
                "X-API-Key": os.environ["PDFSHIFT_API_KEY"],
                "X-Processor-Version": "142",
            },
            # Print styles, and WeasyPrint's default margin unless @page sets one
            json={"source": source, "use_print": True, "margin": "75px", **options},
            # Seconds Python waits for the PDF. Raise it if your account allows more than 120
            timeout=120,
        )
        if not response.ok:
            raise RuntimeError(f"PDFShift {response.status_code}: {response.text}")
        if target is None:
            return response.content
        Path(target).write_bytes(response.content)
```

The module copies WeasyPrint's default behavior, so you don't have to set your margins and styles up again. It uses your print styles, and it adds a 75px margin unless your `@page` rule sets one. When you pass HTML as a string or a file, its own CSS wins over the stylesheets you add, as in WeasyPrint.

Any [option in our API](https://docs.pdfshift.io/api-reference/convert-to-pdf) also works as an argument. While you test, call `write_pdf("report.pdf", sandbox=True)`. The PDF gets a watermark, but it doesn't use a credit.

**`base_url` as a folder:** the module puts images, fonts, scripts and stylesheets from that folder inside the HTML before it sends it, and it never reads files outside the folder. In Django, `{% static %}` writes links that start with `/static/`, so take that part off first:

```python
HTML(
    string=html.replace("/static/", ""),
    base_url=settings.STATICFILES_DIRS[0],
).write_pdf("report.pdf")
```

**`base_url` as a web address:** our servers load the files from there, so the address has to be public. If they're on `localhost` or behind a login, pass the folder instead.

A few calls do need an edit:

| In your code | Change it to |
|---|---|
| `HTML("page.html")` | `HTML(filename="page.html")` |
| `font_config=font_config` | Delete it. Chromium reads `@font-face` without it |
| `pdf_variant`, `pdf_tags`, `attachments` | Take them out. They're WeasyPrint's own options, and our API answers with an error that names the field |

Load your fonts with `@font-face` before you compare the two PDFs. A font that's only installed on your machine gets swapped for another one on our servers, and that can change where a line breaks.

Your documents are processed on our servers in France. We don't store them by default, and we have a [DPA](/legal/dpa/) if your company needs one.

## Which WeasyPrint CSS paged media rules work in Chromium?

WeasyPrint page numbers, `@page :first` rules, named pages, page margins and table headers that repeat on every page all work in Chromium as they are. `counter(page)` and `counter(pages)` print in the same `@page` margin boxes, so a "Page 1 of 2" footer needs no edit.

Landscape pages work too, because `@page { size: A4 landscape }` still turns the page. PDFShift reads only the orientation from that rule, though. The paper is A4 unless you pass another `format` in the call.

That leaves a short list of rules to change:

| Print rule | What Chromium does | Use this instead |
|---|---|---|
| `string-set` and `string()` | Leaves the header empty | A named page for each chapter, shown below |
| `position: running()` | Prints the element once, in the body | PDFShift's `header` and `footer`, which print your HTML on every page. They don't get your template's CSS, so put their styles inside that HTML |
| `@page { size: A5 }` | Keeps the orientation, but PDFShift takes the paper size from the request | `write_pdf("report.pdf", format="A5")` |
| `leader()` | Drops the whole `content` line | A flex row with a dotted border in the middle |
| `target-counter()` and `target-text()` | Drops the whole `content` line | A normal link with the section's name |
| `float: footnote` | Prints the note in the middle of the sentence | Notes at the end of the section |
| Bookmarks from headings | PDFShift adds none | A contents list at the start, with a link to each section |

For chapter titles, give each chapter its own named page and write the title in that page's margin:

```
@page { margin: 20mm 16mm; @bottom-right { content: "Page " counter(page) " of " counter(pages) } }
@page grind { @top-left { content: "Grind and dose" } }
@page pour { @top-left { content: "Pour over" } }

.grind { page: grind }
.pour { page: pour }
```

If your chapters come from a loop, write these rules in the same loop.

<figure>
<img src="/images/alternatives/weasyprint-chapter-titles-chromium.png" width="1752" height="1242" alt="Two pages of a brewing guide side by side. The first has Grind and dose in its top margin and Page 1 of 2 at the bottom, the second has Pour over and Page 2 of 2." loading="lazy" style="width:100%;height:auto;border:1px solid #DBE4F2;border-radius:8px">
<figcaption>Printed by PDFShift with the CSS above, with <code>format="A5"</code>.</figcaption>
</figure>

## WeasyPrint vs Playwright, Puppeteer and Gotenberg for PDF generation

WeasyPrint is a library in your app, while Playwright, Puppeteer and Gotenberg print with Chromium, as PDFShift does. With those three, you run the browser yourself and deal with its memory, updates and crashes. With PDFShift, that job is ours.

**Playwright** is the closest fit of the three for a Python app. It printed our coffee report on one page too, chart and borders included. The options below keep your `@page` size and add bookmarks:

```python
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    page.set_content(html)
    page.pdf(
        path="report.pdf",
        prefer_css_page_size=True,
        print_background=True,
        outline=True,
        tagged=True,
    )
    browser.close()
```

In our [HTML to PDF in Python](/guides/html-to-pdf-python/) test, Playwright and its browser files took about 632 MB on disk, and `requests`, which is all you need to call PDFShift, took 0.77 MB.

**Puppeteer** drives the same browser from Node, so in a Python app it means running Node too.

**Gotenberg** puts Chromium in a Docker container. You render the template, then send it as `index.html` with its images and stylesheets in the same form request. It works from any language, but the container is one more server for you to size and update.

**Browserless, Api2Pdf and PDFBolt** host the browser, as we do. You send them the finished HTML, so you keep your templates but not your WeasyPrint calls. The module above is written for PDFShift, which means you'd write that part yourself.

**Prince and DocRaptor** both print with the Prince engine. It's made for print, like WeasyPrint's, so running headers and footnotes stay in the CSS. Charts are where it gets harder: when we ran [Prince 17 and PDFShift on the same page](/alternatives/prince/), Prince left the Chart.js chart blank. For commercial use, you pay for a server license with Prince, or per document with DocRaptor.

**xhtml2pdf** is pure Python and installs with pip alone. It printed our report as plain text and a bare table, because it supports CSS 2.1 and only some of CSS 3.

**ReportLab** doesn't read HTML templates. You place text, tables and charts from Python code, which suits a fixed form or a label. Moving to it means writing each document again. fpdf2 works the same way, with a basic HTML mode for simple text.

PDFShift fits if you want to keep the templates you have and leave the browser to someone else. We've been turning HTML into PDFs since 2018, and the 66 reviews on Capterra average [4.8 out of 5](https://www.capterra.com/p/184246/PDFShift/reviews/). To see what changes in your own PDFs, get a key with a [free account](/register/) and run one template through the module with `sandbox=True`, which doesn't use a credit. Pick one that has a chart, or one that uses a rule from the print rules table.
