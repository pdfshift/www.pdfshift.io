---
title: "CSS Page Numbers: Print Page X of Y in Chrome and PDFs"
description: "Chrome and Edge print page numbers from a few lines of CSS. Copy the code for Page X of Y, a cover with no number and page 1 after the contents."
date: "2026-12-28"
dateModified: "2026-12-28"
author: "Cyril Nicodème"
faq:
  - question: "What does @page do in CSS?"
    answer: "@page styles the sheet of paper instead of an element: its size, its margins and what prints inside those margins. It only applies when the page is printed or saved as a PDF, so nothing changes on screen."
  - question: "Can a table of contents show page numbers?"
    answer: "A table of contents can't fill in its own page numbers with CSS alone in Chrome yet. The CSS function for this is target-counter(), but it printed nothing in Chrome 159 or through PDFShift. Paged.js does support it. If people read the file on a screen, you may not need the numbers anyway, since links from the contents to each section stay clickable in the PDF."
  - question: "Can I print the chapter title next to the page number?"
    answer: "You can print the chapter title if you write it into the CSS. Give each chapter its own named page and put its title in a margin box, such as @page terms { @bottom-left { content: \"Terms\"; } }. Copying the heading in automatically with string-set doesn't work in Chrome yet."
---

Chrome and Edge can print "Page 1 of 4" at the bottom of every page from a few lines of CSS, with nothing added to your HTML and no library. They've done it since late 2024, so if you've read that browsers can't number pages, that's out of date for those two. That said, the number prints in the margin of the page, and only the `@page` rule can put it there. If yours is missing, stuck on one number or wrong, it was usually set up outside that rule, or there's no margin for it to print in.

## How do I add "Page X of Y" with CSS?

To add "Page X of Y", put this in your stylesheet, then print the page or save it as a PDF:

```
@page {
  size: A4;
  margin: 20mm;

  @bottom-center {
    content: "Page " counter(page) " of " counter(pages);
    font: 9pt sans-serif;
    color: #555;
  }
}
```

`counter(page)` is the current page and `counter(pages)` is the total. The browser counts both for you, so there's nothing to define first. If you only want the number, use `content: counter(page)`.

`@bottom-center` is one of 16 margin boxes around the edge of the sheet, and you can put a number in any of them. Here's where each one prints:

:::guide-figure{caption="One PDF page from PDFShift, with each margin box printing its own name. The employee handbook further down uses bottom-right, the darker one."}
![A printed page with the document area in the middle and 16 labelled boxes in its margins. Five run across the top (top-left-corner, top-left, top-center, top-right and top-right-corner) and five across the bottom, named the same way, with bottom-right highlighted. Three more run down each side: left-top, left-middle and left-bottom, then right-top, right-middle and right-bottom.](/images/guides/css-page-numbers-margin-boxes.webp){width="1457" height="1318"}
:::

If you print on both sides of the paper, you can put the number on the outer edge of each page, as a book does. These two rules replace the `@bottom-center` box above:

```
@page :left {
  @bottom-left { content: counter(page); }
}

@page :right {
  @bottom-right { content: counter(page); }
}
```

## Which browsers print CSS page numbers?

Chrome and Edge print CSS page numbers [from version 131](https://developer.chrome.com/blog/print-margins). Firefox and Safari don't yet: they ignore the margin boxes and print the page without a number.

That matters when other people do the printing, since you can't choose their browser. For an invoice or a contract, we'd make the PDF once with Chromium and send everyone that file, so they all get the same numbers. If people have to print the web page itself, Paged.js is a free JavaScript library that lays the page out in the browser and draws the numbers for you.

Chrome also has a header and footer of its own, with the date, the page's title and address, and a page number. It's the "Headers and footers" checkbox in the print window. You'll want it off when you use your own numbers: Chrome still prints its date and title at the top of a page that already has your number at the bottom.

## How do I leave the page number off the cover?

To print a cover with no number, use `:first` to empty the margin box on the first page:

```
@page :first {
  @bottom-center { content: none; }
}
```

The cover is still counted, so the next page says "Page 2 of 4". If you want it to say 1, you need the next section.

## How do I start at page 1 after the cover and contents?

To get Page 1 after the cover and contents, hold the count still while those front pages print. You'll often be told to put `counter-reset: page 1` on the first chapter instead, but in Chrome that does nothing. Put it on a chapter or on the `html` element, or use `counter-set`, and the pages still run 1, 2, 3, 4, both in Chrome 159 and in PDFs from PDFShift.

So leave the chapters alone. Give the cover and the contents their own kind of page, here called `front`, and tell it to add 0 to the page number:

```
@page {
  size: A4;
  margin: 20mm;
  @bottom-right { content: "Page " counter(page); }
}

@page front {
  counter-increment: page 0 front 1;
  @bottom-right { content: counter(front, lower-roman); }
}

@page front:first {
  @bottom-right { content: none; }
}

.cover, .contents { page: front; }
.cover { break-after: page; }
```

`page 0` keeps the main count at zero, so the first page after the front ones is Page 1, whether the contents take one page or three. `front 1` runs a second count for the front pages, and `lower-roman` prints it as i, ii, iii. The last `@page` rule hides the number on the cover.

:::guide-figure{caption="Pages 2 and 3 of an employee handbook numbered with this CSS. The cover before them has no number. We made the numbers big and purple so you can spot them."}
::guide-page-pair{:names='["Second page: ii", "Third page: Page 1"]'}
![The contents page of an employee handbook, listing six sections, with ii printed at the bottom right.](/images/guides/css-page-numbers-handbook-page-2.webp){width="720" height="1022"}

![The next page of the handbook, which starts with section 1, Working hours, with Page 1 printed at the bottom right.](/images/guides/css-page-numbers-handbook-page-3.webp){width="720" height="1022"}
::
:::

We left "of Y" out on purpose. `counter(pages)` always counts every page in the file, front pages included, so in a 4-page file with two front pages, the last page would say "Page 2 of 4".

To continue the numbering from another document, set the starting number on the first page. This rule prints 13, 14, 15:

```
@page :first {
  counter-increment: page 13;
}
```

## Why is my page number missing, 0, or the same on every page?

What you see on the page usually tells you which rule to look at:

- **There's no number at all.** Look at the margin first. The number prints inside it, so with `margin: 0` there's no room and it disappears. If the margin is fine, check that you're not in Firefox or Safari.
- **It says 0.** You used `counter(page)` outside `@page`, for example in a `::after` or in a footer with `position: fixed`. The page count only exists inside `@page`, and anywhere else it prints 0. Move it to a margin box.
- **It says 1 on every page.** That's a fixed footer with a counter you made yourself. The browser builds the footer once and repeats it, number included. A margin box fixes this one too.
- **There are two numbers.** Your CSS prints one, and the other comes from the browser's own footer or from the tool that makes the PDF. Turn one off.

## How do I number the pages of a PDF I make from code?

The same CSS works when you make the PDF from code. It gave us the same numbers in Puppeteer, in Playwright and through [PDFShift's API](/pdf-generator-api/). With the API there's no browser for you to install or patch: you send HTML or a URL, and we run the Chromium.

Whichever you use, set the margin in your `@page` rule. Puppeteer, Playwright and PDFShift all start with no margin, so a number that shows in Chrome's print window can vanish from the PDF.

You can also number a page you can't edit. PDFShift's `css` field adds rules to any HTML or URL you send. Here it is in Node.js 18 or later:

```javascript
import { writeFile } from "node:fs/promises";

const res = await fetch("https://api.pdfshift.io/v3/convert/pdf", {
  method: "POST",
  headers: {
    "X-API-Key": process.env.PDFSHIFT_API_KEY,
    "Content-Type": "application/json",
    "X-Processor-Version": "142",
  },
  body: JSON.stringify({
    source: "https://pdfshift.io/legal/gdpr/",
    css: `@page {
      margin: 20mm;
      @bottom-center {
        content: "Page " counter(page) " of " counter(pages);
      }
    }`,
  }),
});

if (!res.ok) throw new Error(`PDFShift ${res.status}: ${await res.text()}`);
await writeFile("numbered.pdf", Buffer.from(await res.arrayBuffer()));
```

The `X-Processor-Version` header picks Chromium 142. New accounts already use it, but some older ones default to 116, which doesn't print margin boxes. If your numbers sit inside `@media print`, send `use_print: true` as well, since PDFShift renders the page with your screen styles by default.

The other way to number pages with PDFShift is the `footer` field, a small piece of HTML that PDFShift repeats at the bottom of each page:

```json
"margin": "20mm",
"footer": {
  "source": "<div style=\"font-size:10px;width:100%;text-align:center\">{{title}} · Page {{page}} of {{total}}</div>",
  "height": "20mm",
  "start_at": 2
}
```

We'd use the footer when it has to show the document's title or the date, since `{{title}}` and `{{date}}` are filled in for you. Style it inline, as here, because your page's CSS doesn't reach it. The footer works on Chromium 116 as well. `start_at: 2` skips the cover, but the next page still says 2. If you want roman numerals or a count that starts again after the contents, you'll want the CSS instead.

Page numbers only help if the pages break where they should. Our [page breaks guide](/guides/html-to-pdf-page-breaks/) covers that part, and the [invoice guide](/guides/invoice-pdf-from-html/) puts a footer, breaks and margins together on one document.

## Frequently asked questions

**What does @page do in CSS?**

`@page` styles the sheet of paper instead of an element: its size, its margins and what prints inside those margins. It only applies when the page is printed or saved as a PDF, so nothing changes on screen.

**Can a table of contents show page numbers?**

A table of contents can't fill in its own page numbers with CSS alone in Chrome yet. The CSS function for this is `target-counter()`, but it printed nothing in Chrome 159 or through PDFShift. Paged.js does support it. If people read the file on a screen, you may not need the numbers anyway, since links from the contents to each section stay clickable in the PDF.

**Can I print the chapter title next to the page number?**

You can print the chapter title if you write it into the CSS. Give each chapter its own named page and put its title in a margin box, such as `@page terms { @bottom-left { content: "Terms"; } }`. Copying the heading in automatically with `string-set` doesn't work in Chrome yet.

To number a document of your own, [create a free account](/register/): you get 50 credits a month, no card needed.
