<template>
    <!-- Boxes in a row, with what goes out and comes back between them. In markdown: :request-flow{:steps="flow" caption="..."}, with `flow` in the frontmatter -->
    <figure>
        <div class="flex flex-col items-center rounded-lg border border-purple-400 bg-purple-100 px-4 py-8 text-center md:grid md:grid-cols-[1fr_7rem_1fr_7rem_1fr] md:px-8">
            <template v-for="(box, index) in steps" :key="box.name">
                <div v-if="index" class="flex flex-col items-center gap-1.5 py-3 text-sm text-navy-700 md:py-0">
                    <span>{{ box.sent }} <span class="md:hidden" aria-hidden="true">&darr;</span></span>
                    <svg class="hidden md:block" width="88" height="24" viewBox="0 0 88 24" fill="none" stroke="#6C47FF" stroke-width="1.5" aria-hidden="true"><path d="M0 6h86M81 2l5 4-5 4M88 18H2M7 14l-5 4 5 4" /></svg>
                    <span>PDF <span class="md:hidden" aria-hidden="true">&uarr;</span></span>
                </div>
                <div class="flex h-28 w-full max-w-64 flex-col items-center justify-center rounded-[10px] bg-white px-3" :class="box.main ? 'border-2 border-purple' : 'border border-gray-200'">
                    <div class="font-semibold leading-snug" :class="box.main ? 'text-purple' : 'text-navy-700'">{{ box.name }}</div>
                    <div class="mt-1 text-sm leading-snug text-gray-600">{{ box.does }}</div>
                </div>
            </template>
        </div>
        <figcaption class="mt-2 text-center text-sm text-gray-600">{{ caption }}</figcaption>
    </figure>
</template>

<script setup>
defineProps({
    steps: { type: Array, required: true },
    caption: { type: String, required: true }
})
</script>
