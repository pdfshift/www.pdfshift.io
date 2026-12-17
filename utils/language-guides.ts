/**
 * The long-form HTML to PDF guide for each language, keyed by the /guides/<language>/ folder.
 * The language index and every library guide under it link here, so the guide that
 * compares the options gets links from the pages people (and crawlers) already reach.
 */
export const LANGUAGE_GUIDES: Record<string, { name: string, path: string }> = {
    csharp: { name: 'C#', path: '/guides/html-to-pdf-csharp/' },
    java: { name: 'Java', path: '/guides/html-to-pdf-java/' },
    node: { name: 'Node.js', path: '/guides/html-to-pdf-node/' },
    php: { name: 'PHP', path: '/guides/html-to-pdf-php/' },
    python: { name: 'Python', path: '/guides/html-to-pdf-python/' },
    ruby: { name: 'Ruby', path: '/guides/html-to-pdf-ruby/' }
}
