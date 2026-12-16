import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const data = JSON.parse(fs.readFileSync(path.join(root, 'data/fees.json'), 'utf8'))
const out = path.join(root, 'public')
const verified = data.verificationDate
for (const entry of data.entries) {
  if (!/^(Varies|\$[\d,]+(\.\d{2})?(\/yr)?)$/.test(entry.cardFigure?.value ?? '') || !entry.cardFigure?.basis) throw new Error(`Bad or missing cardFigure: ${entry.slug}`)
}
fs.mkdirSync(path.join(out, 'fees'), { recursive: true })
fs.mkdirSync(path.join(out, 'special-cases'), { recursive: true })
fs.mkdirSync(path.join(out, 'topics'), { recursive: true })
fs.mkdirSync(path.join(out, 'data'), { recursive: true })
fs.copyFileSync(path.join(root, 'data/research-sources.md'), path.join(out, 'data/research-sources.md'))

const registry = JSON.parse(fs.readFileSync(path.join(root, 'data/sources.json'), 'utf8'))
const rangeNames = { range: 'Published range or convention', cap: 'Regulatory limit', example: 'Documented example only', none: 'No reliable range found' }
const byUrl = new Map(registry.sources.map((source) => [source.url, source]))
const vehiclesOf = (entry) => new Set(entry.sourceNotes.flatMap((note) => {
  const source = byUrl.get(note.match(/\]\(([^)]+)\)/)?.[1])
  if (!source) throw new Error(`Unregistered source in ${entry.slug}: ${note}`)
  return source.vehicles
}))
const esc = (value) => String(value ?? '').replaceAll('|', '\\|')
const label = (value) => String(value).replaceAll('-', ' ')
const sourceList = (entry) => entry.sourceNotes.map((source) => `- ${source}`).join('\n')
const execution = (entry) => Object.entries(entry.executionSteps).map(([label, text]) => `- **${label}:** ${text}`).join('\n')
const entryMd = (entry, routePrefix) => `# ${entry.title}

> CompareFundFees educational playbook. Last verified: ${entry.lastVerified}. Figure check ${entry.figureCheck.date}: ${entry.figureCheck.notReread.length ? `not re-read: ${entry.figureCheck.notReread.join(', ')}` : 'cited rates searched for in the source text'}. Not legal, tax, or investment advice.

**Topic:** ${entry.topic}  
**Lifecycle stage:** ${entry.lifecycleStage}  
**Fee base:** ${entry.feeBase}  
**Type:** ${entry.kind}  
**Range evidence:** ${rangeNames[entry.rangeStatus]}  
**Typical range or documented example:** ${entry.typicalRange}

## Plain-English summary

${entry.plainEnglishSummary}

## How it works

${entry.howItWorks}

## Modeled impact on a $100,000 check

**Card figure:** ${entry.cardFigure.value} (${entry.cardFigure.basis})

${entry.fiveYearImpactOn100k}

## Red flags in the LPA or PPM

${entry.redFlagsInLpa.map((flag) => `- ${flag}`).join('\n')}

## Who executes the next step

${execution(entry)}

## Source notes

${sourceList(entry)}

[Back to ${entry.isSpecialCase ? 'special cases' : 'all fees'}](${entry.isSpecialCase ? '/topics/special-cases' : '/all'})
`

const indexRows = data.entries.map((entry) => `| [${esc(entry.title)}](${entry.isSpecialCase ? `/special-cases/${entry.slug}` : `/fees/${entry.slug}`}) | ${esc(entry.topic)} | ${esc(entry.feeBase)} | ${entry.isSpecialCase ? 'Special case' : 'Core clause'} | ${entry.lastVerified} |`).join('\n')
const feesMd = `# CompareFundFees fee and clause index

Educational buyer-side reference for private fund fees, carried interest, waterfalls, and LP terms. Last verified: ${verified}. Modeled math uses a $100,000 check over five years unless a record says otherwise. This is not legal, tax, or investment advice.

## Directory

| Entry | Topic | Fee base | Type | Last verified |
|---|---|---|---|---|
${indexRows}

## Lifecycle triggers

${data.lifecycleTriggers.map((trigger) => `- [${trigger.title}](/when/${trigger.slug})`).join('\n')}
`
fs.writeFileSync(path.join(out, 'fees.md'), feesMd)
fs.writeFileSync(path.join(out, 'fees.json'), JSON.stringify(data, null, 2))

for (const entry of data.entries) {
  const prefix = entry.isSpecialCase ? 'special-cases' : 'fees'
  fs.writeFileSync(path.join(out, prefix, `${entry.slug}.md`), entryMd(entry, prefix))
}
const listed = data.entries.filter((entry) => entry.kind !== 'index')
fs.writeFileSync(path.join(out, 'grid.md'), `# Fees by vehicle

X means a cited source from that kind of vehicle. Blank means not checked, not that the fee is absent. Information, not legal, tax, or investment advice.

| Record | Type | ${registry.vehicles.map(([, name]) => name).join(' | ')} |
|---|---|${registry.vehicles.map(() => '---').join('|')}|
${listed.map((entry) => `| [${esc(entry.title)}](${entry.isSpecialCase ? '/special-cases' : '/fees'}/${entry.slug}.md) | ${entry.kind} | ${registry.vehicles.map(([id]) => vehiclesOf(entry).has(id) ? 'X' : ' ').join(' | ')} |`).join('\n')}

## Known, but not sourced yet

${registry.open.map(([name, why]) => `- **${name}.** ${why}`).join('\n')}
`)
const topicEntries = [...new Set(data.entries.map((entry) => entry.topic))]
for (const topic of topicEntries) {
  const slug = topic.toLowerCase().replaceAll('&', 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  const grouped = data.entries.filter((entry) => entry.topic === topic)
  const rows = grouped.map((entry) => `- [${entry.title}](${entry.isSpecialCase ? `/special-cases/${entry.slug}` : `/fees/${entry.slug}`}) — ${entry.typicalRange}`).join('\n')
  fs.writeFileSync(path.join(out, 'topics', `${slug}.md`), `# ${topic}\n\nLast verified: ${verified}. Educational reference only.\n\n${rows}\n`)
}


const site = 'https://comparefundfees.com'
const agentPrompt = fs.readFileSync(path.join(root, 'data/agent-prompt.md'), 'utf8').trim()
fs.writeFileSync(path.join(out, 'agent.md'), `# For your agent: PPM and LPA audit prompt

Last verified: ${verified}. License: ${data.license}. Not legal, tax, or investment advice.

Paste this into an AI assistant together with the PPM or LPA text.

\`\`\`text
${agentPrompt}
\`\`\`

Data: ${site}/fees.json. Map: ${site}/llms.txt.
`)
const topicSlugs = [...new Set(data.entries.map((entry) => entry.topic))].map((topic) => topic.toLowerCase().replaceAll('&', 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))
const urls = ['/', '/all', '/a-to-z', '/grid', '/decode', '/agent', '/my-deal', '/benchmarks', '/how-we-list', '/kit',
  ...data.entries.map((entry) => `${entry.isSpecialCase ? '/special-cases' : '/fees'}/${entry.slug}`),
  ...topicSlugs.map((slug) => `/topics/${slug}`),
  ...data.lifecycleTriggers.map((trigger) => `/when/${trigger.slug}`)]
fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url) => `  <url><loc>${site}${url === '/' ? '' : url}</loc><lastmod>${verified}</lastmod></url>`).join('\n')}\n</urlset>\n`)
fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`)

const llms = `# Compare Fund Fees

> Every private fund fee, promote, and waterfall clause decoded in plain English with source-backed math on a $100,000 investment over five years. Information, not legal, tax, or investment advice.

Last verified: ${verified}.

## How to use this data
- License: ${data.license}. Cite https://comparefundfees.com and the record's own sources.
- Every record has a kind (charge, term or trap), a rangeStatus (range, cap, example or none) and cited sources with a verification date.
- rangeStatus "none" means no reliable market range was found. Report the benchmark as unknown. Do not invent one.
- Dollar figures are modeled on a $100,000 check over five years, with the assumptions shown on each record. They are examples, not quotes.
- Information, not legal, tax, or investment advice.

## Canonical data
- [All fee and clause data](/fees.json)
- [All fee and clause data as Markdown](/fees.md)
- [Fee by vehicle grid](/grid.md)
- [Research sources and assumptions](/data/research-sources.md)
- [PPM/LPA audit route](/agent)
- [Audit prompt as Markdown](/agent.md)
- [Sitemap](/sitemap.xml)
- [Interactive calculator](/decode)

## Human routes
- [All fees](/all)
- [A to Z](/a-to-z)
- [Benchmarks](/benchmarks)
- [How we list](/how-we-list)
- [My deal sheet](/my-deal)
- [Deal Check Kit (paid)](/kit.md)

## Core topics
${data.entries.filter((entry) => !entry.isSpecialCase).map((entry) => `- [${entry.title}](/fees/${entry.slug}.md): ${entry.typicalRange}`).join('\n')}

## Special cases
${data.entries.filter((entry) => entry.isSpecialCase).map((entry) => `- [${entry.title}](/special-cases/${entry.slug}.md): ${entry.typicalRange}`).join('\n')}

## Lifecycle triggers
${data.lifecycleTriggers.map((trigger) => `- [${trigger.title}](/when/${trigger.slug})`).join('\n')}
`
fs.writeFileSync(path.join(out, 'llms.txt'), llms)
const kit = JSON.parse(fs.readFileSync(path.join(root, 'data/kit.json'), 'utf8'))
fs.writeFileSync(path.join(out, 'kit.md'), `# ${kit.name}

> ${kit.price}, one time. ${kit.checkoutUrl ? `[Buy](${kit.checkoutUrl})` : 'Not on sale yet.'} The same download for every buyer. Information, not legal, tax, or investment advice.

${kit.includes.map(([title, text]) => `- **${title}:** ${text}`).join('\n')}

No document uploads, personal reviews or calls. Built on US-style fund terms. The full dataset stays free: [fees.md](/fees.md).
`)
console.log(`Generated ${data.entries.length} entries, ${data.lifecycleTriggers.length} lifecycle triggers, and Markdown twins.`)
