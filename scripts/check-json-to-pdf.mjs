// Checks the JSON to PDF tool (utils/jsonToPdf.js) on inputs it once got wrong. Run: npm run check:json-to-pdf
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { parseJson, jsonToHtml, readableLabel, jsonStyle } from '../utils/jsonToPdf.js'

const html = (t) => jsonToHtml(parseJson(t))
const error = (t) => { try { parseJson(t) } catch (e) { return e.message } return 'parsed' }
for (const key of ['2026-12-18', 'iPhone 15 Pro', 'iOS', 'macOS', "McDonald's", 'H2O', 'anna_lee@example.com', 'SKU-1001', '-5', 'US', 'en-US', 'GitHub', 'ID', 'NAME', 'ORDER_ID', 'NODE_ENV', 'OrderId', 'vue-router', 'new-york', 'x-request-id', '3f2504e0-4f89-11d3-9a0c-0305e82c3301', 'a1b2c3d4', 'Order ID', '']) assert.equal(readableLabel(key), key)
for (const [key, label] of Object.entries({ order_id: 'Order id', orderId: 'Order id', sku: 'Sku', address_line_1: 'Address line 1', address2: 'Address2', unitPrice: 'Unit price', userID: 'User id', top10Products: 'Top10 products', unit_price_USD: 'Unit price usd', prénomClient: 'Prénom client', imageURL: 'Image url', is_active: 'Is active', _id: 'Id', __typename: 'Typename' })) assert.equal(readableLabel(key), label)
assert.match(jsonStyle, /\.string \{ white-space: pre-wrap; \}/)
assert.match(jsonStyle, /thead \{ display: table-header-group; break-inside: avoid; \}/)
assert.match(html('{"n": ["Smith, John", "Doe, Jane"]}'), /<div><span class="string">Smith, John<\/span><\/div><div>/)
assert.match(html('{"n": ["a", "b"]}'), /a<\/span>, <span/)
assert.match(html('{"tags": ["a", ""]}'), /<div><span class="string">a<\/span><\/div><div><span class="empty">empty<\/span><\/div>/)
assert.match(html('{"addr": ["1 Rue\\nParis", "2 Rue\\nLyon"]}'), /<div><span class="string">1 Rue\nParis<\/span><\/div><div>/)
for (const t of ['{"date": 12/18/2026}', '{"ratio": 1/2}', '{"path": /usr/bin}']) assert.doesNotMatch(error(t), /comment/)
for (const t of ['{"a": 1 // note\n}', '{"a": /* x */ 1}', '// x\n{"a": 1}']) assert.match(error(t), /comment/)
assert.match(html('{"results": [{}, {}]}'), /<h2>Results<\/h2><p class="empty">none<\/p>/)
assert.match(error('{"note": "a\tb"}'), /A tab inside quotes/)
assert.match(error('{"note": "a\r\nb"}'), /no closing quote before the line ends/)
for (const char of ['\f', '\b', '\0', '\x1f']) assert.match(error(`{"a": "x${char}y"}`), /A control character inside quotes needs to be written as \\u00/)
for (const char of ['\u00a0', '\u200b', '\u202f', '\u2003', '\u3000']) assert.match(error(`{\n${char}"a": 1}`), /non-breaking or invisible space.* on line 2, column 1/)
// A key reads the same whatever is beside it
const labels = (t) => [...html(t).matchAll(/<th(?: [^>]*)?>(.*?)<\/th>/g)].map(match => match[1])
assert.deepEqual(labels('{"total_visits": 1200, "LinkedIn": 50, "GitHub": 4}'), ['Total visits', 'LinkedIn', 'GitHub'])
assert.deepEqual(labels('[{"report_date": "2026-12-18", "USD": 1, "UK": 2}]'), ['Report date', 'USD', 'UK'])
assert.match(error('{\n  "name": "Ana,\n  "age": 3\n}'), /no closing quote before the line ends .* on line 2, column 16/)
// Short values stay on one line beside long text, unless the columns need more than the page can shrink to
const text = 'A walnut desk organizer with five compartments. '.repeat(5)
const list = html(JSON.stringify([{ sku: 'PS-3300', price: 1250.5, description: text, url: `https://example.com/${'a'.repeat(60)}`, city: '東京都' }]))
assert.match(list, /class="records fits".*<td class="whole"><span class="string">PS-3300<.*<td class="whole"><span class="number">1250\.5<.*<td><span class="string">A walnut.*<td class="long"><span class="string">https.*<td><span class="string">東京都</s)
assert.match(jsonStyle, /\.fits \.whole, \.fits \.whole \.string \{ white-space: nowrap; \}/)
const wide = [Object.fromEntries(Array.from({ length: 16 }, (_, i) => [`k${i}`, 'abcdefgh']))]
assert.match(html(JSON.stringify(wide)), /class="records"/)
assert.match(jsonToHtml(parseJson(JSON.stringify(wide)), { landscape: true }), /class="records fits"/)
// The sample's title must not head the visitor's own document
assert.match(readFileSync(new URL('../pages/tools/json-to-pdf.vue', import.meta.url), 'utf8'), /watch\(text, \(\) => \{ if \(title\.value === SAMPLE_TITLE\) title\.value = '' \}\)/)
// Every value prints as written, line breaks included
assert.match(html('{"address": "12 Rue de la Paix\\n75002 Paris", "id": 1234567890123456789, "price": 12.50}'), /12 Rue de la Paix\n75002 Paris.*1234567890123456789.*12\.50/s)
console.log('JSON to PDF checks passed')
