---
title: "Convert HTML to PDF in Java: What Each Library Costs You"
description: "OpenHTMLtoPDF printed our invoice's table header on page 1 only, and iText needs AGPL or a paid licence. PDFShift got it all right in one HttpClient call."
date: "2026-12-03"
dateModified: "2026-12-03"
author: "Cyril Nicodème"
---

Every way to make a PDF from HTML in Java makes you pay for something. OpenHTMLtoPDF and Flying Saucer don't do flexbox. iText pdfHTML handles flexbox, but it's AGPL or a paid licence. Playwright prints exactly what Chromium prints, and puts a browser in every deploy. PDFShift prints with Chromium too, from one HTTP call with nothing to install. If the PDF is your app's own HTML, it's the one option that keeps your templates and scripts as they are, with no browser to install and no licence to check.

## Which Java HTML to PDF library should you use?

We sent one invoice with 40 line items through all five on Java 21: a flexbox totals box, a table header set to repeat on every page, and one inline script.

| Route | What it got wrong on our invoice | What it costs you |
|---|---|---|
| **PDFShift API (Java's HttpClient)** | **Nothing: totals, header row and script all right** | **1 credit per PDF, and nothing to install** |
| Playwright for Java | Nothing | A 220 MB driver jar, plus a browser download |
| iText pdfHTML 6.3.4 | Didn't run the script | AGPL or a commercial licence |
| OpenHTMLtoPDF 1.2.2 | Jammed the flexbox totals, header row on page 1 only, no script | No flexbox or grid: a second copy of your layout |
| Flying Saucer 10.8.0 | Same as OpenHTMLtoPDF, and it threw on our HTML5 until jsoup cleaned it | CSS 2.1, and Java 21 or newer |

## Convert HTML to PDF in Java with OpenHTMLtoPDF, and fix the header row

Check the package name first. The top package pages for "openhtmltopdf" still point at `com.openhtmltopdf`, which stopped at 1.0.10 in September 2021. The project moved to `io.github.openhtmltopdf:openhtmltopdf-pdfbox`, now at 1.2.2. Its README recommends parsing your HTML with jsoup first, so add `org.jsoup:jsoup` too:

```java
// OpenHTMLtoPDF 1.2.2 (io.github.openhtmltopdf:openhtmltopdf-pdfbox) and jsoup 1.24.1
// https://github.com/openhtmltopdf/openhtmltopdf
import com.openhtmltopdf.pdfboxout.PdfRendererBuilder;
import org.jsoup.Jsoup;
import org.jsoup.helper.W3CDom;
import java.io.*;
import java.nio.file.*;

String html = Files.readString(Path.of("invoice.html"));
org.w3c.dom.Document doc = new W3CDom().fromJsoup(Jsoup.parse(html));
try (OutputStream os = new FileOutputStream("invoice.pdf")) {
    PdfRendererBuilder builder = new PdfRendererBuilder();
    builder.withW3cDocument(doc, new File(".").toURI().toString());
    builder.toStream(os);
    builder.run();
}
```

It made 3 pages in 0.46 seconds in a fresh JVM, 0.03 to 0.04 seconds after that, and got two things wrong. The totals came out as "Subtotal$6,600.00", label and amount touching, because the rows are flexbox. And the table header printed on page 1 only, though our CSS sets `thead { display: table-header-group }`. The script didn't run. That matches the README: no flexbox, no grid, no JavaScript.

::::guide-figure{caption="The invoice's second page, from PDFShift and from OpenHTMLtoPDF 1.2.2 with no fixes. Our test, December 3, 2026."}
:::guide-page-pair{:names='["PDFShift API", "OpenHTMLtoPDF"]'}
![Page 2 of the invoice from PDFShift: the dark header row with Description, Qty, Unit price and Amount sits at the top, above work packages 019 to 040.](/images/guides/html-to-pdf-java-pdfshift-page-2.webp){width="640" height="905"}

![Page 2 of the invoice from OpenHTMLtoPDF: work packages 017 to 038 start at the top of the page with no header row above them.](/images/guides/html-to-pdf-java-openhtmltopdf-page-2.webp){width="640" height="905"}
:::
::::

Both have a fix. Turn each totals row into a two-cell table, and switch on the engine's own table paging property:

```
.totals div { display: table; width: 100%; }
.totals span { display: table-cell; }
.totals span + span { text-align: right; }
table { -fs-table-paginate: paginate; }
```

With those four rules, and nothing changed in the HTML, OpenHTMLtoPDF printed label and amount apart and repeated the header on all 3 pages. That works for one template you control. For your app's own pages, every flex or grid layout needs a rewrite like this, and the PDF version drifts from your real stylesheet.

Flying Saucer, the older engine OpenHTMLtoPDF grew from, failed sooner. Given our HTML5 file with `setDocumentFromString`, it threw `The element type "meta" must be terminated by the matching end-tag "</meta>"`. Passed through jsoup, it printed exactly what OpenHTMLtoPDF printed, and the same four rules fixed it.

## iText pdfHTML: flexbox without a browser, under AGPL

iText's HTML module is the one library here that got the layout right with no browser and no changes:

```java
// iText pdfHTML 6.3.4 (com.itextpdf:html2pdf), https://itextpdf.com/products/convert-html-css-to-pdf-pdfhtml
import com.itextpdf.html2pdf.HtmlConverter;
import java.io.*;
import java.nio.file.*;

try (OutputStream os = new FileOutputStream("invoice.pdf")) {
    HtmlConverter.convertToPdf(Files.readString(Path.of("invoice.html")), os);
}
```

The totals came out with label and amount apart and the header row repeated on all 3 pages, in 0.06 to 0.08 seconds once the JVM was warm. It didn't run the script, so anything a script draws, like a chart, stays blank. Where it costs you is the licence. iText offers pdfHTML under the AGPL or a commercial licence, so check with whoever signs off on licences before it goes into a closed-source product.

## Java HTML to PDF with headless Chrome: Playwright's 220 MB driver

Playwright for Java drives a real Chromium, so the PDF matches what Chromium shows:

```java
// Playwright for Java 1.65.2 (com.microsoft.playwright:playwright), https://playwright.dev/java/
import com.microsoft.playwright.*;
import java.nio.file.*;

try (Playwright playwright = Playwright.create();
     Browser browser = playwright.chromium().launch()) {
    Page page = browser.newPage();
    page.setContent(Files.readString(Path.of("invoice.html")));
    page.pdf(new Page.PdfOptions().setFormat("A4").setPath(Path.of("invoice.pdf")));
}
```

Everything came out right, and the script ran. After the first call, each PDF took 0.33 to 0.35 seconds.

The cost lands in your build and on your servers. The Playwright jars we pulled weighed 224 MB, 220 MB of it one driver bundle. Our first `Playwright.create()` then spent 21 seconds downloading browsers: Chromium and its headless shell, 583 MB, plus Firefox and WebKit, 1.2 GB in all. PDFs only need Chromium, and Playwright's `install` command can fetch just that one. Either way, every container image or CI cache carries a browser, and you update it with each Playwright release.

## HTML to PDF API in Java: one HttpClient call, no browser

PDFShift renders your HTML in Chromium on our servers in France, and we've run PDFShift since 2018. Java has shipped `java.net.http.HttpClient` since Java 11, so the call needs only a JSON library, here Jackson:

```java
// PDFShift API v3, https://docs.pdfshift.io/, java.net.http.HttpClient (Java 11+) and Jackson
import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.http.*;
import java.nio.file.*;
import java.util.Map;

String body = new ObjectMapper().writeValueAsString(Map.of(
    "source", Files.readString(Path.of("invoice.html")),
    "format", "A4",
    "use_print", true));
HttpRequest request = HttpRequest.newBuilder(URI.create("https://api.pdfshift.io/v3/convert/pdf"))
    .header("X-API-Key", System.getenv("PDFSHIFT_API_KEY"))
    .header("Content-Type", "application/json")
    .POST(HttpRequest.BodyPublishers.ofString(body))
    .build();
HttpResponse<byte[]> response = HttpClient.newHttpClient()
    .send(request, HttpResponse.BodyHandlers.ofByteArray());
if (response.statusCode() != 200) {
    throw new RuntimeException("PDFShift error: " + new String(response.body()));
}
Files.write(Path.of("invoice.pdf"), response.body());
```

We got the same PDF as Playwright: 3 pages, totals spaced right, the header row repeated, the script ran, 35 KB. The only thing we added to our machine was Jackson's 2.3 MB.

Each request took 2.5 to 3.0 seconds, network round trip from our machine included. For a big batch of your app's pages, add `webhook`: PDFShift sends a POST to your server when each PDF is done, and your threads don't sit waiting.

To convert a web page instead of a string, put its URL in `source`. In Spring Boot, the same client works from any service: render your Thymeleaf template to a string, then send that string. Each PDF up to 5 MB costs 1 credit.

[Create a free account](/register/) for 50 credits a month, no card needed. The same call with OkHttp, Retrofit or Netty, plus headers, cookies and watermarks, is in [our Java guides](/guides/java/). We ran the same kind of test for [PHP](/guides/html-to-pdf-php/), [Python](/guides/html-to-pdf-python/) and [Ruby on Rails](/guides/html-to-pdf-ruby/).
