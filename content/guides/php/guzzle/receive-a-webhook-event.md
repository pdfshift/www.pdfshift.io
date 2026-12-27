---
title: "Receive a webhook event"
description: "Receive a notification via a POST request on your server once the conversion is done. This lets you start many conversions without waiting for each result. This guide will show you how to receive webhook events in PHP and the Guzzle library to call PDFShift's API."
language: 'PHP'
library: 'Guzzle'
property: 'webhook'
output: 'pdf'
related: ['save-your-pdf-online-and-get-back-a-url', 'save-your-pdf-to-your-amazon-s3-bucket']
default: false
---

In this guide, we'll show you how you can receive a notification via a POST request on your server once the conversion is done. This lets you start many conversions without waiting for each result.

For this guide, we are going to use the "webhook" parameter when sending a request to PDFShift. It expects a URL to which the POST request will be sent once the conversion is done.

Here's a sample:

```php
use GuzzleHttp\Client;
use GuzzleHttp\Exception\BadResponseException;

# You can get an API key at https://pdfshift.io
$api_key = 'sk_xxxxxxxxxxxx';

$params = array (
    'source' => 'https://www.example.com',
    'webhook' => 'https://your-server.com/webhook'
);

// Create a Guzzle client
$client = new Client();
try {
    // Make the POST request
    $response = $client->post('https://api.pdfshift.io/v3/convert/pdf', [
        'headers' => [
            'Content-Type' => 'application/json',
            'X-API-Key' => $api_key
        ],
        'json' => $params
    ]);

    echo 'The conversion is queued. PDFShift will call your webhook when it is done.';
} catch (BadResponseException $e) {
    // Guzzle throws this when the status code is 400 or more
    $response = $e->getResponse();
    throw new Exception("Request failed with status code {$response->getStatusCode()}: {$response->getBody()}");
}
```

(Please note that the webhook requires a valid API key)

Replace `https://your-server.com/webhook` with a URL on your own server. It has to be public, so PDFShift can reach it.

When sending the above request to PDFShift, the response will be immediate with a status code of 202 (Request accepted), with the following JSON body:

```json
{
    "success":true,
    "queued":true
}
```


Once the conversion is actually done at PDFShift, you will receive a POST request containing the following JSON body:

```json
{
    "success": true,
    "url": "https://pdfshift.s3.amazonaws.com/d/2/2024-03/39775239d74d4accbabb709800f034d2/8a3ec881-fa69-4059-9c71-0f40c633317e.pdf",
    "filesize": 34980,
    "duration": 1058,
    "response": {
        "status-code": 200,
        "content-length": 0,
        "requests": 0,
        "duration": 934.5173301696777
    },
    "executed": "2024-03-06T09:10:10.981098",
    "pdf_pages": 1
}
```

It might occur that the conversion fails, for instance if PDFShift can't access the page or if the page takes too long to load.

In this case, the POST request will contain the following JSON body:

```json
{
    "error": {
        "code": 400,
        "error": "The requested page took too long to load.",
        "identifier": "A74",
        "success": false
    }
}
```

Check for the `error` key before you read `url`. To make sure a request really came from PDFShift, [check its signature](/guides/batch-pdf-generation-webhooks/#how-do-i-verify-that-a-webhook-came-from-pdfshift).

A webhook is useful when your process doesn't need the PDF right away. For instance, when generating all the invoices from last month's payments, you can trigger the conversions, carry on with your process, and save each PDF when your webhook is called.
