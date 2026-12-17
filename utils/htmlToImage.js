// HTML to image tool (/tools/html-to-image/): the sample HTML and the options it sends to the PDFShift image endpoints.

export const IMAGE_FORMATS = ['PNG', 'JPEG', 'WEBP']

// The window PDFShift renders in, in CSS pixels. The sample is a 1200 x 630 link preview card, so the default window matches it.
export const IMAGE_LIMITS = { minWidth: 200, maxWidth: 3000, minHeight: 100, maxHeight: 3000 }

export const SAMPLE_IMAGE_HTML = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Link preview card</title>
<style>
  body {
    margin: 0;
    width: 1200px;
    height: 630px;
    box-sizing: border-box;
    padding: 72px 80px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    background: linear-gradient(135deg, #0A0C3D 0%, #2B1F7A 100%);
    color: #ffffff;
    font-family: -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  }
  .label { font-size: 26px; letter-spacing: 0.04em; color: #B9B2FF; }
  h1 { margin: 0; font-size: 68px; line-height: 1.1; max-width: 900px; }
  .footer { display: flex; justify-content: space-between; font-size: 26px; color: #D6D9F0; }
</style>
</head>
<body>
  <div class="label">ACME DOCS · GUIDE</div>
  <h1>Export your invoices as CSV in three steps</h1>
  <div class="footer">
    <span>docs.acme.dev</span>
    <span>5 min read</span>
  </div>
</body>
</html>
`

// The JSON body for POST https://api.pdfshift.io/v3/convert/<format>. Defaults are left out so the API call stays short.
export const imageOptions = ({ width, height, scale, fullPage, transparent, format }) => {
    const body = { viewport: `${width}x${height}` }
    if (scale !== 1) body.dpi = scale
    if (fullPage) body.fullpage = true
    if (transparent && format === 'PNG') body.transparent = true
    return body
}

// PDFShift takes a full HTML document or a web address. A fragment (<h1>Hi</h1>) gets wrapped in a minimal document first.
export const toImageSource = (input) => {
    const value = input.trim()
    if (/^https?:\/\/\S+$/i.test(value)) return value
    if (/^(<!doctype|<html)/i.test(value)) return input
    return `<!DOCTYPE html>\n<html>\n<head>\n<meta charset="utf-8">\n</head>\n<body>\n${value}\n</body>\n</html>\n`
}
