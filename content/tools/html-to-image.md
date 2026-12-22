---
title: "HTML to image converter"
seoTitle: "HTML to Image Converter: PNG, JPEG, WebP | PDFShift"
description: "Paste HTML or a web address and get a PNG, JPEG or WebP. The image is at least as big as the browser window, so set the window to your design's size."
lead: "Paste HTML or a web address, and get it back as a PNG, JPEG or WebP."
date: "2026-12-17"
dateModified: "2026-12-22"
author: "Cyril Nicodème"
faq:
  - question: "How do I turn a webpage into a PNG?"
    answer: "Paste its address into the box above instead of HTML. PDFShift loads the page and takes the picture at the window size you set. Turn on Full page to get the whole page from top to bottom."
  - question: "How can I convert HTML to PNG for free?"
    answer: "Use this converter. Its images carry a small PDFShift logo in the top right corner. For images without the logo, create a free account and send the same call with your API key. The free plan gives you 50 credits a month, and you don't need a credit card."
  - question: "How do I convert HTML to an image in Python?"
    answer: "Send the same request with requests: requests.post(\"https://api.pdfshift.io/v3/convert/png\", headers={\"X-API-Key\": key}, json={\"source\": html, \"viewport\": \"1200x630\"}), then write response.content to a .png file. Swap png in the address for jpeg or webp to change the format."
---

An image of your HTML comes out at least the size of the browser window it's drawn in, however small your design is. We sent the link preview card in the box above to PDFShift without setting a window size, and the PNG came back 1280 by 1024 pixels: 80 pixels wider than the card, with a 394-pixel band under it where the background gradient starts over. Set the window to the card's own size, 1200 by 630, like this converter does out of the box, and the image is the card, edge to edge. For your own HTML, change the window to your design's size, and pick a scale of 2 if people will see the image on a phone or a Retina screen.

## Set the window to your design's size

PDFShift opens your HTML in Chromium and takes a picture of the window, so the window has to fit the design in both directions. A page shorter than the window leaves the rest of the window in the picture.

::::guide-figure{caption="The same card, rendered by PDFShift with an API key on December 22, 2026."}
:::guide-page-pair{:names='["viewport: 1200x630", "No window size"]'}
![The link preview card filling a 1200 by 630 image edge to edge.](/images/tools/html-to-image/sized-window.webp){width="600" height="315"}

![The same card in a 1280 by 1024 image: the background runs 80 pixels past the card on the right, and the gradient starts again in a band below it.](/images/tools/html-to-image/no-window-size.webp){width="640" height="512"}
:::
::::

| What we sent | What came back |
|---|---|
| `viewport: "1200x630"` | 1200 × 630 PNG, the card edge to edge |
| No options | 1280 × 1024 PNG, the card plus 80 pixels of background on the right and a 394-pixel band below |
| `fullpage: true` | 1280 × 1024 PNG, the same as no options |

Full page doesn't fix a short design. `fullpage` captures the page's full scrollable height, but it changes nothing on a card. Every call we made without a `viewport` came back 1280 by 1024, whether the card was 664 by 130 or 1200 by 630, so set it yourself.

When the design is one element inside a bigger page, the API can capture that element alone with `css_selector`. It's not a setting in this converter, but it's one more field in the API call. On a 664 by 130 pixel card, `css_selector: ".card"` at a scale of 2 (`dpi: 2`) came back 1328 by 260 pixels: just the card, nothing around it.

## Use dpi 2 for text that has to stay sharp

Set the scale (`dpi`) to 2 when people will see the image on a phone or a Retina laptop. Those screens have a `devicePixelRatio` of 2 or more, which means they draw each CSS pixel with at least 2 × 2 screen pixels. An image made at 1x gets stretched on those screens, and its text looks soft. `dpi` scales the image rather than setting a print resolution, so at `dpi: 2` every CSS pixel becomes 2 × 2 image pixels. The 1200 by 630 card came back 2400 by 1260.

::guide-figure{caption="The card's footer text, cropped and enlarged. Top: dpi 1. Bottom: dpi 2."}
![The words docs.acme.dev enlarged twice: on top at dpi 1 with visible jagged pixel edges, below at dpi 2 with smooth letter edges.](/images/tools/html-to-image/dpi-1-vs-2.webp){width="760" height="336"}
::

Sharp text comes at a cost, though. At 2x the PNG has four times the pixels, and it came out about three times the size, growing from 328,976 to 1,042,160 bytes. This converter offers 1x and 2x, and the API also takes `dpi: 4`.

## PNG, JPEG or WebP

For a link preview or a social card, send JPEG or WebP, not PNG. The same 1200 by 630 card came back nearly ten times smaller as a JPEG, and about half the JPEG's size as WebP:

| Format | File size |
|---|---|
| PNG | 328,976 bytes |
| JPEG | 34,899 bytes |
| WebP | 17,550 bytes |

The gradient behind the card is what makes the PNG large. PNG keeps every pixel exactly, and a smooth gradient has few repeats to compress. PNG earns its size when the image needs exact edges on text or a transparent background. `transparent: true` works on PNG only, and the page's own background has to be transparent too. In the API, JPEG also takes a `quality` from 10 to 100 (80 if you leave it out), so you can pick how much sharpness to trade for size. WebP is the smallest of the three, so use it wherever the site you post to accepts it.

## Make the image from your code

Once the image looks right here, you can make it from your code with the same settings in one API call. The **API call** tab above has the curl command for your HTML. Here's the same call in Node.js with an API key, which we ran on December 17, 2026:

```js
import { readFile, writeFile } from "node:fs/promises";

const html = await readFile("card.html", "utf8");

const response = await fetch("https://api.pdfshift.io/v3/convert/png", {
  method: "POST",
  headers: {
    "X-API-Key": process.env.PDFSHIFT_API_KEY,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ source: html, viewport: "1200x630", dpi: 2 }),
});

if (!response.ok) throw new Error(`PDFShift answered ${response.status}: ${await response.text()}`);
await writeFile("card.png", Buffer.from(await response.arrayBuffer()));
console.log(`card.png: ${response.headers.get("x-credits-cost")} credit`);
```

```
card.png: 1 credit
```

It wrote a 2400 by 1260 PNG with no logo, for 1 credit (1 credit per 5 MB of output). The machine that runs it doesn't need a Chromium to install, patch or keep alive. Ours does the rendering.

To check how your HTML looks before you render it, open it in the [HTML viewer](/tools/html-viewer/). For a whole web page as a document rather than a picture, use the [webpage to PDF converter](/tools/url-to-pdf/). If an AI agent writes the HTML, it can make the image itself through our [MCP server](/agents/mcp/).

## Frequently asked questions

### How do I turn a webpage into a PNG?

Paste its address into the box above instead of HTML. PDFShift loads the page and takes the picture at the window size you set. Turn on **Full page** to get the whole page from top to bottom.

### How can I convert HTML to PNG for free?

Use this converter. Its images carry a small PDFShift logo in the top right corner. For images without the logo, [create a free account](/register/) and send the same call with your API key. The free plan gives you 50 credits a month, and you don't need a credit card.

### How do I convert HTML to an image in Python?

Send the same request with `requests`: `requests.post("https://api.pdfshift.io/v3/convert/png", headers={"X-API-Key": key}, json={"source": html, "viewport": "1200x630"})`, then write `response.content` to a `.png` file. Swap `png` in the address for `jpeg` or `webp` to change the format.
