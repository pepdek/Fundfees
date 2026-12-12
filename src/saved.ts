import { useEffect, useState } from 'react'

// The same store the deal sheet reads, so "Save" on a row ticks that clause there.
const KEY = 'comparefundfees-deal-sheet'
const EVENT = 'deal-sheet-change'

export function readSheet(): { checked: Record<string, boolean>; notes: string } {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || '{}')
    return { checked: data.checked || {}, notes: data.notes || '' }
  } catch { return { checked: {}, notes: '' } }
}

export function writeSheet(sheet: { checked: Record<string, boolean>; notes: string }) {
  try { localStorage.setItem(KEY, JSON.stringify(sheet)) } catch { /* storage blocked: keep the page working */ }
  window.dispatchEvent(new Event(EVENT))
}

export function useSaved() {
  const [checked, setChecked] = useState(() => readSheet().checked)
  useEffect(() => {
    const sync = () => setChecked(readSheet().checked)
    window.addEventListener(EVENT, sync)
    window.addEventListener('storage', sync)
    return () => { window.removeEventListener(EVENT, sync); window.removeEventListener('storage', sync) }
  }, [])
  const toggle = (slug: string) => {
    const sheet = readSheet()
    writeSheet({ ...sheet, checked: { ...sheet.checked, [slug]: !sheet.checked[slug] } })
  }
  return { checked, toggle, count: Object.values(checked).filter(Boolean).length }
}
