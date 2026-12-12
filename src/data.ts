import rawData from '../data/fees.json'

export type ExecutionSteps = Record<'Done by: You' | 'Done by: Your Agent' | 'Done by: Specialist', string>
export type Entry = {
  slug: string
  title: string
  topic: string
  lifecycleStage: string
  isSpecialCase: boolean
  typicalRange: string
  feeBase: string
  fiveYearImpactOn100k: string
  cardFigure: { value: string; basis: string; direction?: 'toYou' }
  plainEnglishSummary: string
  howItWorks: string
  redFlagsInLpa: string[]
  executionSteps: ExecutionSteps
  sourceNotes: string[]
  lastVerified: string
}
export type LifecycleTrigger = {
  slug: string
  title: string
  when: string
  checklist: string[]
  executionSteps: ExecutionSteps
  lastVerified: string
}
export type Dataset = {
  datasetName: string
  version: string
  purpose: string
  verificationDate: string
  baseline: { checkSize: number; years: number; currency: string; defaultAssumptions: string[] }
  coverage: { topics: number; specialCases: number; lifecycleTriggers: number; feeAndClauseEntries: number }
  entries: Entry[]
  lifecycleTriggers: LifecycleTrigger[]
  sourceIndex: Record<string, string>
}

export const dataset = rawData as Dataset
export const entries = dataset.entries
export const coreEntries = entries.filter((entry) => !entry.isSpecialCase)
export const specialEntries = entries.filter((entry) => entry.isSpecialCase)
export const topics = [...new Set(entries.map((entry) => entry.topic))]
export const feeBases = [...new Set(entries.map((entry) => entry.feeBase))]
export const lifecycleStages = [...new Set(entries.map((entry) => entry.lifecycleStage))]

export function slugify(value: string) {
  return value.toLowerCase().replaceAll('&', 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export function money(value: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(Math.round(value))
}

export function percent(value: number) {
  return `${value.toFixed(value % 1 === 0 ? 0 : 1)}%`
}

export function titleCase(value: string) {
  return value.replaceAll('-', ' ').replace(/\b\w/g, (char) => char.toUpperCase())
}
