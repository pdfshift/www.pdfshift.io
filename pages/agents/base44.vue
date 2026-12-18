<template>
    <NuxtLayout name="agents" :resources="resources">
        <section class="mx-auto mt-18 flex w-with-gutters max-w-agent-content flex-col items-center text-center" aria-labelledby="agent-title">
            <img class="h-10 w-10 md:-translate-y-11" src="/images/agents/base44.svg" alt="Base44" width="26" height="26" />
            <h1 id="agent-title" class="mt-3 text-4xl font-normal leading-display text-trim md:-mt-1.5 md:text-6xl">PDFShift + Base44</h1>
            <p class="mt-14 w-full max-w-3xl font-light leading-snug text-trim md:text-xl">
                Generate invoices, reports, certificates, and receipts from your Base44 app.
                Connect PDFShift through its OpenAPI specification - or a backend function - while keeping your API key safely on the server.
            </p>

            <div class="mt-10 flex flex-col items-center gap-4 sm:flex-row">
                <Button to="/register/" :arrow="true">Get your Free API key</Button>
                <Button to="https://api.pdfshift.io/openapi.json" :light="true" hover="dark">View the OpenAPI spec</Button>
            </div>
        </section>

        <div id="agent-nav-anchor" class="relative mx-auto mt-24 w-with-gutters max-w-agent-content">
            <AgentsCustomNav :items="pageSections" anchor-id="agent-nav-anchor" />

            <section id="integration-setup" class="scroll-mt-30" aria-labelledby="integration-title">
                <h2 id="integration-title">Option 1: Add PDFShift as a <span class="text-purple-500">Base44 integration</span></h2>
                <p class="mt-7">This is the easiest way to make PDFShift available to your Base44 applications.</p>

                <div class="mt-8 md:mt-10">
                    <h3>1. Get your PDFShift API key</h3>
                    <p>
                        Create a PDFShift account and get your API key.
                        Keep it private and do not paste it into your Lovable prompt or be added directly to your frontend code.
                    </p>
                    <Button class="mt-3" to="/register/" :arrow="true">Register for Free</Button>
                </div>

                <div class="mt-8 md:mt-10">
                    <h3>2. Add PDFShift to Base44</h3>
                    <p>
                        Click your workspace name, then open <strong>Settings &rarr; Integrations &rarr; New Integration</strong> and choose <strong>From URL</strong>.<br />
                        Point it at PDFShift&rsquo;s OpenAPI specification:
                    </p>
                    <ContentProsePre class="my-6" :code="openapiUrl" />
                    <p>Base44 reads the specification and lists the PDFShift API endpoints available to your applications.</p>
                </div>

                <div class="mt-8 md:mt-10">
                    <h3>3. Select the PDF conversion endpoint</h3>
                    <p>For PDF generation, enable:</p>
                    <ContentProsePre class="my-6" :code="pdfEndpoint" />
                    <p>You can optionally enable the image conversion endpoints too:</p>
                    <ContentProsePre class="my-6" :code="imageEndpoints" />
                </div>

                <div class="mt-8 md:mt-10">
                    <h3>4. Configure authentication</h3>
                    <p>Configure the integration with:</p>
                    <ContentProsePre class="my-6" :code="integrationConfig" />
                    <p>Then add the following custom header:</p>
                    <ContentProsePre class="my-6" :code="authHeader" />
                    <p>Base44 stores sensitive headers securely and does not expose your PDFShift API key to visitors using your application.</p>
                </div>
            </section>

            <section id="generate" class="mt-18 scroll-mt-30 md:mt-24" aria-labelledby="generate-title">
                <h2 id="generate-title">Generate PDFs</h2>

                <div class="mt-8">
                    <h3>Ask Base44</h3>
                    <p>With the integration in place, you can ask Base44 to use PDFShift directly. For example:</p>
                    <ContentProsePre class="my-6" :code="askBase44Prompt" />
                    <p>Base44 then generates the necessary frontend logic for you.</p>
                </div>

                <div class="mt-8">
                    <h3>Calling PDFShift from code</h3>
                    <p>If you&rsquo;re editing your Base44 application code directly, the equivalent call looks like this:</p>
                    <ContentProsePre class="my-6" :code="codeExample" />
                    <p>You can then open the resulting URL or provide it as a download link to the user.</p>
                </div>
            </section>

            <section id="filename" class="scroll-mt-30 mt-18" aria-labelledby="filename-title">
                <h2 id="filename-title">Why do we use <code class="font-code text-purple-500">filename</code>?</h2>
                <p>By default, PDFShift returns the generated PDF directly as binary data. Base44 custom integrations are designed around JSON responses, so passing <code>filename</code> is particularly convenient. When it&rsquo;s provided, PDFShift returns JSON like:</p>
                <ContentProsePre class="my-6" :code="filenameResponse" dark />
                <p>The <code>url</code> points to the generated PDF. PDFShift keeps this temporary file for 2 days and then automatically deletes it.</p>
            </section>

            <section id="backend-function" class="mt-18 scroll-mt-30" aria-labelledby="backend-title">
                <h2 id="backend-title">Option 2: Route through a <span class="text-purple-500">backend function</span></h2>
                <p>If you don&rsquo;t want PDFShift to temporarily store the generated document - for example when it contains sensitive data - use a Base44 backend function instead. This lets PDFShift return the PDF directly as binary data. Ask Base44:</p>
                <ContentProsePre class="my-6" :code="backendPrompt" />
                <p>Base44&rsquo;s <code>functions.fetch()</code> method provides access to the native HTTP response, including binary bodies, making it suitable for PDF downloads. The resulting architecture is:</p>
                <ContentProsePre class="my-6" :code="flowDiagram" />
                <p>With this approach, the generated PDF is returned directly to your Base44 application and is never temporarily stored by PDFShift.</p>
            </section>

            <section id="layout-images" class="mt-18 scroll-mt-30" aria-labelledby="layout-images-title">
                <h2 id="layout-images-title">Why is my Base44 PDF out of place or <span class="text-purple-500">missing images</span>?</h2>
                <p><a class="underline" href="https://www.reddit.com/r/Base44/comments/1r8tbuj/export_pdf_feature/" target="_blank" rel="noopener">One builder on r/Base44</a> says Base44 lays out a PDF better when the document is built as HTML first. Others in the thread saw text in buttons and labels shifted up or down, images with the wrong ratio, and, when the PDF came from a backend function, no images at all. The fix suggested there is to build the document as HTML first and convert it after. That&rsquo;s what the two options above already do. Base44 writes the HTML, and PDFShift renders it in Chromium, the browser engine Google Chrome is built on.</p>
                <p class="mt-6">For the images to show up, each one needs a full address. PDFShift gets your HTML as text, not as a page on your site, so a relative path like <code>/images/logo/logo.svg</code> doesn&rsquo;t point to anything. We checked it with one HTML page that holds the same invoice twice. The copy whose logo had an <code>https://</code> address showed the logo in the PDF, but the copy with <code>/images/logo/logo.svg</code> came back with a broken image. Add this line to your Base44 prompt:</p>
                <ContentProsePre class="my-6" :code="absoluteUrlPrompt" />
                <p>Or add a <code>&lt;base&gt;</code> tag with your app&rsquo;s address at the top of <code>&lt;head&gt;</code>. In a separate test, the tag made a relative image path show up in the PDF:</p>
                <ContentProsePre class="my-6" :code="baseTag" />
                <figure class="my-10">
                    <img class="w-full rounded-lg border-2 border-purple" src="/images/agents/base44/relative-vs-full-image-url.webp" alt="Two copies of the same invoice, converted by PDFShift. On the left, the header image uses a relative path and comes out as a broken image. On the right, it uses a full https:// address and the PDFShift wordmark shows." loading="lazy" width="2169" height="613" />
                    <figcaption class="mt-2 text-center text-sm text-gray-600">One HTML page with the same invoice twice, converted by PDFShift. Only the logo&rsquo;s address differs. Our test, December 17, 2026.</figcaption>
                </figure>
                <p>You don&rsquo;t need to add a delay so images can load. By default, PDFShift waits until the page has made no network request for 500 ms before it makes the PDF (the <a class="underline" href="https://docs.pdfshift.io/api-reference/convert-to-pdf" target="_blank" rel="noopener"><code>wait_for_network</code> option</a>).</p>
            </section>

            <section id="automate" class="mt-18 scroll-mt-30" aria-labelledby="automate-title">
                <h2 id="automate-title">Make a PDF each time a <span class="text-purple-500">record changes</span></h2>
                <p>Zapier can make the PDF whenever a Base44 record is saved, so nobody has to click an export button. Zapier&rsquo;s <a class="underline" href="https://zapier.com/apps/base44/integrations" target="_blank" rel="noopener">Base44 app</a> has an Entity Event trigger that fires when an entity record is created, updated or deleted. Connect that trigger to PDFShift through the API by Zapier app, as our <NuxtLink class="underline" to="/agents/zapier/">Zapier guide</NuxtLink> shows, and each new invoice or certificate gets its PDF on its own.</p>
                <figure class="my-10">
                    <picture>
                        <source media="(max-width: 640px)" srcset="/images/agents/base44/zapier-base44-to-pdfshift-phone.webp" width="760" height="1330" />
                        <img class="w-full rounded-lg border-2 border-purple" src="/images/agents/base44/zapier-base44-to-pdfshift.webp" alt="A two-step Zap. Step 1 is the Base44 Entity Event trigger, which fires when an Invoice record is created, updated or deleted. Step 2 is an API by Zapier request: POST to https://api.pdfshift.io/v3/convert/pdf with the invoice HTML as source and a filename, which returns JSON with a url to the PDF." loading="lazy" width="1520" height="1142" />
                    </picture>
                    <figcaption class="mt-2 text-center text-sm text-gray-600">The Zap: Base44&rsquo;s Entity Event trigger, then a PDFShift request from API by Zapier.</figcaption>
                </figure>
            </section>
        </div>
    </NuxtLayout>
</template>

<script setup>
import AgentsCustomNav from '~/components/agents/CustomNav.vue'
import ContentProsePre from '~/components/content/ProsePre.vue'

const pageSections = [
    { id: 'integration-setup', label: 'Add the Integration' },
    { id: 'generate', label: 'Generate PDFs' },
    { id: 'filename', label: 'The filename option' },
    { id: 'backend-function', label: 'Backend Function' },
    { id: 'layout-images', label: 'Layout and Images' },
    { id: 'automate', label: 'Automate with Zapier' },
    { id: 'related-resources', label: 'Related Resources' },
]

const openapiUrl = `https://api.pdfshift.io/openapi.json`

const pdfEndpoint = `POST /convert/pdf`

const imageEndpoints = `POST /convert/png
POST /convert/jpeg
POST /convert/webp`

const integrationConfig = `Slug: pdfshift
Name: PDFShift
Base URL: https://api.pdfshift.io/v3`

const authHeader = `X-API-Key: YOUR_PDFSHIFT_API_KEY`

const askBase44Prompt = `Add an "Export as PDF" button to this page.

Use the PDFShift integration to generate the PDF.

Generate an HTML document containing the information currently displayed on the page.

Call:

POST /convert/pdf

with:

{
    "source": "<the generated HTML>",
    "filename": "document-export"
}

When PDFShift returns the result, download the file from the returned "url".`

const codeExample = `const response = await base44.integrations.custom.call(
    'pdfshift',
    'post:/convert/pdf',
    {
        payload: {
            source: html,
            filename: 'document-export'
        }
    }
);

const pdfUrl = response.data.url;`

const filenameResponse = `{
    "success": true,
    "url": "...",
    "filesize": 259972,
    "pdf_pages": 5
}`

const backendPrompt = `Integrate PDFShift using a server-side backend function called "generate-pdf".

Ask me to configure a secret called PDFSHIFT_API_KEY.

The function must:

1. Accept an HTML string in a "source" parameter.
2. POST it to the PDFShift API at /v3/convert/pdf.
3. Send PDFSHIFT_API_KEY using the X-API-Key header.
4. Do not provide "filename" or "webhook".
5. Receive the PDF directly as binary data.
6. Return the binary PDF response to the frontend using Content-Type: application/pdf.
7. Forward PDFShift errors and their HTTP status codes.

Then add an "Export as PDF" button.

Use base44.functions.fetch() to call the function so that the binary response can be accessed directly.

Convert the response to a Blob and download it as document.pdf.

Never expose PDFSHIFT_API_KEY in frontend code.`

const flowDiagram = `Base44 application
       |
generate-pdf backend function
       |
PDFShift API
       |
PDF binary
       |
Browser download`

const absoluteUrlPrompt = `Use absolute https:// URLs for every image in the HTML.`

const baseTag = `<base href="https://your-app-address/">`

const resources = [
    {
        title: 'Base44 Documentation',
        description: 'Learn about Base44 custom integrations, backend functions, and secrets.',
        cta: 'View Base44 Docs',
        href: 'https://docs.base44.com'
    },
    {
        title: 'PDFShift API Doc',
        description: 'Complete API reference with every parameter, option, and example.',
        cta: 'View API Docs',
        href: 'https://docs.pdfshift.io',
    },
]

const title = 'Base44 PDF Export: Generate PDFs From Your App | PDFShift'
const description = "Add a PDF export to your Base44 app: invoices, reports and certificates from your own HTML, through PDFShift's OpenAPI integration or a backend function."

useSeoMeta({ title, description, ogTitle: title, ogDescription: description })

useHead({
    script: [
        {
            type: 'application/ld+json',
            innerHTML: JSON.stringify({
                '@context': 'https://schema.org',
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://pdfshift.io' },
                    { '@type': 'ListItem', position: 2, name: 'Integrations', item: 'https://pdfshift.io/agents/' },
                    { '@type': 'ListItem', position: 3, name: 'Base44', item: 'https://pdfshift.io/agents/base44/' },
                ],
            }),
        },
    ],
})
</script>
