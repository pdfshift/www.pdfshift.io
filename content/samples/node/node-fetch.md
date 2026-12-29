---
language: 'Node'
library: 'Node Fetch'
link: 'https://www.npmjs.com/package/node-fetch'
---

[Node Fetch](https://www.npmjs.com/package/node-fetch) is a native implementation of the fetch() API for making HTTP requests in Node.js. It provides a modern and standards-compliant API for fetching resources over the network. Node Fetch supports Promises and async/await syntax, making it easy to work with asynchronous code.

```javascript
// Save both blocks as convert.mjs, then run: node convert.mjs
import fs from 'node:fs';
import fetch from 'node-fetch';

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
