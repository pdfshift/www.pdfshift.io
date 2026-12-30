<template>
    <div>
        <!-- Alternatives page: all copy lives in content/alternatives/weasyprint.md, this page only renders it -->
        <NuxtLayout name="default">
            <main class="max-w-3xl mx-auto px-4 pb-12 overflow-x-clip">
                <NuxtLink to="/guides/" class="text-navy-700 inline-flex items-center gap-2">
                    <span class="rotate-180 w-4 relative ml-1.5">
                        <IconsArrowRight />
                    </span>
                    <span class="hover:underline">
                        View all our guides
                    </span>
                </NuxtLink>
                <article class="mt-8 articles">
                    <h1 class="h1 my-6">{{ data.title }}</h1>
                    <p class="text-sm text-gray-600">
                        Updated <time :datetime="data.dateModified">{{ formatDate(data.dateModified) }}</time> by {{ data.author }}
                    </p>
                    <ContentRenderer :value="data">
                        <ContentRendererMarkdown :value="data" />
                    </ContentRenderer>
                    <div class="mt-8 italic text-sm text-gray-600">
                        <p>
                            Moved a WeasyPrint template to PDFShift and something doesn't look right?<br />
                            <NuxtLink to="/contact/" class="text-purple underline">Send us the HTML and your print CSS</NuxtLink>, and we'll take a look.
                        </p>
                    </div>
                </article>
            </main>
        </NuxtLayout>
    </div>
</template>

<script setup>
const route = useRoute()
const path = route.path.replace(/\/$/, '')

const { data } = await useAsyncData(path, () => queryContent().where({ _path: path }).findOne())

// Frontmatter dates are "YYYY-MM-DD" strings, format them in UTC so the day never shifts
const formatDate = (date) => new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })

useSeoMeta({
    title: data.value.title,
    description: data.value.description,
    ogTitle: data.value.title,
    ogDescription: data.value.description,
    ogType: 'article',
    twitterTitle: data.value.title,
    twitterDescription: data.value.description
})

useHead({
    script: [
        {
            type: 'application/ld+json',
            innerHTML: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Article",
                "headline": data.value.title,
                "description": data.value.description,
                "author": { "@type": "Person", "name": data.value.author },
                "datePublished": data.value.date,
                "dateModified": data.value.dateModified,
                "publisher": {
                    "@type": "Organization",
                    "@id": "https://pdfshift.io/#organization",
                    "name": "PDFShift",
                    "logo": { "@type": "ImageObject", "url": "https://pdfshift.io/images/logo/logo.png" }
                },
                "mainEntityOfPage": { "@type": "WebPage", "@id": siteUrl(path) },
                "inLanguage": "en-US"
            })
        },
        {
            type: 'application/ld+json',
            innerHTML: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "SoftwareApplication",
                "name": "PDFShift",
                "url": "https://pdfshift.io/",
                "applicationCategory": "DeveloperApplication",
                "operatingSystem": "Web",
                "description": "HTML to PDF API: send HTML or a URL in one POST request and get the PDF back, rendered by Chromium.",
                "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD", "description": "Free plan: 50 credits a month, no credit card" },
                "publisher": { "@id": "https://pdfshift.io/#organization" }
            })
        },
        {
            type: 'application/ld+json',
            innerHTML: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                "itemListElement": [
                    { name: 'Home', item: 'https://pdfshift.io' },
                    { name: 'Guides', item: siteUrl('/guides') },
                    { name: 'WeasyPrint alternatives', item: siteUrl(path) }
                ].map((crumb, index) => ({ "@type": "ListItem", "position": index + 1, ...crumb }))
            })
        }
    ]
})
</script>

<style scoped>
/* Real tables that fill the text column and wrap their text */
.articles :deep(table) {
    display: table;
    border-collapse: separate;
    border-spacing: 0;
    overflow: hidden;
}
@media (max-width: 767px) {
    .articles :deep(th),
    .articles :deep(td) {
        min-width: 0;
        white-space: normal;
    }
    .articles :deep(p code),
    .articles :deep(td code) {
        overflow-wrap: anywhere;
    }
    /* Tables with 3 or 4 columns stack on phones: one block per row, each value after its column's name */
    .articles :deep(table:has(th:nth-child(3))),
    .articles :deep(table:has(th:nth-child(3)) tbody),
    .articles :deep(table:has(th:nth-child(3)) tr),
    .articles :deep(table:has(th:nth-child(3)) td) {
        display: block;
    }
    .articles :deep(table:has(th:nth-child(3)) thead) {
        display: none;
    }
    .articles :deep(table:has(th:nth-child(3)) td) {
        border: 0;
        padding: 0.125rem 1rem;
    }
    .articles :deep(table:has(th:nth-child(3)) td:first-child) {
        padding-top: 0.875rem;
        font-weight: 600;
    }
    .articles :deep(table:has(th:nth-child(3)) td:last-child) {
        padding-bottom: 0.875rem;
    }
    .articles :deep(table:has(th:nth-child(3)) tr + tr) {
        border-top: 1px solid #DBE4F2;
    }
    .articles :deep(table:has(th:nth-child(4)) td:nth-child(3))::before {
        content: "Runs JavaScript: ";
    }
    .articles :deep(table:has(th:nth-child(3)):not(:has(th:nth-child(4))) td:nth-child(2))::before {
        content: "In Chromium: ";
    }
    .articles :deep(table:has(th:nth-child(3)):not(:has(th:nth-child(4))) td:nth-child(3))::before {
        content: "Instead: ";
    }
}
</style>
