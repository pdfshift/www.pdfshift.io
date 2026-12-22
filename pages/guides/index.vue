<template>
    <div>
        <NuxtLayout name="default">
            <PageHeader title="All our guides">
                We have a lot of content to help you get started with PDFShift.<br />
                If you have any questions, feel free to reach out to us.
            </PageHeader>

            <div class="max-w-4xl mx-auto px-4 mt-12 md:mt-24 pb-12 md:pb-24">
                <ul class="grid md:grid-cols-2 gap-8 mt-4">
                    <li v-for="article in languages" :key="article.language" class="rounded-lg bg-white p-4 shadow-lg transition-all duration-300 translate-y-0 hover:-translate-y-2">
                        <NuxtLink :to="article.url" class="text-center">
                            <div>
                                <img class="rounded-md h-32 m-auto" :src="article.image" :alt="`${article.language} logo`" :width="article.imageWidth || 128" height="128" />
                            </div>
                            <h3 class="h3 mt-4">
                                All our guides in {{ article.language }}
                            </h3>
                        </NuxtLink>
                    </li>
                </ul>

                <template v-if="articles?.length">
                    <h2 class="h3 mt-16 text-navy-700">In-depth guides</h2>
                    <ul class="mt-4 list-disc list-outside pl-6 marker:text-purple">
                        <li v-for="article in articles" :key="article._path" class="my-4">
                            <NuxtLink :to="`${article._path}/`" class="text-xl text-purple hover:underline">
                                {{ article.title }}
                            </NuxtLink>
                        </li>
                    </ul>
                </template>

                <template v-if="alternatives?.length">
                    <h2 class="h3 mt-16 text-navy-700">Alternatives</h2>
                    <ul class="mt-4 list-disc list-outside pl-6 marker:text-purple">
                        <li v-for="article in alternatives" :key="article._path" class="my-4">
                            <NuxtLink :to="`${article._path}/`" class="text-xl text-purple hover:underline">
                                {{ article.title }}
                            </NuxtLink>
                        </li>
                    </ul>
                </template>

                <h2 class="h3 mt-16 text-navy-700">Free tools</h2>
                <ul class="mt-4 list-disc list-outside pl-6 marker:text-purple">
                    <li class="my-4">
                        <NuxtLink to="/tools/html-viewer/" class="text-xl text-purple hover:underline">
                            Free HTML viewer
                        </NuxtLink>
                    </li>
                    <li class="my-4">
                        <NuxtLink to="/tools/url-to-pdf/" class="text-xl text-purple hover:underline">
                            Convert a webpage to PDF
                        </NuxtLink>
                    </li>
                    <li class="my-4">
                        <NuxtLink to="/tools/json-to-pdf/" class="text-xl text-purple hover:underline">
                            Convert JSON to PDF
                        </NuxtLink>
                    </li>
                    <li class="my-4">
                        <NuxtLink to="/tools/markdown-to-pdf/" class="text-xl text-purple hover:underline">
                            Convert Markdown to PDF
                        </NuxtLink>
                    </li>
                    <li class="my-4">
                        <NuxtLink to="/tools/text-to-pdf/" class="text-xl text-purple hover:underline">
                            Convert text to PDF
                        </NuxtLink>
                    </li>
                    <li class="my-4">
                        <NuxtLink to="/tools/html-to-image/" class="text-xl text-purple hover:underline">
                            Convert HTML to an image
                        </NuxtLink>
                    </li>
                </ul>
            </div>
        </NuxtLayout>
    </div>
</template>

<script setup>
const title = "All our guides to convert HTML documents"
const description = "Select your favorite language and get started. We have guides for Go, Node, PHP, Python, Java, CSharp, Ruby, N8n and cURL."

useSeoMeta({
    title,
    description,
    ogTitle: title,
    ogDescription: description,
    twitterTitle: title,
    twitterDescription: description
})

useHead({
    script: [
        {
            type: 'application/ld+json',
            innerHTML: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                "itemListElement": [
                    { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://pdfshift.io" },
                    { "@type": "ListItem", "position": 2, "name": "Guides", "item": siteUrl('/guides') }
                ]
            })
        }
    ]
})

// Article-style guides live directly in content/guides/ (no language/library)
const { data: articles } = await useAsyncData('guides-articles', () => queryContent('guides').where({
    draft: { $ne: true },
    language: { $exists: false }
}).only(['title', '_path']).find())

// Alternatives pages live in content/alternatives/
const { data: alternatives } = await useAsyncData('guides-alternatives', () => queryContent('alternatives').where({
    draft: { $ne: true }
}).only(['title', '_path']).find())

const languages = ref([
    {
        language: 'GO',
        url: '/guides/go/',
        image: '/images/languages/go.svg'
    },
    {
        language: 'Node',
        url: '/guides/node/',
        image: '/images/languages/node.svg'
    },
    {
        language: 'PHP',
        url: '/guides/php/',
        image: '/images/languages/php.svg'
    },
    {
        language: 'Python',
        url: '/guides/python/',
        image: '/images/languages/python.svg'
    },
    {
        language: 'Java',
        url: '/guides/java/',
        image: '/images/languages/java.svg'
    },
    {
        language: 'CSharp',
        url: '/guides/csharp/',
        image: '/images/languages/csharp.svg',
        imageWidth: 114
    },
    {
        language: 'Ruby',
        url: '/guides/ruby/',
        image: '/images/languages/ruby.svg'
    },
    {
        language: 'cURL',
        url: '/guides/curl/',
        image: '/images/languages/curl.svg'
    }
])
</script>
