// The text the Text to PDF tool opens with (/tools/text-to-pdf/)
export const SAMPLE_TEXT = `Release notes: invoice exports, December 2026

Plain text keeps every line break and space you type, so the columns
below stay lined up in the PDF.

Changes
-------
- Invoices print the customer's VAT number under the address.
- Long tables repeat their header row on every page.
- Fixed: the logo was missing when the CDN was slow.

Exports last week
Day         PDFs   Failed
Monday       412        0
Tuesday      398        2
Wednesday    455        0

Customer names now print as typed: Zoë Müller, José Núñez, Łukasz Wiśniewski.

The failed calls, with the full request URL from the log:
https://api.example.com/v1/exports/invoices/2026-12/retry?ids=inv_8f3a2c91d7e04b6f,inv_1b7d9e05a3c24f88&notify=billing%40example.com&format=A4

Next: a cover page for the monthly report.
`
