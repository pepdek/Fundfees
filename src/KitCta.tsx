import type { ReactNode } from 'react'
import kit from '../data/kit.json'

type LinkType = (props: { href: string; children: ReactNode; className?: string }) => ReactNode

export function KitCta({ Link, variant }: { Link: LinkType; variant: 'banner' | 'panel' | 'aside' | 'strip' }) {
  const copy = {
    banner: ['Before you wire', 'Check your own deal, clause by clause.', 'A checklist, red-flag sheet, worksheet, sponsor questions and audit prompt. You do the review on your own documents.', 'See what is in the kit'],
    panel: ['Next step', 'Now check these numbers against your LPA.', 'The worksheet walks the same fee base and waterfall order using the terms in your documents.', 'See the Deal Check Kit'],
    aside: ['Deal Check Kit', 'Checking a real deal?', 'Work through this clause and the rest on one set of worksheets.', `See the ${kit.price} kit`],
    strip: ['Deal Check Kit', 'Want the whole review on paper?', 'Take the checklist, red flags and sponsor questions with you.', 'See the kit'],
  }[variant]
  return <div className={`kit-cta kit-cta-${variant}`}>
    <div><div className="eyebrow">{copy[0]}</div><strong>{copy[1]}</strong><p>{copy[2]}</p></div>
    <Link href="/kit" className="button button-primary">{copy[3]} <span>→</span></Link>
  </div>
}

export function KitPage({ Link }: { Link: LinkType }) {
  return <div className="page-wrap">
    <section className="page-intro"><div><div className="eyebrow">Deal Check Kit · {kit.price} one time</div><h1>Run the check yourself, in order.</h1><p>One download, the same for every buyer. It turns the free records on this site into worksheets you fill in from your own LPA or PPM.</p></div></section>
    <div className="kit-layout">
      <div className="kit-list">{kit.includes.map(([title, text], i) => <div key={title}><b>0{i + 1}</b><div><h2>{title}</h2><p>{text}</p></div></div>)}</div>
      <aside className="aside-card kit-buy">
        <div className="eyebrow">{kit.name}</div>
        <div className="kit-price">{kit.price}</div>
        {kit.checkoutUrl
          ? <a className="button button-primary full-button" href={kit.checkoutUrl}>Buy the kit <span>↗</span></a>
          : <><p><strong>Not on sale yet.</strong> Checkout is not open. The full dataset is free to use now.</p><Link href="/all" className="button button-outline full-button">Browse the free records</Link></>}
        <p>No document uploads, personal reviews or calls. Built on US-style fund terms. Information, not legal, tax, or investment advice.</p>
      </aside>
    </div>
  </div>
}
