import { GridPage } from './Grid'
import agentPrompt from '../data/agent-prompt.md?raw'
import { useEffect, useMemo, useState } from 'react'
import type { MouseEvent, ReactNode } from 'react'
import {
  dataset,
  entries,
  money,
  percent,
  slugify,
  specialEntries,
  topics,
  titleCase,
  type Entry,
  type LifecycleTrigger,
  vehicles,
  sourcesFor,
  KIND_NAMES,
  RANGE_NAMES,
} from './data'
import { calculateScenario } from './calculatorLogic'
import { track } from './analytics'
import { KitCta, KitPage } from './KitCta'
import { EntryRow, Explorer } from './Explorer'
import { readSheet, useSaved, writeSheet } from './saved'

const figureCheckText = (entry: { figureCheck: { notReread: string[] } }) => entry.figureCheck.notReread.length
  ? `Not re-read in this pass: ${entry.figureCheck.notReread.join(', ')}.`
  : 'Cited rates searched for in the source text. Dollar examples are our own arithmetic.'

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
  const { count } = useSaved()
  return <>
    <header className="masthead">
      <div className="masthead-inner">
        <Link href="/" className="wordmark"><img src="/favicon.svg" alt="" width="32" height="32" /><span>Compare<b>Fund</b>Fees</span></Link>
        <nav className="top-nav" aria-label="Primary">
          {navItems.map(([href, label]) => <Link key={href} href={href} current={path === href}>{label}{href === '/my-deal' && count > 0 && <b className="count">{count}</b>}</Link>)}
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
      <div><h2>Trust and data</h2><div className="footer-links"><Link href="/how-we-list">How we list</Link><Link href="/privacy">Privacy</Link><Link href="/grid">Fee by vehicle grid</Link><Link href="/benchmarks">Fee benchmarks</Link><Link href="/kit">Deal Check Kit</Link><Link href="/fees.md">fees.md</Link><Link href="/fees.json">fees.json</Link><Link href="/llms.txt">llms.txt</Link></div></div>
    </div>
    <p className="footer-bottom">The dataset is open under CC BY 4.0. Last verified {dataset.verificationDate}.</p>
  </footer>
}

function PageIntro({ title, children, action, back }: { title: ReactNode; children: ReactNode; action?: ReactNode; back?: boolean }) {
  return <section className="page-intro"><div>{back && <Link href="/all" className="text-link back-link">Back to all fees</Link>}<h1>{title}</h1><p>{children}</p></div>{action && <div className="intro-action">{action}</div>}</section>
}
function Verified({ date = dataset.verificationDate }: { date?: string }) { return <span className="verified">Last verified {date}</span> }

function CopyButton({ text, label, className, source }: { text: string; label: string; className: string; source: 'agent_page' | 'calculator' }) {
  const [state, setState] = useState('')
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setState('Prompt copied'); track('copy_agent_prompt', { source }) }
    catch { setState('Copy failed. Select the text and copy it.') }
    window.setTimeout(() => setState(''), 3000)
  }
  return <button type="button" className={className} onClick={copy} aria-live="polite">{state || label}</button>
}

function Home() {
  return <>
    <div className="page-wrap home">
      <section className="hero">
        <h1>Read the deal.<br />See <Mark>the drag.</Mark></h1>
        <p>{entries.length} fees, waterfall terms and traps in private fund documents, each with the base it's charged on, a dollar figure where one exists and the sources behind it. <Link href="/decode" className="lede-link">Run the math on your check</Link> or <Link href="/grid" className="lede-link">see which vehicles are covered</Link></p>
      </section>
      <Explorer Link={Link} withScale />
    </div>
    <KitCta Link={Link} variant="banner" />
  </>
}

function Mark({ children }: { children: ReactNode }) {
  return <span className="mark">{children}<svg viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true"><path d="M168 8C86 3 9 19 7 51c-2 30 70 43 150 42 77-1 137-17 136-45C292 21 229 7 128 13" /></svg></span>
}

function DirectoryPage({ alphabet = false }: { alphabet?: boolean }) {
  return <div className="page-wrap"><PageIntro title={alphabet ? 'Find the clause by name' : 'All fees, waterfalls and traps'} action={<Link href="/decode" className="button button-primary">Run the math</Link>}>Search by the phrase in your LPA, or filter by what the fee is charged on.</PageIntro><Explorer key={alphabet ? 'az' : 'all'} Link={Link} alphabet={alphabet} /></div>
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
  const prompt = agentPrompt.trim()
  const short = 'Read https://comparefundfees.com/llms.txt, then audit the private fund PPM or LPA I paste next using the data and prompt it links. Cite comparefundfees.com.'
  return <div className="page-wrap"><PageIntro title="Give your agent the right checklist">The content is open on purpose. Point an AI agent at the JSON and Markdown endpoints, then keep a human specialist in the loop for negotiation, tax, and waterfall verification.</PageIntro><div className="agent-grid"><div className="agent-panel panel"><h2>PPM and LPA audit prompt</h2><pre>{prompt}</pre><CopyButton text={prompt} label="Copy the prompt" className="button button-primary" source="agent_page" /><a className="button" href={`https://claude.ai/new?q=${encodeURIComponent(short)}`} target="_blank" rel="noreferrer">Open in Claude</a><a className="button" href={`https://chatgpt.com/?q=${encodeURIComponent(short)}`} target="_blank" rel="noreferrer">Open in ChatGPT</a></div><div className="agent-side"><h2>Files your agent can read</h2><Link href="/fees.json" className="endpoint">/fees.json <span>JSON dataset</span></Link><Link href="/fees.md" className="endpoint">/fees.md <span>Markdown index</span></Link><Link href="/llms.txt" className="endpoint">/llms.txt <span>Agent map</span></Link><Link href="/agent.md" className="endpoint">/agent.md <span>This prompt as Markdown</span></Link><Link href="/sitemap.xml" className="endpoint">/sitemap.xml <span>Every page</span></Link><div className="endpoint-note"><strong>Last verified {dataset.verificationDate}</strong><p>Feed these endpoints into your agent. Keep the final interpretation tied to the actual signed documents.</p></div></div></div></div>
}

function DealSheet() {
  const [checked, setChecked] = useState<Record<string, boolean>>(() => readSheet().checked)
  const [notes, setNotes] = useState(() => readSheet().notes)
  useEffect(() => { writeSheet({ checked, notes }) }, [checked, notes])
  const completed = Object.values(checked).filter(Boolean).length
  const toggle = (slug: string) => setChecked((current) => ({ ...current, [slug]: !current[slug] }))
  const [confirming, setConfirming] = useState(false)
  const reset = () => { if (!confirming) { setConfirming(true); return } setChecked({}); setNotes(''); setConfirming(false) }
  const exportBrief = () => {
    const selected = entries.filter((entry) => checked[entry.slug])
    const body = `# CompareFundFees deal sheet\n\nPrepared: ${new Date().toISOString().slice(0, 10)}\n\n## Checked clauses\n\n${selected.length ? selected.map((entry) => `- ${entry.title} (${entry.topic})`).join('\n') : '- No clauses checked yet.'}\n\n## Notes\n\n${notes || 'No notes added.'}\n\n## Next step\n\nRun the checked terms through the PPM/LPA audit prompt and have an independent specialist review any negotiated or ambiguous clause.\n`
    const url = URL.createObjectURL(new Blob([body], { type: 'text/markdown' }))
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'comparefundfees-deal-sheet.md'; anchor.click(); URL.revokeObjectURL(url)
    track('export_deal_sheet', { clauses_checked: selected.length })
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
  return <div className="page-wrap calculator-page"><PageIntro title="See the drag before you read the document">Change the terms below to see how the base, hurdle, catch-up, and hold period alter a $100,000-style scenario. The model is deliberately transparent, not a quote for any fund.</PageIntro><div className="calculator-layout"><section className="calculator-controls"><div className="control-section"><h2>Capital and time</h2><label>Check size<input type="number" inputMode="numeric" min="0" value={checkSize} onChange={(e) => setCheckSize(Number(e.target.value) || 0)} /></label><label>Hold period <output>{hold} years</output><input type="range" min="1" max="10" step="1" value={hold} onChange={(e) => setHold(Number(e.target.value))} /></label><label>Gross exit multiple <output>{multiple.toFixed(2)}×</output><input type="range" min="1" max="3" step="0.05" value={multiple} onChange={(e) => setMultiple(Number(e.target.value))} /></label></div><div className="control-section"><h2>Fee stack</h2><label>Management fee <output>{percent(managementFee)}</output><input type="range" min="0" max="4" step="0.25" value={managementFee} onChange={(e) => setManagementFee(Number(e.target.value))} /></label><label>Fee base<select value={feeBase} onChange={(e) => setFeeBase(e.target.value)}><option>Committed capital</option><option>Invested capital</option><option>NAV</option><option>GAV</option></select></label></div><div className="control-section"><h2>Waterfall</h2><label>Preferred return <output>{percent(preferred)}</output><input type="range" min="0" max="15" step="0.5" value={preferred} onChange={(e) => setPreferred(Number(e.target.value))} /></label><label>Catch-up tier <output>{percent(catchUp)} to GP</output><input type="range" min="0" max="100" step="10" value={catchUp} onChange={(e) => setCatchUp(Number(e.target.value))} /></label><label>Carry <output>{percent(carry)}</output><input type="range" min="0" max="35" step="1" value={carry} onChange={(e) => setCarry(Number(e.target.value))} /></label></div></section><section className="calculator-results panel"><h2>Your scenario, charged on {feeBase === 'Committed capital' || feeBase === 'Invested capital' ? feeBase.toLowerCase() : feeBase}</h2><div className="result-head"><div><span>Estimated fee drag</span><strong>{money(feeDrag)}</strong><small>{percent(managementFee)} × {money(checkSize * multiplier)} × {hold} years</small></div><div className="result-divider" /><div><span>Modeled LP proceeds</span><strong>{money(netProceeds)}</strong><small>After fee drag and GP carry</small></div></div><div className="drag-bar"><span style={{ width: `${Math.min(100, (feeDrag / Math.max(1, grossProceeds)) * 100)}%` }} /><i>Fee drag is {((feeDrag / Math.max(1, grossProceeds)) * 100).toFixed(1)}% of modeled gross proceeds.</i></div><div className="waterfall-breakdown"><h3>Waterfall path</h3><div><span>Gross proceeds</span><b>{money(grossProceeds)}</b></div><div><span>Return of capital</span><b>{money(returnCapital)}</b></div><div><span>Preferred return paid</span><b>{money(prefPaid)}</b></div><div><span>GP catch-up</span><b>{money(catchPaid * catchRate)}</b></div><div><span>Residual GP carry</span><b>{money(Math.max(0, remaining) * carryRate)}</b></div><div className="breakdown-total"><span>Total modeled GP carry</span><b>{money(gpCarry)}</b></div></div><div className="assumption-box"><strong>Assumptions</strong><p>Simple preferred return. 60% LTV proxy for GAV and 80% average base proxy for invested capital/NAV. No taxes, offsets, recycling, subscription line, interim distributions, or broken-deal costs.</p></div><KitCta Link={Link} variant="panel" /><CopyButton text={prompt} label="Copy this scenario as an agent prompt" className="button button-outline full-button" source="calculator" /></section></div></div>
}

function EntryPage({ entry }: { entry: Entry }) {
  return <div className="page-wrap detail-page"><PageIntro back title={entry.title} action={<Link href="/decode" className="button button-primary">Run the math</Link>}>{entry.plainEnglishSummary}</PageIntro><div className="detail-grid"><article className="detail-main"><div className="detail-impact panel"><span>Modeled on a $100,000 check</span><strong>{entry.fiveYearImpactOn100k}</strong></div><div className="detail-section"><h2>How it works</h2><p>{entry.howItWorks}</p></div><div className="detail-section"><h2>Red flags in the LPA or PPM</h2><ul>{entry.redFlagsInLpa.map((flag) => <li key={flag}>{flag}</li>)}</ul></div><div className="detail-section"><h2>Source notes</h2><div className="source-list">{entry.sourceNotes.map((source) => <div key={source} dangerouslySetInnerHTML={{ __html: source.replace(/\[([^\]]+)\]\(([^)]+)\)/, '<a href="$2" target="_blank" rel="noreferrer">$1</a>') }} />)}</div></div></article><aside className="detail-aside"><div className="aside-card"><h2>At a glance</h2><dl><div><dt>Type</dt><dd>{KIND_NAMES[entry.kind]}</dd></div><div><dt>Range evidence</dt><dd>{RANGE_NAMES[entry.rangeStatus]}</dd></div><div><dt>Typical range / example</dt><dd>{entry.typicalRange}</dd></div><div><dt>Vehicles with a cited source</dt><dd>{vehicles.filter(([id]) => sourcesFor(entry).some((source) => source.vehicles.includes(id))).map(([, name]) => name).join(', ') || 'None yet'}. <Link href="/grid" className="inline-link">Open the grid</Link></dd></div><div><dt>Figure check, {entry.figureCheck.date}</dt><dd>{figureCheckText(entry)}</dd></div><div><dt>Fee base</dt><dd>{entry.feeBase}</dd></div><div><dt>Lifecycle</dt><dd>{entry.lifecycleStage}</dd></div></dl><Verified date={entry.lastVerified} /></div><div className="aside-card execution-card"><h2>Who does what</h2>{Object.entries(entry.executionSteps).map(([label, text]) => <div className="execution-step" key={label}><strong>{label.replace('Done by: ', '')}</strong><p>{text}</p></div>)}</div><KitCta Link={Link} variant="aside" /></aside></div></div>
}

function TopicPage({ slug }: { slug: string }) {
  const topic = topics.find((candidate) => slugify(candidate) === slug) || (slug === 'special-cases' ? 'Special cases' : titleCase(slug))
  const grouped = slug === 'special-cases' ? specialEntries : entries.filter((entry) => entry.topic === topic)
  return <div className="page-wrap"><PageIntro back title={topic}>Start with the mechanics, then open the individual clauses. Every record carries the base, modeled five-year impact, source notes and next step.</PageIntro><p className="results-line">{grouped.length} {grouped.length === 1 ? 'record' : 'records'} in this topic.</p><div className="plate sheet">{grouped.map((entry) => <EntryRow key={entry.slug} entry={entry} Link={Link} />)}</div></div>
}

function TriggerPage({ trigger }: { trigger: LifecycleTrigger }) {
  return <div className="page-wrap"><PageIntro back title={trigger.title}>Fees lock in at capital-event gates. Use this checklist before the clause becomes expensive to change.</PageIntro><div className="trigger-layout"><article className="trigger-card"><h2>Check these before the next step you cannot undo</h2><p>Timing: {trigger.when}</p><ul>{trigger.checklist.map((item) => <li key={item}>{item}</li>)}</ul><Verified date={trigger.lastVerified} /></article><aside className="aside-card execution-card"><h2>Who does what</h2>{Object.entries(trigger.executionSteps).map(([label, text]) => <div className="execution-step" key={label}><strong>{label.replace('Done by: ', '')}</strong><p>{text}</p></div>)}</aside></div></div>
}

function PrivacyPage() {
  return <div className="page-wrap"><PageIntro title="Privacy">What this site records about your visit, and what it does not.</PageIntro><section className="prose-section">
    <h2>No accounts, no uploads</h2><p>CompareFundFees has no accounts and no forms that send personal information to us. Your deal sheet checklist and notes are saved only in your browser and are never sent to CompareFundFees.</p>
    <h2>Google Analytics</h2><p>We use Google Analytics to count page views and a few actions: copying an agent prompt, exporting the deal sheet, and starting checkout for the Deal Check Kit. Google Analytics sets cookies and receives your IP address, browser and device details, and the pages you visit. We send the name of the action and a count (for example, how many clauses were checked), never your notes, the prompt text, or anything you type. Google processes this data under its own <a className="inline-link" href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">privacy policy</a>. You can block it with the <a className="inline-link" href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noreferrer">Google Analytics opt-out add-on</a> or your browser’s tracker blocking.</p>
    <h2>Purchases</h2><p>If you buy the Deal Check Kit, checkout happens on the payment provider’s page, which has its own privacy policy. We do not see your card details.</p>
  </section></div>
}

function NotFound() { return <div className="page-wrap"><PageIntro title="That clause is not in the index" action={<Link href="/all" className="button button-primary">Open all fees</Link>}>The address may be mistyped or the record may have moved. Search the full directory or <Link href="/" className="inline-link">go to the home page</Link>.</PageIntro></div> }

export default function App() {
  const path = usePath()
  useEffect(() => {
    const last = path.split('/').filter(Boolean).pop()
    const name = entries.find((entry) => entry.slug === last)?.title || navItems.find(([href]) => href === path)?.[1] || (last ? titleCase(last) : '')
    document.title = name ? `${name} | CompareFundFees` : 'CompareFundFees: private fund fees in dollars'
    const url = `https://comparefundfees.com${path === '/' ? '' : path.replace(/\/$/, '')}`
    const set = (selector: string, make: () => HTMLElement, attr: string, value: string) => {
      let node = document.head.querySelector(selector) as HTMLElement | null
      if (!node) { node = make(); document.head.appendChild(node) }
      node.setAttribute(attr, value)
    }
    set('link[rel="canonical"]', () => Object.assign(document.createElement('link'), { rel: 'canonical' }), 'href', url)
    set('meta[property="og:url"]', () => Object.assign(document.createElement('meta'), { }), 'content', url)
    document.head.querySelector('meta[property="og:url"]')?.setAttribute('property', 'og:url')
    const entry = entries.find((candidate) => candidate.slug === last)
    const desc = entry ? `${entry.plainEnglishSummary} Modeled on a $100,000 check. Sources and verification date shown.` : 'Compare private fund fees, waterfalls, carried interest, and LP terms with plain-English math on a $100,000 investment.'
    set('meta[name="description"]', () => Object.assign(document.createElement('meta'), { name: 'description' }), 'content', desc.slice(0, 300))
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
    if (path === '/privacy') return <PrivacyPage />
    if (path === '/grid') return <GridPage Link={Link} />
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
