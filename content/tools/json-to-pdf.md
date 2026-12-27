---
title: "JSON to PDF converter"
seoTitle: "JSON to PDF Converter: Numbers Print as Written | PDFShift"
description: "Paste JSON or open a .json file and get a PDF with tables and sections. Long IDs and prices like 12.50 print as written, which JSON.parse in your code doesn't do."
lead: "Paste JSON or open a .json file, and get it back as a PDF with tables and sections."
date: "2026-12-18"
dateModified: "2026-12-22"
author: "Cyril Nicodème"
faq:
  - question: "Can I open a .JSON file?"
    answer: "Yes. A .json file is plain text, so any text editor opens it, and Firefox shows it as a tree you can fold. To read it as a document, open it in the converter above and download the PDF."
  - question: "How can I convert JSON to PDF online for free?"
    answer: "Paste your JSON or open the file in the converter above, choose a page size, and click Convert to PDF. It's free, you don't sign up, and you download the PDF from the same page."
  - question: "How do I convert JSON to PDF in Python?"
    answer: "Load the file with json.load and parse_float=decimal.Decimal so 12.50 stays 12.50, build an HTML page from the values, and POST it as source to https://api.pdfshift.io/v3/convert/pdf with requests and your API key in the X-API-Key header. The response is the PDF."
---

This converter prints every value the way your JSON writes it, and that's the part your own code gets wrong. In JavaScript, `JSON.parse` changes numbers before your template sees them. In our test on December 18, 2026, the order ID `1234567890123456789` came back as `1234567890123456800`, and a price of `12.50` came back as `12.5`. On an invoice, you end up with an order number that matches nothing and a price that looks like a typo.

## How your JSON becomes pages

The converter turns your JSON into an HTML document right in your browser, so the HTML tab shows you exactly what will print, and you can paste it into the [HTML viewer](/tools/html-viewer/) to check it. PDFShift prints that document in Chromium on our servers in France and sends the PDF straight back, without keeping a copy.

| In your JSON | In the PDF |
|---|---|
| Plain values: text, numbers, `true`, `false`, `null` | A table of labels and values |
| An object inside an object | A section with the key as its heading, smaller at each of the first three levels |
| A list of objects | A table with a column for each key, in the order the keys first appear. An object without that key leaves its cell empty |
| A list of plain values | The values in one cell, separated by commas, or one per line when a value is empty or has a comma or line break in it. A bulleted list when the list is the whole file |

Keys print in the order they appear in your JSON. The settings only change how they're labeled and how the page is laid out. The Readable setting turns `order_id` or `orderId` into "Order id", and `total` into "Total". If an object or a list of objects has a key in any other style, like `SKU` or `vue-router`, all of its keys print as typed. "Keys as in the JSON" prints every key unchanged. Pick A4, Letter or Legal, and switch to Landscape when a list has more columns than a portrait page fits. Page numbers print "Page 1 of 2" in the footer.

::guide-figure{caption="The sample order from the box above, printed by PDFShift with an API key on December 18, 2026."}
![A PDF page titled Order 1234567890123456789: a table of order fields, a Customer section with a nested Address section, an Items table with columns Sku, Name, Quantity, Unit price, Total and Gift wrap, and a last table with the subtotal 49.80, shipping 0.00, tax 9.96, total 59.76 and note null.](/images/tools/json-to-pdf/sample-order-page-1.webp){width="1190" height="1684"}
::

## Why 12.50 turns into 12.5 in your code

JavaScript stores every number as a 64-bit floating-point value, so whole numbers stay exact only up to `Number.MAX_SAFE_INTEGER`, which is 9,007,199,254,740,991. A 19-digit order ID is past that, so its last digits change. A trailing zero isn't part of the number either, so `12.50` and `12.5` are the same value to JavaScript, and the zero is gone before anything prints it.

| In the JSON | After `JSON.parse`, Node.js 26 | In this converter's PDF |
|---|---|---|
| `1234567890123456789` | `1234567890123456800` | `1234567890123456789` |
| `12.50` | `12.5` | `12.50` |
| `1.10` | `1.1` | `1.10` |

Python gets halfway there. `json.loads` keeps `1234567890123456789` exact, because Python's integers have no size limit, but `12.50` still comes back as `12.5`.

## Keep the numbers when you make the PDF from code

`JSON.parse` takes a second argument, a function called a reviver, which runs on every value. Recent JavaScript engines pass it a third parameter, `context`, whose `source` holds the number's [original text](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse). Return that, and every number comes back as a string, exactly as written. We ran the following script on Node.js 26. It reads `order.json`, keeps its numbers, builds a small HTML page and has PDFShift print it, so there's no Chromium to install or patch on the machine that runs it:

```javascript
import { readFile, writeFile } from "node:fs/promises";

const order = JSON.parse(await readFile("order.json", "utf8"),
  (key, value, context) => typeof value === "number" ? context.source : value);

const escape = (text) => String(text).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const rows = order.items.map((item) =>
  `<tr><td>${escape(item.name)}</td><td>${escape(item.quantity)}</td><td>${escape(item.unit_price)}</td></tr>`).join("");

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body>
  <h1>Order ${escape(order.order_id)}</h1>
  <table><tr><th>Item</th><th>Quantity</th><th>Unit price</th></tr>${rows}</table>
  <p>Total: ${escape(order.total)} ${escape(order.currency)}</p>
</body></html>`;

const response = await fetch("https://api.pdfshift.io/v3/convert/pdf", {
  method: "POST",
  headers: { "X-API-Key": process.env.PDFSHIFT_API_KEY, "Content-Type": "application/json" },
  body: JSON.stringify({ source: html }),
});
if (!response.ok) throw new Error(`PDFShift answered ${response.status}: ${await response.text()}`);
await writeFile("order.pdf", Buffer.from(await response.arrayBuffer()));
```

The script needs an API key. A PDF made with one has no "Created via PDFShift" badge, even on the free plan, which gives you 50 credits a month with no credit card. [Create an account](/register/) to get a key. If you want a whole layout like the converter's, copy the request from the API call tab. The [HTML to PDF in JavaScript guide](/guides/html-to-pdf-javascript/) compares this with jsPDF and the other ways to make a PDF in JavaScript.

## A syntax error names its line and column

The converter accepts strict JSON only, the same rules `JSON.parse` follows: double quotes around keys and text, no comments and no trailing commas. When your file breaks one, the message under the box tells you what's wrong and where, down to the column. The mistake you'll make most is the comma left behind when you delete the last item of a list.

::guide-figure{caption="The converter's message for a trailing comma on line 6."}
![The converter's JSON box with nine lines of an order, line 6 highlighted: an item ending in a comma just before the closing bracket. Under the box: There's a comma after the last item on line 6, column 60.](/images/tools/json-to-pdf/syntax-error-line-column.webp){width="1248" height="648"}
::

For the same file, `JSON.parse` in Node.js 26 says only this:

```
Unexpected token ']', ..."4.90 },
  ],
  "tota"... is not valid JSON
```

If your file isn't JSON at all, like a log or a list with no structure, the [text to PDF converter](/tools/text-to-pdf/) keeps every line as typed.

## Limits without an API key

This page calls PDFShift without an API key, so it gets the keyless limits: 2 documents a minute and 10 a day, up to 2 MB each, 30 seconds per conversion, and a small "Created via PDFShift" badge on every PDF. The converter itself opens .json files up to 1 MB. If you need to go past these limits, run the API call tab's request with your own key.

## Frequently asked questions

### Can I open a .JSON file?

Yes. A .json file is plain text, so any text editor opens it, and Firefox shows it as a tree you can fold. If you want to read it as a document, open it in the converter above and download the PDF.

### How can I convert JSON to PDF online for free?

Paste your JSON or open the file in the converter above, choose a page size, and click Convert to PDF. It's free, there's no sign-up, and you download the PDF from the same page.

### How do I convert JSON to PDF in Python?

Load the file with `parse_float=decimal.Decimal` so `12.50` stays `12.50`, build the HTML, and send it to PDFShift with `requests`:

```python
import decimal, html, json, os, requests

with open("order.json", encoding="utf-8") as f:
    order = json.load(f, parse_float=decimal.Decimal)

rows = "".join(
    f"<tr><td>{html.escape(item['name'])}</td><td>{item['quantity']}</td><td>{item['unit_price']}</td></tr>"
    for item in order["items"]
)
page = (
    '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body>'
    f"<h1>Order {order['order_id']}</h1><table>{rows}</table>"
    f"<p>Total: {order['total']} {html.escape(order['currency'])}</p></body></html>"
)

response = requests.post(
    "https://api.pdfshift.io/v3/convert/pdf",
    headers={"X-API-Key": os.environ["PDFSHIFT_API_KEY"]},
    json={"source": page},
    timeout=60,
)
response.raise_for_status()
with open("order.pdf", "wb") as f:
    f.write(response.content)
```
