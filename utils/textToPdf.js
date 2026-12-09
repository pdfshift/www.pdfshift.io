// Text to PDF tool (/tools/text-to-pdf/): turns plain text into the full HTML document sent to the PDFShift API.
// The page numbers footer is PAGE_NUMBERS_FOOTER from markdownToPdf.js, shared with the Markdown tool.

export const TEXT_FONTS = {
    Monospace: 'ui-monospace, "DejaVu Sans Mono", Menlo, Consolas, monospace',
    Sans: '-apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    Serif: 'Georgia, "Times New Roman", serif'
}

// pre-wrap keeps every space, tab and line break; overflow-wrap breaks a long line (a URL, a hash) at the page edge instead of cutting it off
export const textStyle = (font) => `@page { margin: 18mm 16mm 20mm; }
body { margin: 0; color: #1f2328; }
.text { font-family: ${TEXT_FONTS[font] || TEXT_FONTS.Monospace}; font-size: ${font === 'Monospace' ? '9.5pt' : '11pt'}; line-height: 1.5; white-space: pre-wrap; overflow-wrap: anywhere; tab-size: 8; }`

const escapeHtml = (text) => text.replace(/[&<>"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char])

// The first line with text becomes the document title
export const textTitle = (text) => (text.split('\n').find(line => line.trim()) || 'Document').trim().slice(0, 80)

export const textToHtml = (text, font = 'Monospace') => [
    '<!DOCTYPE html>',
    '<html>',
    '<head>',
    '<meta charset="utf-8">',
    `<title>${escapeHtml(textTitle(text))}</title>`,
    `<style>\n${textStyle(font)}\n</style>`,
    '</head>',
    '<body>',
    `<div class="text">${escapeHtml(text.replace(/\r\n?/g, '\n'))}</div>`,
    '</body>',
    '</html>'
].join('\n')
