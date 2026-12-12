import { useEffect, useMemo, useState } from 'react'
import type { MouseEvent, ReactNode } from 'react'
import {
  coreEntries,
  dataset,
  entries,
  feeBases,
  lifecycleStages,
  money,
  percent,
  slugify,
  specialEntries,
  topics,
  titleCase,
  type Entry,
  type LifecycleTrigger,
} from './data'
import { calculateScenario } from './calculatorLogic'
import { KitCta, KitPage } from './KitCta'

type Filters = { search: string; topic: string; base: string; stage: string; special: string }

function usePath() {
  const [path, setPath] = useState(window.location.pathname)
  useEffect(() => {
    const onPop = () => setPath(window.location.pathname)
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  return path.replace(/\/$/, '') || '/'
}

function Link({ href, children, className = '', onClick }: { href: string; children: ReactNode; className?: string; onClick?: () => void }) {
  const handle = (event: MouseEvent<HTMLAnchorElement>) => {
    if (href.startsWith('/') && !href.endsWith('.md') && !href.endsWith('.json') && !href.endsWith('.txt')) {
      event.preventDefault()
      window.history.pushState({}, '', href)
      window.dispatchEvent(new PopStateEvent('popstate'))
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    onClick?.()
  }
  return <a href={href} className={className} onClick={handle}>{children}</a>
}

function Shell({ children, path }: { children: ReactNode; path: string }) {
  return <>
    <header className="masthead">
      <div className="masthead-inner">
        <Link href="/" className="wordmark"><span>Compare</span><strong>Fund Fees</strong><i>.com</i></Link>
        <nav className="top-nav" aria-label="Primary navigation">
          <Link href="/all" className={path === '/all' ? 'active' : ''}>All fees</Link>
          <Link href="/a-to-z" className={path === '/a-to-z' ? 'active' : ''}>A to Z</Link>
          <Link href="/decode" className={path === '/decode' ? 'active' : ''}>Decode a PPM</Link>
          <Link href="/agent" className={path === '/agent' ? 'active' : ''}>For your agent</Link>
          <Link href="/my-deal" className={path === '/my-deal' ? 'active' : ''}>My deal sheet</Link>
          <Link href="/kit" className={path === '/kit' ? 'active' : ''}>Deal Check Kit</Link>
        </nav>
        <Link href="/decode" className="header-cta">Run the math <span>↗</span></Link>
      </div>
    </header>
    <main>{children}</main>
    <Footer />
  </>
}

function Footer() {
  const people = ['Individual accredited LP','Real estate syndication investor','Private credit / debt fund LP','Venture capital / angel LP','Private equity buyout LP','Search fund / SMB investor','1031 exchange / DST buyer','Non-traded REIT / Reg A investor','Family office / multi-family office','Registered Investment Advisor (RIA)','Angel syndicate / SPV backer','Endowment / institutional LP','Co-investor','Secondary market buyer','Emerging GP benchmarking terms']
  return <footer className="site-footer">
    <div className="footer-top">
      <div className="footer-brand"><div className="eyebrow">CompareFundFees.com</div><p>Plain-English fee, waterfall, and LP-term math for people reading the fine print.</p><span className="footer-note">Information, not legal, tax, or investment advice.</span></div>
      <div><h3>Topics</h3><div className="footer-links">{coreEntries.slice(0, 13).map((entry) => <Link key={entry.slug} href={`/topics/${slugify(entry.topic)}`}>{entry.topic}</Link>)}<Link href="/topics/special-cases">Special cases</Link></div></div>
      <div><h3>Who it is for</h3><div className="footer-links">{people.slice(0, 8).map((person) => <span key={person}>{person}</span>)}</div></div>
      <div><h3>Deadlines & trust</h3><div className="footer-links">{dataset.lifecycleTriggers.map((trigger) => <Link key={trigger.slug} href={`/when/${trigger.slug}`}>{trigger.title}</Link>)}<Link href="/how-we-list">How we list</Link><Link href="/benchmarks">Fee benchmarks</Link><Link href="/kit">Deal Check Kit</Link></div></div>
    </div>
    <div className="footer-bottom"><span>CC BY 4.0 dataset · Last verified {dataset.verificationDate}</span><span><Link href="/fees.md">fees.md</Link> · <Link href="/fees.json">fees.json</Link> · <Link href="/llms.txt">llms.txt</Link></span></div>
  </footer>
}

function Eyebrow({ children }: { children: ReactNode }) { return <div className="eyebrow">{children}</div> }
function PageIntro({ eyebrow, title, children, action }: { eyebrow: string; title: string; children: ReactNode; action?: ReactNode }) {
  return <section className="page-intro"><div><Eyebrow>{eyebrow}</Eyebrow><h1>{title}</h1><p>{children}</p></div>{action && <div className="intro-action">{action}</div>}</section>
}
function Verified({ date = dataset.verificationDate }: { date?: string }) { return <span className="verified"><span>●</span> Last verified {date}</span> }

function EntryCard({ entry, compact = false }: { entry: Entry; compact?: boolean }) {
  return <article className={`entry-card ${entry.isSpecialCase ? 'special' : ''} ${compact ? 'compact' : ''}`}>
    <div className="card-top"><span className="pill">{entry.isSpecialCase ? 'Special case' : entry.topic}</span><span className="card-arrow">↗</span></div>
    <h3><Link href={`${entry.isSpecialCase ? '/special-cases' : '/fees'}/${entry.slug}`}>{entry.title}</Link></h3>
    <p>{entry.plainEnglishSummary}</p>
    <div className="card-impact"><span>{entry.cardFigure.value === 'Varies' ? 'No single figure' : 'Modeled illustration'}</span><strong>{entry.cardFigure.value}</strong><small>{entry.cardFigure.basis}</small></div>
    <div className="card-meta"><span>{entry.feeBase}</span><Verified date={entry.lastVerified} /></div>
  </article>
}

function FilterBar({ filters, setFilters, showSpecial = true }: { filters: Filters; setFilters: (filters: Filters) => void; showSpecial?: boolean }) {
  const update = (key: keyof Filters, value: string) => setFilters({ ...filters, [key]: value })
  return <div className="filter-bar">
    <label className="search-field"><span>⌕</span><input value={filters.search} onChange={(e) => update('search', e.target.value)} placeholder="Search fees, bases, or clauses" /></label>
    <select value={filters.topic} onChange={(e) => update('topic', e.target.value)}><option value="">All topics</option>{topics.map((topic) => <option key={topic}>{topic}</option>)}</select>
    <select value={filters.base} onChange={(e) => update('base', e.target.value)}><option value="">Any fee base</option>{feeBases.map((base) => <option key={base}>{base}</option>)}</select>
    <select value={filters.stage} onChange={(e) => update('stage', e.target.value)}><option value="">Any lifecycle stage</option>{lifecycleStages.map((stage) => <option key={stage}>{stage}</option>)}</select>
    {showSpecial && <button className={`filter-toggle ${filters.special === 'special' ? 'selected' : ''}`} onClick={() => update('special', filters.special === 'special' ? '' : 'special')}>Special cases <span>18</span></button>}
  </div>
}

function filteredEntries(filters: Filters) {
  const query = filters.search.toLowerCase().trim()
  return entries.filter((entry) => {
    const haystack = [entry.title, entry.topic, entry.feeBase, entry.lifecycleStage, entry.plainEnglishSummary, entry.howItWorks].join(' ').toLowerCase()
    return (!query || haystack.includes(query)) && (!filters.topic || entry.topic === filters.topic) && (!filters.base || entry.feeBase === filters.base) && (!filters.stage || entry.lifecycleStage === filters.stage) && (!filters.special || entry.isSpecialCase)
  })
}

function Home() {
  const [filters, setFilters] = useState<Filters>({ search: '', topic: '', base: '', stage: '', special: '' })
  const shown = filteredEntries(filters)
  return <>
    <section className="hero hero-reference">
      <div className="hero-copy"><div className="hero-kicker"><span className="status-dot" /> Buyer-side reference desk · 2026</div><h1>Read the deal.<br /><em>See the drag.</em></h1><p className="hero-deck">A source-backed field guide to private fund fees, carried interest, waterfalls, and LP terms—translated into the dollars that matter.</p><div className="hero-actions"><Link href="/decode" className="button button-primary">Run the $100K math <span>↗</span></Link><Link href="/how-we-list" className="text-link">How we verify terms <span>→</span></Link></div><div className="hero-assurance"><span>Open dataset</span><span>Plain English</span><span>Last verified {dataset.verificationDate}</span></div></div>
      <div className="hero-window" aria-label="CompareFundFees live reference window"><div className="window-chrome"><span className="window-dots"><i /><i /><i /></span><span>comparefundfees / reference-desk</span><span className="window-live"><span className="status-dot" /> live</span></div><div className="window-body"><div className="window-label">LPA / PPM audit in progress</div><div className="window-question">What does the fee base actually touch?</div><div className="window-chip-row"><span>Committed capital</span><span className="active">$100K / 5 years</span></div><div className="window-bars"><div><span>Management fee</span><b>2.0%</b><i style={{ width: '68%' }} /></div><div><span>Preferred return</span><b>8.0%</b><i style={{ width: '44%' }} /></div><div><span>Carry / waterfall</span><b>20.0%</b><i style={{ width: '56%' }} /></div></div><div className="window-receipt"><span className="receipt-orb">↗</span><div><strong>Fee drag estimated</strong><small>Before offsets, taxes, or side letters</small></div><b>$10,000</b></div></div></div>
    </section>
    <section className="stat-strip"><div><strong>{dataset.coverage.feeAndClauseEntries}</strong><span>fee & clause records</span></div><div><strong>{dataset.coverage.specialCases}</strong><span>structural traps</span></div><div><strong>{dataset.coverage.lifecycleTriggers}</strong><span>moments to check</span></div><div><strong>CC BY 4.0</strong><span>open dataset</span></div></section>
    <section className="reference-canvas"><div className="reference-canvas-copy"><Eyebrow>The buyer-side way</Eyebrow><h2>Every clause gets a path from disclosure to decision.</h2><p>Use the site like a calm second set of eyes: find the term, reproduce the math, then send the ambiguity to the right human.</p><Link href="/agent" className="button button-light">Give this to your agent <span>↗</span></Link></div><div className="reference-canvas-panel"><div className="canvas-panel-head"><span><span className="status-dot blue" /> Audit canvas</span><span>3 steps</span></div><div className="canvas-step is-active"><strong>01</strong><div><b>Find the base</b><span>Committed, invested, NAV, GAV, or profit?</span></div><span className="canvas-check">✓</span></div><div className="canvas-step"><strong>02</strong><div><b>Run the waterfall</b><span>Return of capital, pref, catch-up, carry.</span></div><span className="canvas-check">→</span></div><div className="canvas-step"><strong>03</strong><div><b>Close the execution gap</b><span>You, your agent, or an independent specialist.</span></div><span className="canvas-check">→</span></div><div className="canvas-foot"><span>Source-backed record</span><span>● {dataset.verificationDate}</span></div></div></section>
    <section className="directory-section"><div className="section-heading"><div><Eyebrow>Start with the clause</Eyebrow><h2>Every fee has a base. Every waterfall has an order.</h2></div><Link href="/all" className="text-link">Open the full directory <span>→</span></Link></div><FilterBar filters={filters} setFilters={setFilters} /><div className="results-line"><span>{shown.length} records match</span><span>Source-backed · Last verified {dataset.verificationDate}</span></div><div className="card-grid">{shown.slice(0, 12).map((entry) => <EntryCard key={entry.slug} entry={entry} />)}</div>{shown.length > 12 && <div className="center-action"><Link href="/all" className="button button-outline">See all {shown.length} matches</Link></div>}</section>
    <KitCta Link={Link} variant="banner" />
    <section className="split-callout"><div><Eyebrow>Execution gap</Eyebrow><h2>Reading the clause is step one. Knowing who should run the check is step two.</h2></div><div className="execution-list"><span><b>01</b> Self-check the base and timing</span><span><b>02</b> Copy a PPM audit prompt to your agent</span><span><b>03</b> Ask an independent specialist to model or redline</span><Link href="/agent" className="text-link">See the execution layer <span>→</span></Link></div></section>
  </>
}

function DirectoryPage({ alphabet = false }: { alphabet?: boolean }) {
  const [filters, setFilters] = useState<Filters>({ search: '', topic: '', base: '', stage: '', special: '' })
  const shown = filteredEntries(filters)
  const sorted = alphabet ? [...shown].sort((a, b) => a.title.localeCompare(b.title)) : shown
  return <div className="page-wrap"><PageIntro eyebrow={alphabet ? 'A to Z directory' : 'Master directory'} title={alphabet ? 'Find the clause by name.' : 'All fees, waterfalls, and traps.'} action={<Link href="/decode" className="button button-primary">Decode a PPM <span>↗</span></Link>}>Use the same canonical records behind the calculator, Markdown twins, and agent endpoint. Search by the phrase in the LPA or by the base the fee is charged on.</PageIntro><FilterBar filters={filters} setFilters={setFilters} /><div className="results-line"><span>{sorted.length} records</span><span>{alphabet ? 'Alphabetical order' : 'Topic order'} · <Verified /></span></div><div className="card-grid directory-grid">{sorted.map((entry) => <EntryCard key={entry.slug} entry={entry} />)}</div></div>
}

function Benchmarks() {
  const rows = [
    ['Real estate syndication / real asset', '1% acquisition, asset-management, and disposition examples', 'Cardone / KKR', 'Purchase price, commitments, NAV, or invested capital'],
    ['Private credit', '1.25% management-fee example on net assets', 'Principal / Goldman Sachs', 'Average daily or beginning-of-month NAV'],
    ['Venture / feeder private capital', '1.00%–1.75% underlying management; about 20% carry', 'CPG filing', 'Underlying fund layers and placement fee'],
    ['Buyout private equity', '1%–2% commitment fee; 0.75% invested-capital step-down', 'KKR Form 10-K', 'Commitment, invested capital, offsets'],
    ['Evergreen / fund-of-funds', '1.00%–2.50% underlying management; 10%–30% carry', 'Dawson / CPG Vintage', 'Multiple layers and NAV performance allocation'],
    ['Non-traded REIT / Reg A', '10%–15% upfront-cost benchmark; issuer examples vary', 'SEC bulletin / filings', 'Transaction price, NAV, GAV, O&O cap'],
  ]
  return <div className="page-wrap"><PageIntro eyebrow="Documented benchmarks" title="Ranges with receipts, not fake precision.">The figures below are public-document examples or platform disclosures. They are not a promise that any particular fund uses them, and the absence of a median is itself part of the data.</PageIntro><div className="benchmark-note"><span className="note-mark">!</span><p><strong>Benchmark rule.</strong> Form D is an offering notice, not a standardized fee schedule. Where the public record does not support a market median, this site shows a disclosed example and labels it as such.</p></div><div className="table-wrap"><table><thead><tr><th>Vehicle / strategy</th><th>Documented range or example</th><th>Source anchor</th><th>What to compare</th></tr></thead><tbody>{rows.map((row) => <tr key={row[0]}>{row.map((cell, i) => <td key={i}>{cell}</td>)}</tr>)}</tbody></table></div><div className="source-receipt"><Eyebrow>Industry-level context</Eyebrow><h3>SEC DERA estimated private-equity management fees, incentive fees, and allocations at $124.1B in 2023.</h3><p>The study reports aggregate dollars, not a standard percentage schedule. That is why the dataset does not manufacture a median from it.</p><a href="https://www.sec.gov/files/dera_wp_pf-perf-fee-alloc-2501.pdf" target="_blank" rel="noreferrer">Read the SEC DERA study ↗</a></div></div>
}

function TrustPage() {
  return <div className="page-wrap"><PageIntro eyebrow="Trust layer" title="Independent by design. Specific by default.">Every benchmark carries its source, date, and scope. The site is built for the person on the LP side of a 110-page LPA, not for sponsor marketing.</PageIntro><div className="trust-grid"><article><span className="trust-number">01</span><h2>Primary documents first</h2><p>Public SEC filings, offering documents, ILPA guidance, SEC staff materials, and institutional documents anchor the database. A single-fund term is labeled as a single-fund term.</p><Link href="/fees.md" className="text-link">Read the source index <span>→</span></Link></article><article><span className="trust-number">02</span><h2>Math you can reproduce</h2><p>Every record states the fee base and uses an explicit $100,000 over five years illustration. The dataset separates documented numbers from modeled assumptions.</p><Link href="/decode" className="text-link">Open the calculator <span>→</span></Link></article><article><span className="trust-number">03</span><h2>No sponsor money</h2><p>CompareFundFees never accepts money, placement fees, or sponsorships from fund managers or syndicators. Specialist listings, when added, will be ranked by verified buyer-side reviews.</p><span className="trust-rule">No pay-to-play rankings.</span></article></div><section className="prose-section"><Eyebrow>What we will not do</Eyebrow><h2>We will not turn an issuer’s “typical” claim into a market median.</h2><p>Fee terms vary by vehicle, class, strategy, capital call schedule, leverage, valuation policy, and side letter. The source notes call out those differences so a user can decide when a benchmark is useful and when the actual LPA must carry the analysis.</p><h3>Verification date</h3><p>Current dataset verification date: <strong>{dataset.verificationDate}</strong>. Recheck the governing documents before making a commitment.</p></section></div>
}

function AgentPage() {
  const prompt = `You are auditing a private-fund LPA or PPM for an LP. Extract every management fee, acquisition fee, financing or monitoring fee, expense pass-through, preferred return, catch-up, carry, clawback, escrow, recycling, and continuation-vehicle provision. For each, return the exact section, fee base, rate, timing, recipient, offset, cap, and a five-year dollar model on the investor's check. Compare the result with https://comparefundfees.com/fees.json. Flag undefined bases, affiliate fees, non-pro-rata expenses, non-cumulative pref, deal-by-deal carry without escrow, and tax-reduced clawbacks. State what is directly disclosed versus assumed. This is an educational comparison, not legal, tax, or investment advice.`
  const copy = async () => { await navigator.clipboard?.writeText(prompt); alert('Prompt copied. Paste it into your preferred AI agent with the LPA or PPM.') }
  return <div className="page-wrap"><PageIntro eyebrow="Agent-first interface" title="Give your agent the right checklist.">The content is open on purpose. Point an AI agent at the JSON and Markdown endpoints, then keep a human specialist in the loop for negotiation, tax, and waterfall verification.</PageIntro><div className="agent-grid"><div className="agent-panel"><div className="panel-label">Copyable PPM / LPA audit prompt</div><pre>{prompt}</pre><button className="button button-primary" onClick={copy}>Copy prompt <span>⧉</span></button></div><div className="agent-side"><h2>Canonical endpoints</h2><Link href="/fees.json" className="endpoint">/fees.json <span>JSON dataset ↗</span></Link><Link href="/fees.md" className="endpoint">/fees.md <span>Markdown index ↗</span></Link><Link href="/llms.txt" className="endpoint">/llms.txt <span>Agent map ↗</span></Link><div className="endpoint-note"><strong>Last verified {dataset.verificationDate}</strong><p>Feed these endpoints into your agent. Keep the final interpretation tied to the actual signed documents.</p></div></div></div></div>
}

function DealSheet() {
  const storageKey = 'comparefundfees-deal-sheet'
  const [checked, setChecked] = useState<Record<string, boolean>>(() => JSON.parse(localStorage.getItem(storageKey) || '{}').checked || {})
  const [notes, setNotes] = useState(() => JSON.parse(localStorage.getItem(storageKey) || '{}').notes || '')
  useEffect(() => { localStorage.setItem(storageKey, JSON.stringify({ checked, notes })) }, [checked, notes])
  const completed = Object.values(checked).filter(Boolean).length
  const toggle = (slug: string) => setChecked((current) => ({ ...current, [slug]: !current[slug] }))
  const reset = () => { setChecked({}); setNotes('') }
  const exportBrief = () => {
    const selected = entries.filter((entry) => checked[entry.slug])
    const body = `# CompareFundFees deal sheet\n\nPrepared: ${new Date().toISOString().slice(0, 10)}\n\n## Checked clauses\n\n${selected.length ? selected.map((entry) => `- ${entry.title} — ${entry.topic}`).join('\n') : '- No clauses checked yet.'}\n\n## Notes\n\n${notes || 'No notes added.'}\n\n## Next step\n\nRun the checked terms through the PPM/LPA audit prompt and have an independent specialist review any negotiated or ambiguous clause.\n`
    const url = URL.createObjectURL(new Blob([body], { type: 'text/markdown' }))
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'comparefundfees-deal-sheet.md'; anchor.click(); URL.revokeObjectURL(url)
  }
  return <div className="page-wrap"><PageIntro eyebrow="Private workspace · local only" title="Make the deal sheet before you wire.">Check the clauses you need to inspect, add your own notes, and export a clean brief for an LP-side attorney, CPA, RIA, or waterfall modeler. Nothing is sent to CompareFundFees.</PageIntro><div className="deal-toolbar"><div><strong>{completed}</strong> of {entries.length} clauses checked</div><div className="toolbar-actions"><button className="button button-outline" onClick={reset}>Reset</button><button className="button button-primary" onClick={exportBrief}>Export Markdown brief ↗</button></div></div><KitCta Link={Link} variant="strip" /><div className="deal-layout"><div className="checklist"><div className="checklist-heading"><span>Clause checklist</span><span>Priority</span></div>{entries.map((entry) => <label className={`check-row ${checked[entry.slug] ? 'done' : ''}`} key={entry.slug}><input type="checkbox" checked={Boolean(checked[entry.slug])} onChange={() => toggle(entry.slug)} /><span className="check-copy"><strong>{entry.title}</strong><small>{entry.topic}</small></span><span className={`priority ${entry.isSpecialCase ? 'high' : ''}`}>{entry.isSpecialCase ? 'Trap' : 'Core'}</span></label>)}</div><div className="notes-panel"><Eyebrow>Working notes</Eyebrow><h2>What did the PPM say?</h2><textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Paste section numbers, defined terms, or questions for your specialist…" /><div className="local-note">Saved locally in this browser. No account or upload.</div></div></div></div>
}

function Calculator() {
  const [checkSize, setCheckSize] = useState(100000)
  const [managementFee, setManagementFee] = useState(2)
  const [feeBase, setFeeBase] = useState('Committed capital')
  const [preferred, setPreferred] = useState(8)
  const [catchUp, setCatchUp] = useState(100)
  const [carry, setCarry] = useState(20)
  const [hold, setHold] = useState(5)
  const [multiple, setMultiple] = useState(1.8)
  const scenario = calculateScenario({ checkSize, managementFee, feeBase, preferred, catchUp, carry, hold, multiple })
  const { multiplier, feeDrag, grossProceeds, prefAmount, returnCapital, prefPaid, catchPaid, gpCarry, netProceeds } = scenario
  const carryRate = carry / 100
  const catchRate = catchUp / 100
  const remaining = Math.max(0, grossProceeds - returnCapital - prefPaid - catchPaid)
  const prompt = `Audit this private-fund deal against https://comparefundfees.com/fees.json. Check size: ${money(checkSize)}. Management fee: ${percent(managementFee)} on ${feeBase}. Hold: ${hold} years. Preferred return: ${percent(preferred)}. Catch-up tier: ${percent(catchUp)}. Carry: ${percent(carry)}. Modeled gross exit multiple: ${multiple.toFixed(2)}x. Explain the exact LPA sections, fee bases, waterfall order, offsets, escrow, clawback, and tax treatment. Separate disclosed facts from assumptions. This is an educational comparison, not legal, tax, or investment advice.`
  const copy = async () => { await navigator.clipboard?.writeText(prompt); alert('Scenario prompt copied.') }
  return <div className="page-wrap calculator-page"><PageIntro eyebrow="Interactive model · illustrative only" title="Decode the drag before you decode the document.">Change the terms below to see how the base, hurdle, catch-up, and hold period alter a $100,000-style scenario. The model is deliberately transparent, not a quote for any fund.</PageIntro><div className="calculator-layout"><section className="calculator-controls"><div className="control-section"><div className="control-heading"><span>Capital & time</span><small>Inputs</small></div><label>Check size<input type="number" value={checkSize} onChange={(e) => setCheckSize(Number(e.target.value) || 0)} /></label><label>Hold period <output>{hold} years</output><input type="range" min="1" max="10" step="1" value={hold} onChange={(e) => setHold(Number(e.target.value))} /></label><label>Gross exit multiple <output>{multiple.toFixed(2)}×</output><input type="range" min="1" max="3" step="0.05" value={multiple} onChange={(e) => setMultiple(Number(e.target.value))} /></label></div><div className="control-section"><div className="control-heading"><span>Fee stack</span><small>Base matters</small></div><label>Management fee <output>{percent(managementFee)}</output><input type="range" min="0" max="4" step="0.25" value={managementFee} onChange={(e) => setManagementFee(Number(e.target.value))} /></label><label>Fee base<select value={feeBase} onChange={(e) => setFeeBase(e.target.value)}><option>Committed capital</option><option>Invested capital</option><option>NAV</option><option>GAV</option></select></label></div><div className="control-section"><div className="control-heading"><span>Waterfall</span><small>Modeled tiers</small></div><label>Preferred return <output>{percent(preferred)}</output><input type="range" min="0" max="15" step="0.5" value={preferred} onChange={(e) => setPreferred(Number(e.target.value))} /></label><label>Catch-up tier <output>{percent(catchUp)} to GP</output><input type="range" min="0" max="100" step="10" value={catchUp} onChange={(e) => setCatchUp(Number(e.target.value))} /></label><label>Carry <output>{percent(carry)}</output><input type="range" min="0" max="35" step="1" value={carry} onChange={(e) => setCarry(Number(e.target.value))} /></label></div></section><section className="calculator-results"><div className="result-kicker">Your scenario · {feeBase}</div><div className="result-head"><div><span>Estimated fee drag</span><strong>{money(feeDrag)}</strong><small>{percent(managementFee)} × {money(checkSize * multiplier)} × {hold} years</small></div><div className="result-divider" /><div><span>Modeled LP proceeds</span><strong>{money(netProceeds)}</strong><small>After fee drag and GP carry</small></div></div><div className="drag-bar"><span style={{ width: `${Math.min(100, (feeDrag / Math.max(1, grossProceeds)) * 100)}%` }} /><i>Fee drag is {((feeDrag / Math.max(1, grossProceeds)) * 100).toFixed(1)}% of modeled gross proceeds.</i></div><div className="waterfall-breakdown"><h3>Waterfall path</h3><div><span>Gross proceeds</span><b>{money(grossProceeds)}</b></div><div><span>Return of capital</span><b>{money(returnCapital)}</b></div><div><span>Preferred return paid</span><b>{money(prefPaid)}</b></div><div><span>GP catch-up</span><b>{money(catchPaid * catchRate)}</b></div><div><span>Residual GP carry</span><b>{money(Math.max(0, remaining) * carryRate)}</b></div><div className="breakdown-total"><span>Total modeled GP carry</span><b>{money(gpCarry)}</b></div></div><div className="assumption-box"><strong>Assumptions</strong><p>Simple preferred return. 60% LTV proxy for GAV and 80% average base proxy for invested capital/NAV. No taxes, offsets, recycling, subscription line, interim distributions, or broken-deal costs.</p></div><KitCta Link={Link} variant="panel" /><button className="button button-outline full-button" onClick={copy}>Copy this scenario into an agent audit prompt <span>⧉</span></button></section></div></div>
}

function EntryPage({ entry }: { entry: Entry }) {
  return <div className="page-wrap detail-page"><PageIntro eyebrow={entry.isSpecialCase ? 'Special case playbook' : entry.topic} title={entry.title} action={<Link href="/decode" className="button button-primary">Run the $100K math <span>↗</span></Link>}>{entry.plainEnglishSummary}</PageIntro><div className="detail-grid"><article className="detail-main"><div className="detail-impact"><span>Modeled on a $100K check</span><strong>{entry.fiveYearImpactOn100k}</strong></div><div className="detail-section"><h2>How it works</h2><p>{entry.howItWorks}</p></div><div className="detail-section"><h2>Red flags in the LPA or PPM</h2><ul>{entry.redFlagsInLpa.map((flag) => <li key={flag}>{flag}</li>)}</ul></div><div className="detail-section"><h2>Source notes</h2><div className="source-list">{entry.sourceNotes.map((source) => <div key={source} dangerouslySetInnerHTML={{ __html: source.replace(/\[([^\]]+)\]\(([^)]+)\)/, '<a href="$2" target="_blank" rel="noreferrer">$1 ↗</a>') }} />)}</div></div></article><aside className="detail-aside"><div className="aside-card"><Eyebrow>At a glance</Eyebrow><dl><div><dt>Typical range / example</dt><dd>{entry.typicalRange}</dd></div><div><dt>Fee base</dt><dd>{entry.feeBase}</dd></div><div><dt>Lifecycle</dt><dd>{entry.lifecycleStage}</dd></div></dl><Verified date={entry.lastVerified} /></div><div className="aside-card execution-card"><Eyebrow>Who does what?</Eyebrow>{Object.entries(entry.executionSteps).map(([label, text]) => <div className="execution-step" key={label}><strong>{label.replace('Done by: ', '')}</strong><p>{text}</p></div>)}</div><KitCta Link={Link} variant="aside" /></aside></div></div>
}

function TopicPage({ slug }: { slug: string }) {
  const topic = topics.find((candidate) => slugify(candidate) === slug) || (slug === 'special-cases' ? 'Special cases' : titleCase(slug))
  const grouped = slug === 'special-cases' ? specialEntries : entries.filter((entry) => entry.topic === topic)
  return <div className="page-wrap"><PageIntro eyebrow="Topic guide" title={topic}>Start with the mechanics, then open the individual clauses. Every record carries the base, modeled five-year impact, source notes, and execution path.</PageIntro><div className="topic-summary"><strong>{grouped.length}</strong><span>records in this topic</span><Link href="/all" className="text-link">Back to all fees <span>→</span></Link></div><div className="card-grid">{grouped.map((entry) => <EntryCard key={entry.slug} entry={entry} />)}</div></div>
}

function TriggerPage({ trigger }: { trigger: LifecycleTrigger }) {
  return <div className="page-wrap"><PageIntro eyebrow="Lifecycle trigger" title={trigger.title}>Fees lock in at capital-event gates. Use this checklist before the clause becomes expensive to change.</PageIntro><div className="trigger-layout"><article className="trigger-card"><Eyebrow>{trigger.when}</Eyebrow><h2>Check these before the next irreversible step.</h2><ul>{trigger.checklist.map((item) => <li key={item}>{item}</li>)}</ul><Verified date={trigger.lastVerified} /></article><aside className="aside-card execution-card"><Eyebrow>Execution layer</Eyebrow>{Object.entries(trigger.executionSteps).map(([label, text]) => <div className="execution-step" key={label}><strong>{label.replace('Done by: ', '')}</strong><p>{text}</p></div>)}</aside></div></div>
}

function NotFound() { return <div className="page-wrap empty-state"><Eyebrow>404</Eyebrow><h1>That clause is not in the index.</h1><p>Try the full directory or go back to the home page.</p><Link href="/all" className="button button-primary">Open all fees</Link></div> }

export default function App() {
  const path = usePath()
  useEffect(() => { document.title = path === '/' ? 'CompareFundFees.com — Decode private fund economics' : `CompareFundFees.com — ${path === '/kit' ? 'Deal Check Kit' : titleCase(path.split('/')[1] || 'Reference')}` }, [path])
  const page = useMemo(() => {
    if (path === '/') return <Home />
    if (path === '/all') return <DirectoryPage />
    if (path === '/a-to-z') return <DirectoryPage alphabet />
    if (path === '/decode') return <Calculator />
    if (path === '/agent') return <AgentPage />
    if (path === '/my-deal') return <DealSheet />
    if (path === '/special-cases') return <TopicPage slug="special-cases" />
    if (path === '/benchmarks') return <Benchmarks />
    if (path === '/how-we-list') return <TrustPage />
    if (path === '/kit') return <KitPage Link={Link} />
    const [kind, slug] = path.split('/').filter(Boolean)
    if (kind === 'fees' || kind === 'special-cases') {
      const entry = entries.find((candidate) => candidate.slug === slug)
      return entry ? <EntryPage entry={entry} /> : <NotFound />
    }
    if (kind === 'topics' && slug) return <TopicPage slug={slug} />
    if (kind === 'when' && slug) {
      const trigger = dataset.lifecycleTriggers.find((candidate) => candidate.slug === slug)
      return trigger ? <TriggerPage trigger={trigger} /> : <NotFound />
    }
    return <NotFound />
  }, [path])
  return <Shell path={path}>{page}</Shell>
}
