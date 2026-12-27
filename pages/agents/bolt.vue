<template>
    <!-- All copy lives in content/agents/bolt.md. This page only renders it in the agents layout. -->
    <NuxtLayout name="agents" :resources="resources">
        <section class="mx-auto mt-18 flex w-with-gutters max-w-agent-content flex-col items-center text-center" aria-labelledby="agent-title">
            <img class="h-10 w-10 md:-translate-y-11" src="/images/agents/bolt.svg" alt="" width="50" height="50" />
            <h1 id="agent-title" class="mt-3 text-4xl font-normal leading-display text-trim md:-mt-1.5 md:text-6xl">{{ heading }}</h1>
            <ContentRendererMarkdown class="mt-14 w-full max-w-3xl text-balance font-light leading-snug md:text-xl" :value="intro" />

            <div class="mt-10 flex flex-col items-center gap-4 sm:flex-row">
                <Button to="/register/" :arrow="true">Get your Free API key</Button>
                <Button to="#how-do-i-add-a-pdf-button-to-my-bolt-app" :light="true" hover="dark" :arrow-down="true">See the prompt</Button>
            </div>
        </section>

        <div id="agent-nav-anchor" class="relative mx-auto mt-18 w-with-gutters max-w-agent-content md:mt-24">
            <AgentsCustomNav :items="pageSections" anchor-id="agent-nav-anchor" />

            <ContentRendererMarkdown class="bolt-guide" :value="guide" />
        </div>
    </NuxtLayout>
</template>

<script setup>
const { data } = await useAsyncData('agents-bolt', () => queryContent('/agents/bolt').findOne())

const { title, description, heading, navLabels, resources, faq } = data.value

// The first paragraph is the intro under the title, the rest is the guide
const part = (from, to) => ({ ...data.value, body: { ...data.value.body, children: data.value.body.children.slice(from, to) } })
const intro = part(0, 1)
const guide = part(1)

const pageSections = data.value.body.toc.links.map((link, index) => ({ id: link.id, label: navLabels[index] }))

const canonicalUrl = 'https://pdfshift.io/agents/bolt/'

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
                '@type': 'FAQPage',
                mainEntity: faq.map((item) => ({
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
                    { '@type': 'ListItem', position: 3, name: 'Bolt', item: canonicalUrl },
                ],
            }),
        },
    ],
})
</script>

<style scoped>
.bolt-guide :deep(h2) { @apply mt-18 scroll-mt-30 md:mt-24; }
.bolt-guide :deep(h3) { @apply mt-10 scroll-mt-30; }
.bolt-guide :deep(p) { @apply mt-4; }
.bolt-guide :deep(p a) { @apply underline; }
.bolt-guide :deep(.prose-pre-wrap) { @apply mt-6; }
/* The code blocks here are prompts, so wrap them to be read, clear of the copy button. */
.bolt-guide :deep(.prose-pre-wrap pre) { white-space: pre-wrap; overflow-wrap: anywhere; margin-left: 0; margin-right: 0; max-width: none; padding-right: 3.5rem; }
.bolt-guide :deep(figure p) { @apply mb-2 mt-0 text-sm font-semibold; }
.bolt-guide :deep(figure img) { @apply block h-auto w-full rounded-lg border border-gray-200 bg-white; }
.bolt-guide :deep(.screen-and-pdf), .bolt-guide :deep(.two-pages), .bolt-guide :deep(.stacked) { @apply grid gap-4; }
/* The screenshot is wider than the page, so these columns make both the same height. */
.bolt-guide :deep(.screen-and-pdf) { @apply md:grid-cols-[1.64fr_1fr]; }
.bolt-guide :deep(.two-pages) { @apply sm:grid-cols-2; }
.bolt-guide :deep(table) { @apply mt-6 w-full border-separate border-spacing-0 overflow-hidden rounded-lg border border-purple bg-white text-left; }
.bolt-guide :deep(th) { @apply bg-purple px-4 py-3 font-medium text-white; }
.bolt-guide :deep(td) { @apply border-t border-purple-100 px-4 py-3 align-top; }
/* The comparison table: our column */
.bolt-guide :deep(td:nth-child(2):nth-last-child(2)) { @apply border-x border-x-purple font-medium; }
/* On phones, stack the two-column table so its first column isn't squeezed. */
@media (max-width: 640px) {
    .bolt-guide :deep(thead:has(th:nth-child(2):last-child)) { display: none; }
    .bolt-guide :deep(td:first-child:nth-last-child(2)) { @apply block pb-0 font-semibold; }
    .bolt-guide :deep(td:nth-child(2):last-child) { @apply block border-t-0 pt-1; }
    .bolt-guide :deep(tr:first-child td:first-child:nth-last-child(2)) { @apply border-t-0; }
}
</style>
