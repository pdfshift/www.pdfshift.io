---
title: "Convert an HTML document to PDF from raw HTML"
description: "Learn how to convert a raw HTML document to PDF using Node and the Unfetch library. Our guide explains how to quickly convert documents with PDFShift's API."
language: 'Node'
library: 'Unfetch'
output: 'pdf'
related: ['convert-html-to-pdf-from-a-url']
default: false
---

In this guide, we'll show you how to convert an HTML document to PDF using Node and the Unfetch library.
Providing the HTML document as raw HTML has a lot of great advantages:

 * It saves PDFShift a network request to fetch the HTML document.
 * It allows you to convert HTML documents that are not publicly accessible.
 * It improves the speed of the conversion

If, on top of that, you can provide the styles and javascript also inline in the document (`<style>` and `<script>` tags), it will also drastically reduce the duration of the conversion.

For converting a raw document, we use the same parameter as for the URL, which is the `source` parameter.
All you have to do is provide an HTML document.

Here's an example:

```javascript
// Save this as convert.mjs, then run: node convert.mjs
// unfetch itself only runs in browsers. isomorphic-unfetch is its version for Node
import fs from 'node:fs';
import fetch from 'isomorphic-unfetch';

// You can get an API key at https://pdfshift.io
const apiKey = 'sk_xxxxxxxxxxxx';

const params = {
    source: '<html><body><h1>This will be a PDF document</h1><p>This will generate a basic PDF to show how you can add raw HTML</p></body></html>'
};

const response = await fetch('https://api.pdfshift.io/v3/convert/pdf', {
    method: 'post',
    headers: {
        'X-API-Key': apiKey,
        'Content-Type': 'application/json'
    },
    body: JSON.stringify(params)
});

if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}, ${await response.text()}`);
}

fs.writeFileSync('result.pdf', Buffer.from(await response.arrayBuffer()));

console.log('The PDF document was generated and saved to result.pdf');
```

Providing the `source` parameter as a raw HTML document is by far the best recommended method to convert HTML documents in PDFShift as it reduces the number of network requests and the loading time of each resource (images, CSS, JavaScript, etc.), and thus improves the conversion time.
