---
title: "Print CSS: How to Style a Web Page for Print and PDF"
description: "Print CSS gives your page a version made for paper. Copy our stylesheet, set the paper size, keep the colors that matter and print the desktop layout."
date: "2026-12-29"
dateModified: "2026-12-29"
author: "Cyril Nicodème"
faq:
  - question: "Should print CSS go in a separate file?"
    answer: "Print CSS doesn't need its own file. A separate one loaded with media=\"print\" works the same as an @media print block at the end of your main stylesheet. We'd keep the block, because then the print rules sit next to the styles they change, and nobody forgets the second file when a class name changes."
  - question: "Does a page in dark mode print dark?"
    answer: "A page in dark mode can print dark when the reader has \"Background graphics\" ticked, unless your dark colors are limited to screens. Put them inside @media screen and (prefers-color-scheme: dark), and the page prints with its light colors whichever theme the reader uses."
  - question: "How do I add a print button to a page?"
    answer: "Call window.print() when the button is clicked. That opens the browser's print window, where the reader can also pick Save as PDF. Hide the button itself in your print CSS."
  - question: "Can I write print styles in Tailwind?"
    answer: "Tailwind has a print: variant for print styles. print:hidden removes an element from the printed page, and hidden print:block shows one only on paper."
---

Print CSS gives your web page a second version, built for paper and PDF. Put your rules inside `@media print` and they apply when the page is printed, while the screen stays as it was. The paper version should be a lot shorter, because whoever holds it can't click, scroll or open a menu. Someone printing a ferry booking just needs the booking, to show at the port, so the stylesheet below drops the menu, the hotel offer, the buttons and the cookie bar, gives the booking the full width of the sheet, and keeps the "Paid" label green.

## What goes in a print stylesheet?

Walk through your page and ask whether each part helps someone holding a sheet of paper. Anything that needs a click can go. What's left should take the full width. Here's the stylesheet for the booking page:

```
@page {
  size: A4;
  margin: 18mm;
}

@media print {
  /* Only useful on a screen */
  .topbar, aside, button, .cookie {
    display: none;
  }

  /* One column, the full width of the sheet */
  .layout {
    display: block;
    max-width: none;
    margin: 0;
    padding: 0;
  }
  body, main {
    background: none;
  }
  main {
    padding: 0;
    box-shadow: none;
  }

  /* Colors that mean something */
  .status, thead th, .total td {
    print-color-adjust: exact;
  }

  /* Show where links go */
  main a[href^="http"]::after {
    content: " (" attr(href) ")";
  }

  /* Don't cut these in half */
  h2 {
    break-after: avoid;
  }
  tr, img {
    break-inside: avoid;
  }
  img {
    max-width: 100%;
  }
}
```

Swap in your own class names, and put the block at the end of your main stylesheet. Here's what it changes on the booking page:

:::guide-figure{caption="The booking page as a PDF from PDFShift, with the print stylesheet above and with the screen styles."}
::guide-page-pair{:names='["With the print CSS", "Screen styles"]'}
![The booking on a white A4 sheet: the heading, the green Paid label, the Crossing and Payment tables across the full width with dark header rows, and the port instructions with the link address written out. No menu, offer, buttons or cookie bar.](/images/guides/print-css-booking-print-styles.webp){width="1080" height="1528"}

![The same page with its screen styles: a dark menu bar on top, the booking squeezed into a card on the left with its table cells wrapping onto three lines, a hotel offer on the right, three orange buttons, and a dark cookie bar across the bottom.](/images/guides/print-css-booking-screen-styles.webp){width="1080" height="1528"}
::
:::

Watch out for anything with `position: fixed`, like a cookie bar or a chat button, and hide it. It prints on every page, over your text, and nobody can click "Accept all" on paper. A `position: sticky` header prints only once, but you'll probably want to hide that too.

You can usually leave the text size alone. CSS counts 96 pixels to an inch, so 16px text prints at 12pt, which is a normal size for a document.

Page breaks do need a little help. The rules at the end of the stylesheet keep a table row or an image in one piece, and, in Chrome and Edge, stop a heading from sitting alone at the bottom of a page. [Our page breaks guide](/guides/html-to-pdf-page-breaks/) covers the rest, like starting each chapter on a new page.

## How do I set the page size, margins and landscape?

Page size and margins go in their own rule, `@page`, which doesn't need `@media print` around it. `size` takes a name such as `A4` or `letter`, or two lengths, and `margin` is the white space around the content. For landscape, add the word landscape after the size:

```
@page {
  size: A4 landscape;
  margin: 18mm;
}
```

You can also turn just one page sideways. Say your report is in portrait, but one table is too wide for it. Give that table a named page:

```
@page {
  size: A4;
  margin: 18mm;
}
@page wide {
  size: A4 landscape;
}
.price-table {
  page: wide;
}
```

The table gets its own landscape sheet, and the pages before and after it stay in portrait, both in Chrome and through PDFShift.

`size` works in Chrome, Edge, Firefox and, [since version 18.2](https://developer.mozilla.org/en-US/docs/Web/CSS/@page/size), Safari. The exception is the word `landscape`, which Safari doesn't know. If your readers use Safari, write the lengths instead: `size: 297mm 210mm`.

If Chrome prints the date and the page's address around your content, that's its own header and footer. They need room in the margin, so `margin: 0` in `@page` removes them. On a one-page document, add the white space back as padding on the content. Don't do that when there are more pages, because the padding only covers the top of the first page and the bottom of the last, so on page 2 your text starts at the very edge of the sheet. On a longer document, keep the margin, and whoever prints it can untick "Headers and footers" in Chrome's print window.

## Why don't my background colors print?

Browsers leave out background colors to save ink, unless the person printing ticks "Background graphics" in Chrome or "Print backgrounds" in Firefox. Your text changes too. White text would vanish on white paper, so Chrome turns it gray, and a dark table header with white titles comes out as pale words with no background.

`print-color-adjust: exact` tells the browser that a color matters, so it prints without anyone ticking a box:

:::guide-figure{caption="The booking page printed from Chrome with Background graphics off, without and with print-color-adjust: exact on the label and the table headers."}
![Two prints of the top of the booking page. In the first, the Paid label and the table headers are pale gray words with no background. In the second, Paid is white on a green label and the headers are white on a dark band.](/images/guides/print-css-background-colors.webp){width="1520" height="1592"}
:::

Put it on the elements whose color says something, like a status label, a chart or a table header. The rest can stay white, which saves your reader's ink. Chrome before version 136 only knows the older name, so add `-webkit-print-color-adjust: exact` next to it if you need those versions.

To print the background of the whole page, put the property on `html`. Chrome ignores it on `body`, even when `body` is where you set the background.

## Why does my page print in the phone layout?

A page prints in its phone layout because your breakpoints measure the paper, and paper is only about as wide as a tablet. A4 is 794 pixels wide and US Letter is 816. Any margins the browser or a PDF tool adds make that narrower still. With Chrome's default margins, Letter counts as 740 pixels, so a breakpoint at 768 kicks in and your columns stack on top of each other.

Limit your small-screen rules to screens, and paper keeps the desktop layout:

```
@media screen and (max-width: 768px) {
  .layout {
    grid-template-columns: 1fr;
  }
}
```

If your framework writes the breakpoints for you, set the columns again inside `@media print`.

## Why isn't my print CSS working?

A print rule that does nothing either lost to another rule or was never used at all. `@media print` only decides when a rule applies. It doesn't make the rule any stronger, so the usual CSS order still picks the winner. Check these one by one:

- **A later or more specific rule wins.** If `.topbar { display: flex; }` comes after your print block, the menu prints. Move the print block to the end, and use the same selector as the rule you want to beat.
- **An inline style wins.** Scripts often set `style="display: block"` on an element. Your print rule needs `!important` to beat it.
- **The styles never reach paper.** A stylesheet loaded with `media="screen"` is skipped in print, so a page can come out with no styling at all. Load it without the attribute.
- **Your PDF tool renders the screen version.** Then none of your print rules run until you [switch it to print styles](#how-do-i-use-print-css-when-i-make-pdfs-from-code).

## How do I print only one part of the page?

To print one part of a page, hide everything that isn't that part or a parent of it:

```
@media print {
  body :not(:has(#receipt)):not(#receipt):not(#receipt *) {
    display: none;
  }
}
```

You'll often see `visibility: hidden` on everything and `visible` on the one part. That hides the rest of the page but keeps its space. When we printed a receipt from the end of a long page that way, two blank sheets came out after it. With the rule above, the same receipt printed on one page. `:has()` works in Chrome and Edge 105, Safari 15.4 and Firefox 121 or later.

## How do I check a print stylesheet without printing?

While you're writing print CSS, have the browser show the print styles on screen. In Chrome's DevTools, open the Rendering tab and set "[Emulate CSS media type](https://developer.chrome.com/docs/devtools/rendering/emulate-css)" to print. The page updates as you edit.

That view is one long page, though, so it won't show where the sheets end. For that, open the print window and look at its preview, or save the page as a PDF. Check it once with backgrounds off, since that's what your readers get unless they tick the box.

## How do I use print CSS when I make PDFs from code?

When you make PDFs from code, first find out which styles your tool renders, because the tools don't agree:

| By default | PDFShift | Puppeteer and Playwright |
|---|---|---|
| Styles | Screen. `use_print: true` switches to print | Print |
| Background colors | Printed | Left out. `printBackground: true` prints them |
| Paper | A4. Change it with `format` | US Letter. Change it with `format` |
| `size` in your `@page` rule | Turns the page to landscape, but doesn't change the paper | The same, until you set `preferCSSPageSize: true` |

With [PDFShift's API](/pdf-generator-api/), you send your HTML or a URL and get the PDF back. We run the browser for you, and we've run PDFShift since 2018. Here's the booking page with its print styles, in Node.js 18 or later:

```javascript
import { readFile, writeFile } from "node:fs/promises";

const res = await fetch("https://api.pdfshift.io/v3/convert/pdf", {
  method: "POST",
  headers: {
    "X-API-Key": process.env.PDFSHIFT_API_KEY,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    source: await readFile("booking.html", "utf8"),
    format: "A4",
    use_print: true, // use the @media print rules
  }),
});

if (!res.ok) throw new Error(`PDFShift ${res.status}: ${await res.text()}`);
await writeFile("booking.pdf", Buffer.from(await res.arrayBuffer()));
```

If you can't edit the page, send the extra rules in the `css` field. They only apply to the PDF, so they don't need `@media print` around them:

```json
"css": "nav, aside, button { display: none; }"
```

And if your HTML only exists to become a PDF, like an invoice template, skip `@media print` altogether. There's no screen version to undo, so write the styles for paper from the start and keep `@page` for the margins. Do keep `use_print: true` in the call if a table runs past one page, because it also repeats the table's `<thead>` row on every page, as our [invoice guide](/guides/invoice-pdf-from-html/) shows.

To try it on a page of yours, [create a free account](/register/). You get 50 credits a month, and we don't ask for a card.

## Frequently asked questions

### Should print CSS go in a separate file?

Print CSS doesn't need its own file. A separate one loaded with `media="print"` works the same as an `@media print` block at the end of your main stylesheet. We'd keep the block, because then the print rules sit next to the styles they change, and nobody forgets the second file when a class name changes.

### Does a page in dark mode print dark?

A page in dark mode can print dark when the reader has "Background graphics" ticked, unless your dark colors are limited to screens. Put them inside `@media screen and (prefers-color-scheme: dark)`, and the page prints with its light colors whichever theme the reader uses.

### How do I add a print button to a page?

Call `window.print()` when the button is clicked. That opens the browser's print window, where the reader can also pick Save as PDF. Hide the button itself in your print CSS.

### Can I write print styles in Tailwind?

Tailwind has a `print:` variant for print styles. `print:hidden` removes an element from the printed page, and `hidden print:block` shows one only on paper.
