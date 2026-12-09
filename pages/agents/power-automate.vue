<template>
    <NuxtLayout name="agents" :resources="resources">
        <section class="mx-auto mt-18 flex w-with-gutters max-w-agent-content flex-col items-center text-center" aria-labelledby="agent-title">
            <img class="h-10 w-10 md:-translate-y-11" src="/images/agents/power-automate.svg" alt="" width="50" height="50" />
            <h1 id="agent-title" class="mt-3 text-4xl font-normal leading-display text-trim md:-mt-1.5 md:text-6xl">Power Automate HTML to PDF with PDFShift</h1>
            <p class="mt-14 w-full max-w-3xl font-light leading-snug text-trim md:text-xl">
                To turn HTML into a PDF in a Power Automate cloud flow, add an HTTP action that POSTs the HTML to PDFShift with your API key,
                then pass the action&rsquo;s Body to Create file. We run the Chromium that prints it, and landscape,
                page numbers and a table header on every page are each one field in the request.
            </p>

            <div class="mt-10 flex flex-col items-center gap-4 sm:flex-row">
                <Button to="/register/" :arrow="true">Get your Free API key</Button>
                <Button to="#setup-guide" :light="true" hover="dark" :arrow-down="true">Build the flow</Button>
            </div>
        </section>

        <article id="agent-nav-anchor" class="relative mx-auto mt-24 w-with-gutters max-w-agent-content">
            <AgentsCustomNav :items="pageSections" anchor-id="agent-nav-anchor" />

            <section id="setup-guide" class="scroll-mt-30" aria-labelledby="setup-title">
                <h2 id="setup-title">Power Automate HTML to PDF: step-by-step setup</h2>
                <p class="mt-7">
                    There&rsquo;s no PDFShift connector, and you don&rsquo;t need one: the built-in <strong>HTTP</strong> action sends the same POST the
                    <NuxtLink class="underline" to="/agents/make/">Make HTTP module</NuxtLink> does. HTTP actions are a premium feature, so the flow
                    needs a Power Automate Premium license. A Microsoft 365 seeded license
                    <a class="underline" href="https://learn.microsoft.com/en-us/power-automate/assign-user-license-service-principal-flow" target="_blank" rel="noopener">doesn&rsquo;t cover them</a>.
                </p>

                <figure class="my-10">
                    <div class="rounded-lg border border-purple-400 bg-purple-100 px-4 py-6 sm:px-16">
                        <div class="mx-auto max-w-[560px]">
                            <div class="flex min-h-[4.5rem] flex-col justify-center rounded-[10px] border border-[#DBE4F2] bg-white px-4 py-3 sm:px-6">
                                <div class="text-base font-semibold leading-snug text-[#0A0C3D]">Get items</div>
                                <div class="mt-1 text-sm leading-snug text-[#4C556D]">SharePoint: rows of the Purchasing list</div>
                            </div>
                            <div class="mx-auto h-7 w-px bg-[#4C556D]" aria-hidden="true"></div>
                            <div class="flex min-h-[4.5rem] flex-col justify-center rounded-[10px] border border-[#DBE4F2] bg-white px-4 py-3 sm:px-6">
                                <div class="text-base font-semibold leading-snug text-[#0A0C3D]">Create HTML table</div>
                                <div class="mt-1 text-sm leading-snug text-[#4C556D]">From: value of Get items</div>
                            </div>
                            <div class="mx-auto h-7 w-px bg-[#4C556D]" aria-hidden="true"></div>
                            <div class="flex min-h-[4.5rem] flex-col justify-center rounded-[10px] border border-[#DBE4F2] bg-white px-4 py-3 sm:px-6">
                                <div class="text-base font-semibold leading-snug text-[#0A0C3D]">Compose</div>
                                <div class="mt-1 text-sm leading-snug text-[#4C556D]">Inputs: the HTML page, a style block and the table</div>
                            </div>
                            <div class="mx-auto h-7 w-px bg-[#4C556D]" aria-hidden="true"></div>
                            <div class="rounded-[10px] border-2 border-[#6C47FF] bg-white px-4 py-4 sm:px-6">
                                <div class="text-base font-semibold leading-snug text-[#6C47FF]">HTTP</div>
                                <div class="mt-3 grid grid-cols-[4.5rem_1fr] gap-x-3 gap-y-2 text-sm leading-snug sm:grid-cols-[6rem_1fr]">
                                    <div class="text-[#4C556D]">Method</div>
                                    <div class="text-[#0A0C3D]">POST</div>
                                    <div class="text-[#4C556D]">URI</div>
                                    <div class="text-[#0A0C3D]"><span class="inline-block">https://api.pdfshift.io/</span><span class="inline-block">v3/convert/pdf</span></div>
                                    <div class="text-[#4C556D]">Headers</div>
                                    <div class="text-[#0A0C3D]">X-API-Key: your API key<br />Content-Type: application/json</div>
                                    <div class="text-[#4C556D]">Body</div>
                                    <div class="col-span-2 overflow-x-auto whitespace-nowrap rounded-md bg-[#F4F6FB] px-3 py-2 font-mono text-xs leading-relaxed text-[#0A0C3D] sm:col-span-1" v-pre>
                                        <div>"source": "@{outputs('Compose')}",</div>
                                        <div>"landscape": true,</div>
                                        <div>"use_print": true</div>
                                    </div>
                                </div>
                            </div>
                            <div class="mx-auto h-7 w-px bg-[#4C556D]" aria-hidden="true"></div>
                            <div class="flex min-h-[4.5rem] flex-col justify-center rounded-[10px] border border-[#DBE4F2] bg-white px-4 py-3 sm:px-6">
                                <div class="text-base font-semibold leading-snug text-[#0A0C3D]">Create file</div>
                                <div class="mt-1 text-sm leading-snug text-[#4C556D]">SharePoint. File Content: Body of HTTP. File Name: orders.pdf</div>
                            </div>
                        </div>
                    </div>
                    <figcaption class="mt-2 text-center text-sm text-gray-600">The flow on this page. The HTTP action is the only step that talks to PDFShift.</figcaption>
                </figure>

                <div class="mt-12 md:mt-16">
                    <h3>1. Get your PDFShift API key</h3>
                    <p>
                        Create a PDFShift account and copy your API key from the
                        <a class="underline" href="https://app.pdfshift.io/" target="_blank" rel="noopener">dashboard</a>.
                        The free plan gives you 50 credits a month with no card, and one conversion costs 1 credit for every 5 MB of PDF.
                    </p>
                    <Button class="mt-3" to="/register/" :arrow="true">Register for Free</Button>
                </div>

                <div class="mt-12 md:mt-16">
                    <h3>2. Build the HTML with Compose</h3>
                    <p>
                        Put the data you want in the PDF into an HTML page. For a list or a spreadsheet, add <strong>Create HTML table</strong>
                        and give it the rows from <strong>Get items</strong> (SharePoint) or <strong>List rows present in a table</strong> (Excel).
                        Then add a <strong>Compose</strong> action that wraps the table in a full page with your styles:
                    </p>
                    <ContentProsePre class="my-6" language="html" :code="composeHtml" />
                    <p>
                        Start the page with <code>&lt;!DOCTYPE html&gt;</code> and keep the styles in a <code>&lt;style&gt;</code> block. We print
                        the page in Chromium, so flexbox works too.
                    </p>
                </div>

                <div class="mt-12 md:mt-16">
                    <h3>3. Add the HTTP action</h3>
                    <p>Add an <strong>HTTP</strong> action after Compose and fill it in like this:</p>
                    <ContentProsePre class="my-6" :code="httpSettings" />
                    <p>
                        Type the body as JSON and pick the Compose output for <code>source</code> from the dynamic content list. To print a live
                        page instead, put its URL in <code>source</code>. Don&rsquo;t paste the key into the flow as plain text if others can open
                        it: keep it in an environment variable or a secure input.
                    </p>
                </div>

                <div class="mt-12 md:mt-16">
                    <h3>4. Save the PDF with Create file</h3>
                    <p>
                        PDFShift answers with the PDF itself, so you don&rsquo;t need a base64 step. Add <strong>Create file</strong> (SharePoint or OneDrive for Business), set
                        <strong>File Name</strong> to something ending in <code>.pdf</code>, and set <strong>File Content</strong> to the
                        <strong>Body</strong> of the HTTP action.
                    </p>
                    <p class="mt-4">
                        Want a link instead of a file? Add <code>"filename": "orders.pdf"</code> to the body. We then store the PDF for two
                        days and answer with JSON that holds its <code>url</code>, which you can drop into a Teams message or an email.
                    </p>
                </div>
            </section>

            <section id="page-numbers" class="mt-24 scroll-mt-30 md:mt-36" aria-labelledby="page-numbers-title">
                <h2 id="page-numbers-title">Create a PDF from HTML in Power Automate with <span class="text-purple-500">page numbers</span></h2>
                <p class="mt-7">
                    Here&rsquo;s the request body for a test we ran on December 8, 2026, with the Compose output standing in for the HTML. The table had 60 rows and 7 columns, like one Create HTML table makes:
                </p>
                <ContentProsePre class="my-6" :code="pageNumberBody" />
                <p>
                    It came back as 3 landscape A4 pages with &ldquo;Page 1 of 3&rdquo; to &ldquo;Page 3 of 3&rdquo; at the bottom right, in about
                    2 seconds, for 1 credit.
                </p>
                <ul class="mt-6 space-y-3 md:!grid-cols-1">
                    <li><code>landscape: true</code> turns the page sideways, so a wide table keeps its columns.</li>
                    <li>
                        <code>use_print: true</code> makes Chromium print the page the way a browser&rsquo;s Print button does, and that&rsquo;s what
                        repeats the <code>&lt;thead&gt;</code> row at the top of each page. Without it, page 2 started on a bare data row. Our
                        <NuxtLink class="underline" to="/guides/invoice-pdf-from-html/">invoice guide</NuxtLink> covers long tables in more depth.
                    </li>
                    <li>
                        <code>footer</code> takes its own HTML. <code v-pre>{{page}}</code> and <code v-pre>{{total}}</code> become the page number
                        and the page count. The footer doesn&rsquo;t use the page&rsquo;s styles, so style it inline.
                    </li>
                </ul>
                <figure class="my-10">
                    <img class="w-full rounded-lg border-2 border-purple" src="/images/agents/power-automate/power-automate-page-2-use-print.webp" alt="Page 2 of the PDF from our test: a landscape A4 page that starts with the purple header row PO, Site, Item, Qty, Unit price, Total and Status above rows PO-2425 to PO-2450, with Page 2 of 3 at the bottom right." loading="lazy" width="1288" height="911" />
                    <figcaption class="mt-2 text-center text-sm text-gray-600">Page 2 of the PDF, with the header row repeated and the page number in the footer. Our test, December 8, 2026.</figcaption>
                </figure>
            </section>

            <section id="without-onedrive" class="mt-24 scroll-mt-30 md:mt-36" aria-labelledby="without-onedrive-title">
                <h2 id="without-onedrive-title">Convert HTML to PDF in Power Automate <span class="text-purple-500">without OneDrive</span></h2>
                <p class="mt-7">
                    You don&rsquo;t need OneDrive to make the PDF. The HTTP action returns it, and Create file saves it to SharePoint, OneDrive or anywhere else a connector reaches. No
                    temporary .html file to create and delete.
                </p>
                <p class="mt-4">
                    OneDrive&rsquo;s own route takes three actions: save the HTML as a file, run <strong>Convert file</strong> on it, save the
                    result. People who build with it report portrait-only output, footers that
                    <a class="underline" href="https://learn.microsoft.com/en-us/answers/questions/5325717/power-automate-html-code-to-convert-to-pdf-footer" target="_blank" rel="noopener">overlap the body</a>
                    and page breaks it ignores.
                </p>
            </section>

            <section id="faq" class="mt-24 scroll-mt-30 md:mt-36" aria-labelledby="faq-title">
                <h2 id="faq-title">Frequently asked <span class="text-purple-500">questions</span></h2>
                <div class="mt-8 space-y-10">
                    <div v-for="item in faqs" :key="item.question">
                        <h3>{{ item.question }}</h3>
                        <p class="mt-3">{{ item.answer }}</p>
                    </div>
                </div>
            </section>
        </article>
    </NuxtLayout>
</template>

<script setup>
import ContentProsePre from '~/components/content/ProsePre.vue'

const pageSections = [
    { id: 'setup-guide', label: 'Step-by-step setup' },
    { id: 'page-numbers', label: 'Page numbers' },
    { id: 'without-onedrive', label: 'Without OneDrive' },
    { id: 'faq', label: 'FAQ' },
]

const composeHtml = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  body { font-family: Arial, sans-serif; font-size: 11px; color: #0a0c3d; }
  table { width: 100%; border-collapse: collapse; }
  th { background: #6c47ff; color: #fff; text-align: left; padding: 6px; }
  td { padding: 5px 6px; border-bottom: 1px solid #dbe4f2; }
</style>
</head>
<body>
  <h1>Open purchase orders</h1>
  <!-- here: Output of Create HTML table, from the dynamic content list -->
</body>
</html>`

const httpSettings = `Method:  POST
URI:     https://api.pdfshift.io/v3/convert/pdf
Headers: X-API-Key      YOUR_PDFSHIFT_API_KEY
         Content-Type   application/json
Body:
{
  "source": "@{outputs('Compose')}"
}`

const pageNumberBody = `{
  "source": "@{outputs('Compose')}",
  "landscape": true,
  "use_print": true,
  "format": "A4",
  "margin": "12mm 10mm 18mm 10mm",
  "footer": {
    "source": "<div style='font-family:Arial;font-size:9px;color:#4c556d;text-align:right;padding-right:10mm'>Page {{page}} of {{total}}</div>",
    "height": "12mm"
  }
}`

const faqs = [
    {
        question: 'Can I convert HTML to PDF in Power Automate without Premium?',
        answer: 'With OneDrive\'s Convert file action, which runs on the standard OneDrive for Business connector. PDFShift goes through the HTTP action, which needs a Premium license.',
    },
    {
        question: 'Why is my PDF from Power Automate blank or broken?',
        answer: 'Open the HTTP action\'s run history first. A 401 means PDFShift didn\'t recognize the key in the X-API-Key header. A 400 names the field PDFShift rejected. If the call succeeded, check that Create file gets the Body of the HTTP action and that the file name ends in .pdf.',
    },
]

const resources = [
    {
        title: 'PDFShift API Doc',
        description: 'Complete API reference with every parameter, option, and example.',
        cta: 'View API Docs',
        href: 'https://docs.pdfshift.io',
    },
    {
        title: 'Headers and footers',
        description: 'Every variable you can put in a PDFShift header or footer, with examples.',
        cta: 'Read the guide',
        href: 'https://docs.pdfshift.io/docs/header-footer',
    },
]

const title = 'Power Automate HTML to PDF: One HTTP Action | PDFShift'
const description = 'Convert HTML to PDF in Power Automate with one HTTP action to PDFShift: landscape pages, page numbers and a table header on every page.'
const canonicalUrl = 'https://pdfshift.io/agents/power-automate/'

useSeoMeta({
    title,
    description,
    ogTitle: title,
    ogDescription: description,
    ogUrl: canonicalUrl,
    ogType: 'article',
    twitterTitle: title,
    twitterDescription: description,
})

useHead({
    link: [{ rel: 'canonical', href: canonicalUrl }],
    script: [
        {
            type: 'application/ld+json',
            innerHTML: JSON.stringify({
                '@context': 'https://schema.org',
                '@type': 'HowTo',
                name: 'How to convert HTML to PDF in Power Automate with PDFShift',
                description,
                inLanguage: 'en-US',
                mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl },
                tool: [{ '@type': 'HowToTool', name: 'Power Automate HTTP action' }],
                step: [
                    { '@type': 'HowToStep', name: 'Get your PDFShift API key', text: 'Create a PDFShift account and copy your API key from the dashboard.', url: `${canonicalUrl}#setup-guide` },
                    { '@type': 'HowToStep', name: 'Build the HTML with Compose', text: 'Turn your rows into a table with Create HTML table, then wrap it in a full HTML page with a Compose action.', url: `${canonicalUrl}#setup-guide` },
                    { '@type': 'HowToStep', name: 'Add the HTTP action', text: 'POST to https://api.pdfshift.io/v3/convert/pdf with your key in the X-API-Key header and a JSON body whose source is the Compose output.', url: `${canonicalUrl}#setup-guide` },
                    { '@type': 'HowToStep', name: 'Save the PDF with Create file', text: 'Add Create file in SharePoint or OneDrive for Business and set File Content to the Body of the HTTP action.', url: `${canonicalUrl}#setup-guide` },
                ],
            }),
        },
        {
            type: 'application/ld+json',
            innerHTML: JSON.stringify({
                '@context': 'https://schema.org',
                '@type': 'FAQPage',
                mainEntity: faqs.map((item) => ({
                    '@type': 'Question',
                    name: item.question,
                    acceptedAnswer: { '@type': 'Answer', text: item.answer },
                })),
            }),
        },
        {
            type: 'application/ld+json',
            innerHTML: JSON.stringify({
                '@context': 'https://schema.org',
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://pdfshift.io' },
                    { '@type': 'ListItem', position: 2, name: 'Integrations', item: 'https://pdfshift.io/agents/' },
                    { '@type': 'ListItem', position: 3, name: 'Power Automate', item: canonicalUrl },
                ],
            }),
        },
    ],
})
</script>
