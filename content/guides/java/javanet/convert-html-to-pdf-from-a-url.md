---
title: "Convert HTML to PDF from a URL"
description: "Learn how to convert HTML from a URL to PDF using Java and the Java.net library. This guide offers detailed steps with code samples in Java and the Java.net library, showing how to convert online HTML content to PDF."
language: 'Java'
library: 'Java.net'
property: 'source'
output: 'pdf'
related: ['convert-html-to-pdf-from-raw-html', 'loading-css-from-a-url']
default: false
---

In this guide, we'll show you how to convert HTML from a URL to PDF using Java and the Java.net library.

Converting HTML from a URL to PDF is a common requirement when you want to generate PDFs from existing web content.

```java
import java.net.*;
import java.io.*;

// You can get an API key at https://pdfshift.io
String apiKey = "sk_xxxxxxxxxxxx";

URL url = new URL("https://api.pdfshift.io/v3/convert/pdf");
HttpURLConnection connection = (HttpURLConnection) url.openConnection();
connection.setRequestMethod("POST");
connection.setRequestProperty("X-API-Key", apiKey);
connection.setRequestProperty("Content-Type", "application/json");
connection.setDoOutput(true);

String payload = "{\n" +
    "  \"source\": \"https://www.example.com\"\n" +
    "}";

try (OutputStream os = connection.getOutputStream()) {
    byte[] input = payload.getBytes("utf-8");
    os.write(input, 0, input.length);
}

int responseCode = connection.getResponseCode();

// Handle errors:
if (responseCode >= 400) {
    throw new RuntimeException("Request failed with status code " + responseCode);
}

InputStream inputStream = connection.getInputStream();
FileOutputStream outputStream = new FileOutputStream("result.pdf");
byte[] buffer = new byte[1024];
int bytesRead;
while ((bytesRead = inputStream.read(buffer)) != -1) {
    outputStream.write(buffer, 0, bytesRead);
}
outputStream.close();
inputStream.close();

System.out.println("The PDF document was generated and saved to result.pdf");
```

This allows you to easily convert any webpage to a PDF document.

Still choosing between OpenHTMLtoPDF, iText, Playwright and an API? Our [Java HTML to PDF guide](/guides/html-to-pdf-java/) runs all of them on the same invoice.
