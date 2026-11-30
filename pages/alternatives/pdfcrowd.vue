<template>
    <div>
        <!-- Alternatives page: all copy lives in content/alternatives/pdfcrowd.md, this page only renders it -->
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
                            Moved a PDFCrowd template and something doesn't come out right?<br />
                            <NuxtLink to="/contact/" class="text-purple underline">Send us the HTML</NuxtLink> and we'll look.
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
                "@type": "FAQPage",
                // Same questions and answers as the "Frequently asked questions" section of the markdown, kept in its frontmatter
                "mainEntity": (data.value.faq || []).map(item => ({
                    "@type": "Question",
                    "name": item.question,
                    "acceptedAnswer": { "@type": "Answer", "text": item.answer }
                }))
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
                    { name: 'PDFCrowd alternative', item: siteUrl(path) }
                ].map((crumb, index) => ({ "@type": "ListItem", "position": index + 1, ...crumb }))
            })
        }
    ]
})
</script>

<style scoped>
/* The batch table has five columns: on wide screens let its headers wrap and tighten the cell padding so every column fits the text column, with no hidden scroll (same rule as the PDF.co page, PR #89) */
@media (min-width: 768px) {
    /* The cost table has three short columns: show it as a real table so it fills the text column instead of leaving an empty band on the right */
    .articles :deep(table) {
        display: table;
        border-collapse: separate;
        border-spacing: 0;
    }
    .articles :deep(th:first-child) {
        border-top-left-radius: 0.5rem;
    }
    .articles :deep(th:last-child) {
        border-top-right-radius: 0.5rem;
    }
    .articles :deep(table:has(th:nth-child(5)) th) {
        white-space: normal;
    }
    .articles :deep(table:has(th:nth-child(5)) th),
    .articles :deep(table:has(th:nth-child(5)) td) {
        padding-left: 0.75rem;
        padding-right: 0.75rem;
    }
}
</style>
