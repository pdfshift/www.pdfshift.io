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
// One object's keys get one treatment: a key that could be data keeps all of them as typed
const labels = (t) => [...html(t).matchAll(/<th(?: [^>]*)?>(.*?)<\/th>/g)].map(match => match[1])
assert.deepEqual(labels('{"total_visits": 1200, "LinkedIn": 50, "GitHub": 4}'), ['total_visits', 'LinkedIn', 'GitHub'])
assert.deepEqual(labels('[{"report_date": "2026-12-18", "USD": 1, "UK": 2}]'), ['report_date', 'USD', 'UK'])
assert.deepEqual(labels('{"vue-router": "^4", "lodash": "^4"}'), ['vue-router', 'lodash'])
assert.deepEqual(labels('{"john_doe": 1, "jane-smith": 2, "new-york": 3}'), ['john_doe', 'jane-smith', 'new-york'])
assert.deepEqual(labels('{"order_id": 1, "unitPrice": 2, "total": 3}'), ['Order id', 'Unit price', 'Total'])
assert.match(error('{\n  "name": "Ana,\n  "age": 3\n}'), /no closing quote before the line ends .* on line 2, column 16/)
// Short values stay on one line beside long text, unless the columns need more than the page can shrink to
const text = 'A walnut desk organizer with five compartments. '.repeat(5)
const list = html(JSON.stringify([{ sku: 'PS-3300', price: 1250.5, description: text, url: `https://example.com/${'a'.repeat(60)}`, city: '東京都' }]))
assert.match(list, /class="records fits".*<td class="whole"><span class="string">PS-3300<.*<td><span class="number">1250\.5<.*<td><span class="string">A walnut.*<td class="long"><span class="string">https.*<td><span class="string">東京都</s)
assert.match(jsonStyle, /\.fits \.number, \.fits \.literal, \.fits \.whole, \.fits \.whole \.string \{ white-space: nowrap; \}/)
const wide = [Object.fromEntries(Array.from({ length: 20 }, (_, i) => [`k${i}`, 'abcdefgh']))]
assert.match(html(JSON.stringify(wide)), /class="records"/)
assert.match(jsonToHtml(parseJson(JSON.stringify(wide)), { landscape: true }), /class="records fits/)
// 12 columns of customer data with a long token fit portrait in smaller type
const customers = JSON.stringify([{ id: 1, first_name: 'Zoë', last_name: 'Müller', email: 'zoe.mueller@example.com', phone: '+33 6 12 34 56 78', address: '12 Rue des Lilas', city: 'Lyon', postal_code: '69003', country: 'France', created_at: '2026-12-18T09:30:00Z', balance: 1250.5, token: 'a'.repeat(90) }])
assert.match(html(customers), /class="records fits compact"/)
// A wider list splits its values in portrait, and the page says so beside Landscape, which fits it
const orders = JSON.stringify([{ order_id: '1234567890123456781', customer_email: 'margarethe.oberhauser@example.com', status: 'refunded', currency: 'EUR', subtotal: '1250.50', tax: '250.10', total: '1500.60', created_at: '2026-12-18T09:30:00Z', shipped_at: '2026-12-19T09:30:00Z', tracking_url: `https://example.com/${'a'.repeat(72)}` }])
assert.match(html(orders), /<table class="records">/)
assert.match(jsonToHtml(parseJson(orders), { landscape: true }), /<table class="records fits/)
assert.match(readFileSync(new URL('../pages/tools/json-to-pdf.vue', import.meta.url), 'utf8'), /v-if="tooWide"[\s\S]*const tooWide = computed\(\(\) => html\.value\.includes\('<table class="records">'\)\)/)
// 8,000 small records (a 628,671-byte file) stay under the page's 2 MB document limit
const records = JSON.stringify(Array.from({ length: 8000 }, (_, i) => ({ id: i, name: `Customer ${i}`, email: `c${i}@example.com`, total: '12.50' })))
assert.ok(html(records).length < 1_900_000)
// The page itself (read as source)
const page = readFileSync(new URL('../pages/tools/json-to-pdf.vue', import.meta.url), 'utf8')
// The sample's title must not head the visitor's own document
assert.match(page, /watch\(text, \(\) => \{ if \(title\.value === SAMPLE_TITLE\) title\.value = '' \}\)/)
// While the JSON has an error ({"name": "Ana", "city": "Lyon",}), the HTML and API call tabs show it, not an older document
assert.match(page, /v-else-if="jsonProblem"/)
assert.doesNotMatch(page, /lastGood/)
// Any file the page opens is under its character limit too (a 628,671-byte file opened and then couldn't convert)
const limit = (name) => Number(page.match(new RegExp(`const ${name} = ([\\d_]+)`))[1].replaceAll('_', ''))
assert.ok(limit('MAX_CHARS') >= limit('MAX_FILE_BYTES'))
// A PDF keeps the name it was made with when the next Convert is refused
assert.match(page, /const name = `\$\{slug\(title\.value\)\}\.pdf`/)
assert.match(page, /fileName\.value = name/)
// Every value prints as written, line breaks included
assert.match(html('{"address": "12 Rue de la Paix\\n75002 Paris", "id": 1234567890123456789, "price": 12.50}'), /12 Rue de la Paix\n75002 Paris.*1234567890123456789.*12\.50/s)
console.log('JSON to PDF checks passed')
