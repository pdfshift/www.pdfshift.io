<template>
    <div>
        <!-- Free tool: the browser reads the JSON and lays it out as an HTML document (utils/jsonToPdf.js), sends it to the PDFShift API (no key) and shows the PDF it returns. The text under it lives in content/tools/json-to-pdf.md -->
        <NuxtLayout name="default">
            <div class="max-w-6xl mx-auto">
                <NuxtLink to="/tools/" class="text-navy-700 inline-flex items-center gap-2">
                    <span class="rotate-180 w-4 relative ml-1.5">
                        <IconsArrowRight />
                    </span>
                    <span class="hover:underline">All free tools</span>
                </NuxtLink>

                <h1 class="h1 mt-6">{{ data.title }}</h1>
                <p class="mt-3 text-lg text-gray-600">{{ data.lead }}</p>

                <section class="mt-8 rounded-lg bg-white shadow-lg p-4 md:p-6" aria-label="JSON to PDF converter">
                    <div v-if="!enabled" class="py-10 text-center text-navy-700">
                        We've paused this converter for now. You can still convert any HTML with the
                        <NuxtLink to="/register/" class="text-purple hover:underline">PDFShift API</NuxtLink>.
                    </div>

                    <div v-else class="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-6 lg:gap-0">
                        <!-- Settings -->
                        <form class="flex flex-col min-w-0 lg:pr-6 lg:border-r lg:border-gray-200" novalidate @submit.prevent="convert">
                            <div class="flex items-center justify-between gap-3">
                                <label for="json" class="font-bold text-navy-700">JSON</label>
                                <button type="button" class="tool-btn" @click="fileInput?.click()">Open a .json file</button>
                                <input
                                    ref="fileInput"
                                    type="file"
                                    accept=".json,application/json,text/plain"
                                    class="hidden"
                                    @change="openFile"
                                />
                            </div>
                            <textarea
                                id="json"
                                v-model="text"
                                rows="14"
                                spellcheck="false"
                                autocapitalize="off"
                                class="mt-2 w-full min-h-[16rem] lg:min-h-[22rem] rounded-lg border bg-purple-100/40 p-3 font-mono text-sm text-navy-700 focus:outline-none"
                                :class="textError ? 'border-orange' : 'border-gray-200 focus:border-purple'"
                                :aria-invalid="!!textError"
                                aria-describedby="json-error"
                                @input="textError = ''"
                            />
                            <p id="json-error" class="mt-1 min-h-[1.5rem] text-sm text-navy-700" aria-live="polite">{{ textError }}</p>

                            <label for="title" class="mt-2 font-bold text-navy-700">Document title</label>
                            <input
                                id="title"
                                v-model="title"
                                type="text"
                                maxlength="120"
                                class="mt-2 min-h-[44px] w-full rounded-lg border border-gray-200 px-3 text-navy-700 focus:border-purple focus:outline-none"
                            />

                            <span id="labels-label" class="mt-4 font-bold text-navy-700">Labels</span>
                            <div class="mt-2 inline-flex self-start rounded-lg border border-gray-200 p-1" role="group" aria-labelledby="labels-label">
                                <button
                                    v-for="option in labelOptions"
                                    :key="option.id"
                                    type="button"
                                    class="min-h-[44px] px-4 rounded-md text-sm transition-colors"
                                    :class="labels === option.id ? 'bg-purple text-white' : 'text-navy-700 hover:bg-purple-100'"
                                    :aria-pressed="labels === option.id"
                                    @click="labels = option.id"
                                >
                                    {{ option.label }}
                                </button>
                            </div>

                            <span id="format-label" class="mt-4 font-bold text-navy-700">Page size</span>
                            <div class="mt-2 inline-flex self-start rounded-lg border border-gray-200 p-1" role="group" aria-labelledby="format-label">
                                <button
                                    v-for="option in formats"
                                    :key="option"
                                    type="button"
                                    class="min-h-[44px] px-4 rounded-md text-sm transition-colors"
                                    :class="format === option ? 'bg-purple text-white' : 'text-navy-700 hover:bg-purple-100'"
                                    :aria-pressed="format === option"
                                    @click="format = option"
                                >
                                    {{ option }}
                                </button>
                            </div>

                            <fieldset class="mt-4">
                                <legend class="font-bold text-navy-700">Options</legend>
                                <label class="mt-1 flex items-center gap-3 min-h-[44px] cursor-pointer text-navy-700">
                                    <input v-model="pageNumbers" type="checkbox" class="h-4 w-4 accent-purple shrink-0" />
                                    <span>Page numbers <code class="text-sm text-gray-600">footer</code></span>
                                </label>
                                <label class="mt-1 flex items-center gap-3 min-h-[44px] cursor-pointer text-navy-700">
                                    <input v-model="landscape" type="checkbox" class="h-4 w-4 accent-purple shrink-0" />
                                    <span>Landscape <code class="text-sm text-gray-600">landscape</code></span>
                                </label>
                                <p v-if="tooWide" class="text-sm text-navy-700">{{ landscape ? 'Your list is too wide for the page, so its values split across lines.' : 'Your list is too wide for a portrait page, so its values split across lines. Landscape fits more columns.' }}</p>
                            </fieldset>

                            <button
                                type="submit"
                                class="mt-6 min-h-[48px] w-full rounded-lg bg-purple px-6 font-bold text-white transition-colors hover:bg-purple-900 disabled:opacity-60 disabled:cursor-wait"
                                :disabled="state === 'loading'"
                            >
                                {{ state === 'loading' ? 'Converting…' : 'Convert to PDF' }}
                            </button>
                        </form>

                        <!-- Result -->
                        <div class="flex flex-col min-w-0 lg:pl-6">
                            <div class="flex flex-wrap items-center justify-between gap-3">
                                <div class="flex items-center gap-3">
                                    <span id="result-label" class="font-bold text-navy-700">Result</span>
                                    <span v-if="badge" class="rounded-full px-2.5 py-0.5 text-xs font-medium" :class="badge.class">{{ badge.text }}</span>
                                </div>
                                <div class="inline-flex rounded-lg border border-gray-200 p-1" role="group" aria-label="Result view">
                                    <button
                                        v-for="option in tabs"
                                        :key="option.id"
                                        type="button"
                                        class="min-h-[44px] px-3 rounded-md text-sm transition-colors"
                                        :class="tab === option.id ? 'bg-purple text-white' : 'text-navy-700 hover:bg-purple-100'"
                                        :aria-pressed="tab === option.id"
                                        @click="tab = option.id"
                                    >
                                        {{ option.label }}
                                    </button>
                                </div>
                            </div>

                            <div v-if="tab === 'pdf'" class="mt-3 flex flex-col">
                                <div class="rounded-lg border border-gray-200 overflow-hidden bg-gray-200/40" :class="pdfUrl ? 'md:h-[32rem]' : showSample && state === 'idle' ? 'h-96 md:h-[32rem]' : 'h-48 md:h-[32rem]'">
                                    <iframe v-if="pdfUrl" :src="pdfUrl" title="PDF preview" aria-labelledby="result-label" class="hidden md:block w-full h-full border-0 bg-white" />
                                    <div v-if="!pdfUrl" class="h-full flex items-center justify-center p-6 text-center text-navy-700" aria-live="polite">
                                        <span v-if="state === 'loading'">Printing your document in Chromium…</span>
                                        <span v-else-if="state === 'error'">{{ errorText }}</span>
                                        <figure v-else-if="showSample" class="h-full w-full flex flex-col items-center gap-2">
                                            <img src="/images/tools/json-to-pdf/sample-order-page-1.webp" width="1190" height="1684" alt="Page 1 of the sample order as a PDF: the order fields, the customer and address sections, and the items table." class="min-h-0 flex-1 w-auto max-w-full object-contain rounded shadow-sm bg-white" />
                                            <figcaption class="text-sm text-gray-600">The sample order above prints like this. Press Convert to PDF to make yours.</figcaption>
                                        </figure>
                                        <span v-else>Your PDF will appear here.</span>
                                    </div>
                                    <div v-if="pdfUrl" class="md:hidden p-4 text-navy-700">{{ summary }}</div>
                                </div>
                                <div v-if="pdfUrl" class="mt-3 flex flex-wrap items-center gap-3">
                                    <a :href="pdfUrl" :download="fileName" class="tool-btn inline-flex items-center">Download PDF</a>
                                    <a :href="pdfUrl" target="_blank" rel="noopener" class="tool-btn inline-flex items-center">Open in a new tab</a>
                                    <span class="hidden md:inline text-sm text-gray-600">{{ summary }}</span>
                                </div>
                                <p class="mt-3 text-sm text-gray-600">PDFs made here get a small "Created via PDFShift" badge. Send the same request from the API call tab with your own API key, even one from the <NuxtLink to="/register/" class="text-purple hover:underline">free plan</NuxtLink>, and the PDF comes out without it.</p>
                            </div>

                            <p v-else-if="jsonProblem" class="mt-3 rounded-lg border border-gray-200 p-4 text-navy-700">{{ jsonProblem }}</p>

                            <div v-else class="mt-3 flex flex-col">
                                <pre class="max-h-[32rem] rounded-lg bg-navy-700 p-4 text-sm text-white overflow-auto"><code>{{ tab === 'html' ? html : curl }}</code></pre>
                                <div class="mt-3 flex flex-wrap items-center gap-3">
                                    <button type="button" class="tool-btn" @click="copy">{{ copied ? 'Copied' : 'Copy' }}</button>
                                    <NuxtLink to="/register/" class="tool-btn inline-flex items-center">Get a free API key</NuxtLink>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <article class="mt-12 max-w-3xl mx-auto articles overflow-x-clip">
                    <ContentRenderer :value="data">
                        <ContentRendererMarkdown :value="data" />
                    </ContentRenderer>
                </article>
            </div>
        </NuxtLayout>
    </div>
</template>

<script setup>
const path = '/tools/json-to-pdf'
const { data } = await useAsyncData(path, () => queryContent().where({ _path: path }).findOne())

// Kill switch: build with NUXT_PUBLIC_JSON_TO_PDF_TOOL=off and the converter shows a paused message instead
const config = useRuntimeConfig()
const enabled = config.public.jsonToPdfTool !== 'off'

const API = 'https://api.pdfshift.io/v3/convert/pdf'
const TIMEOUT_MS = 60_000
const MAX_CHARS = 1_000_000
const MAX_FILE_BYTES = 1_000_000
// Without an API key, PDFShift converts documents up to 2 MB (docs/authentication)
const MAX_HTML_BYTES = 1_900_000
const formats = ['A4', 'Letter', 'Legal']
const labelOptions = [
    { id: 'readable', label: 'Readable' },
    { id: 'keys', label: 'Keys as in the JSON' }
]
const tabs = [
    { id: 'pdf', label: 'PDF' },
    { id: 'html', label: 'HTML' },
    { id: 'code', label: 'API call' }
]

const route = useRoute()
const router = useRouter()

const text = ref(SAMPLE_JSON)
const showSample = computed(() => text.value === SAMPLE_JSON)
const title = ref(SAMPLE_TITLE)
const labels = ref('readable')
const format = ref('A4')
const pageNumbers = ref(true)
const landscape = ref(false)
const tab = ref('pdf')
const state = ref('idle')
const textError = ref('')
const errorText = ref('')
const pdfUrl = ref('')
const summary = ref('')
const fileName = ref('document.pdf')
const copied = ref(false)
const fileInput = ref(null)

// The sample's title goes when the sample does, so it never heads the visitor's own document
watch(text, () => { if (title.value === SAMPLE_TITLE) title.value = '' })

// The HTML and API call tabs show the document for the JSON as it is now, or its error
const parsed = computed(() => {
    try { return { root: parseJson(text.value) } } catch (error) { return { error: error.message } }
})
const jsonProblem = computed(() => text.value.trim() ? parsed.value.error || '' : 'Paste some JSON first, or open a .json file.')
const html = computed(() => parsed.value.root ? jsonToHtml(parsed.value.root, { title: title.value.trim() || 'JSON document', readable: labels.value === 'readable', landscape: landscape.value }) : '')

// recordTable leaves out "fits" when a list needs more room than the page has
const tooWide = computed(() => html.value.includes('<table class="records">'))

const options = computed(() => {
    const body = {}
    if (format.value !== 'A4') body.format = format.value
    if (landscape.value) body.landscape = true
    if (pageNumbers.value) body.footer = { source: PAGE_NUMBERS_FOOTER }
    return body
})

const shellQuote = (value) => `'${value.replace(/'/g, `'\\''`)}'`
const curl = computed(() => {
    const body = JSON.stringify({ source: html.value, ...options.value }, null, 2).replace(/\n/g, '\n  ')
    return [
        `curl ${API} \\`,
        '  -H "X-API-Key: YOUR_API_KEY" \\',
        '  -H "Content-Type: application/json" \\',
        `  -d ${shellQuote(body)} \\`,
        '  -o document.pdf'
    ].join('\n')
})

const badge = computed(() => ({
    loading: { text: 'Converting', class: 'bg-purple-100 text-purple' },
    done: { text: 'Ready', class: 'bg-green/20 text-navy-700' },
    error: { text: 'Not converted', class: 'bg-gray-200 text-navy-700' }
})[state.value])

// The summary and file name describe the PDF on screen, so they're set when it's made and don't follow the form after that
const describe = (paper, pageCount, size) => `${pageCount} ${pageCount === 1 ? 'page' : 'pages'}, ${size >= 1_000_000 ? `${(size / 1_000_000).toFixed(2)} MB` : `${Math.max(1, Math.round(size / 1000))} KB`}, ${paper}`
const slug = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'document'

const checkText = (value) => {
    if (value.length > MAX_CHARS) return `That's ${value.length.toLocaleString('en-US')} characters, which is over the ${MAX_CHARS.toLocaleString('en-US')} limit on this page. Send it from your code with an API key instead.`
    if (jsonProblem.value) return jsonProblem.value
    if (new Blob([html.value]).size > MAX_HTML_BYTES) return 'This JSON produces a document over 2 MB, the maximum PDFShift will convert without an API key. Send it from your code with your own key instead, since the free plan accepts documents up to 15 MB.'
    return ''
}

const openFile = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (file.size > MAX_FILE_BYTES) {
        textError.value = `${file.name} is over 1 MB. Open a smaller file, or send it from your code with an API key.`
        return
    }
    const content = await file.text()
    if (content.includes('\u0000')) {
        textError.value = `${file.name} doesn't look like a JSON file. Open a .json file.`
        return
    }
    text.value = content
    title.value = file.name.replace(/\.json$/i, '')
    textError.value = ''
}

// One tool_run event per result. Only the slug is sent, never the JSON or the file.
const track = () => {
    if (typeof window !== 'undefined' && typeof window.plausible === 'function') {
        window.plausible('tool_run', { props: { slug: 'json-to-pdf' } })
    }
}

const setPdf = (blob) => {
    if (pdfUrl.value) URL.revokeObjectURL(pdfUrl.value)
    pdfUrl.value = blob ? URL.createObjectURL(blob) : ''
}

const errorFrom = async (response) => {
    let message = ''
    try {
        const body = await response.json()
        message = typeof body.error === 'string' ? body.error : (body.errors ? Object.values(body.errors).flat().join(' ') : '')
    } catch { /* not JSON */ }
    if (response.status === 429) return 'Without an API key you can create 2 PDFs a minute and 10 a day, and you\'ve hit one of those limits. Try again later, or copy the request from the API call tab and run it with your own key.'
    return message ? `PDFShift couldn't convert this document: ${message}` : `PDFShift couldn't convert this document (error ${response.status}). Try again in a moment.`
}

let controller = null
const convert = async () => {
    if (state.value === 'loading') return
    const problem = checkText(text.value)
    if (problem) {
        textError.value = problem
        return
    }
    textError.value = ''
    tab.value = 'pdf'
    state.value = 'loading'
    setPdf(null)
    const name = `${slug(title.value)}.pdf`
    const paper = `${format.value}${landscape.value ? ' landscape' : ''}`

    controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
    try {
        const response = await fetch(API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ source: html.value, ...options.value }),
            signal: controller.signal
        })
        if (!response.ok) {
            errorText.value = await errorFrom(response)
            state.value = 'error'
            return
        }
        const buffer = await response.arrayBuffer()
        const head = new TextDecoder().decode(buffer.slice(0, 5))
        if (head !== '%PDF-') {
            errorText.value = 'PDFShift responded, but not with a PDF. Try again in a moment.'
            state.value = 'error'
            return
        }
        const pageCount = (new TextDecoder('latin1').decode(buffer).match(/\/Type\s*\/Page[^s]/g) || []).length
        summary.value = describe(paper, pageCount, buffer.byteLength)
        fileName.value = name
        setPdf(new Blob([buffer], { type: 'application/pdf' }))
        state.value = 'done'
        track()
        router.replace({ path: '/tools/json-to-pdf/', query: Object.fromEntries(Object.entries({ labels: labels.value === 'readable' ? null : labels.value, format: format.value === 'A4' ? null : format.value, landscape: landscape.value ? 'true' : null, page_numbers: pageNumbers.value ? null : 'false' }).filter(([, value]) => value)) })
    } catch (error) {
        errorText.value = error?.name === 'AbortError'
            ? 'No PDF after a minute, so we stopped waiting. Try again, or try a smaller file.'
            : 'Couldn\'t reach PDFShift. Check your connection and try again.'
        state.value = 'error'
    } finally {
        clearTimeout(timer)
        controller = null
    }
}

const copy = async () => {
    try {
        await navigator.clipboard.writeText(tab.value === 'html' ? html.value : curl.value)
        copied.value = true
        setTimeout(() => { copied.value = false }, 2000)
    } catch { /* clipboard blocked: the text stays selectable */ }
}
watch(tab, () => { copied.value = false })

// A shared link (?labels=keys&format=Letter&landscape=true&page_numbers=false) sets the options; the JSON isn't in the link
onMounted(() => {
    if (labelOptions.some(option => option.id === route.query.labels)) labels.value = route.query.labels
    if (formats.includes(route.query.format)) format.value = route.query.format
    landscape.value = route.query.landscape === 'true'
    pageNumbers.value = route.query.page_numbers !== 'false'
})
onBeforeUnmount(() => {
    controller?.abort()
    setPdf(null)
})

useSeoMeta({
    title: data.value.seoTitle,
    description: data.value.description,
    ogTitle: data.value.seoTitle,
    ogDescription: data.value.description,
    twitterTitle: data.value.seoTitle,
    twitterDescription: data.value.description
})

useHead({
    script: [
        {
            type: 'application/ld+json',
            innerHTML: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "WebApplication",
                "name": data.value.title,
                "description": data.value.description,
                "url": siteUrl(path),
                "applicationCategory": "DeveloperApplication",
                "operatingSystem": "Any (runs in the browser)",
                "browserRequirements": "Requires JavaScript",
                "isAccessibleForFree": true,
                "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
                "publisher": { "@type": "Organization", "@id": "https://pdfshift.io/#organization", "name": "PDFShift" },
                "dateModified": data.value.dateModified,
                "inLanguage": "en-US"
            })
        },
        {
            type: 'application/ld+json',
            innerHTML: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                "itemListElement": [
                    { name: 'Home', item: 'https://pdfshift.io' },
                    { name: 'Free tools', item: siteUrl('/tools') },
                    { name: data.value.title, item: siteUrl(path) }
                ].map((crumb, index) => ({ "@type": "ListItem", "position": index + 1, ...crumb }))
            })
        },
        ...(data.value.faq?.length ? [{
            type: 'application/ld+json',
            innerHTML: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "FAQPage",
                "mainEntity": data.value.faq.map(item => ({
                    "@type": "Question",
                    "name": item.question,
                    "acceptedAnswer": { "@type": "Answer", "text": item.answer }
                }))
            })
        }] : [])
    ]
})
</script>

<style scoped>
.tool-btn {
    @apply min-h-[44px] px-4 rounded-lg border border-purple text-purple text-sm font-medium transition-colors hover:bg-purple hover:text-white;
}
</style>
