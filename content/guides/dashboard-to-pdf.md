---
title: "Export a dashboard to PDF without losing rows or charts"
description: "A dashboard printed as it is can lose table rows and charts without an error. Give it a PDF view that shows everything, and your server can export that."
date: "2026-12-31"
dateModified: "2026-12-31"
author: "Cyril Nicodème"
faq:
  - question: "How do I convert just one chart to a PDF?"
    answer: "To put one Chart.js chart in a PDF, call its toBase64Image() method and add that PNG to a page with a library like jsPDF. The chart is then an image, so it blurs when someone zooms in. If you need labels that stay sharp, draw the chart in ApexCharts or Highcharts, which use SVG, and print a small HTML page that holds only the chart."
  - question: "Can the PDF keep the filters my user picked?"
    answer: "The PDF keeps your user's filters if you put them in the export link, for example /reports/lending.pdf?branch=harbor&month=2026-11, and use them on the server when you build the page. Show the chosen filters under the title too, so whoever opens the file later knows what it covers."
  - question: "Should I export a dashboard in landscape?"
    answer: "Landscape gives wide charts and tables more room, but it won't bring back what a plain print loses. In landscape, our dashboard's second chart fit on the page, while the table dropped to 7 rows and the last chart was still empty. Make the PDF view first. Then, if you want the width, set landscape to true and change the 178mm in its CSS to 265mm, or your report stays as narrow as before."
---

When you export a dashboard to PDF as it is, the file can look finished and still be missing rows and charts, and no error tells you. So build the dashboard a PDF view first: the same page with every table row showing, every chart already drawn and the menus hidden. Then have your server turn that view into the PDF, and your users get the whole report.

## What does a dashboard lose when you print it as it is?

A dashboard loses whatever you'd have to scroll to see, and anything wider than the paper. We built a sample lending report for a library network, with a menu, three charts and a table of 60 titles, and printed it without changing a line. It came back as one tidy page:

:::guide-figure{caption="The first page of the report from its PDF view, and the whole PDF you get by printing the dashboard as it is."}
::guide-page-pair{:names='["With a PDF view","Printed as it is"]'}
![The first page of the lending report printed from its PDF view: the title, four totals, and the Loans per day and Loans by branch charts, both complete.](/images/guides/dashboard-to-pdf-pdf-view-page-1.webp){width="1242" height="1756"}

![The lending dashboard printed as it is, on one page. Orange marks show four problems: 1, the app's menu; 2, the Loans by branch chart cut off at the right edge; 3, the table ending at row 8; 4, an empty Visits by hour box.](/images/guides/dashboard-to-pdf-plain-print.webp){width="1242" height="1756"}
::
:::

1. The app's menu and the Export PDF button are in the report.
2. The "Loans by branch" chart runs off the page.
3. The table stops at row 8. The other 52 rows were in a box that scrolls, and paper doesn't scroll.
4. "Visits by hour" is empty, because that chart only draws when you scroll down to it.

There's a fifth problem you can't see here: the bars in "Loans by branch" are [a little too short](#why-are-the-bars-in-my-chart-too-short).

Changing the tool that prints the page doesn't help. Playwright and Puppeteer gave us the same 8 rows and the same empty chart, because, like us, they print the page they're given.

If you can't change the app, our `css` and `javascript` options add your own rules and script to the page before we print it. With a few CSS rules we opened the scroll box and hid the menu, and all 60 rows came out. CSS alone didn't fix the charts, but a short script redrew them, and all three were complete. When the app is yours, a PDF view is easier to look after, because the chart code stays in your app.

## How do I make a dashboard ready for PDF?

To make a dashboard ready for PDF, keep the template you have and add a `pdf` class to it when your server builds the page for export. Your users keep the dashboard they know, and the PDF gets its own rules:

```html
<html lang="en" class="pdf">

<style>
  /* A4 is 210 mm wide, minus two margins of 16 mm */
  .pdf main { width: 178mm; flex: none; }
  .pdf .charts { grid-template-columns: 1fr; gap: 0; }

  @media print {
    @page { margin: 16mm; }
    body { background: #fff; }
    .topbar, .sidebar { display: none; }
    main { padding: 0; }

    /* Open the scroll box, so every row prints */
    .rows { max-height: none; overflow: visible; }

    /* Keep charts, totals and rows whole */
    .panel, .tile, tr { break-inside: avoid; }

    /* Start the table on a new page */
    .panel:has(table) { break-before: page; break-inside: auto; }
  }
</style>
```

The line people miss is the width. Chart.js, the library our sample uses, sizes a chart to its box on screen, where there's more room than on paper, and doesn't resize it when the page is printed. Set the paper's width on the page itself, and the chart is the right size from the start. We also tried the usual tip, resizing the charts on the browser's `beforeprint` event, and our chart was still cut off.

Next come the charts. Nobody is going to scroll in the PDF view, so draw them all right away:

```javascript
// Is this the PDF view?
const isPdf = document.documentElement.classList.contains("pdf");

// Before you create any chart
if (isPdf) {
  Chart.defaults.animation = false;
  Chart.defaults.devicePixelRatio = 3;
}

const drawHours = () => new Chart("hours", hoursChart);
if (isPdf) {
  drawHours();
} else {
  // On screen, wait until the reader scrolls to it
  new IntersectionObserver((entries, observer) => {
    if (!entries[0].isIntersecting) return;
    drawHours();
    observer.disconnect();
  }).observe(document.getElementById("hours"));
}

// True once all three charts are drawn
window.reportReady = () => Object.keys(Chart.instances).length === 3;
```

The `devicePixelRatio` line is for print quality. Chart.js draws each chart as an image, and at the default size its labels came out blurry on paper. With the ratio at 3 they're sharp, and our PDF was still only 270 KB.

If your table only keeps the visible rows in the page, as virtual scrolling does, CSS can't bring the others back. Render the full table in this view.

With that CSS and JavaScript in place, our report came out as four pages with all 60 rows:

::guide-figure{caption="Pages 2 to 4 of the report. The header row repeats on each page of the table, and Visits by hour has its bars."}
![Pages 2, 3 and 4 of the lending report. The Most borrowed titles table runs from row 1 to row 60 across the three pages, with its header row at the top of each, and the Visits by hour chart sits under the last rows.](/images/guides/dashboard-to-pdf-pages-2-to-4.webp){width="2000" height="917"}
::

If a card or a heading in your report still splits in the wrong place, our guide to [page breaks in a PDF](/guides/html-to-pdf-page-breaks/) has the fixes.

## Why are the bars in my chart too short?

The bars in a PDF chart come out too short when the page is printed while they're still growing. Chart libraries animate a chart when it first appears, and the print can catch it halfway. The labels and the axis are already in place, so the chart looks finished and shows the wrong numbers. Here's the same data in ApexCharts, with the animation off and on:

:::guide-figure{caption="Quayside had 5,226 loans. With the animation on, its bar prints at about 900."}
::guide-page-pair{:names='["Animation off","Animation on"]'}
![Loans by branch in ApexCharts with animation off. Harbor's bar reaches 15,120, Millbrook 11,840, Eastgate 9,320, Pine Hill 6,710 and Quayside 5,226.](/images/guides/dashboard-to-pdf-apexcharts-animation-off.webp){width="1170" height="920"}

![The same chart printed with animation on. Harbor's bar stops near 11,400, and Quayside's is under 1,000.](/images/guides/dashboard-to-pdf-apexcharts-animation-on.webp){width="1170" height="920"}
::
:::

We printed a full-height bar five times in each of four libraries, with their default settings. All four came out short:

| Library | Height of the printed bar | Turn the animation off |
|---|---|---|
| Highcharts 13.1.1 | 54 to 56% | `plotOptions: { series: { animation: false } }` |
| ECharts 6.1.0 | 58 to 63% | `animation: false` |
| ApexCharts 8.10.2 | 72 to 75%, and less for each bar after the first | `chart: { animations: { enabled: false } }` |
| Chart.js 4.6.4 | 95 to 97% | `Chart.defaults.animation = false` |

Chart.js is the one to watch. A bar that's half its height gets noticed, but one that's 4% short goes out to your customer. With the animation off, every library printed the full bar.

## How do I add an Export PDF button?

Link your Export PDF button to a route on your server that builds the PDF view, sends it to [our HTML to PDF API](/pdf-generator-api/) and returns the file. Here it is in Node with Express, where `renderReport` is your own template. The API key comes with a [free account](/register/), no card needed:

```javascript
import express from "express";

const app = express();

async function makeReportPdf(filters) {
  // Your own template, with class="pdf" on <html>
  const html = await renderReport(filters);

  const response = await fetch("https://api.pdfshift.io/v3/convert/pdf", {
    method: "POST",
    headers: {
      "X-API-Key": process.env.PDFSHIFT_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      source: html,
      format: "A4",
      use_print: true,
      wait_for: "reportReady",
    }),
  });

  if (!response.ok) {
    const reason = await response.text();
    throw new Error(`PDFShift ${response.status}: ${reason}`);
  }
  return Buffer.from(await response.arrayBuffer());
}

app.get("/reports/lending.pdf", async (req, res) => {
  try {
    const pdf = await makeReportPdf(req.query);
    res.attachment("lending-report.pdf").send(pdf);
  } catch (error) {
    console.error(error);
    res.status(502).send("We couldn't make the PDF. Try again.");
  }
});

app.listen(3000);
```

The `use_print: true` option applies your `@media print` rules. Without it we print the page as it looks on screen, and our table was back to 8 rows.

`wait_for: "reportReady"` holds the print until your function returns true, because a page can be loaded and still not be drawn. When we made the charts appear two seconds late, all three boxes printed empty without this option, and all three charts were there with it.

`wait_for` also protects you when something breaks. If a chart never draws, you get a 400 error instead of a report with an empty chart, and your user sees a message.

For a report that goes out every Monday, call the same `makeReportPdf` function from a scheduled job and attach the result to your email. If you're making hundreds at once, one per customer, [send them as a batch and get a webhook](/guides/batch-pdf-generation-webhooks/) when each PDF is done.

## How do I export a dashboard that's behind a login?

To export a dashboard that's behind a login, send us the HTML with the data already in it, as the route above does. Your server knows who's asking, so it builds their page, and we never need to log in. We don't store your documents by default either: the PDF comes straight back in the response. Put the route behind the same login as the dashboard, and check that the user is allowed to see what the filters ask for.

That HTML has to work on its own once it leaves your site. Relative paths like `/css/app.css` won't load then, so use full `https://` addresses for styles, scripts and images. And if the page's scripts call your API for the data, those calls run in our browser, where your user isn't logged in, so put the data in the page instead.

If your dashboard is put together in the browser, your server has no finished HTML to send. In that case, send the URL of its PDF view as the `source`, along with the user's session in `cookies` or `http_headers`:

```json
{
  "source": "https://app.example.com/reports/lending?pdf=1",
  "cookies": [{ "name": "session", "value": "the user's session ID" }],
  "use_print": true,
  "wait_for": "reportReady"
}
```

A page like this fetches its own data, so make `reportReady` return true only after the data is in and the charts are drawn.

## Which way of exporting should you use?

For a report your app sends or offers as a download, use PDFShift: your button costs you one request, and we run the browser behind it. We've run PDFShift since 2018. The PDF view you built works with the first three methods in this table:

| Method | What comes out | What you run | Price |
|---|---|---|---|
| **PDFShift** | A PDF with real text, from a button or a schedule | One request | 50 credits a month free, then $9 a month for 500. A PDF up to 5 MB takes one credit |
| Puppeteer or Playwright | A PDF with real text, from a button or a schedule | Chromium on your server | Free, plus your server |
| The browser's print dialog | A PDF with real text, if the user picks Save as PDF | Nothing | Free |
| html2canvas with jsPDF | A picture of the page, so nobody can select or search the text | A script in the user's browser | Free |

The print dialog is fine for an internal tool, where a colleague can open the PDF view and press Ctrl+P. If you'd rather run the browser yourself, we wrote down what that takes in [Puppeteer in production](/guides/puppeteer-pdf-in-production/).

## Frequently asked questions

### How do I convert just one chart to a PDF?

To put one Chart.js chart in a PDF, call its `toBase64Image()` method and add that PNG to a page with a library like jsPDF. The chart is then an image, so it blurs when someone zooms in. If you need labels that stay sharp, draw the chart in ApexCharts or Highcharts, which use SVG, and print a small HTML page that holds only the chart.

### Can the PDF keep the filters my user picked?

The PDF keeps your user's filters if you put them in the export link, for example `/reports/lending.pdf?branch=harbor&month=2026-11`, and use them on the server when you build the page. Show the chosen filters under the title too, so whoever opens the file later knows what it covers.

### Should I export a dashboard in landscape?

Landscape gives wide charts and tables more room, but it won't bring back what a plain print loses. In landscape, our dashboard's second chart fit on the page, while the table dropped to 7 rows and the last chart was still empty. Make the PDF view first. Then, if you want the width, set `landscape` to `true` and change the `178mm` in its CSS to `265mm`, or your report stays as narrow as before.

*We ran these tests on December 31, 2026, with PDFShift on Chromium 142.*
