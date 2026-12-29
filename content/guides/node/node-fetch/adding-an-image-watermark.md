---
title: "Adding an image watermark"
description: "Discover how to add image watermarks to PDFs using Node and the NodeFetch library. Our guide shows you how to add images on top of your PDF to protect your document easily. This is easily done with a simple request to PDFShift's API."
language: 'Node'
library: 'NodeFetch'
property: watermark
output: 'pdf'
related: ['protecting-the-generated-pdf', 'adding-a-text-watermark']
default: false
---

In this guide, we'll walk you through the process of adding image watermarks to your PDF files, using PDFShift's API.

Adding a watermark to your PDF can be done by adding the `watermark` object to your query.
The advantage of providing an image is that you can add a visual stamp on top of each of your pages that are generated through PDFShift.

```javascript
// Save this as convert.mjs, then run: node convert.mjs
import fs from 'node:fs';
import fetch from 'node-fetch';

// You can get an API key at https://pdfshift.io
const apiKey = 'sk_xxxxxxxxxxxx';

const params = {
    source: 'https://www.example.com',
    watermark: {
        image: 'https://pdfshift.io/images/logo.png',
        offset_x: 'center',
        offset_y: 'top'
    }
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

The "image" parameter for the watermark can be used in two different values:

 * URL : A full URL to an image that will be used as the watermark.
 * Base64 : A base64 encoded image that will be used as the watermark.

Note that you can also rotate the image by passing the `rotate` parameter as a degree (or negative degree)

You can also customize the position of the image by applying the following properties:

 * `offset_x`: The horizontal position of the image. Can be 'left', 'center', 'right', or a specific value in pixels. Defaults to 'center'.
 * `offset_y`: The vertical position of the image. Can be 'top', 'middle', 'bottom', or a specific value in pixels. Defaults to 'middle'.

For the offset positions, we accept a value in integer which will be translated to pixels, but you can also pass a unit such as 'px', 'in', 'cm', 'mm', 'pt'.

For example:

```javascript
const params = {
    "source": "https://www.example.com",
    "watermark": {
        "image": "https://pdfshift.io/images/logo.png",
        "offset_x": "5cm",
        "offset_y": "15mm"
    }
}
```
