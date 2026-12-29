---
title: "Define a time limit"
description: "Learn how to limit how long PDFShift spends loading your page. When the time is up, PDFShift stops loading and makes the PDF from what it has. This guide shows you how to do it using Node and the NodeFetch library."
language: 'Node'
library: 'NodeFetch'
property: 'timeout'
output: 'pdf'
related: ['waiting-for-a-custom-element-to-be-ready']
default: false
---

In this guide, we'll show you how to limit the time PDFShift spends loading your page, so one slow image or script doesn't hold up the whole conversion.

This is useful when you'd rather get your PDF quickly than wait for every last file.

To do so, we use the `timeout` property, which is the number of **seconds** PDFShift spends loading the page. When the time is up, it stops loading and makes the PDF from what has loaded so far.

```javascript
// Save this as convert.mjs, then run: node convert.mjs
import fs from 'node:fs';
import fetch from 'node-fetch';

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

In the above example, PDFShift stops loading the page after 10 seconds. You still get a PDF, without the files that hadn't loaded by then.