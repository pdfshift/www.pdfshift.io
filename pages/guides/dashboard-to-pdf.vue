<template>
    <div>
        <!-- Article-style guide: all copy lives in content/guides/dashboard-to-pdf.md, this page only renders it -->
        <NuxtLayout name="default">
            <main class="max-w-3xl mx-auto px-4 pb-12 overflow-x-clip">
                <NuxtLink to="/guides/" class="text-navy-700 inline-flex items-center gap-2">
                    <span class="rotate-180 w-4 relative ml-1.5">
                        <IconsArrowRight />
                    </span>
                    <span class="hover:underline">
                        View all our articles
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
                            Is something still missing from your PDF?<br />
                            <NuxtLink to="/contact/" class="text-purple underline">Send us your page</NuxtLink>, and we'll help you find out why.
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
                "@type": "TechArticle",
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
                    { name: data.value.title, item: siteUrl(path) }
                ].map((crumb, index) => ({ "@type": "ListItem", "position": index + 1, ...crumb }))
            })
        }
    ]
})
</script>

<style scoped>
/* A single image in a figure sits the same distance from the frame's top as from its bottom */
.articles :deep(figure p) {
    margin-top: 0;
}
/* On phones each table row becomes a block, so every column shows without scrolling sideways */
@media (max-width: 640px) {
    .articles :deep(table),
    .articles :deep(tbody),
    .articles :deep(tr),
    .articles :deep(td) {
        display: block;
    }
    .articles :deep(thead) {
        display: none;
    }
    .articles :deep(td) {
        border: 0;
        padding: 0.25rem 1rem;
    }
    .articles :deep(td:first-child) {
        padding-top: 0.875rem;
        font-weight: 700;
    }
    .articles :deep(td:last-child) {
        padding-bottom: 0.875rem;
    }
    .articles :deep(tr + tr) {
        border-top: 1px solid #e5e7eb;
    }
    .articles :deep(#which-way-of-exporting-should-you-use ~ table td:nth-child(2)::before) {
        content: "What comes out: ";
        font-weight: 500;
    }
    .articles :deep(#which-way-of-exporting-should-you-use ~ table td:nth-child(3)::before) {
        content: "What you run: ";
        font-weight: 500;
    }
    .articles :deep(#which-way-of-exporting-should-you-use ~ table td:nth-child(4)::before) {
        content: "Price: ";
        font-weight: 500;
    }
    .articles :deep(#why-are-the-bars-in-my-chart-too-short ~ table:not(#which-way-of-exporting-should-you-use ~ table) td:nth-child(2)::before) {
        content: "Height of the printed bar: ";
        font-weight: 500;
    }
    .articles :deep(#why-are-the-bars-in-my-chart-too-short ~ table:not(#which-way-of-exporting-should-you-use ~ table) td:nth-child(3)::before) {
        content: "Turn the animation off: ";
        font-weight: 500;
    }
}
</style>
