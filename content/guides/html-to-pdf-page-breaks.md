---
title: "HTML Page Breaks for Print and PDF: Force, Avoid, Fix"
description: "Force a page break with break-before: page, keep cards and headings whole, and fix the print-only CSS and scroll boxes that stop breaks in a PDF."
date: "2026-12-07"
dateModified: "2026-12-22"
author: "Cyril Nicodème"
---

To start a new page when HTML is printed or saved as a PDF, give the element that should open it the CSS rule break-before: page. To keep a card, or a heading and the text under it, on one page, use break-inside: avoid or break-after: avoid. That's all the CSS there is. If yours looks right and the PDF still ignores it, the rule isn't the problem: look for a print-only stylesheet or a screen-high scroll box around it.

## How do I force a page break before an element?

Put `break-before: page` on the element you want at the top of the new page. To put every section heading at the top of a new page:

```
h2 {
  break-before: page;
}
```

Use `break-before` on whatever opens a page, like a chapter heading, and `break-after` on whatever closes one, like a cover page or a signature block. Either one gives the same break; use whichever is easier to add to an element you already style.

Here's what else we found sending 26 test documents through PDFShift on December 7, 2026, on A4 with 40 px margins:

- **It has to be a block.** On an inline `<span>` the rule did nothing, and the whole document stayed on one page. Put it on a `div`, `section`, heading, paragraph or table row.
- **Old templates work as they are.** `page-break-before: always` is the legacy name, and browsers treat it as `break-before: page`. Both gave us the same three pages.
- **The first element is safe.** A rule on the very first heading doesn't add a blank page in front of it.
- **An empty spacer works too.** `<div class="page-break"></div>` with `.page-break { break-after: page; }` forced the break, if you'd rather mark breaks in the HTML than in the CSS.

[PDFShift's API](/pdf-generator-api/) runs the Chromium for you, as we have since 2018. The rule goes in your HTML like any other style, and you send the page in `source`. Here's the call in Node.js 18 or later:

```javascript
import { readFile, writeFile } from "node:fs/promises";

const html = await readFile("report.html", "utf8");

const res = await fetch("https://api.pdfshift.io/v3/convert/pdf", {
  method: "POST",
  headers: {
    "X-API-Key": process.env.PDFSHIFT_API_KEY,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    source: html,
    format: "A4",
    margin: "40px",
    use_print: true, // applies your @media print rules, see below
  }),
});

if (!res.ok) throw new Error(`PDFShift ${res.status}: ${await res.text()}`);
await writeFile("report.pdf", Buffer.from(await res.arrayBuffer()));
```

The response body is the PDF itself. While you're moving breaks around, add `"sandbox": true` to the body: sandbox PDFs don't count against your credits, carry a watermark and are limited to 10 a minute, which is plenty for checking where the pages end.

## How do I keep a card, or a heading and its text, on one page?

`break-inside: avoid` keeps a block in one piece. When a card doesn't fit at the bottom of a page, it moves to the next page whole instead of being cut in two. The one exception is a block taller than a page: ours, 1,400 px high, moved to page 2 and still broke onto page 3. For invoice rows and totals, our [invoice PDF guide](/guides/invoice-pdf-from-html/) has the two rules that keep them together.

Headings need their own rule. Nothing stops a heading from landing at the bottom of one page with its text on the next. In our test report, "4. Next steps" sat alone at the foot of page 2. One line fixed it:

```
h2 {
  break-after: avoid;
}
```

With that rule, the heading moved to the top of page 3, above its paragraph.

:::guide-figure{caption="Page 2 of our 4-page test report, rendered by PDFShift with h2 { break-after: avoid } and with no rule. Our test, December 7, 2026."}
::guide-page-pair{:names='["With break-after: avoid", "No rule"]'}
![Page 2 of the report with break-after: avoid on headings: the documents-by-month table, then section 3, Costs by region, and its paragraphs, ending on a paragraph. Section 4's heading isn't on this page.](/images/guides/html-to-pdf-page-breaks-heading-kept-page-2.webp){width="720" height="1018"}

![The same page with no rule: the same table and section 3, and then the heading 4. Next steps alone on the last line of the page, with none of its text under it.](/images/guides/html-to-pdf-page-breaks-heading-stranded-page-2.webp){width="720" height="1018"}
::
:::

## How do I split a long table across PDF pages?

You mostly don't have to: a long table breaks across pages on its own. Our 40-row test table put rows 1 to 23 on page 1 and rows 24 to 40 on page 2. What you add is control over how it breaks:

- **Repeat the header row.** Give the table a real `<thead>` and send `use_print: true`. Without the flag, page 2 started straight on row 24. With it, the header row was back at the top of page 2. To keep your screen styles, leave the flag off and add `thead { break-inside: avoid; }` to your CSS instead. That repeated the header too.
- **Keep each row whole.** `tr { break-inside: avoid; }` moves a row that doesn't fit to the next page. Without it, our 40-line test invoice came out with one row cut in half.
- **Start a new page at a row you pick.** `break-before: page` on the sixth `<tr>` put rows 6 to 10 on page 2.

## Why does my page break work in the browser but not in the PDF?

Two things made a correct rule do nothing in our tests, and neither raised an error: each came back as a normal-looking PDF.

**The rule is inside `@media print`.** Most advice on printing HTML puts page breaks in a print stylesheet, and that's right when you print from a browser: print preview applies your print CSS. PDFShift renders the page with your screen styles unless you send `use_print: true`. Our three-section test page came back as one page without it and three pages with it. Turn `use_print` on, as in the request above, or move the rule out of `@media print`. With `use_print` on, the rest of your print stylesheet applies too, so look over the whole PDF, not just the page you were fixing.

**The content is in a screen-high scroll box.** App layouts often wrap the page in something like `main { height: 100vh; overflow: auto; }`. In a browser you scroll inside that box. A PDF can't scroll, so the document ends where the box ends. Our 4-page report came back as a single page with an HTTP 200, cut through a line of text. That's how you spot it: exactly one page, with the text stopping mid-line and blank paper below. Break rules can't help, since there's no second page to break onto. You don't have to change your app to fix it. The `css` field adds rules to the page before it's converted, so you can undo the box for the PDF only:

```json
"css": "main { height: auto; overflow: visible; }"
```

With that one field, the same report came back as 4 pages, all of it there.

:::guide-figure{caption="The only page PDFShift returned for our 4-page report inside main { height: 100vh; overflow: auto }. Our test, December 7, 2026."}
![The first page of the November usage report: the title, Prepared December 1, 2026, and section 1's paragraphs, cut through the last line about two thirds of the way down. A dashed line marks the cut, labelled: the PDF ends here, cutting a line of text in half; the rest of the report, 3 more pages, scrolled inside main and never printed.](/images/guides/html-to-pdf-page-breaks-scroll-box-1-page.webp){width="720" height="1016"}
:::

The same `css` field adds page breaks to a page you can't edit, such as a URL you convert: `"css": "h2 { break-before: page; }"` gave us the same three pages as the rule written in the HTML.

## Do page breaks work inside flexbox and grid?

Yes, in Chromium today. A common tip says browsers ignore page breaks inside flex and grid containers. In PDFShift, which renders with Chromium, `break-before: page` worked on the children of a column flex container, a wrapping row flex container and a one-column grid. `break-inside: avoid` kept a card whole inside both flex and grid. We tested simple layouts in Chromium only, so if your print CSS also has to work in other browsers, check them yourself. If a break inside a flex or grid layout still doesn't fire in your PDF, check for a print-only stylesheet, a scroll box or an inline element before you rebuild the layout.

## How do I make a PDF with no page breaks?

This one is for the API, not the browser. Set `format` to a width followed by `xauto`, such as `"794xauto"`, and PDFShift makes one page as tall as your content. The width is in CSS pixels, where an inch is 96 px, so 794 px is about the 210 mm width of an A4 sheet, and your text wraps where it would on A4. Set `margin` to `0` as well: with 40 px margins, our test page's final line spilled onto a second page, and with `0` everything fit on one. Your break rules still count in this mode. Our three-section page with `break-before: page` came out as three pages, so take those rules out first.

Once the pages break where you want them, you can [number them with CSS](/guides/css-page-numbers/) and keep the number off the cover.

To try it on your own template, [create a free account](/register/): you get 50 credits a month, no card needed.
