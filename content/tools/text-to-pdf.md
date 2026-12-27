---
title: "Text to PDF converter"
seoTitle: "Text to PDF Converter: Free, Keeps Every Line | PDFShift"
description: "Paste text or open a .txt file and get a PDF that keeps every line break and space, with long lines wrapped, not cut off. See the HTML and the API call."
lead: "Paste text or open a .txt file, and get it back as a PDF."
date: "2026-12-07"
dateModified: "2026-12-07"
author: "Cyril Nicodème"
---

Don't print plain text from a `<pre>` tag. If one line is wider than the page, like a URL in a log or a long hash, Chromium shrinks the whole page by up to a third to fit it, then cuts off whatever still doesn't fit. This converter wraps your text instead: every line stays full size, and the long one continues on the next line.

## One long line shrinks the whole page

We sent the release note in the box above to PDFShift twice: once inside a `<pre>` tag, once the way this converter sends it. Its longest line is a URL of 142 characters.

::::guide-figure{caption="The same release note, printed by PDFShift on December 7, 2026. Left: this converter. Right: inside a pre tag."}
:::guide-page-pair{:names='["This converter", "Inside a pre tag"]'}
![The same release note from this converter: full-size monospace text, the columns lined up, and the long URL wrapped onto a second line.](/images/tools/text-to-pdf/converter-page.webp){width="596" height="843"}

![The release note as a PDF from a pre tag: the whole page is printed at about two-thirds size, and the long URL stops at billing%40example. at the right edge.](/images/tools/text-to-pdf/pre-tag-page.webp){width="596" height="843"}
:::
::::

| How the text is wrapped | What came back |
|---|---|
| This converter: `white-space: pre-wrap` and `overflow-wrap: anywhere` | Full-size text, every line break and space kept, and the URL wrapped onto a second line. One page. |
| A `<pre>` tag | The whole page at about two-thirds size, and the URL still cut off after `billing%40example.` |
| The text dropped straight into the page body | Every line break and column run together into one paragraph. |

That's not a bug. Chromium's print code only shrinks a page so far, and past that, in [its own words](https://chromium.googlesource.com/chromium/src/+/main/third_party/blink/renderer/core/frame/settings.json5): "If the page would have to be reduced smaller to make the widest line fit, we just clip instead." `overflow-wrap: anywhere` breaks a URL or a hash at any character, with no hyphen added, so nothing is lost.

Tabs are kept too, but a tab jumps to the next stop every 8 characters. In a tab-separated table, a word of 8 letters or more, like "Wednesday", pushes the rest of its row one stop to the right. To keep columns lined up, use spaces and pick Monospace, as the sample does. Sans and Serif read better for letters and notes.

## Chinese, Arabic and emoji print without a font setting

Our test page printed accented names, Greek, Cyrillic, Chinese, Japanese, Korean, Arabic, Hebrew, Hindi, Thai, emoji and currency symbols, with Arabic and Hebrew running right to left. The fonts are embedded in the PDF, so it looks the same on any computer.

::guide-figure{caption="Our test page in Sans, printed by PDFShift the same day."}
![A small PDF page with six lines: accented Latin names; Greek and Russian; Chinese, Japanese and Korean; Arabic and Hebrew; Hindi and Thai; and three emoji followed by the euro, pound and yen signs and math symbols.](/images/tools/text-to-pdf/scripts-and-emoji.webp){width="600" height="291"}

## What happens to your text after you press Convert

Your text goes to api.pdfshift.io, on our servers in France, where Chromium prints it and sends the PDF back in the same response. We don't keep the PDF. We store a file only when a call asks for a download link (`filename`) or a `webhook`, and then for 2 days. This converter asks for neither.

Without an API key, you get [10 conversions a day](https://docs.pdfshift.io/docs/authentication), each up to 2 MB and 30 seconds.

## Turn a folder of logs into PDFs with Python

Scripts and agents write logs, notes and answers as plain text. This script turns every .txt file in a `logs` folder into a PDF next to it, wrapped the same way as the converter. `html.escape` turns `<`, `>` and `&` into plain characters, so a log line like `<timeout after 10 s>` prints as written instead of being read as HTML. It runs anywhere Python does, with no Chromium to install or patch: ours does the printing.

It calls the [convert endpoint](https://docs.pdfshift.io/api-reference/convert-to-pdf) with Python 3 and [requests](https://requests.readthedocs.io/en/latest/user/quickstart/#more-complicated-post-requests). We ran it on December 7, 2026, on two deploy logs:

```python
import html
import os
import pathlib

import requests

STYLE = (
    "@page { margin: 18mm 16mm 20mm; }"
    ".text { font-family: monospace; font-size: 9.5pt; line-height: 1.5;"
    " white-space: pre-wrap; overflow-wrap: anywhere; }"
)

for path in sorted(pathlib.Path("logs").glob("*.txt")):
    text = path.read_text(encoding="utf-8")
    document = (
        '<!DOCTYPE html><html><head><meta charset="utf-8">'
        f"<style>{STYLE}</style></head><body>"
        f'<div class="text">{html.escape(text)}</div></body></html>'
    )
    response = requests.post(
        "https://api.pdfshift.io/v3/convert/pdf",
        headers={"X-API-Key": os.environ["PDFSHIFT_API_KEY"]},
        json={"source": document, "format": "A4"},
        timeout=60,
    )
    response.raise_for_status()
    path.with_suffix(".pdf").write_bytes(response.content)
    print(f"{path.with_suffix('.pdf')}: {len(response.content):,} bytes")
```

```
logs/deploy-2026-12-06.pdf: 13,331 bytes
logs/deploy-2026-12-07.pdf: 12,728 bytes
```

Both logs came back as one-page PDFs, with the `<timeout after 10 s>` line printed as text. For text with headings, lists and tables, the [Markdown to PDF converter](/tools/markdown-to-pdf/) is the better fit. For JSON, the [JSON to PDF converter](/tools/json-to-pdf/) prints your data as tables and sections. If an agent writes the text, it can make the PDF itself through our [MCP server](/agents/mcp/). To run the script, [create a free account](/register/) for your API key: the free plan gives you 50 credits a month, and you don't need a credit card.
