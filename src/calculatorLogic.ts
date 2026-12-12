import { money } from './data'

export type ScenarioInputs = {
  checkSize: number
  managementFee: number
  feeBase: string
  preferred: number
  catchUp: number
  carry: number
  hold: number
  multiple: number
}

export type ScenarioResult = {
  multiplier: number
  feeDrag: number
  grossProceeds: number
  prefAmount: number
  returnCapital: number
  prefPaid: number
  catchPaid: number
  gpCarry: number
  netProceeds: number
}

export function calculateScenario(input: ScenarioInputs): ScenarioResult {
  const multiplier = input.feeBase === 'GAV' || input.feeBase.includes('purchase') ? 2.5 : input.feeBase === 'NAV' ? 0.8 : input.feeBase.includes('invested') ? 0.8 : 1
  const feeDrag = input.checkSize * (input.managementFee / 100) * input.hold * multiplier
  const grossProceeds = input.checkSize * input.multiple
  const prefAmount = input.checkSize * (input.preferred / 100) * input.hold
  const carryRate = input.carry / 100
  const catchRate = input.catchUp / 100
  const targetCatchUp = catchRate > carryRate ? (carryRate * prefAmount) / (catchRate - carryRate) : 0
  let remaining = grossProceeds
  const returnCapital = Math.min(input.checkSize, remaining); remaining -= returnCapital
  const prefPaid = Math.min(prefAmount, Math.max(0, remaining)); remaining -= prefPaid
  const catchPaid = Math.min(targetCatchUp, Math.max(0, remaining)); remaining -= catchPaid
  const gpCarry = catchPaid * catchRate + Math.max(0, remaining) * carryRate
  const netProceeds = Math.max(0, grossProceeds - feeDrag - gpCarry)
  return { multiplier, feeDrag, grossProceeds, prefAmount, returnCapital, prefPaid, catchPaid, gpCarry, netProceeds }
}

export function scenarioLabel(result: ScenarioResult, input: ScenarioInputs) {
  return `${money(result.feeDrag)} fee drag on ${money(input.checkSize)} over ${input.hold} years`
}
