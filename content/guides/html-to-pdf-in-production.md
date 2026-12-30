---
title: "HTML to PDF in production: library, browser or API?"
description: "Print HTML with one shared Chromium, four PDFs at a time: 20 payslips took 218 MB of memory, not the 1,092 MB of a browser each. Or use an API."
date: "2026-12-30"
dateModified: "2026-12-30"
author: "Cyril Nicodème"
faq:
  - question: "Can I make the PDF in my user's browser instead of on a server?"
    answer: "You can make the PDF in the browser when the person on the page is the one who keeps the file. window.print() lets them save it as a PDF with no library at all. Your code never gets that file, though, so to email it, store it or make it at night, you need a server or an API."
  - question: "Can I run headless Chromium for PDFs on AWS Lambda?"
    answer: "Headless Chromium runs on Lambda with puppeteer-core and the @sparticuz/chromium package. Together they zip to 84 MB, which is over Lambda's 50 MB limit for a direct upload, so you deploy them through S3, a layer or a container image."
  - question: "Is WeasyPrint safe to use with HTML from users?"
    answer: "WeasyPrint needs extra setup before it's safe with HTML from users. Its docs warn about high memory use, endless renderings and local file leaks when the HTML or CSS isn't trusted. Run it as a user with limited access to files, network and memory, and give each rendering a time limit."
---

In production, print your HTML with Chromium, the engine inside Chrome, so the PDF looks like the page you built. Browsers eat memory, though, so share one and let it make only a few PDFs at once. When we asked for 20 payslips at the same moment, a new browser for each took 1,092 MB, while one browser making four at a time took 218 MB and finished sooner. You can set that up yourself with Playwright, or send the HTML to an API like ours and keep browsers off your servers.

## Which HTML to PDF tool should you use in production?

The right tool depends on what's in your HTML. If a script draws a chart, or a framework like React builds the page, you need a real browser to print it, and the next question is who looks after that browser: you or us. If it's a static document written for paper, you can skip the browser.

| Tool | Engine | Your JavaScript | You keep running | Price |
|---|---|---|---|---|
| **PDFShift** | Chromium | Runs | Nothing | 50 PDFs a month free, then $9 a month for 500 |
| Playwright or Puppeteer | Chromium | Runs | A browser in your app | Free, plus your server |
| Gotenberg | Chromium | Runs | A Docker container | Free, plus your server |
| WeasyPrint | Its own | Doesn't run | A Python process | Free, plus your server |
| Prince | Its own | Off by default | A program on your server | From about $2,000 a year for startups |

We left wkhtmltopdf out of the table because its repository was archived on January 2, 2023, and nobody fixes it anymore. If you're still on it, here's [how to move off it](/alternatives/wkhtmltopdf/).

### PDFShift

PDFShift is us. You send the HTML in one request, and the PDF comes back looking the way Chrome shows your page. The browser, its memory and its updates are our job. We've run PDFShift since 2018. It works from any language that can make an HTTP request. We count in credits, and one credit covers a PDF of up to 5 MB, so a payslip or an invoice costs you one.

### Playwright or Puppeteer

Playwright and Puppeteer put Chromium inside your own code, where you can click around a page or log in before you print it. They make sense when your team already runs browsers for other work. Both are free and both call the same `page.pdf()`, but the real work is everything around that call: closing pages, setting time limits, installing fonts, and checking your templates again when an update brings a newer Chromium. We cover that for [Playwright](/guides/playwright-pdf-in-production/) and for [Puppeteer](/guides/puppeteer-pdf-in-production/).

### Gotenberg

Gotenberg is Chromium in a Docker container that you send HTML to over HTTP. Teams use it when documents can't leave their own network. It comes with its own limits: it makes six PDFs at once at most, lets the rest wait, and by default restarts Chromium every 100 conversions. The software is free but the container has to stay on, and one always-on instance with 1 vCPU and 1 GiB on Google Cloud Run in Iowa costs [$47.34 a month](/alternatives/gotenberg/). For comparison, we'd make 5,000 PDFs for you for $39 a month.

### WeasyPrint

WeasyPrint is a Python library for static documents, like invoices and letters. It follows the CSS rules for paper, page numbers and running headers included, and there's no browser to install. It doesn't run JavaScript, and because it isn't Chrome, a layout you built in Chrome can come out different. Try your own template first. We ran an invoice through it in [HTML to PDF in Python](/guides/html-to-pdf-python/).

### Prince

Prince is made for books and long reports, the kind with footnotes and cross-references. For a payslip it's more than you need, and you'd pay for it: a commercial license starts at around [$2,000 a year](https://www.princexml.com/purchase/) for startups.

## How many PDFs should you render at once?

Start with four PDFs at a time. PDF requests come in bunches: payslips go out on the last day of the month, and everyone clicks Download in the same minute. So we made 20 payslips, one page each, asked for all of them at once and watched the memory.

<figure class="my-8">
<p style="margin:0 0 4px;font-weight:600">Peak memory while making 20 payslip PDFs</p>
<svg width="100%" height="472" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="h2pp-mem-title h2pp-mem-desc" style="display:block;margin:8px 0" font-family="DM Sans, sans-serif">
<title id="h2pp-mem-title">Peak memory while making 20 payslip PDFs</title>
<desc id="h2pp-mem-desc">Bars on one scale from 0 MB. PDFShift, 20 calls at once, the calling process: 49 MB. Playwright with one shared browser: 164 MB for 1 PDF at a time, 218 MB for 4, 299 MB for 8 and 582 MB for all 20 at once. Playwright with a new browser for each PDF: 1,092 MB. WeasyPrint: 148 MB in 1 process and 366 MB in 4 processes.</desc>
<text x="0" y="22" style="font-size:14px;font-weight:600" fill="#0A0C3D">PDFShift</text>
<text x="0" y="46" style="font-size:14px" fill="#0A0C3D">20 calls at once, in your own process</text>
<rect x="0" y="52" width="3.6%" height="14" rx="3" fill="#6C47FF"/>
<text x="5.1%" y="64" style="font-size:14px" fill="#0A0C3D">49 MB</text>
<text x="0" y="96" style="font-size:14px;font-weight:600" fill="#0A0C3D">Playwright, one shared browser</text>
<text x="0" y="120" style="font-size:14px" fill="#0A0C3D">1 PDF at a time</text>
<rect x="0" y="126" width="12.0%" height="14" rx="3" fill="#4C556D"/>
<text x="13.5%" y="138" style="font-size:14px" fill="#0A0C3D">164 MB</text>
<text x="0" y="164" style="font-size:14px" fill="#0A0C3D">4 at a time</text>
<rect x="0" y="170" width="16.0%" height="14" rx="3" fill="#4C556D"/>
<text x="17.5%" y="182" style="font-size:14px" fill="#0A0C3D">218 MB</text>
<text x="0" y="208" style="font-size:14px" fill="#0A0C3D">8 at a time</text>
<rect x="0" y="214" width="21.9%" height="14" rx="3" fill="#4C556D"/>
<text x="23.4%" y="226" style="font-size:14px" fill="#0A0C3D">299 MB</text>
<text x="0" y="252" style="font-size:14px" fill="#0A0C3D">All 20 at once</text>
<rect x="0" y="258" width="42.6%" height="14" rx="3" fill="#4C556D"/>
<text x="44.1%" y="270" style="font-size:14px" fill="#0A0C3D">582 MB</text>
<text x="0" y="302" style="font-size:14px;font-weight:600" fill="#0A0C3D">Playwright, a new browser for each PDF</text>
<text x="0" y="326" style="font-size:14px" fill="#0A0C3D">20 browsers at once</text>
<rect x="0" y="332" width="80.0%" height="14" rx="3" fill="#FF9D28"/>
<text x="81.5%" y="344" style="font-size:14px" fill="#0A0C3D">1,092 MB</text>
<text x="0" y="376" style="font-size:14px;font-weight:600" fill="#0A0C3D">WeasyPrint</text>
<text x="0" y="400" style="font-size:14px" fill="#0A0C3D">1 process</text>
<rect x="0" y="406" width="10.8%" height="14" rx="3" fill="#4C556D"/>
<text x="12.3%" y="418" style="font-size:14px" fill="#0A0C3D">148 MB</text>
<text x="0" y="444" style="font-size:14px" fill="#0A0C3D">4 processes</text>
<rect x="0" y="450" width="26.8%" height="14" rx="3" fill="#4C556D"/>
<text x="28.3%" y="462" style="font-size:14px" fill="#0A0C3D">366 MB</text>
</svg>
<figcaption class="mt-2 text-center text-sm text-gray-600">Three runs each, middle result, December 30, 2026. For PDFShift, it's the memory of the process that sends the requests. The PDFs are made on our servers.</figcaption>
</figure>

Sharing one browser saved the most. With all 20 payslips open at once, it took 582 MB instead of 1,092 MB. Making them four at a time brought that down to 218 MB, and it cost next to nothing in time: 0.7 seconds for all 20, against 0.6 seconds with no limit and 1.1 seconds with a new browser for each.

WeasyPrint surprised us. It has no browser to load, so you'd expect it to be the light option, and with one process it did use a little less than Chromium. But for four at once we started four processes, and each one loaded its own copy of everything. That took 366 MB, more than Chromium needed for the same four.

With an API, your server hardly notices the rush. The process that sent all 20 payslips to PDFShift stayed at 49 MB, and it had every PDF back in 2.8 seconds, including the trip over the internet.

If you run the browser yourself, find your own number, because our payslip is a light page. Take the heaviest document you have, print four copies at once and watch the memory. If there's room left, raise the limit, and if it's tight, lower it.

Our test ran on a MacBook with 64 GB of memory, with Playwright 1.66.1, WeasyPrint 70.0 and PDFShift on Chromium 142. The memory figures are the physical footprint on macOS, which Activity Monitor shows as Memory. If you add up the resident memory of each process instead, you'll get a much higher number, because memory the processes share is counted more than once.

## What does production HTML to PDF code look like?

Production code for HTML to PDF needs one shared browser, a limit on how many PDFs run at once, and a time limit on everything that can hang. Here it is in Node with Playwright and [p-limit](https://www.npmjs.com/package/p-limit):

```javascript
import { chromium } from 'playwright';
import pLimit from 'p-limit';

// One browser, kept open. At most 4 PDFs at once, the rest wait
const browser = await chromium.launch();
const limit = pLimit(4);

export const htmlToPdf = (html) => limit(async () => {
    const context = await browser.newContext();
    // The whole job gets 20 seconds, then closing the context ends it
    const deadline = setTimeout(() => context.close(), 20_000);
    try {
        const page = await context.newPage();
        try {
            // Images and scripts get 10 seconds
            await page.setContent(html, { timeout: 10_000 });
        } catch (error) {
            // Out of time: print what has loaded
            if (error.name !== 'TimeoutError') throw error;
        }
        await page.evaluate(() => document.fonts.ready);
        return await page.pdf({ format: 'A4', printBackground: true });
    } finally {
        clearTimeout(deadline);
        await context.close(); // also runs when a job fails
    }
});
```

Then we gave it the 20 payslips again, plus three broken ones. All 20 good payslips were ready in under two seconds, and each broken one ran into a limit:

- **A logo that never loads.** After 10 seconds the code stopped waiting and printed the payslip without its logo. If you leave out the `catch`, you get no PDF at all.
- **A script that never ends.** The job was closed after 20 seconds, so it stopped holding up the next PDF.
- **A web font that never arrives.** This one was closed after 20 seconds too, because the code waits for fonts before it prints.

::guide-figure{caption="The same payslip from the code above, when the logo loads and when it never does."}
:::guide-page-pair{:names='["Logo loaded", "Logo never loaded"]'}
![Payslip for Ana Torres from Harbor Bakery, December 2026, with the bakery's green mark and name at the top left, her hours and deductions, and net pay of $3,444.63.](/images/guides/html-to-pdf-in-production-payslip.webp){width="744" height="1052"}

![The same payslip with an empty space where the logo should be. The hours, deductions and net pay are all there.](/images/guides/html-to-pdf-in-production-payslip-no-logo.webp){width="744" height="1052"}
:::
::

Decide for each document whether it's still good enough with an image missing. A payslip without a logo is still a payslip, so send it. A contract with a scanned page missing shouldn't go out, so for that one, let the error through and try again.

Better still, don't fetch anything while you print. Put the logo and the fonts inside the HTML as data URIs and there's nothing left to wait for. Embedding the fonts also fixes the PDF that looks right on your laptop and wrong on the server, which usually means the server doesn't have the font.

One thing this code doesn't catch is a crash of Chromium itself, and after one, every new PDF fails. [Launching a new browser after a crash](/guides/playwright-pdf-in-production/#what-if-chromium-itself-crashes) takes a few more lines.

## Where should the PDF work run?

Keep the PDF work off your web server, so a PDF that eats all the memory can't take your site down with it. When someone clicks Download, put a job in a queue and answer right away. A separate worker makes the PDF, saves it and sends the link.

<figure class="my-8">
<div class="overflow-hidden rounded-lg border border-purple-400">
<svg width="100%" height="408" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="h2pp-list-title h2pp-list-desc" style="display:block" font-family="DM Sans, sans-serif">
<title id="h2pp-list-title">A list of payslips to download while the PDFs are being made</title>
<desc id="h2pp-list-desc">December payslips, 2 of 20 ready. The first two have a Download link, the next four say Making PDF, and the rest say Waiting.</desc>
<text x="16" y="34" style="font-size:16px;font-weight:600" fill="#0A0C3D">December payslips</text>
<svg x="100%" y="0" width="1" height="56" style="overflow:visible"><text x="-16" y="34" style="font-size:14px;text-anchor:end" fill="#0A0C3D">2 of 20 ready</text></svg>
<rect x="0" y="56" width="100%" height="1" fill="#E5E7EB"/>
<text x="16" y="83" style="font-size:14px" fill="#0A0C3D">Ana Torres</text>
<svg x="100%" y="56" width="1" height="44" style="overflow:visible"><path d="M-110 15v9m-4-4l4 4 4-4m-10 8h12" style="fill:none;stroke:#6C47FF;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"/><text x="-94" y="27" style="font-size:14px;font-weight:600" fill="#6C47FF">Download</text></svg>
<rect x="0" y="100" width="100%" height="1" fill="#E5E7EB"/>
<text x="16" y="127" style="font-size:14px" fill="#0A0C3D">Ben Okafor</text>
<svg x="100%" y="100" width="1" height="44" style="overflow:visible"><path d="M-110 15v9m-4-4l4 4 4-4m-10 8h12" style="fill:none;stroke:#6C47FF;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"/><text x="-94" y="27" style="font-size:14px;font-weight:600" fill="#6C47FF">Download</text></svg>
<rect x="0" y="144" width="100%" height="1" fill="#E5E7EB"/>
<text x="16" y="171" style="font-size:14px" fill="#0A0C3D">Chloe Martin</text>
<svg x="100%" y="144" width="1" height="44" style="overflow:visible"><circle cx="-110" cy="22" r="6" style="fill:none;stroke:#DDD6FE;stroke-width:2"/><path d="M-110 16a6 6 0 0 1 6 6" style="fill:none;stroke:#6C47FF;stroke-width:2;stroke-linecap:round"/><text x="-94" y="27" style="font-size:14px;font-weight:400" fill="#0A0C3D">Making PDF</text></svg>
<rect x="0" y="188" width="100%" height="1" fill="#E5E7EB"/>
<text x="16" y="215" style="font-size:14px" fill="#0A0C3D">Dev Patel</text>
<svg x="100%" y="188" width="1" height="44" style="overflow:visible"><circle cx="-110" cy="22" r="6" style="fill:none;stroke:#DDD6FE;stroke-width:2"/><path d="M-110 16a6 6 0 0 1 6 6" style="fill:none;stroke:#6C47FF;stroke-width:2;stroke-linecap:round"/><text x="-94" y="27" style="font-size:14px;font-weight:400" fill="#0A0C3D">Making PDF</text></svg>
<rect x="0" y="232" width="100%" height="1" fill="#E5E7EB"/>
<text x="16" y="259" style="font-size:14px" fill="#0A0C3D">Elena Rossi</text>
<svg x="100%" y="232" width="1" height="44" style="overflow:visible"><circle cx="-110" cy="22" r="6" style="fill:none;stroke:#DDD6FE;stroke-width:2"/><path d="M-110 16a6 6 0 0 1 6 6" style="fill:none;stroke:#6C47FF;stroke-width:2;stroke-linecap:round"/><text x="-94" y="27" style="font-size:14px;font-weight:400" fill="#0A0C3D">Making PDF</text></svg>
<rect x="0" y="276" width="100%" height="1" fill="#E5E7EB"/>
<text x="16" y="303" style="font-size:14px" fill="#0A0C3D">Finn Larsen</text>
<svg x="100%" y="276" width="1" height="44" style="overflow:visible"><circle cx="-110" cy="22" r="6" style="fill:none;stroke:#DDD6FE;stroke-width:2"/><path d="M-110 16a6 6 0 0 1 6 6" style="fill:none;stroke:#6C47FF;stroke-width:2;stroke-linecap:round"/><text x="-94" y="27" style="font-size:14px;font-weight:400" fill="#0A0C3D">Making PDF</text></svg>
<rect x="0" y="320" width="100%" height="1" fill="#E5E7EB"/>
<text x="16" y="347" style="font-size:14px" fill="#0A0C3D">Grace Kim</text>
<svg x="100%" y="320" width="1" height="44" style="overflow:visible"><circle cx="-110" cy="22" r="6" style="fill:none;stroke:#9CA3AF;stroke-width:2"/><text x="-94" y="27" style="font-size:14px;font-weight:400" fill="#0A0C3D">Waiting</text></svg>
<rect x="0" y="364" width="100%" height="1" fill="#E5E7EB"/>
<text x="16" y="391" style="font-size:14px" fill="#0A0C3D">Hugo Meyer</text>
<svg x="100%" y="364" width="1" height="44" style="overflow:visible"><circle cx="-110" cy="22" r="6" style="fill:none;stroke:#9CA3AF;stroke-width:2"/><text x="-94" y="27" style="font-size:14px;font-weight:400" fill="#0A0C3D">Waiting</text></svg>
</svg>
</div>
<figcaption class="mt-2 text-center text-sm text-gray-600">What your users see while the worker makes four payslips at a time.</figcaption>
</figure>

Give each job an ID and use it as the file name, so when a job fails halfway and runs again, it replaces the file instead of leaving a second one.

### What if your users write the HTML?

When your users write the HTML, your server opens whatever they put in it. An image tag that points at an internal address makes your browser request it from inside your network. When everything the page needs is embedded, you can block every request it makes:

```javascript
const context = await browser.newContext({
    offline: true,
    serviceWorkers: 'block',
});
await context.route('**/*', (route) => route.abort());
```

We tried it with a frame pointing at the machine itself and a script calling the address where cloud servers keep their credentials. Both were blocked, and an embedded image still printed. Block outgoing traffic on the worker's network too, so you don't depend on your code alone. And turn on Chromium's sandbox with `chromiumSandbox: true`, because Playwright leaves it off.

## How do you do the same job with an API?

With an API, you swap out one function. This one takes the same HTML and returns the same kind of PDF, so the rest of your code doesn't change:

```javascript
export async function htmlToPdf(html) {
    const url = 'https://api.pdfshift.io/v3/convert/pdf';
    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'X-API-Key': process.env.PDFSHIFT_API_KEY,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            source: html,
            format: 'A4',
            use_print: true, // use print CSS, like page.pdf()
            timeout: 10, // after 10 seconds, print what has loaded
        }),
    });
    if (!res.ok) {
        throw new Error(`${res.status}: ${await res.text()}`);
    }
    return Buffer.from(await res.arrayBuffer());
}
```

There's no browser to share, cap or update, and the HTML your users write never loads inside your network.

Keep the `use_print` line. Playwright prints with your print CSS, but we use your screen CSS unless you ask for print. Without that line, the PDF can look different, and a long table can lose its header row after page 1.

Keep the `timeout` line too. With it, the payslip with the logo that never loads came back in 11 seconds. Without it, the same payslip took a minute on a paid plan.

You can send 250 conversions a minute, and past that you get a `429`, so wait and send that one again. For a big run, add a webhook to each request: up to 50 run at the same time, and we call your server as each PDF is ready. [Batch PDF generation with webhooks](/guides/batch-pdf-generation-webhooks/) has that code.

Payslips are private, so it matters where they go. Our servers are in France, and we don't store your documents unless you ask us for a link or use a webhook. In those two cases, we delete the file after two days.

If all you want is the PDF, [create a free account](/register/), no card needed, and send us your heaviest template. The free plan has a 15 MB file limit and a 30-second timeout. If you'd like to compare us with the other services first, we put them side by side in [Best PDF generation APIs](/guides/best-pdf-generation-apis/).

## Frequently asked questions

### Can I make the PDF in my user's browser instead of on a server?

You can make the PDF in the browser when the person on the page is the one who keeps the file. `window.print()` lets them save it as a PDF with no library at all. Your code never gets that file, though, so to email it, store it or make it at night, you need a server or an API. We compare the browser options in [Generate a PDF in JavaScript](/guides/html-to-pdf-javascript/).

### Can I run headless Chromium for PDFs on AWS Lambda?

Headless Chromium runs on Lambda with `puppeteer-core` and the `@sparticuz/chromium` package. Together they zip to 84 MB, which is over Lambda's 50 MB limit for a direct upload, so you deploy them through S3, a layer or a container image. The steps are in [Puppeteer PDFs on AWS Lambda](/guides/puppeteer-pdf-aws-lambda/).

### Is WeasyPrint safe to use with HTML from users?

WeasyPrint needs extra setup before it's safe with HTML from users. [Its docs](https://doc.courtbouillon.org/weasyprint/stable/first_steps.html#security) warn about high memory use, endless renderings and local file leaks when the HTML or CSS isn't trusted. Run it as a user with limited access to files, network and memory, and give each rendering a time limit.
