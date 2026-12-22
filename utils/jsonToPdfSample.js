// The JSON the JSON to PDF tool opens with (/tools/json-to-pdf/)
export const SAMPLE_JSON = `{
  "order_id": 1234567890123456789,
  "status": "paid",
  "created_at": "2026-12-18T09:30:00Z",
  "currency": "EUR",
  "customer": {
    "name": "Zoë Müller",
    "email": "zoe@example.com",
    "address": {
      "street": "12 Rue des Lilas",
      "city": "Lyon",
      "postal_code": "69003",
      "country": "France"
    }
  },
  "items": [
    { "sku": "PS-1001", "name": "A4 notebook, dotted", "quantity": 2, "unit_price": 12.50, "total": 25.00 },
    { "sku": "PS-2040", "name": "Gel pen, black (pack of 3)", "quantity": 1, "unit_price": 4.90, "total": 4.90 },
    { "sku": "PS-3300", "name": "Desk organizer", "quantity": 1, "unit_price": 19.90, "total": 19.90, "gift_wrap": true }
  ],
  "tags": ["online", "first order"],
  "subtotal": 49.80,
  "shipping": 0.00,
  "tax": 9.96,
  "total": 59.76,
  "note": null
}
`

export const SAMPLE_TITLE = 'Order 1234567890123456789'
