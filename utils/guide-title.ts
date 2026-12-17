// Shorter <title> for the library guides, so Google shows the library name instead of cutting it off.
// Google cuts long titles, as it did "Convert an HTML document to PDF from a URL in Python with requests".
// The H1 and the guide lists keep the full title.
const SHORT_TITLES: Record<string, string> = {
    'Convert an HTML document to PDF from raw HTML': 'Convert some raw HTML to PDF',
    'Convert an HTML document to PDF from a URL': 'Convert HTML to PDF from a URL',
    'Avoid the conversion on error when loading the document': 'Prevent conversion on error',
    'Using cookies to convert HTML documents to PDF': 'Convert HTML to PDF with cookies',
    'Save your PDF to your Amazon S3 Bucket': 'Save your PDF to Amazon S3',
    'Save your PDF to your Amazon S3 bucket': 'Save your PDF to Amazon S3',
    'Save your PDF online and get back a URL': 'Save the PDF online and get the URL',
    'Waiting for a custom element to be ready': 'Wait for a custom element',
    'Generate a document with full height': 'Generate a full-height PDF'
}

// These pages keep their full title for now, so their search results stay readable.
// The PHP cURL page's searches are the baseline for /guides/html-to-pdf-php/ (opened 2026-12-03).
const KEEP_TITLE = [
    '/guides/php/curl/convert-html-to-pdf-from-raw-html',
    '/guides/csharp/httpclient/save-your-pdf-to-your-amazon-s3-bucket',
    '/guides/csharp/httpclient/waiting-for-a-custom-element-to-be-ready',
    '/guides/curl/convert-html-to-pdf-from-raw-html'
]

export const guideMetaTitle = (title: string, path: string) => {
    if (KEEP_TITLE.includes(path.replace(/\/$/, ''))) {
        return title
    }
    return SHORT_TITLES[title] ?? title
}
