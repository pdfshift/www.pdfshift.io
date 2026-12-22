// Checks the JSON to PDF tool (utils/jsonToPdf.js) on inputs it once got wrong. Run: npm run check:json-to-pdf
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { parseJson, jsonToHtml, readableLabel, jsonStyle } from '../utils/jsonToPdf.js'

const html = (t) => jsonToHtml(parseJson(t))
const error = (t) => { try { parseJson(t) } catch (e) { return e.message } return 'parsed' }
for (const key of ['2026-12-18', 'iPhone 15 Pro', 'iOS', 'macOS', "McDonald's", 'H2O', 'anna_lee@example.com', 'SKU-1001', '-5', 'US', 'en-US', 'GitHub', '3f2504e0-4f89-11d3-9a0c-0305e82c3301', 'a1b2c3d4', 'Order ID', '']) assert.equal(readableLabel(key), key)
for (const [key, label] of Object.entries({ order_id: 'Order id', orderId: 'Order id', ORDER_ID: 'Order id', 'order-id': 'Order id', sku: 'Sku', address_line_1: 'Address line 1', address2: 'Address2', unitPrice: 'Unit price', userID: 'User id', top10Products: 'Top10 products', unit_price_USD: 'Unit price usd', prénomClient: 'Prénom client', imageURL: 'Image url', is_active: 'Is active', _id: 'Id', __typename: 'Typename' })) assert.equal(readableLabel(key), label)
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
assert.match(error('{"note": "a\r\nb"}'), /A line break inside quotes/)
for (const char of ['\f', '\b', '\0', '\x1f']) assert.match(error(`{"a": "x${char}y"}`), /A control character inside quotes needs to be written as \\u00/)
for (const char of ['\u00a0', '\u200b', '\u202f', '\u2003', '\u3000']) assert.match(error(`{\n${char}"a": 1}`), /non-breaking or invisible space.* on line 2, column 1/)
// Keys that could be data or code follow the keys beside them
const labels = (t) => [...html(t).matchAll(/<th>(.*?)<\/th>/g)].map(match => match[1])
assert.deepEqual(labels('{"NAME": "ANA", "TOTAL_DUE": 5}'), ['Name', 'Total due'])
assert.deepEqual(labels('[{"ID": 1, "NAME": "Ana", "CREATED_AT": "2026-12-18"}]'), ['Id', 'Name', 'Created at'])
assert.deepEqual(labels('{"OrderId": 1, "FirstName": "Ana", "createdAt": "x"}'), ['Order id', 'First name', 'Created at'])
assert.deepEqual(labels('{"_id": "abc", "user_name": "ana"}'), ['Id', 'User name'])
assert.deepEqual(labels('{"x-request-id": 1, "content-type": 2}'), ['X request id', 'Content type'])
assert.deepEqual(labels('{"US": 3, "FR": 2}'), ['US', 'FR'])
assert.deepEqual(labels('{"GitHub": 3, "2026-12-18": 2}'), ['GitHub', '2026-12-18'])
// The sample's title must not head the visitor's own document
assert.match(readFileSync(new URL('../pages/tools/json-to-pdf.vue', import.meta.url), 'utf8'), /watch\(text, \(\) => \{ if \(title\.value === SAMPLE_TITLE\) title\.value = '' \}\)/)
// Every value prints as written, line breaks included
assert.match(html('{"address": "12 Rue de la Paix\\n75002 Paris", "id": 1234567890123456789, "price": 12.50}'), /12 Rue de la Paix\n75002 Paris.*1234567890123456789.*12\.50/s)
console.log('JSON to PDF checks passed')
