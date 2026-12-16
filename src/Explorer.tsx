import { useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent, ReactNode } from 'react'
import { dataset, entries, money, topics, type Entry } from './data'
import { useSaved } from './saved'
import { track } from './analytics'

type LinkType = (props: { href: string; children: ReactNode; className?: string }) => ReactNode

export const entryHref = (entry: Entry) => `${entry.isSpecialCase ? '/special-cases' : '/fees'}/${entry.slug}`

// Only five-year dollar figures go on the scale. "Varies" and per-year figures do not.
export function figure(entry: Entry) {
  const match = entry.cardFigure.value.match(/^\$([\d,]+(\.\d+)?)$/)
  return match ? Number(match[1].replaceAll(',', '')) : null
}
const scaled = entries.filter((entry) => figure(entry) !== null).sort((a, b) => figure(a)! - figure(b)!)
const TICK = 5000
const MAX = Math.ceil(Math.max(...scaled.map((entry) => figure(entry)!)) / TICK) * TICK
const position = (value: number) => (value / MAX) * 100

const BASES: [string, RegExp][] = [
  ['Committed capital', /commit/i],
  ['Invested capital', /invested|contributions|capital at risk|unreturned cost/i],
  ['NAV', /\bNAV\b/],
  ['Gross assets', /\bGAV\b|total investment value/i],
  ['Purchase or sale price', /purchase price|investment cost|acquisition cost|construction cost|sale price|transaction/i],
  ['Profits and payouts', /net profits|distributions|residual|recapitalization|appreciation|excess carry|realized|total return|liquidation proceeds/i],
]

const STAGES: Record<string, RegExp> = {
  'before-signing': /before signing/i,
  'first-capital-call': /initial (capital )?call/i,
  'investment-period': /investment period/i,
  'step-down': /step-down/i,
  refinance: /refinanc/i,
  extensions: /extension/i,
  liquidation: /liquidation|exit|clawback/i,
}
const STAGE_NAMES: Record<string, string> = {
  'before-signing': 'Before you sign', 'first-capital-call': 'First capital call', 'investment-period': 'Investment period',
  'step-down': 'Step-down', refinance: 'Refinance', extensions: 'Extensions', liquidation: 'Exit',
}

function Scale({ Link, matches, active, onPick }: { Link: LinkType; matches: Set<string>; active: Entry; onPick: (entry: Entry) => void }) {
  const plot = useRef<HTMLDivElement>(null)
  const value = figure(active)!
  const index = scaled.indexOf(active)
  const nearest = (event: PointerEvent<HTMLDivElement>) => {
    const box = plot.current!.getBoundingClientRect()
    const x = ((event.clientX - box.left) / box.width) * 100
    const y = box.bottom - event.clientY
    const distance = (entry: Entry) => Math.hypot(position(figure(entry)!) - x, (stack(entry) * 9 - y) / 6)
    const pool = scaled.filter((entry) => matches.has(entry.slug))
    if (pool.length) onPick(pool.reduce((best, entry) => (distance(entry) < distance(best) ? entry : best)))
  }
  const onKey = (event: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[event.key]
    if (!step) return
    event.preventDefault()
    onPick(scaled[(index + step + scaled.length) % scaled.length])
  }
  const shown = scaled.filter((entry) => matches.has(entry.slug)).length
  return <section className="plate scale" aria-label="Figures on one scale">
    <header><b>What each clause moves on a $100,000 check</b><span>{shown} of {scaled.length} with a figure match your filters. Pick one to see it.</span></header>
    <div className="ruler" ref={plot} role="slider" tabIndex={0} aria-label="Pick a clause on the dollar scale" aria-valuemin={0} aria-valuemax={MAX} aria-valuenow={value} aria-valuetext={`${active.title}, ${active.cardFigure.value}`} onKeyDown={onKey} onPointerDown={nearest} onPointerMove={(event) => event.pointerType === 'mouse' && nearest(event)}>
      {scaled.map((entry) => <i key={entry.slug} aria-hidden="true" className={`dot${entry.cardFigure.direction ? ' toyou' : ''}${matches.has(entry.slug) ? '' : ' off'}${entry === active ? ' on' : ''}`} style={{ left: `${position(figure(entry)!)}%`, bottom: `${stack(entry) * 9}px` }} />)}
      <div className="marker" style={{ left: `${position(value)}%` }} />
    </div>
    <div className="axis" aria-hidden="true">{Array.from({ length: MAX / TICK + 1 }, (_, i) => <span key={i} style={{ left: `${position(i * TICK)}%` }}>{i ? `$${(i * TICK) / 1000}k` : '$0'}</span>)}</div>
    <div className="picked" aria-live="polite">
      <Link href={entryHref(active)} className="picked-link"><span>{active.title}</span><strong>{active.cardFigure.value}</strong></Link>
      <p>{active.cardFigure.basis}{active.cardFigure.direction ? '. This one works in your favor.' : ''}</p>
    </div>
    <p className="legend"><span><i className="dot" /> Costs you</span><span><i className="dot toyou" /> Comes back to you</span><span>Each figure rests on its own assumption, so don't add them up.</span></p>
  </section>
}

// Dots that share (nearly) a value pile up.
const stacks = new Map<string, number>()
scaled.forEach((entry, i) => {
  const near = scaled.slice(0, i).filter((other) => position(figure(entry)!) - position(figure(other)!) < 1.2)
  stacks.set(entry.slug, near.length)
})
function stack(entry: Entry) { return stacks.get(entry.slug) || 0 }

function Mini({ entry }: { entry: Entry }) {
  const value = figure(entry)
  return <span className="mini" aria-hidden="true">{value === null ? <em>no single figure</em> : <>{[1, 2, 3, 4].map((i) => <b key={i} style={{ left: `${i * 20}%` }} />)}<i style={{ left: `${position(value)}%` }} className={entry.cardFigure.direction ? 'toyou' : ''} /></>}</span>
}

export function EntryRow({ entry, Link, hot, onHover }: { entry: Entry; Link: LinkType; hot?: boolean; onHover?: (entry: Entry) => void }) {
  const { checked, toggle } = useSaved()
  const saved = Boolean(checked[entry.slug])
  return <article className={`entry-card${hot ? ' hot' : ''}`} onPointerEnter={() => onHover?.(entry)}>
    <Mini entry={entry} />
    <div className="entry-main">
      <h3><Link href={entryHref(entry)}>{entry.title}</Link></h3>
      <p>{entry.plainEnglishSummary}</p>
      <div className="tags"><span>{entry.topic}</span><span>{entry.lifecycleStage}</span>{entry.isSpecialCase && <span className="flag">Structural trap</span>}</div>
    </div>
    <div className="card-impact">
      <strong className={figure(entry) === null && !entry.cardFigure.value.includes('$') ? 'varies' : ''}>{entry.cardFigure.value}</strong>
      <small>{entry.cardFigure.basis}</small>
      <button type="button" className="save" aria-pressed={saved} onClick={() => toggle(entry.slug)}>
        <svg width="12" height="15" viewBox="0 0 12 15" aria-hidden="true"><path d="M1 1h10v13l-5-3.5L1 14z" /></svg>{saved ? 'Saved' : 'Save'}<span className="sr-only"> {entry.title} to my deal sheet</span>
      </button>
    </div>
  </article>
}

export function Explorer({ Link, alphabet = false, withScale = false }: { Link: LinkType; alphabet?: boolean; withScale?: boolean }) {
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState(alphabet ? 'az' : 'most')
  const [bases, setBases] = useState<string[]>([])
  const [topic, setTopic] = useState('')
  const [stage, setStage] = useState('')
  const [kind, setKind] = useState('')
  const [picked, setPicked] = useState<Entry>(scaled[scaled.length - 1])
  const [copied, setCopied] = useState('')

  // Everything except the topic, so each topic tab can show how many it would give.
  const beforeTopic = useMemo(() => {
    const query = search.toLowerCase().trim()
    return entries.filter((entry) => (!query || [entry.title, entry.topic, entry.feeBase, entry.lifecycleStage, entry.plainEnglishSummary, entry.howItWorks].join(' ').toLowerCase().includes(query))
      && (!bases.length || BASES.some(([name, pattern]) => bases.includes(name) && pattern.test(entry.feeBase)))
      && (!stage || STAGES[stage].test(entry.lifecycleStage))
      && (!kind || entry.kind === kind))
  }, [search, bases, stage, kind])
  const shown = beforeTopic.filter((entry) => !topic || entry.topic === topic).sort((a, b) =>
    sort === 'az' ? a.title.localeCompare(b.title)
      : sort === 'topic' ? topics.indexOf(a.topic) - topics.indexOf(b.topic)
        : (figure(b) ?? -1) - (figure(a) ?? -1))
  const matches = new Set(shown.map((entry) => entry.slug))
  const active = matches.has(picked.slug) ? picked : [...scaled].reverse().find((entry) => matches.has(entry.slug)) || picked
  const pick = (entry: Entry) => { if (figure(entry) !== null) setPicked(entry) }
  const filtered = Boolean(search || bases.length || topic || stage || kind)
  const clear = () => { setSearch(''); setBases([]); setTopic(''); setStage(''); setKind('') }
  const sortWords = { most: 'largest figure first', az: 'A to Z', topic: 'by topic' }[sort as 'most' | 'az' | 'topic']
  const copyList = async () => {
    const text = `# Private fund clauses to check (CompareFundFees, verified ${dataset.verificationDate})\n\n${shown.map((entry) => `- ${entry.title}: ${entry.cardFigure.value} (${entry.cardFigure.basis}). ${window.location.origin}${entryHref(entry)}.md`).join('\n')}\n\nFigures are separate illustrations on a $100,000 check, not quotes. Information, not legal, tax, or investment advice.\n`
    try { await navigator.clipboard.writeText(text); setCopied('List copied'); track('copy_agent_prompt', { source: 'fee_list' }) } catch { setCopied('Copy failed. Use /fees.md instead.') }
    window.setTimeout(() => setCopied(''), 3000)
  }
  const trigger = dataset.lifecycleTriggers.find((item) => item.slug === stage)

  return <div className="explorer">
    {withScale && <>
      <Scale Link={Link} matches={matches} active={active} onPick={setPicked} />
      <div className="rail" role="group" aria-label="Filter by stage of the deal">
        <button type="button" aria-pressed={!stage} onClick={() => setStage('')}><em>Any stage</em><b>{entries.length}</b><span>clauses</span></button>
        {dataset.lifecycleTriggers.map((item) => <button type="button" key={item.slug} aria-pressed={stage === item.slug} onClick={() => setStage(stage === item.slug ? '' : item.slug)}><em>{STAGE_NAMES[item.slug]}</em><b>{entries.filter((entry) => STAGES[item.slug].test(entry.lifecycleStage)).length}</b><span>apply</span></button>)}
      </div>
    </>}

    <div className="filter-bar">
      <label className="q"><span className="sr-only">Search</span><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="5" /><path d="m11 11 4 4" /></svg><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search: catch-up, NAV, clawback" /></label>
      <select aria-label="Sort" value={sort} onChange={(event) => setSort(event.target.value)}><option value="most">Largest figure first</option><option value="az">A to Z</option><option value="topic">By topic</option></select>
      {[['charge', 'Charges'], ['term', 'Terms'], ['trap', 'Traps']].map(([id, label]) => <button type="button" className="toggle" key={id} aria-pressed={kind === id} onClick={() => setKind(kind === id ? '' : id)}><s aria-hidden="true" />{label}</button>)}
    </div>

    <div className="keys" role="group" aria-label="What your deal charges on">
      <h2>What your deal charges on</h2>
      {BASES.map(([name]) => <button type="button" className="key" key={name} aria-pressed={bases.includes(name)} onClick={() => setBases(bases.includes(name) ? bases.filter((base) => base !== name) : [...bases, name])}><i aria-hidden="true" />{name}</button>)}
    </div>

    <div className="topics" role="group" aria-label="Topic">
      <button type="button" aria-pressed={!topic} onClick={() => setTopic('')}>All<sup>{beforeTopic.length}</sup></button>
      {topics.map((name) => <button type="button" key={name} aria-pressed={topic === name} onClick={() => setTopic(name)}>{name}<sup>{beforeTopic.filter((entry) => entry.topic === name).length}</sup></button>)}
    </div>

    <div className="res">
      <p role="status"><b>{shown.length}</b> of {entries.length} clauses, {sortWords}. Last verified {dataset.verificationDate}.</p>
      <div>
        {filtered && <button type="button" className="lnk" onClick={clear}>Clear filters</button>}
        {trigger && <Link href={`/when/${trigger.slug}`} className="lnk">Checklist for this stage</Link>}
        <button type="button" className="lnk" onClick={copyList} aria-live="polite">{copied || 'Copy this list for my agent'}</button>
      </div>
    </div>

    <div className="plate sheet">
      <div className="head" aria-hidden="true"><span>$0 to {money(MAX)}</span><span>Clause</span><span>On $100,000</span></div>
      {shown.length === 0 && <p className="empty">Nothing matches. Clear a filter or try a shorter word.</p>}
      {shown.map((entry) => <EntryRow key={entry.slug} entry={entry} Link={Link} hot={withScale && entry === active} onHover={withScale ? pick : undefined} />)}
    </div>
  </div>
}
