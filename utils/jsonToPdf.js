// JSON to PDF tool (/tools/json-to-pdf/): reads JSON and lays it out as the HTML document sent to the PDFShift API.
// The parser keeps key order and each number exactly as written (JSON.parse would turn 12.50 into 12.5
// and 1234567890123456789 into 1234567890123456800), and reports the line and column of a syntax error.
// Parsed values: { t: 'object', entries: [[key, value]] } | { t: 'array', items } | { t: 'string' | 'number' | 'literal', v }

export const JSON_MAX_DEPTH = 20

export class JsonSyntaxError extends Error {
    constructor (message, text, index) {
        const before = text.slice(0, index).split('\n')
        super(`${message} on line ${before.length}, column ${before[before.length - 1].length + 1}.`)
    }
}

export const parseJson = (text) => {
    let i = 0
    const fail = (message, at = i) => { throw new JsonSyntaxError(message, text, at) }
    let comma = 0
    const space = () => { while (i < text.length && ' \t\n\r'.includes(text[i])) i++ }
    const found = () => i >= text.length ? 'the end of the text' : /^\/[/*]/.test(text.slice(i, i + 2)) ? 'a comment, which JSON doesn\'t allow' : /[\p{Z}\p{Cf}]/u.test(text[i]) ? 'a non-breaking or invisible space, which JSON doesn\'t allow (replace it with a normal space)' : `"${text[i]}"`

    const string = () => {
        let out = ''
        i++
        while (true) {
            if (i >= text.length) fail('This text in quotes never ends')
            const char = text[i]
            if (char === '"') { i++; return out }
            if (char === '\n' || char === '\r') fail('There\'s no closing quote before the line ends (a line break inside the text is written as \\n)')
            if (char === '\t') fail('A tab inside quotes needs to be written as \\t')
            if (char < ' ') fail(`A control character inside quotes needs to be written as \\u${char.charCodeAt(0).toString(16).padStart(4, '0')}`)
            if (char === '\\') {
                const next = text[i + 1]
                const simple = { '"': '"', '\\': '\\', '/': '/', b: '\b', f: '\f', n: '\n', r: '\r', t: '\t' }
                if (next in simple) { out += simple[next]; i += 2; continue }
                if (next === 'u' && /^[0-9a-fA-F]{4}$/.test(text.slice(i + 2, i + 6))) {
                    out += String.fromCharCode(parseInt(text.slice(i + 2, i + 6), 16))
                    i += 6
                    continue
                }
                fail('This backslash doesn\'t start a valid escape')
            }
            out += char
            i++
        }
    }

    const value = (depth) => {
        if (depth > JSON_MAX_DEPTH) fail(`This is nested more than ${JSON_MAX_DEPTH} levels deep, the most this page lays out`)
        space()
        const char = text[i]
        if (char === '{') {
            i++
            const entries = []
            space()
            if (text[i] === '}') { i++; return { t: 'object', entries } }
            while (true) {
                space()
                if (text[i] === '}') fail('There\'s a comma after the last item', comma)
                if (text[i] !== '"') fail(text[i] === '\'' ? 'Keys need double quotes, not single quotes' : `Expected a key in double quotes, found ${found()}`)
                const key = string()
                space()
                if (text[i] !== ':') fail(`Expected ":" after the key "${key}", found ${found()}`)
                i++
                entries.push([key, value(depth + 1)])
                space()
                if (text[i] === ',') { comma = i++; continue }
                if (text[i] === '}') { i++; return { t: 'object', entries } }
                fail(`Expected "," or "}", found ${found()}`)
            }
        }
        if (char === '[') {
            i++
            const items = []
            space()
            if (text[i] === ']') { i++; return { t: 'array', items } }
            while (true) {
                space()
                if (text[i] === ']') fail('There\'s a comma after the last item', comma)
                items.push(value(depth + 1))
                space()
                if (text[i] === ',') { comma = i++; continue }
                if (text[i] === ']') { i++; return { t: 'array', items } }
                fail(`Expected "," or "]", found ${found()}`)
            }
        }
        if (char === '"') return { t: 'string', v: string() }
        if (char === '\'') fail('Text values need double quotes, not single quotes')
        if (/^\/[/*]/.test(text.slice(i, i + 2))) fail('JSON doesn\'t allow comments')
        const number = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/.exec(text.slice(i))
        if (number && number[0]) { i += number[0].length; return { t: 'number', v: number[0] } }
        for (const word of ['true', 'false', 'null']) {
            if (text.startsWith(word, i)) { i += word.length; return { t: 'literal', v: word } }
        }
        fail(`Expected a value, found ${found()}`)
    }

    if (text.charCodeAt(0) === 0xFEFF) i = 1
    const result = value(0)
    space()
    if (i < text.length) fail(`Expected the end of the JSON, found ${found()}`)
    return result
}

const escapeHtml = (text) => text.replace(/[&<>"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char])

// "order_id" and "orderId" read "Order id", "total" reads "Total". Any other key can be data (a date, a code, a package
// or a name like "iPhone 15 Pro"), so an object with one prints all of its keys as typed.
const CODE_KEYS = [/^_+\p{L}+$/u, /^\p{Ll}+\d{0,2}(_(\p{Ll}+\d{0,2}|\p{Lu}{3,}|\d{1,2}))*$/u, /^\p{Ll}{2,}\d{0,2}(?=\p{Lu})(\p{Lu}\p{Ll}+\d{0,2})*(ID|URL)?$/u]
const isCodeKey = (key) => CODE_KEYS.some(pattern => pattern.test(key))
export const readableLabel = (key) => {
    if (!isCodeKey(key)) return key
    const words = key.replace(/([\p{Ll}\d])(\p{Lu})/gu, '$1 $2').replace(/_+/g, ' ').trim().toLowerCase()
    return words[0].toUpperCase() + words.slice(1)
}

const isPlain = (node) => node.t === 'string' || node.t === 'number' || node.t === 'literal'
const isRecordList = (node) => node.t === 'array' && node.items.length > 0 && node.items.every(item => item.t === 'object')

// A value inside a table cell: plain values as written, a list of plain values joined by commas (one per line
// when a value is empty or has a comma or line break of its own), anything deeper as "key: value" lines
const cell = (node, label) => {
    if (isPlain(node)) return `<span class="${node.t}">${escapeHtml(node.v)}</span>`
    if (node.t === 'array') {
        if (!node.items.length) return '<span class="empty">none</span>'
        if (node.items.every(item => isPlain(item) && /^[^,\n\r]+$/.test(item.v))) return node.items.map(item => cell(item, label)).join(', ')
        return node.items.map(item => `<div>${item.v === '' ? '<span class="empty">empty</span>' : cell(item, label)}</div>`).join('')
    }
    if (!node.entries.length) return '<span class="empty">none</span>'
    const name = label(node.entries.map(([key]) => key))
    return node.entries.map(([key, value]) => `<div><span class="key">${escapeHtml(name(key))}:</span> ${cell(value, label)}</div>`).join('')
}

// In a list's table a short value stays on one line and long text wraps. PDFShift shrinks a page up to 1.5 times to fit
// a wide table and cuts off the rest. Columns that need more than that get smaller type, and past that values break.
const LONG_WORD = 40
const words = (html) => html.replace(/<[^>]*>/g, ' ').split(/[\s\u2e80-\uffff]+/)
const hasLongWord = (html) => words(html).some(word => word.length > LONG_WORD)
// Points a word takes at the document's 10pt, rounded up by kind of letter; a long word wraps in a column of 90pt
const wordWidth = (word) => word.length > LONG_WORD ? 90 : [...word].reduce((sum, char) => sum + (/[MW@%]/.test(char) ? 9.5 : /[A-Zmw]|[^\x00-\x7f]/.test(char) ? 7.8 : 5.8), 0)
const recordTable = (node, label, landscape) => {
    const columns = []
    for (const item of node.items) for (const [key] of item.entries) if (!columns.includes(key)) columns.push(key)
    if (!columns.length) return '<p class="empty">none</p>'
    const name = label(columns)
    const rows = [columns.map(key => escapeHtml(name(key))), ...node.items.map(item => {
        const values = new Map(item.entries)
        return columns.map(key => values.has(key) ? cell(values.get(key), label) : '')
    })]
    const letters = columns.reduce((sum, _, i) => sum + rows.reduce((most, row) => words(row[i]).reduce((widest, word) => Math.max(widest, wordWidth(word)), most), 0), 0)
    const room = landscape ? 1030 : 740
    const compact = letters + columns.length * 12 > room
    const fits = !compact || letters * 0.8 + columns.length * 8 <= room
    const wrap = (html) => {
        if (!fits) return ''
        if (hasLongWord(html)) return ' class="long"'
        return /^(<span class="string">)?[^\s<\u2e80-\uffff]+(<\/span>)?$/.test(html) ? ' class="whole"' : ''
    }
    const [head, ...body] = rows.map((row, i) => `<tr>${row.map(html => i ? `<td${wrap(html)}>${html}</td>` : `<th${wrap(html)}>${html}</th>`).join('')}</tr>`)
    return `<table class="records${fits ? ' fits' : ''}${fits && compact ? ' compact' : ''}"><thead>${head}</thead><tbody>\n${body.join('\n')}\n</tbody></table>`
}

// h2 for the first level of sections, then h3 and so on, down to h6
const heading = (level, text) => `<h${Math.min(level, 6)}>${escapeHtml(text)}</h${Math.min(level, 6)}>`

const block = (node, level, label, landscape) => {
    if (isPlain(node)) return `<p>${cell(node, label)}</p>`
    if (node.t === 'array') {
        if (!node.items.length) return '<p class="empty">none</p>'
        if (isRecordList(node)) return recordTable(node, label, landscape)
        if (node.items.every(isPlain)) return `<ul>${node.items.map(item => `<li>${cell(item, label)}</li>`).join('')}</ul>`
        return node.items.map((item, index) => `<section>${heading(level, `Item ${index + 1}`)}${block(item, level + 1, label, landscape)}</section>`).join('\n')
    }
    if (!node.entries.length) return '<p class="empty">none</p>'
    // Keys print in their JSON order: a run of plain values becomes one table of labels and values,
    // and each nested object or list becomes a section with its key as the heading
    const name = label(node.entries.map(([key]) => key))
    const out = []
    let run = []
    const flush = () => {
        if (run.length) out.push(`<table class="fields"><tbody>${run.map(([key, value]) => `<tr><th>${escapeHtml(name(key))}</th><td>${cell(value, label)}</td></tr>`).join('')}</tbody></table>`)
        run = []
    }
    for (const [key, value] of node.entries) {
        if (isPlain(value) || (value.t === 'array' && value.items.every(isPlain))) run.push([key, value])
        else { flush(); out.push(`<section>${heading(level, name(key))}${block(value, level + 1, label, landscape)}</section>`) }
    }
    flush()
    return out.join('\n')
}

export const jsonStyle = `@page { margin: 16mm 14mm 18mm; }
body { margin: 0; font-family: -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; font-size: 10pt; line-height: 1.45; color: #1f2328; }
h1 { font-size: 18pt; margin: 0 0 12pt; }
h2 { font-size: 13pt; margin: 18pt 0 6pt; }
h3 { font-size: 11.5pt; margin: 14pt 0 6pt; }
h4, h5, h6 { font-size: 10.5pt; margin: 12pt 0 4pt; }
h2, h3, h4, h5, h6 { break-after: avoid; }
table { width: 100%; border-collapse: collapse; margin: 0 0 8pt; }
th, td { text-align: left; vertical-align: top; padding: 4pt 6pt; border-bottom: 0.5pt solid #d0d7de; overflow-wrap: anywhere; }
table.fields th { width: 30%; font-weight: 600; color: #57606a; }
table.records th { background: #f3f4f6; font-weight: 600; border-bottom: 1pt solid #8c959f; }
table.records tr { break-inside: avoid; }
.fits th, .fits td { overflow-wrap: break-word; }
.fits .number, .fits .literal, .fits .whole, .fits .whole .string { white-space: nowrap; }
.fits .long { overflow-wrap: anywhere; min-width: 90pt; }
.compact { font-size: 8pt; }
.compact th, .compact td { padding: 4pt; }
thead { display: table-header-group; break-inside: avoid; }
ul { margin: 0 0 8pt; padding-left: 16pt; }
.string { white-space: pre-wrap; }
.number { font-variant-numeric: tabular-nums; }
.literal, .empty { color: #57606a; font-style: italic; }
.key { color: #57606a; }`

export const jsonToHtml = (root, { title = 'JSON document', readable = true, landscape = false } = {}) => {
    const label = (keys) => readable && keys.every(isCodeKey) ? readableLabel : key => key
    return [
        '<!DOCTYPE html>',
        '<html>',
        '<head>',
        '<meta charset="utf-8">',
        `<title>${escapeHtml(title)}</title>`,
        `<style>\n${jsonStyle}\n</style>`,
        '</head>',
        '<body>',
        `<h1>${escapeHtml(title)}</h1>`,
        block(root, 2, label, landscape),
        '</body>',
        '</html>'
    ].join('\n')
}
