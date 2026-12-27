---
title: "Supabase Edge Function: Generate a PDF from HTML | PDFShift"
description: "Turn a Supabase row into a PDF that only its owner can download. One Edge Function sends your HTML to PDFShift, and we run the Chromium that prints it."
heading: "PDFShift + Supabase"
navLabels: ["Write the function", "Download the PDF", "Save it to Storage", "Who can generate it", "Puppeteer and pdf-lib", "FAQ"]
flow:
  - name: "Your app"
    does: "A signed-in user clicks Download PDF"
  - name: "Edge Function"
    does: "Loads their own report and writes the HTML"
    sent: "Report id"
    main: true
  - name: "PDFShift"
    does: "Prints the HTML with Chromium"
    sent: "HTML"
resources:
  - title: "PDFShift API Doc"
    description: "Complete API reference with every parameter, option, and example."
    cta: "View API Docs"
    href: "https://docs.pdfshift.io"
  - title: "Supabase Edge Functions"
    description: "How to create, test and deploy an Edge Function, from Supabase's docs."
    cta: "View Supabase Docs"
    href: "https://supabase.com/docs/guides/functions"
faq:
  - question: "How long can one PDF take?"
    answer: "Up to 30 seconds on PDFShift's free plan, and up to 15 minutes upon request on paid plans. Supabase has its own limit. It closes a request when the function hasn't answered after 150 seconds."
  - question: "Can I generate hundreds of PDFs from Supabase?"
    answer: "Yes. Add a webhook to each request and PDFShift calls your address when that PDF is ready, so your function doesn't wait. The call includes a link to the PDF, which we keep for 2 days and then delete. Our guide to batch PDF generation has the code."
  - question: "Does this work with Lovable?"
    answer: "Yes. Lovable's built-in backend is built on Supabase's open-source foundation. We have a prompt you can paste into Lovable to add PDF export to your app."
  - question: "Is it free to try?"
    answer: "Yes. PDFs made with sandbox: true don't use credits. The free plan then gives you 50 credits a month for PDFs without a watermark, no credit card needed. One credit covers a PDF of up to 5 MB. Paid plans start at $9 a month for 500 credits."
---

Generating a PDF in a Supabase app takes one Edge Function. It loads your data, such as a user's report, sends it to PDFShift as HTML, and returns the finished PDF. We run the Chromium that prints it, so you design the page with the HTML and CSS you already write and never have to fit a browser into a function. Your Row Level Security policies still decide who can load which report, so each user only gets their own.

<div role="img" aria-label="Your app sends the report id to the Edge Function. The function loads the user's own report and sends it as HTML to PDFShift. PDFShift prints it with Chromium, and the PDF comes back the same way.">

:request-flow{:steps="flow" caption="What happens when someone clicks Download PDF."}

</div>

## Generate a PDF from HTML in a Supabase Edge Function

We'll build the function for a safety inspection app where each user has their own reports and can download any of them as a PDF.

### 1. Create the table and its policy

A Row Level Security policy keeps your reports private. A user can only read the rows that carry their own `user_id`. If your table already has a policy like the one below, skip to step 2.

```sql
create table public.inspections (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id),
  site text not null,
  inspected_on date not null,
  checks jsonb not null
);

alter table public.inspections enable row level security;

create policy "Users manage their own inspections"
on public.inspections for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.inspections to authenticated;
```

### 2. Write the Edge Function

Start by [creating a PDFShift account](/register/) and copying your API key. In the Supabase Dashboard, open **Edge Function Secrets** and save it as `PDFSHIFT_API_KEY`.

Now create a function named `inspection-pdf` with this code in `index.ts`:

```ts
import { withSupabase } from 'npm:@supabase/server@^1'
import { reportHtml } from './report.ts'

export default {
  fetch: withSupabase({ auth: 'user' }, async (req, ctx) => {
    const { id } = await req.json()

    // Row Level Security applies here, so users can only load their own reports.
    const { data: report } = await ctx.supabase
      .from('inspections')
      .select('site, inspected_on, checks')
      .eq('id', id)
      .maybeSingle()
    if (!report) {
      return Response.json({ error: 'Report not found' }, { status: 404 })
    }

    const pdf = await fetch('https://api.pdfshift.io/v3/convert/pdf', {
      method: 'POST',
      headers: {
        'X-API-Key': Deno.env.get('PDFSHIFT_API_KEY')!,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        source: reportHtml(report),
        format: 'A4',
        margin: '16mm',
        sandbox: true, // free and watermarked: remove it when you go live
      }),
    })
    if (!pdf.ok) {
      console.error('PDFShift', pdf.status, await pdf.text())
      return Response.json({ error: 'Could not create the PDF' }, { status: 502 })
    }

    return new Response(pdf.body, {
      headers: { 'Content-Type': 'application/pdf' },
    })
  }),
}
```

`auth: 'user'` lets only signed-in users in. `ctx.supabase` reads the table as that user, so your policy decides which reports they can load. You don't write any CORS code either, because `withSupabase` handles it.

Before you deploy, open **Settings > JWT Keys** in the Dashboard. If your project still signs login tokens with the legacy JWT secret (HS256), every call fails with `INVALID_JWT`, so [switch to an asymmetric signing key](https://supabase.com/docs/guides/functions/auth-legacy-jwt) on that page first.

### 3. Lay out the PDF in HTML

Add `report.ts` next to `index.ts`. It builds the page we print, so edit this file when you want to change how the PDF looks:

```ts
type Check = { name: string; passed: boolean; note: string }
type Report = { site: string; inspected_on: string; checks: Check[] }

const escape = (text: string) =>
  text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

const row = ({ name, passed, note }: Check) => {
  const result = passed ? 'Pass' : 'Fail'
  return `<tr>
    <td>${escape(name)}</td>
    <td class="${result}">${result}</td>
    <td>${escape(note)}</td>
  </tr>`
}

export const reportHtml = ({ site, inspected_on, checks }: Report) => {
  const passed = checks.filter((check) => check.passed).length
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  body { font: 13px/1.5 Arial, sans-serif; color: #0a0c3d; }
  h1 { margin: 0; font-size: 24px; }
  table { width: 100%; margin-top: 24px; border-collapse: collapse; }
  th, td { padding: 9px 8px; text-align: left; border-bottom: 1px solid #dbe4f2; }
  tr { break-inside: avoid; }
  .Pass { color: #12805c; }
  .Fail { color: #c0392b; font-weight: bold; }
</style>
</head>
<body>
  <h1>${escape(site)}</h1>
  <p>Inspected on ${inspected_on}. ${passed} of ${checks.length} checks passed.</p>
  <table>
    <tr><th>Check</th><th>Result</th><th>Note</th></tr>
    ${checks.map(row).join('')}
  </table>
</body>
</html>`
}
```

Users type the notes, so the `escape` function keeps a stray `<` from breaking the page. If you add a logo or a web font, give it a public URL so PDFShift can load it, or embed the file in the HTML as a data URI.

![The PDF from our example: "Harbour Street warehouse", inspected on 2026-12-18, 13 of 16 checks passed, then a table with each check, Pass or Fail in color, and a note.](/images/agents/supabase/inspection-report-pdf.webp)

The PDF this function returns once `sandbox` is off.

### 4. Deploy the function

You can paste both files into the Dashboard's function editor and deploy from there. If you use the Supabase CLI and your project is linked, run this:

```bash
supabase functions deploy inspection-pdf
```

## Download the PDF from your Supabase app

Call `inspection-pdf` from the click handler on your Download PDF button. `id` is the report's `id` from the table, which your app already has when it lists the user's reports.

```js
const { data, error } = await supabase.functions.invoke('inspection-pdf', {
  body: { id },
})
if (error) throw error

const link = document.createElement('a')
link.href = URL.createObjectURL(data)
link.download = 'inspection-report.pdf'
link.click()
```

supabase-js sends the user's session with the call and hands you the PDF as a Blob, ready to download.

If your app gets a 502 instead, open the function's log to find PDFShift's reason. With a wrong API key, for example, it says "The provided API Key was not found."

## Save the PDF to Supabase Storage

Save the PDF to a Supabase Storage bucket when you want to email it or open it again later. Create a private bucket named `reports` in the Dashboard, then replace the last `return` in `index.ts` with this:

```ts
const file = `${ctx.userClaims!.id}/${id}.pdf`
const reports = ctx.supabaseAdmin.storage.from('reports')
const { error } = await reports.upload(file, await pdf.arrayBuffer(), {
  contentType: 'application/pdf',
  upsert: true,
})
if (error) {
  return Response.json({ error: 'Could not save the PDF' }, { status: 500 })
}

// The link works for one hour
const { data } = await reports.createSignedUrl(file, 3600)
return Response.json({ url: data!.signedUrl })
```

The function now returns a link instead of the file, so the button opens it with `window.location.assign(data.url)`. The link works for one hour, for anyone who has it. The PDF itself stays in your private bucket, in a folder named after the user's id. That's the only stored copy, since PDFShift doesn't store your documents by default.

## Who can generate a PDF with this function

Only the user who owns a report can generate its PDF. On December 24, 2026, we ran this code on our own machine with two user accounts. Here is what each caller got back:

| Who asks | What they get |
|---|---|
| The user who owns the report | The PDF |
| Another signed-in user, with the same report id | 404, "Report not found" |
| Someone who isn't signed in | 401 |
| Someone who opens the saved file without a signed link | 400 |

## Puppeteer, pdf-lib or PDFShift in an Edge Function

**PDFShift** fits when your document is HTML and CSS, like the report above. We run the Chromium, so your function only sends the HTML and waits. That suits an Edge Function, because Supabase gives a function [2 seconds of CPU time](https://supabase.com/docs/guides/functions/limits), and waiting for the answer doesn't count toward it.

**Puppeteer** lets a script click through a live website. It needs a browser, and an Edge Function gets 256 MB of memory and up to 20 MB for its code with the CLI, so [Supabase's own example](https://supabase.com/docs/guides/functions/examples/screenshots) connects to a browser hosted somewhere else. If you already have the HTML, that's a lot of setup for what one POST to PDFShift does.

**pdf-lib** runs inside the function and works well for changing a PDF you already have. You can fill in its form, merge it with another or add a line of text. It doesn't read HTML, so to lay out a report like ours you'd place each piece of text on the page yourself.

## Frequently asked questions

### How long can one PDF take?

Up to 30 seconds on PDFShift's free plan, and up to 15 minutes upon request on paid plans. Supabase has its own limit. It closes a request when the function hasn't answered after 150 seconds.

### Can I generate hundreds of PDFs from Supabase?

Yes. Add a `webhook` to each request and PDFShift calls your address when that PDF is ready, so your function doesn't wait. The call includes a link to the PDF, which we keep for 2 days and then delete. Our guide to [batch PDF generation](/guides/batch-pdf-generation-webhooks/) has the code.

### Does this work with Lovable?

Yes. Lovable's built-in backend is built on Supabase's open-source foundation. We have [a prompt you can paste into Lovable](/agents/lovable/) to add PDF export to your app.

### Is it free to try?

Yes. PDFs made with `sandbox: true` don't use credits. The free plan then gives you 50 credits a month for PDFs without a watermark, no credit card needed. One credit covers a PDF of up to 5 MB. [Paid plans](/pricing/) start at $9 a month for 500 credits.
