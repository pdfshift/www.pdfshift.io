<template>
    <!-- All copy lives in content/agents/supabase.md. This page only renders it in the agents layout. -->
    <NuxtLayout name="agents" :resources="resources">
        <section class="mx-auto mt-18 flex w-with-gutters max-w-agent-content flex-col items-center text-center" aria-labelledby="agent-title">
            <img class="h-10 w-10 md:-translate-y-11" src="/images/agents/supabase.svg" alt="" width="50" height="50" />
            <h1 id="agent-title" class="mt-3 text-4xl font-normal leading-display text-trim md:-mt-1.5 md:text-6xl">{{ heading }}</h1>
            <ContentRendererMarkdown class="mt-14 w-full max-w-3xl text-balance font-light leading-snug md:text-xl" :value="intro" />

            <div class="mt-10 flex flex-col items-center gap-4 sm:flex-row">
                <Button to="/register/" :arrow="true">Get your Free API key</Button>
                <Button to="#generate-a-pdf-from-html-in-a-supabase-edge-function" :light="true" hover="dark" :arrow-down="true">Write the function</Button>
            </div>
        </section>

        <div id="agent-nav-anchor" class="relative mx-auto mt-18 w-with-gutters max-w-agent-content md:mt-24">
            <AgentsCustomNav :items="pageSections" anchor-id="agent-nav-anchor" />

            <ContentRendererMarkdown class="supabase-guide" :value="guide" />
        </div>
    </NuxtLayout>
</template>

<script setup>
const { data } = await useAsyncData('agents-supabase', () => queryContent('/agents/supabase').findOne())

const { title, description, heading, navLabels, resources, faq } = data.value

// The first paragraph is the intro under the title, the rest is the guide
const part = (from, to) => ({ ...data.value, body: { ...data.value.body, children: data.value.body.children.slice(from, to) } })
const intro = part(0, 1)
const guide = part(1)

const pageSections = data.value.body.toc.links.map((link, index) => ({ id: link.id, label: navLabels[index] }))

const canonicalUrl = 'https://pdfshift.io/agents/supabase/'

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
                    { '@type': 'ListItem', position: 3, name: 'Supabase', item: canonicalUrl },
                ],
            }),
        },
    ],
})
</script>

<style scoped>
.supabase-guide :deep(h2) { @apply mt-18 scroll-mt-30 md:mt-24; }
.supabase-guide :deep(h3) { @apply mt-10 scroll-mt-30; }
.supabase-guide :deep(p) { @apply mt-4; }
.supabase-guide :deep(.prose-pre-wrap) { @apply mt-6; }
.supabase-guide :deep(p a) { @apply underline; }
.supabase-guide :deep(p img) { @apply mx-auto mt-8 w-full max-w-xl rounded-lg border-2 border-purple; }
.supabase-guide :deep(p:has(img) + p) { @apply mt-2 text-center text-sm text-gray-600; }
.supabase-guide :deep(table) { @apply mt-6 w-full border-separate border-spacing-0 overflow-hidden rounded-lg border border-purple bg-white text-left; }
.supabase-guide :deep(th) { @apply bg-purple px-4 py-3 font-medium text-white; }
.supabase-guide :deep(td) { @apply border-t border-purple-100 px-4 py-3 align-top; }
</style>
