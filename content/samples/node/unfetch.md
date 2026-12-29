---
language: 'Node'
library: 'Unfetch'
link: 'https://www.npmjs.com/package/unfetch'
---

[Unfetch](https://www.npmjs.com/package/unfetch) is a lightweight and minimalistic HTTP client for the browser, and its isomorphic-unfetch package does the same in Node.js. It offers a simple API for making HTTP requests and handling responses with minimal overhead. Unfetch focuses on simplicity, performance, and ease of use.

```javascript
// Save both blocks as convert.mjs, then run: node convert.mjs
// In Node, use isomorphic-unfetch, the unfetch package made for it
import fs from 'node:fs';
import fetch from 'isomorphic-unfetch';

async function convert(apiKey, params, endpoint = 'pdf') {
    if (!['pdf', 'png', 'jpeg', 'webp'].includes(endpoint)) {
        throw new Error('Invalid endpoint');
    }

    const response = await fetch(`https://api.pdfshift.io/v3/convert/${endpoint}`, {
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

    if ('filename' in params || 'webhook' in params) {
        // PDFShift answers with JSON in this case
        return response.json();
    }

    // Returns the bytes
    return Buffer.from(await response.arrayBuffer());
}
```

```javascript
const pdf = await convert('sk_xxxxxxxxxxxx', { source: 'https://en.wikipedia.org/wiki/REST' });

fs.writeFileSync('result.pdf', pdf);
```
