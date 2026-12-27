// Checks that the homepage and the pricing page still have their text without JavaScript.
// Run after `nuxt generate` (the Netlify build command runs it):
//
//   npm run check:text
//
// Search engines and AI assistants often read the HTML without running JavaScript. A section
// inside <ClientOnly> looks fine in a browser, but its text is missing from that HTML.
//
// Exits with code 1, which stops the Netlify deploy, when a page has fewer words than its minimum
// or has lost one of its phrases. If you changed the text on purpose, update `pages` below.

import { existsSync } from 'fs'
import { readFile } from 'fs/promises'
import { join, relative, resolve } from 'path'
import { load } from 'cheerio'

const ROOT = process.cwd()
// `dist` is what Netlify publishes: the build output on Netlify, a symlink to .output/public locally
const outputDir = resolve(ROOT, process.argv[2] || 'dist')

// Word counts on December 25, 2026: about 1,840 on the homepage and 770 on the pricing page
const pages = [
    {
        path: '/',
        minWords: 1550,
        phrases: ['Power PDFShift with AI Agents', 'What if I have other questions?', 'loved around the world']
    },
    {
        path: '/pricing/',
        minWords: 550,
        phrases: ['Select your monthly conversion needs', 'Contact us for a custom quote', 'loved around the world']
    }
]

function visibleText(html) {
    const $ = load(html)
    $('script, style, noscript, template').remove()
    $('body *').append(' ') // so the text of two neighbouring elements isn't glued together
    return $('body').text().replace(/\s+/g, ' ').trim()
}

let failed = false
for (const { path, minWords, phrases } of pages) {
    const file = join(outputDir, path, 'index.html')
    if (!existsSync(file)) {
        console.error(`✗ ${path}: no page at ${relative(ROOT, file)}. Did \`nuxt generate\` run?`)
        failed = true
        continue
    }

    const text = visibleText(await readFile(file, 'utf-8'))
    const words = text.split(' ').length
    const problems = phrases.filter(phrase => !text.includes(phrase)).map(phrase => `"${phrase}" is missing`)
    if (words < minWords) problems.unshift(`only ${words} words, the minimum is ${minWords}`)

    if (problems.length) {
        failed = true
        console.error(`✗ ${path} lost text that should be readable without JavaScript:`)
        problems.forEach(problem => console.error(`    ${problem}`))
    } else {
        console.log(`✓ ${path}: ${words} words without JavaScript`)
    }
}

if (failed) {
    console.error('\n  Look for a <ClientOnly> around a section of the page.')
    console.error('  If you changed the text on purpose, update scripts/check-page-text.mjs.')
    process.exit(1)
}
