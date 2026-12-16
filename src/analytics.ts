// Google Analytics 4. gtag.js loads only on the production hostname, so local dev,
// Vite preview and *.workers.dev never send data. Page views on client-side navigation
// come from GA4 enhanced measurement ("page changes based on browser history events").
// Events carry counts and labels only, never notes, prompts, names or other text the visitor typed.

export const GA_MEASUREMENT_ID = 'G-7WC25JBK0J'
export const PRODUCTION_HOSTNAME = 'comparefundfees.com'

type Gtag = (...args: unknown[]) => void
declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: Gtag
  }
}

export function isProductionHost(hostname: string): boolean {
  return hostname.toLowerCase() === PRODUCTION_HOSTNAME
}

export function initAnalytics(): void {
  if (typeof window === 'undefined' || !isProductionHost(window.location.hostname)) return
  if (window.gtag) return
  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag() {
    // gtag.js expects the arguments object itself, not an array.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments)
  }
  window.gtag('js', new Date())
  window.gtag('config', GA_MEASUREMENT_ID)
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`
  document.head.appendChild(script)
}

type Params = Record<string, string | number>

/** Sends a GA4 event. Does nothing off the production host. */
export function track(name: 'copy_agent_prompt' | 'export_deal_sheet' | 'begin_checkout', params?: Params): void {
  if (typeof window === 'undefined' || !window.gtag) return
  window.gtag('event', name, params ?? {})
}
