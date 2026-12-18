<template>
    <div>
        <!-- Free tool: the browser sends the HTML to the PDFShift API's image endpoint (no key) and shows the image it returns. The text under it lives in content/tools/html-to-image.md -->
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

                <section class="mt-8 rounded-lg bg-white shadow-lg p-4 md:p-6" aria-label="HTML to image converter">
                    <div v-if="!enabled" class="py-10 text-center text-navy-700">
                        We've paused the converter for now. You can still convert any HTML to an image using the
                        <NuxtLink to="/register/" class="text-purple hover:underline">PDFShift API</NuxtLink>.
                    </div>

                    <div v-else class="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-6 lg:gap-0">
                        <!-- Settings -->
                        <form class="flex flex-col min-w-0 lg:pr-6 lg:border-r lg:border-gray-200" novalidate @submit.prevent="convert">
                            <label for="html" class="font-bold text-navy-700">HTML or a web address</label>
                            <textarea
                                id="html"
                                v-model="html"
                                rows="14"
                                spellcheck="false"
                                autocapitalize="off"
                                class="mt-2 w-full min-h-[16rem] lg:min-h-[20rem] rounded-lg border bg-purple-100/40 p-3 font-mono text-sm text-navy-700 focus:outline-none"
                                :class="htmlError ? 'border-orange' : 'border-gray-200 focus:border-purple'"
                                :aria-invalid="!!htmlError"
                                aria-describedby="html-error"
                                @input="htmlError = ''"
                            />
                            <p id="html-error" class="mt-1 min-h-[1.5rem] text-sm text-navy-700" aria-live="polite">{{ htmlError }}</p>

                            <span id="format-label" class="mt-2 font-bold text-navy-700">File type</span>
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
                                <legend class="font-bold text-navy-700">Window size <code class="text-sm font-normal text-gray-600">viewport</code></legend>
                                <div class="mt-2 flex items-end gap-3">
                                    <label class="flex flex-col text-sm text-navy-700">
                                        Width
                                        <input v-model.number="width" type="number" inputmode="numeric" :min="limits.minWidth" :max="limits.maxWidth" class="size-input" :class="sizeError ? 'border-orange' : 'border-gray-200 focus:border-purple'" aria-describedby="size-error" @input="sizeError = ''" />
                                    </label>
                                    <span class="pb-3 text-gray-600" aria-hidden="true">×</span>
                                    <label class="flex flex-col text-sm text-navy-700">
                                        Height
                                        <input v-model.number="height" type="number" inputmode="numeric" :min="limits.minHeight" :max="limits.maxHeight" class="size-input" :class="sizeError ? 'border-orange' : 'border-gray-200 focus:border-purple'" aria-describedby="size-error" @input="sizeError = ''" />
                                    </label>
                                    <span class="pb-3 text-sm text-gray-600">px</span>
                                </div>
                                <p id="size-error" class="mt-1 min-h-[1.5rem] text-sm text-navy-700" aria-live="polite">{{ sizeError }}</p>
                            </fieldset>

                            <span id="scale-label" class="mt-2 font-bold text-navy-700">Scale <code class="text-sm font-normal text-gray-600">dpi</code></span>
                            <div class="mt-2 inline-flex self-start rounded-lg border border-gray-200 p-1" role="group" aria-labelledby="scale-label">
                                <button
                                    v-for="option in scales"
                                    :key="option"
                                    type="button"
                                    class="min-h-[44px] px-4 rounded-md text-sm transition-colors"
                                    :class="scale === option ? 'bg-purple text-white' : 'text-navy-700 hover:bg-purple-100'"
                                    :aria-pressed="scale === option"
                                    @click="scale = option"
                                >
                                    {{ option }}x
                                </button>
                            </div>

                            <fieldset class="mt-4">
                                <legend class="font-bold text-navy-700">Options</legend>
                                <label class="mt-1 flex items-center gap-3 min-h-[44px] cursor-pointer text-navy-700">
                                    <input v-model="fullPage" type="checkbox" class="h-4 w-4 accent-purple shrink-0" />
                                    <span>Full page <code class="text-sm text-gray-600">fullpage</code></span>
                                </label>
                                <label class="mt-1 flex items-center gap-3 min-h-[44px] text-navy-700" :class="format === 'PNG' ? 'cursor-pointer' : 'opacity-60 cursor-not-allowed'">
                                    <input v-model="transparent" type="checkbox" class="h-4 w-4 accent-purple shrink-0" :disabled="format !== 'PNG'" />
                                    <span>Transparent background <code class="text-sm text-gray-600">transparent</code><span v-if="format !== 'PNG'" class="text-sm text-gray-600"> (PNG only)</span></span>
                                </label>
                            </fieldset>

                            <button
                                type="submit"
                                class="mt-6 min-h-[48px] w-full rounded-lg bg-purple px-6 font-bold text-white transition-colors hover:bg-purple-900 disabled:opacity-60 disabled:cursor-wait"
                                :disabled="state === 'loading'"
                            >
                                {{ state === 'loading' ? 'Converting…' : `Convert to ${format}` }}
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

                            <div v-if="tab === 'image'" class="mt-3 flex flex-col">
                                <div class="checker rounded-lg border border-gray-200 overflow-auto max-h-[32rem] flex items-start justify-center" :class="imageUrl ? '' : 'h-48 md:h-[24rem] items-center bg-gray-200/40'">
                                    <img v-if="imageUrl" :src="imageUrl" :alt="`The image PDFShift made from your HTML, ${summary}`" class="block max-w-full h-auto" @load="onImageLoad" />
                                    <div v-else class="p-6 text-center text-navy-700" aria-live="polite">
                                        <span v-if="state === 'loading'">Rendering your HTML in Chromium…</span>
                                        <span v-else-if="state === 'error'">{{ errorText }}</span>
                                        <span v-else>Your image will appear here.</span>
                                    </div>
                                </div>
                                <div v-if="imageUrl" class="mt-3 flex flex-wrap items-center gap-3">
                                    <a :href="imageUrl" :download="fileName" class="tool-btn inline-flex items-center">Download {{ resultFormat }}</a>
                                    <a :href="imageUrl" target="_blank" rel="noopener" class="tool-btn inline-flex items-center">Open in a new tab</a>
                                    <span class="text-sm text-gray-600">{{ summary }}</span>
                                </div>
                                <p class="mt-3 text-sm text-gray-600">Images made here carry a small PDFShift logo in the top right corner. Run the call in the API call tab with a <NuxtLink to="/register/" class="text-purple hover:underline">free API key</NuxtLink> and the image has no logo.</p>
                            </div>

                            <div v-else class="mt-3 flex flex-col">
                                <pre class="max-h-[32rem] rounded-lg bg-navy-700 p-4 text-sm text-white overflow-auto"><code>{{ curl }}</code></pre>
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
const path = '/tools/html-to-image'
const { data } = await useAsyncData(path, () => queryContent().where({ _path: path }).findOne())

// Kill switch: build with NUXT_PUBLIC_HTML_TO_IMAGE_TOOL=off and the converter shows a paused message instead
const config = useRuntimeConfig()
const enabled = config.public.htmlToImageTool !== 'off'

const API = 'https://api.pdfshift.io/v3/convert/'
const TIMEOUT_MS = 60_000
const MAX_CHARS = 500_000
const formats = IMAGE_FORMATS
const limits = IMAGE_LIMITS
const scales = [1, 2]
const tabs = [
    { id: 'image', label: 'Image' },
    { id: 'code', label: 'API call' }
]
const MIME = { PNG: 'image/png', JPEG: 'image/jpeg', WEBP: 'image/webp' }

const route = useRoute()
const router = useRouter()

const html = ref(SAMPLE_IMAGE_HTML)
const format = ref('PNG')
const width = ref(1200)
const height = ref(630)
const scale = ref(1)
const fullPage = ref(false)
const transparent = ref(false)
const tab = ref('image')
const state = ref('idle')
const htmlError = ref('')
const sizeError = ref('')
const errorText = ref('')
const imageUrl = ref('')
const resultFormat = ref('PNG')
const pixels = ref('')
const bytes = ref(0)
const copied = ref(false)

const source = computed(() => toImageSource(html.value))

const options = computed(() => imageOptions({
    width: width.value,
    height: height.value,
    scale: scale.value,
    fullPage: fullPage.value,
    transparent: transparent.value,
    format: format.value
}))

const shellQuote = (value) => `'${value.replace(/'/g, `'\\''`)}'`
const curl = computed(() => {
    const body = JSON.stringify({ source: source.value, ...options.value }, null, 2).replace(/\n/g, '\n  ')
    return [
        `curl ${API}${format.value.toLowerCase()} \\`,
        '  -H "X-API-Key: YOUR_API_KEY" \\',
        '  -H "Content-Type: application/json" \\',
        `  -d ${shellQuote(body)} \\`,
        `  -o image.${format.value === 'JPEG' ? 'jpg' : format.value.toLowerCase()}`
    ].join('\n')
})

const badge = computed(() => ({
    loading: { text: 'Converting', class: 'bg-purple-100 text-purple' },
    done: { text: 'Ready', class: 'bg-green/20 text-navy-700' },
    error: { text: 'Not converted', class: 'bg-gray-200 text-navy-700' }
})[state.value])

const summary = computed(() => {
    const size = bytes.value >= 1_000_000 ? `${(bytes.value / 1_000_000).toFixed(2)} MB` : `${Math.max(1, Math.round(bytes.value / 1000))} KB`
    return [pixels.value, resultFormat.value, size].filter(Boolean).join(', ')
})
const fileName = computed(() => `image.${resultFormat.value === 'JPEG' ? 'jpg' : resultFormat.value.toLowerCase()}`)

const checkHtml = (value) => {
    if (!value.trim()) return 'Paste some HTML or a web address first.'
    if (value.length > MAX_CHARS) return `That's ${value.length.toLocaleString('en-US')} characters, over the ${MAX_CHARS.toLocaleString('en-US')} limit on this page. Send it from your code with an API key instead.`
    return ''
}
const checkSize = () => {
    const ok = (value, min, max) => Number.isInteger(value) && value >= min && value <= max
    if (!ok(width.value, limits.minWidth, limits.maxWidth) || !ok(height.value, limits.minHeight, limits.maxHeight)) {
        return `Use whole numbers: width ${limits.minWidth} to ${limits.maxWidth}, height ${limits.minHeight} to ${limits.maxHeight}.`
    }
    return ''
}

// One tool_run event per result. Only the slug is sent, never the HTML.
const track = () => {
    if (typeof window !== 'undefined' && typeof window.plausible === 'function') {
        window.plausible('tool_run', { props: { slug: 'html-to-image' } })
    }
}

const setImage = (blob) => {
    if (imageUrl.value) URL.revokeObjectURL(imageUrl.value)
    imageUrl.value = blob ? URL.createObjectURL(blob) : ''
}
const onImageLoad = (event) => {
    pixels.value = `${event.target.naturalWidth} × ${event.target.naturalHeight} px`
}

const errorFrom = async (response) => {
    let message = ''
    try {
        const body = await response.json()
        message = typeof body.error === 'string' ? body.error : (body.errors ? Object.values(body.errors).flat().join(' ') : '')
    } catch { /* not JSON */ }
    if (response.status === 429) return 'Without an API key you can make 2 images a minute and 10 a day, and you\'ve hit that limit. Try again later, or copy the API call and run it with a free API key.'
    return message ? `PDFShift couldn't convert this HTML: ${message}` : `PDFShift couldn't convert this HTML (error ${response.status}). Try again in a moment.`
}

let controller = null
const convert = async () => {
    if (state.value === 'loading') return
    const problem = checkHtml(html.value)
    const sizeProblem = checkSize()
    htmlError.value = problem
    sizeError.value = sizeProblem
    if (problem || sizeProblem) return
    tab.value = 'image'
    state.value = 'loading'
    setImage(null)
    pixels.value = ''

    const chosen = format.value
    controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
    try {
        const response = await fetch(API + chosen.toLowerCase(), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ source: source.value, ...options.value }),
            signal: controller.signal
        })
        if (!response.ok) {
            errorText.value = await errorFrom(response)
            state.value = 'error'
            return
        }
        const blob = await response.blob()
        if (!blob.type.startsWith('image/')) {
            errorText.value = 'PDFShift answered, but not with an image. Try again in a moment.'
            state.value = 'error'
            return
        }
        bytes.value = blob.size
        resultFormat.value = chosen
        setImage(new Blob([blob], { type: MIME[chosen] }))
        state.value = 'done'
        track()
        router.replace({ path: '/tools/html-to-image/', query: Object.fromEntries(Object.entries({ format: chosen === 'PNG' ? null : chosen, width: width.value === 1200 ? null : width.value, height: height.value === 630 ? null : height.value, scale: scale.value === 1 ? null : scale.value, full_page: fullPage.value ? 'true' : null, transparent: transparent.value && chosen === 'PNG' ? 'true' : null }).filter(([, value]) => value)) })
    } catch (error) {
        errorText.value = error?.name === 'AbortError'
            ? 'No image after a minute, so we stopped waiting. Try again, or try a smaller window size.'
            : 'Couldn\'t reach PDFShift. Check your connection and try again.'
        state.value = 'error'
    } finally {
        clearTimeout(timer)
        controller = null
    }
}

const copy = async () => {
    try {
        await navigator.clipboard.writeText(curl.value)
        copied.value = true
        setTimeout(() => { copied.value = false }, 2000)
    } catch { /* clipboard blocked: the text stays selectable */ }
}
watch(tab, () => { copied.value = false })

// A shared link (?format=JPEG&width=800&height=418&scale=2&full_page=true&transparent=true) sets the options; the HTML isn't in the link
onMounted(() => {
    if (formats.includes(route.query.format)) format.value = route.query.format
    const number = (value) => (/^\d+$/.test(value || '') ? Number(value) : null)
    if (number(route.query.width)) width.value = number(route.query.width)
    if (number(route.query.height)) height.value = number(route.query.height)
    if (route.query.scale === '2') scale.value = 2
    fullPage.value = route.query.full_page === 'true'
    transparent.value = route.query.transparent === 'true'
})
onBeforeUnmount(() => {
    controller?.abort()
    setImage(null)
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
.size-input {
    @apply mt-1 w-28 min-h-[44px] rounded-lg border bg-purple-100/40 px-3 text-navy-700 focus:outline-none;
}
/* Checkerboard behind the result, so a transparent PNG shows as transparent */
.checker {
    background-color: #fff;
    background-image: linear-gradient(45deg, #eef0f5 25%, transparent 25%), linear-gradient(-45deg, #eef0f5 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #eef0f5 75%), linear-gradient(-45deg, transparent 75%, #eef0f5 75%);
    background-size: 20px 20px;
    background-position: 0 0, 0 10px, 10px -10px, -10px 0;
}
</style>
