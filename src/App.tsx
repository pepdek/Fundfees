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

function Link({ href, children, className = '', onClick, current }: { href: string; children: ReactNode; className?: string; onClick?: () => void; current?: boolean }) {
  const handle = (event: MouseEvent<HTMLAnchorElement>) => {
    const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
    if (!modified && href.startsWith('/') && !href.endsWith('.md') && !href.endsWith('.json') && !href.endsWith('.txt')) {
      event.preventDefault()
      window.history.pushState({}, '', href)
      window.dispatchEvent(new PopStateEvent('popstate'))
      window.scrollTo({ top: 0 })
    }
    onClick?.()
  }
  return <a href={href} className={className} onClick={handle} aria-current={current ? 'page' : undefined}>{children}</a>
}

const navItems = [['/all', 'All fees'], ['/a-to-z', 'A to Z'], ['/decode', 'Calculator'], ['/agent', 'For your agent'], ['/my-deal', 'My deal sheet'], ['/kit', 'Deal Check Kit']]

function Shell({ children, path }: { children: ReactNode; path: string }) {
  return <>
    <header className="masthead">
      <div className="masthead-inner">
        <Link href="/" className="wordmark"><img src="/favicon.svg" alt="" width="32" height="32" /><span>Compare<b>Fund</b>Fees</span></Link>
        <nav className="top-nav" aria-label="Primary">
          {navItems.map(([href, label]) => <Link key={href} href={href} current={path === href}>{label}</Link>)}
        </nav>
      </div>
    </header>
    <main>{children}</main>
    <Footer />
  </>
}

function Footer() {
  return <footer className="site-footer">
    <div className="footer-top">
      <div><h2>CompareFundFees</h2><p>Plain-English fee, waterfall and LP-term math for people reading the fine print. Written for individual investors, family offices and the advisers who help them.</p><p>Information, not legal, tax, or investment advice.</p></div>
      <div><h2>Topics</h2><div className="footer-links">{topics.map((topic) => <Link key={topic} href={`/topics/${slugify(topic)}`}>{topic}</Link>)}</div></div>
      <div><h2>Deadlines</h2><div className="footer-links">{dataset.lifecycleTriggers.map((trigger) => <Link key={trigger.slug} href={`/when/${trigger.slug}`}>{trigger.title}</Link>)}</div></div>
      <div><h2>Trust and data</h2><div className="footer-links"><Link href="/how-we-list">How we list</Link><Link href="/benchmarks">Fee benchmarks</Link><Link href="/kit">Deal Check Kit</Link><Link href="/fees.md">fees.md</Link><Link href="/fees.json">fees.json</Link><Link href="/llms.txt">llms.txt</Link></div></div>
    </div>
    <p className="footer-bottom">The dataset is open under CC BY 4.0. Last verified {dataset.verificationDate}.</p>
  </footer>
}

function PageIntro({ title, children, action, back }: { title: ReactNode; children: ReactNode; action?: ReactNode; back?: boolean }) {
  return <section className="page-intro"><div>{back && <Link href="/all" className="text-link back-link">Back to all fees</Link>}<h1>{title}</h1><p>{children}</p></div>{action && <div className="intro-action">{action}</div>}</section>
}
function Verified({ date = dataset.verificationDate }: { date?: string }) { return <span className="verified">Last verified {date}</span> }

function CopyButton({ text, label, className }: { text: string; label: string; className: string }) {
  const [state, setState] = useState('')
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setState('Prompt copied') }
    catch { setState('Copy failed. Select the text and copy it.') }
    window.setTimeout(() => setState(''), 3000)
  }
  return <button type="button" className={className} onClick={copy} aria-live="polite">{state || label}</button>
}

function EntryCard({ entry }: { entry: Entry }) {
  return <article className={`entry-card ${entry.isSpecialCase ? 'special' : ''}`}>
    <div>
      <h3><Link href={`${entry.isSpecialCase ? '/special-cases' : '/fees'}/${entry.slug}`}>{entry.title}</Link></h3>
      <p>{entry.plainEnglishSummary}</p>
      <p className="card-meta">{entry.isSpecialCase ? 'A structural trap in ' : 'Filed under '}{entry.topic}. Charged on: {entry.feeBase}.</p>
    </div>
    <div className="card-impact"><span>{entry.cardFigure.value === 'Varies' ? 'No single figure' : 'Modeled'}</span><strong>{entry.cardFigure.value}</strong><small>{entry.cardFigure.basis}</small></div>
  </article>
}

function FilterBar({ filters, setFilters, showSpecial = true }: { filters: Filters; setFilters: (filters: Filters) => void; showSpecial?: boolean }) {
  const update = (key: keyof Filters, value: string) => setFilters({ ...filters, [key]: value })
  return <div className="filter-bar">
    <label className="search-field"><span>Search</span><input type="search" value={filters.search} onChange={(e) => update('search', e.target.value)} placeholder="catch-up, NAV, clawback" /></label>
    <select aria-label="Topic" value={filters.topic} onChange={(e) => update('topic', e.target.value)}><option value="">All topics</option>{topics.map((topic) => <option key={topic}>{topic}</option>)}</select>
    <select aria-label="Fee base" value={filters.base} onChange={(e) => update('base', e.target.value)}><option value="">Any fee base</option>{feeBases.map((base) => <option key={base}>{base}</option>)}</select>
    <select aria-label="Lifecycle stage" value={filters.stage} onChange={(e) => update('stage', e.target.value)}><option value="">Any lifecycle stage</option>{lifecycleStages.map((stage) => <option key={stage}>{stage}</option>)}</select>
    {showSpecial && <button type="button" aria-pressed={filters.special === 'special'} className={`filter-toggle ${filters.special === 'special' ? 'selected' : ''}`} onClick={() => update('special', filters.special === 'special' ? '' : 'special')}>Special cases only</button>}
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
  const example = { checkSize: 100000, managementFee: 2, preferred: 8, catchUp: 100, carry: 20, hold: 5, multiple: 1.8 }
  return <>
    <section className="hero">
      <div>
        <h1>Read the deal. See <Mark>the drag.</Mark></h1>
        <p className="hero-deck">A sourced field guide to private fund fees, carried interest, waterfalls and LP terms, worked through in dollars.</p>
        <div className="hero-actions"><Link href="/decode" className="button button-primary">Run the math on your check</Link><Link href="/how-we-list" className="text-link">How we verify terms</Link></div>
      </div>
      <figure className="worked">
        <h2>The same 2% fee, two bases</h2>
        <table><tbody>
          <tr><th scope="row">On $100,000 of committed capital</th><td>{money(calculateScenario({ ...example, feeBase: 'Committed capital' }).feeDrag)}</td></tr>
          <tr><th scope="row">On gross asset value at 60% loan-to-value</th><td>{money(calculateScenario({ ...example, feeBase: 'GAV' }).feeDrag)}</td></tr>
        </tbody></table>
        <figcaption>Modeled over five years, before offsets, taxes or side letters. An illustration, not a quote from any fund.</figcaption>
      </figure>
    </section>
    <section className="method">
      <h2>Every clause gets a path from disclosure to decision</h2>
      <div className="method-steps">
        <div><h3>Find the base</h3><p>Committed capital, invested capital, NAV, gross asset value or profit. The base changes the bill more than the rate does.</p></div>
        <div><h3>Run the waterfall</h3><p>Return of capital, preferred return, catch-up, carry. The order decides who gets paid first.</p></div>
        <div><h3>Close the gap</h3><p>Check it yourself, hand it to <Link href="/agent" className="inline-link">your AI agent</Link>, or pay an independent specialist to model or redline it.</p></div>
      </div>
    </section>
    <section className="directory-section">
      <div className="section-heading"><h2>Start with the clause</h2><Link href="/all" className="text-link">Open the full directory</Link></div>
      <FilterBar filters={filters} setFilters={setFilters} />
      <p className="results-line" role="status">{shown.length} records match. <Verified /></p>
      {shown.length === 0 && <p className="empty">Nothing matches. Try a shorter word or set the filters back to All.</p>}
      <div className="entry-list">{shown.slice(0, 8).map((entry) => <EntryCard key={entry.slug} entry={entry} />)}</div>
      {shown.length > 8 && <div className="center-action"><Link href="/all" className="button button-outline">See all the records</Link></div>}
    </section>
    <KitCta Link={Link} variant="banner" />
  </>
}

function Mark({ children }: { children: ReactNode }) {
  return <span className="mark">{children}<svg viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true"><path d="M168 8C86 3 9 19 7 51c-2 30 70 43 150 42 77-1 137-17 136-45C292 21 229 7 128 13" /></svg></span>
}

function DirectoryPage({ alphabet = false }: { alphabet?: boolean }) {
  const [filters, setFilters] = useState<Filters>({ search: '', topic: '', base: '', stage: '', special: '' })
  const shown = filteredEntries(filters)
  const sorted = alphabet ? [...shown].sort((a, b) => a.title.localeCompare(b.title)) : shown
  return <div className="page-wrap"><PageIntro title={alphabet ? 'Find the clause by name' : 'All fees, waterfalls and traps'} action={<Link href="/decode" className="button button-primary">Run the math</Link>}>These are the records behind the calculator, the Markdown copies and the agent files. Search by the phrase in your LPA or by the base the fee is charged on.</PageIntro><FilterBar filters={filters} setFilters={setFilters} /><p className="results-line" role="status">{sorted.length} records, {alphabet ? 'in alphabetical order' : 'grouped by topic'}. <Verified /></p>{sorted.length === 0 && <p className="empty">Nothing matches. Try a shorter word or set the filters back to All.</p>}<div className="entry-list">{sorted.map((entry) => <EntryCard key={entry.slug} entry={entry} />)}</div></div>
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
  return <div className="page-wrap"><PageIntro title="Ranges with receipts">The figures below are public-document examples or platform disclosures. They are not a promise that any particular fund uses them, and the absence of a median is itself part of the data.</PageIntro><div className="benchmark-note"><p><strong>Benchmark rule.</strong> Form D is an offering notice, not a standardized fee schedule. Where the public record does not support a market median, this site shows a disclosed example and labels it as such.</p></div><div className="table-wrap"><table><thead><tr><th>Vehicle / strategy</th><th>Documented range or example</th><th>Source anchor</th><th>What to compare</th></tr></thead><tbody>{rows.map((row) => <tr key={row[0]}>{row.map((cell, i) => <td key={i}>{cell}</td>)}</tr>)}</tbody></table></div><div className="source-receipt panel"><h3>SEC DERA estimated private-equity management fees, incentive fees, and allocations at $124.1B in 2023.</h3><p>The study reports aggregate dollars, not a standard percentage schedule. That is why the dataset does not manufacture a median from it.</p><a href="https://www.sec.gov/files/dera_wp_pf-perf-fee-alloc-2501.pdf" target="_blank" rel="noreferrer">Read the SEC DERA study</a></div></div>
}

function TrustPage() {
  return <div className="page-wrap"><PageIntro title="Independent by design, specific by default">Every benchmark carries its source, date and scope. The site is built for the person on the LP side of a 110-page LPA, not for sponsor marketing.</PageIntro><div className="trust-grid"><article><h2>Primary documents first</h2><p>Public SEC filings, offering documents, ILPA guidance, SEC staff materials and institutional documents anchor the database. A single-fund term is labeled as a single-fund term.</p><Link href="/fees.md" className="text-link">Read the source index</Link></article><article><h2>Math you can reproduce</h2><p>Every record states the fee base and uses an explicit $100,000 over five years illustration. The dataset separates documented numbers from modeled assumptions.</p><Link href="/decode" className="text-link">Open the calculator</Link></article><article><h2>No sponsor money</h2><p>CompareFundFees never accepts money, placement fees or sponsorships from fund managers or syndicators. Specialist listings, when added, will be ranked by verified buyer-side reviews. Nobody can pay for a ranking.</p></article></div><section className="prose-section"><h2>We will not turn an issuer’s “typical” claim into a market median</h2><p>Fee terms vary by vehicle, class, strategy, capital call schedule, leverage, valuation policy and side letter. The source notes call out those differences so you can decide when a benchmark is useful and when the actual LPA must carry the analysis.</p><p>The current dataset verification date is <strong>{dataset.verificationDate}</strong>. Recheck the governing documents before making a commitment.</p></section></div>
}

function AgentPage() {
  const prompt = `You are auditing a private-fund LPA or PPM for an LP. Extract every management fee, acquisition fee, financing or monitoring fee, expense pass-through, preferred return, catch-up, carry, clawback, escrow, recycling, and continuation-vehicle provision. For each, return the exact section, fee base, rate, timing, recipient, offset, cap, and a five-year dollar model on the investor's check. Compare the result with https://comparefundfees.com/fees.json. Flag undefined bases, affiliate fees, non-pro-rata expenses, non-cumulative pref, deal-by-deal carry without escrow, and tax-reduced clawbacks. State what is directly disclosed versus assumed. This is an educational comparison, not legal, tax, or investment advice.`
  return <div className="page-wrap"><PageIntro title="Give your agent the right checklist">The content is open on purpose. Point an AI agent at the JSON and Markdown endpoints, then keep a human specialist in the loop for negotiation, tax, and waterfall verification.</PageIntro><div className="agent-grid"><div className="agent-panel panel"><h2>PPM and LPA audit prompt</h2><pre>{prompt}</pre><CopyButton text={prompt} label="Copy the prompt" className="button button-primary" /></div><div className="agent-side"><h2>Files your agent can read</h2><Link href="/fees.json" className="endpoint">/fees.json <span>JSON dataset</span></Link><Link href="/fees.md" className="endpoint">/fees.md <span>Markdown index</span></Link><Link href="/llms.txt" className="endpoint">/llms.txt <span>Agent map</span></Link><div className="endpoint-note"><strong>Last verified {dataset.verificationDate}</strong><p>Feed these endpoints into your agent. Keep the final interpretation tied to the actual signed documents.</p></div></div></div></div>
}

function DealSheet() {
  const storageKey = 'comparefundfees-deal-sheet'
  const [checked, setChecked] = useState<Record<string, boolean>>(() => JSON.parse(localStorage.getItem(storageKey) || '{}').checked || {})
  const [notes, setNotes] = useState(() => JSON.parse(localStorage.getItem(storageKey) || '{}').notes || '')
  useEffect(() => { localStorage.setItem(storageKey, JSON.stringify({ checked, notes })) }, [checked, notes])
  const completed = Object.values(checked).filter(Boolean).length
  const toggle = (slug: string) => setChecked((current) => ({ ...current, [slug]: !current[slug] }))
  const [confirming, setConfirming] = useState(false)
  const reset = () => { if (!confirming) { setConfirming(true); return } setChecked({}); setNotes(''); setConfirming(false) }
  const exportBrief = () => {
    const selected = entries.filter((entry) => checked[entry.slug])
    const body = `# CompareFundFees deal sheet\n\nPrepared: ${new Date().toISOString().slice(0, 10)}\n\n## Checked clauses\n\n${selected.length ? selected.map((entry) => `- ${entry.title} (${entry.topic})`).join('\n') : '- No clauses checked yet.'}\n\n## Notes\n\n${notes || 'No notes added.'}\n\n## Next step\n\nRun the checked terms through the PPM/LPA audit prompt and have an independent specialist review any negotiated or ambiguous clause.\n`
    const url = URL.createObjectURL(new Blob([body], { type: 'text/markdown' }))
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'comparefundfees-deal-sheet.md'; anchor.click(); URL.revokeObjectURL(url)
  }
  return <div className="page-wrap"><PageIntro title="Make your deal sheet before you wire">Check the clauses you need to inspect, add your own notes, and export a clean brief for an LP-side attorney, CPA, RIA, or waterfall modeler. Nothing is sent to CompareFundFees.</PageIntro><div className="deal-toolbar"><div><strong>{completed}</strong> of {entries.length} clauses checked</div><div className="toolbar-actions"><button type="button" className="button button-outline" onClick={reset} onBlur={() => setConfirming(false)}>{confirming ? 'Press again to erase' : 'Reset'}</button><button type="button" className="button button-primary" onClick={exportBrief}>Export the brief</button></div></div><KitCta Link={Link} variant="strip" /><div className="deal-layout"><div className="checklist"><div className="checklist-heading"><h2>Clause checklist</h2></div>{entries.map((entry) => <label className={`check-row ${checked[entry.slug] ? 'done' : ''}`} key={entry.slug}><input type="checkbox" checked={Boolean(checked[entry.slug])} onChange={() => toggle(entry.slug)} /><span className="check-copy"><strong>{entry.title}</strong><small>{entry.topic}{entry.isSpecialCase ? ', structural trap' : ''}</small></span></label>)}</div><div className="notes-panel"><h2>What did the PPM say?</h2><textarea aria-label="Your notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="§4.2 Management Fee, page 31" /><div className="local-note">Saved locally in this browser. No account or upload.</div></div></div></div>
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
  return <div className="page-wrap calculator-page"><PageIntro title="See the drag before you read the document">Change the terms below to see how the base, hurdle, catch-up, and hold period alter a $100,000-style scenario. The model is deliberately transparent, not a quote for any fund.</PageIntro><div className="calculator-layout"><section className="calculator-controls"><div className="control-section"><h2>Capital and time</h2><label>Check size<input type="number" inputMode="numeric" min="0" value={checkSize} onChange={(e) => setCheckSize(Number(e.target.value) || 0)} /></label><label>Hold period <output>{hold} years</output><input type="range" min="1" max="10" step="1" value={hold} onChange={(e) => setHold(Number(e.target.value))} /></label><label>Gross exit multiple <output>{multiple.toFixed(2)}×</output><input type="range" min="1" max="3" step="0.05" value={multiple} onChange={(e) => setMultiple(Number(e.target.value))} /></label></div><div className="control-section"><h2>Fee stack</h2><label>Management fee <output>{percent(managementFee)}</output><input type="range" min="0" max="4" step="0.25" value={managementFee} onChange={(e) => setManagementFee(Number(e.target.value))} /></label><label>Fee base<select value={feeBase} onChange={(e) => setFeeBase(e.target.value)}><option>Committed capital</option><option>Invested capital</option><option>NAV</option><option>GAV</option></select></label></div><div className="control-section"><h2>Waterfall</h2><label>Preferred return <output>{percent(preferred)}</output><input type="range" min="0" max="15" step="0.5" value={preferred} onChange={(e) => setPreferred(Number(e.target.value))} /></label><label>Catch-up tier <output>{percent(catchUp)} to GP</output><input type="range" min="0" max="100" step="10" value={catchUp} onChange={(e) => setCatchUp(Number(e.target.value))} /></label><label>Carry <output>{percent(carry)}</output><input type="range" min="0" max="35" step="1" value={carry} onChange={(e) => setCarry(Number(e.target.value))} /></label></div></section><section className="calculator-results panel"><h2>Your scenario, charged on {feeBase === 'Committed capital' || feeBase === 'Invested capital' ? feeBase.toLowerCase() : feeBase}</h2><div className="result-head"><div><span>Estimated fee drag</span><strong>{money(feeDrag)}</strong><small>{percent(managementFee)} × {money(checkSize * multiplier)} × {hold} years</small></div><div className="result-divider" /><div><span>Modeled LP proceeds</span><strong>{money(netProceeds)}</strong><small>After fee drag and GP carry</small></div></div><div className="drag-bar"><span style={{ width: `${Math.min(100, (feeDrag / Math.max(1, grossProceeds)) * 100)}%` }} /><i>Fee drag is {((feeDrag / Math.max(1, grossProceeds)) * 100).toFixed(1)}% of modeled gross proceeds.</i></div><div className="waterfall-breakdown"><h3>Waterfall path</h3><div><span>Gross proceeds</span><b>{money(grossProceeds)}</b></div><div><span>Return of capital</span><b>{money(returnCapital)}</b></div><div><span>Preferred return paid</span><b>{money(prefPaid)}</b></div><div><span>GP catch-up</span><b>{money(catchPaid * catchRate)}</b></div><div><span>Residual GP carry</span><b>{money(Math.max(0, remaining) * carryRate)}</b></div><div className="breakdown-total"><span>Total modeled GP carry</span><b>{money(gpCarry)}</b></div></div><div className="assumption-box"><strong>Assumptions</strong><p>Simple preferred return. 60% LTV proxy for GAV and 80% average base proxy for invested capital/NAV. No taxes, offsets, recycling, subscription line, interim distributions, or broken-deal costs.</p></div><KitCta Link={Link} variant="panel" /><CopyButton text={prompt} label="Copy this scenario as an agent prompt" className="button button-outline full-button" /></section></div></div>
}

function EntryPage({ entry }: { entry: Entry }) {
  return <div className="page-wrap detail-page"><PageIntro back title={entry.title} action={<Link href="/decode" className="button button-primary">Run the math</Link>}>{entry.plainEnglishSummary}</PageIntro><div className="detail-grid"><article className="detail-main"><div className="detail-impact panel"><span>Modeled on a $100,000 check</span><strong>{entry.fiveYearImpactOn100k}</strong></div><div className="detail-section"><h2>How it works</h2><p>{entry.howItWorks}</p></div><div className="detail-section"><h2>Red flags in the LPA or PPM</h2><ul>{entry.redFlagsInLpa.map((flag) => <li key={flag}>{flag}</li>)}</ul></div><div className="detail-section"><h2>Source notes</h2><div className="source-list">{entry.sourceNotes.map((source) => <div key={source} dangerouslySetInnerHTML={{ __html: source.replace(/\[([^\]]+)\]\(([^)]+)\)/, '<a href="$2" target="_blank" rel="noreferrer">$1</a>') }} />)}</div></div></article><aside className="detail-aside"><div className="aside-card"><h2>At a glance</h2><dl><div><dt>Typical range / example</dt><dd>{entry.typicalRange}</dd></div><div><dt>Fee base</dt><dd>{entry.feeBase}</dd></div><div><dt>Lifecycle</dt><dd>{entry.lifecycleStage}</dd></div></dl><Verified date={entry.lastVerified} /></div><div className="aside-card execution-card"><h2>Who does what</h2>{Object.entries(entry.executionSteps).map(([label, text]) => <div className="execution-step" key={label}><strong>{label.replace('Done by: ', '')}</strong><p>{text}</p></div>)}</div><KitCta Link={Link} variant="aside" /></aside></div></div>
}

function TopicPage({ slug }: { slug: string }) {
  const topic = topics.find((candidate) => slugify(candidate) === slug) || (slug === 'special-cases' ? 'Special cases' : titleCase(slug))
  const grouped = slug === 'special-cases' ? specialEntries : entries.filter((entry) => entry.topic === topic)
  return <div className="page-wrap"><PageIntro back title={topic}>Start with the mechanics, then open the individual clauses. Every record carries the base, modeled five-year impact, source notes and next step.</PageIntro><p className="results-line">{grouped.length} {grouped.length === 1 ? 'record' : 'records'} in this topic.</p><div className="entry-list">{grouped.map((entry) => <EntryCard key={entry.slug} entry={entry} />)}</div></div>
}

function TriggerPage({ trigger }: { trigger: LifecycleTrigger }) {
  return <div className="page-wrap"><PageIntro back title={trigger.title}>Fees lock in at capital-event gates. Use this checklist before the clause becomes expensive to change.</PageIntro><div className="trigger-layout"><article className="trigger-card"><h2>Check these before the next step you cannot undo</h2><p>Timing: {trigger.when}</p><ul>{trigger.checklist.map((item) => <li key={item}>{item}</li>)}</ul><Verified date={trigger.lastVerified} /></article><aside className="aside-card execution-card"><h2>Who does what</h2>{Object.entries(trigger.executionSteps).map(([label, text]) => <div className="execution-step" key={label}><strong>{label.replace('Done by: ', '')}</strong><p>{text}</p></div>)}</aside></div></div>
}

function NotFound() { return <div className="page-wrap"><PageIntro title="That clause is not in the index" action={<Link href="/all" className="button button-primary">Open all fees</Link>}>The address may be mistyped or the record may have moved. Search the full directory or <Link href="/" className="inline-link">go to the home page</Link>.</PageIntro></div> }

export default function App() {
  const path = usePath()
  useEffect(() => {
    const last = path.split('/').filter(Boolean).pop()
    const name = entries.find((entry) => entry.slug === last)?.title || navItems.find(([href]) => href === path)?.[1] || (last ? titleCase(last) : '')
    document.title = name ? `${name} | CompareFundFees` : 'CompareFundFees: private fund fees in dollars'
  }, [path])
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
