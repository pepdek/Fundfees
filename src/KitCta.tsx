import type { ReactNode } from 'react'
import kit from '../data/kit.json'
import { track } from './analytics'

type LinkType = (props: { href: string; children: ReactNode; className?: string }) => ReactNode

export function KitCta({ Link, variant }: { Link: LinkType; variant: 'banner' | 'panel' | 'aside' | 'strip' }) {
  const copy = {
    banner: ['Check your own deal, clause by clause', 'A checklist, red-flag sheet, worksheet, sponsor questions and audit prompt. You do the review on your own documents.', 'See what is in the kit'],
    panel: ['Now check these numbers against your LPA', 'The worksheet walks the same fee base and waterfall order using the terms in your documents.', 'See the Deal Check Kit'],
    aside: ['Checking a real deal?', 'Work through this clause and the rest on one set of worksheets.', `See the ${kit.price} kit`],
    strip: ['Want the whole review on paper?', 'The Deal Check Kit puts the checklist, red flags and sponsor questions on worksheets.', 'See the kit'],
  }[variant]
  return <div className={`kit-cta kit-cta-${variant}${variant === 'banner' ? ' panel' : ''}`}>
    <div><h2>{copy[0]}</h2><p>{copy[1]}</p></div>
    <Link href="/kit" className={`button ${variant === 'banner' ? 'button-primary' : 'button-outline'}`}>{copy[2]}</Link>
  </div>
}

export function KitPage({ Link }: { Link: LinkType }) {
  return <div className="page-wrap">
    <section className="page-intro"><div><h1>Run the check yourself, in order</h1><p>The {kit.name} costs {kit.price} once. It is one download, the same for every buyer, and it turns the free records on this site into worksheets you fill in from your own LPA or PPM.</p></div></section>
    <div className="kit-layout">
      <dl className="kit-list">{kit.includes.map(([title, text]) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}</dl>
      <aside className="aside-card">
        <h2>{kit.name}</h2>
        <p className="kit-price">{kit.price}</p>
        {kit.checkoutUrl
          ? <a className="button button-primary full-button" href={kit.checkoutUrl} onClick={() => track('begin_checkout', { currency: 'USD', value: Number(kit.price.replace(/[^0-9.]/g, '')) || 0 })}>Buy the kit</a>
          : <><p><strong>Not on sale yet.</strong> Checkout is not open. The full dataset is free to use now.</p><Link href="/all" className="button button-outline full-button">Browse the free records</Link></>}
        <p>No document uploads, personal reviews or calls. Built on US-style fund terms. Information, not legal, tax, or investment advice.</p>
      </aside>
    </div>
  </div>
}
