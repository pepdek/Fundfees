import type { ReactNode } from 'react'
import { entries, openItems, sourcesFor, vehicles, RANGE_NAMES, type Entry } from './data'
import { entryHref } from './Explorer'

type LinkType = (props: { href: string; children: ReactNode; className?: string }) => ReactNode

const GROUPS = [['charge', 'Charges', 'Money taken from you or the fund.'], ['term', 'Terms', 'Rules that decide how money is split.'], ['trap', 'Traps', 'Wording or structures that can cost more than they appear to.']] as const

function Row({ entry, Link }: { entry: Entry; Link: LinkType }) {
  const sources = sourcesFor(entry)
  return <tr>
    <th scope="row"><Link href={entryHref(entry)}>{entry.title}</Link>{entry.rangeStatus === 'none' && <small>No reliable range found</small>}</th>
    {vehicles.map(([id, name]) => {
      const source = sources.find((item) => item.vehicles.includes(id))
      return <td key={id} className={source ? 'hit' : 'blank'}>{source
        ? <a href={source.url} target="_blank" rel="noreferrer" title={source.name} aria-label={`${entry.title}, ${name}: ${source.name}`}><i aria-hidden="true" /></a>
        : <span className="sr-only">Not checked</span>}</td>
    })}
  </tr>
}

export function GridPage({ Link }: { Link: LinkType }) {
  const listed = entries.filter((entry) => entry.kind !== 'index')
  const filled = listed.reduce((sum, entry) => sum + vehicles.filter(([id]) => sourcesFor(entry).some((source) => source.vehicles.includes(id))).length, 0)
  const total = listed.length * vehicles.length
  return <div className="page-wrap">
    <section className="page-intro"><div><h1>Fees by vehicle</h1><p>A filled cell links to a cited source from that kind of vehicle. An empty cell has not been checked. It does not mean the fee is absent.</p></div></section>
    <p className="results-line"><b>{filled}</b> of {total} cells filled. {total - filled} not checked. <a href="/grid.md" className="inline-link">Read as Markdown</a></p>
    <div className="grid-scroll" tabIndex={0} role="region" aria-label="Fee by vehicle grid, scrolls sideways">
      <table className="fee-grid">
        <thead><tr><th scope="col">Record</th>{vehicles.map(([id, name]) => <th scope="col" key={id}><span>{name}</span></th>)}</tr></thead>
        {GROUPS.map(([kind, label, note]) => <tbody key={kind}>
          <tr className="group"><th scope="rowgroup" colSpan={vehicles.length + 1}>{label}: {listed.filter((entry) => entry.kind === kind).length}. <span>{note}</span></th></tr>
          {listed.filter((entry) => entry.kind === kind).map((entry) => <Row key={entry.slug} entry={entry} Link={Link} />)}
        </tbody>)}
      </table>
    </div>
    <section className="prose-section">
      <h2>Known, but not sourced yet</h2>
      <p>These get no record until a filing, rule or template supports them.</p>
      <ul>{openItems.map(([name, why]) => <li key={name}><strong>{name}.</strong> {why}</li>)}</ul>
      <h2>How to read the sources</h2>
      <p>Filings describe one issuer. ILPA material is a template or guidance, not a market survey. FINRA limits apply to public offerings it regulates, not to private placements. Records marked "{RANGE_NAMES.example}" have no reliable market range. Cells for the first 32 records come from their earlier citations, which were not re-read on this pass.</p>
    </section>
  </div>
}
