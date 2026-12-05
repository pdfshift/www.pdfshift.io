// Markdown to PDF tool (/tools/markdown-to-pdf/): turns markdown into the full HTML document sent to the PDFShift API
import { marked } from 'marked'

export const MARKDOWN_PDF_STYLE = `@page { margin: 18mm 16mm 20mm; }
* { box-sizing: border-box; }
body { margin: 0; font-family: -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; font-size: 11pt; line-height: 1.5; color: #1f2328; }
h1, h2, h3, h4 { line-height: 1.25; margin: 1.4em 0 .5em; break-after: avoid; }
h1 { font-size: 1.9em; margin-top: 0; padding-bottom: .25em; border-bottom: 1px solid #d1d9e0; }
h2 { font-size: 1.4em; padding-bottom: .2em; border-bottom: 1px solid #d1d9e0; }
h3 { font-size: 1.15em; }
p, ul, ol, table, pre, blockquote { margin: 0 0 .9em; }
a { color: #0969da; }
ul, ol { padding-left: 1.6em; }
li > input[type=checkbox] { margin: 0 .4em 0 -1.3em; vertical-align: middle; }
li:has(> input[type=checkbox]) { list-style: none; }
code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: .88em; background: #f0f2f4; padding: .15em .35em; border-radius: 4px; }
pre { background: #f6f8fa; border: 1px solid #d1d9e0; border-radius: 6px; padding: .8em 1em; white-space: pre-wrap; word-break: break-word; }
pre code { background: none; padding: 0; font-size: .85em; }
table { border-collapse: collapse; max-width: 100%; }
th, td { border: 1px solid #d1d9e0; padding: .35em .7em; }
th { background: #f6f8fa; font-weight: 600; }
blockquote { margin-left: 0; padding: 0 1em; color: #59636e; border-left: .25em solid #d1d9e0; }
hr { border: 0; border-top: 1px solid #d1d9e0; margin: 1.5em 0; }
img { max-width: 100%; }`

export const PAGE_NUMBERS_FOOTER = '<div style="font-family: Arial, sans-serif; font-size: 9px; color: #59636e; text-align: center; width: 100%;">Page {{page}} of {{total}}</div>'

const escapeHtml = (text) => text.replace(/[&<>"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char])

// The first "# " heading becomes the document title
export const markdownTitle = (markdown) => {
    const match = markdown.match(/^#\s+(.+?)\s*#*\s*$/m)
    return match ? match[1].trim() : 'Document'
}

export const markdownToHtml = (markdown) => [
    '<!DOCTYPE html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="utf-8">',
    `<title>${escapeHtml(markdownTitle(markdown))}</title>`,
    `<style>\n${MARKDOWN_PDF_STYLE}\n</style>`,
    '</head>',
    '<body>',
    marked.parse(markdown, { gfm: true, async: false }).trim(),
    '</body>',
    '</html>'
].join('\n')
