---
title: "Define a time limit"
description: "Learn how to set a time limit at PDFShift. This will allow you to define a maximum time for loading your page, and if the page takes longer than the defined time, the PDF is made from what has loaded. This guide explains how to achieve it using Node and the Unfetch library."
language: 'Node'
library: 'Unfetch'
property: 'timeout'
output: 'pdf'
related: ['waiting-for-a-custom-element-to-be-ready']
default: false
---

In this guide, we'll show you how you can set a time limit at PDFShift. This will allow you to define a maximum time for loading your page, and if the page takes longer than the defined time, the PDF is made from what has loaded.

In some cases, this can be useful if you don't want the request to take too long.

To do so, we use the `timeout` property, which is the maximum time in **seconds** that the page is allowed to take to load.

```javascript
// Save this as convert.mjs, then run: node convert.mjs
// unfetch itself only runs in browsers. isomorphic-unfetch is its version for Node
import fs from 'node:fs';
import fetch from 'isomorphic-unfetch';

// You can get an API key at https://pdfshift.io
const apiKey = 'sk_xxxxxxxxxxxx';

const params = {
    source: 'https://www.example.com',
    timeout: 10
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

In the above example, PDFShift stops loading the page after 10 seconds. Files that hadn't loaded by then are missing from the PDF.