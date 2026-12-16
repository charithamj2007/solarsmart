import { GRID_EMISSIONS_TONNES_PER_KWH } from './solarCalculations'

export const ELECTRICITY_RESULT_STORAGE_KEY = 'solarsmart-electricity-result'
export const ELECTRICITY_EMISSION_FACTOR_KG_PER_KWH = GRID_EMISSIONS_TONNES_PER_KWH * 1000

function readStoredObject(key) {
  try {
    const stored = window.localStorage.getItem(key)
    if (!stored) return null
    const parsed = JSON.parse(stored)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null
  } catch (error) {
    console.error(`Unable to read ${key} from localStorage.`, error)
    return null
  }
}

export function readElectricityResult() {
  const result = readStoredObject(ELECTRICITY_RESULT_STORAGE_KEY)
  if (!result || !Array.isArray(result.appliances)) return null

  const monthlyConsumptionKwh = Number(result.monthlyConsumptionKwh)
  const dailyConsumptionKwh = Number(result.dailyConsumptionKwh)
  const tariffPerKwh = Number(result.tariffPerKwh)
  const monthlyBill = Number(result.monthlyBill)
  if (
    !Number.isFinite(monthlyConsumptionKwh) || monthlyConsumptionKwh < 0
    || !Number.isFinite(dailyConsumptionKwh) || dailyConsumptionKwh < 0
    || !Number.isFinite(tariffPerKwh) || tariffPerKwh <= 0
    || !Number.isFinite(monthlyBill) || monthlyBill < 0
  ) return null

  const appliances = result.appliances.filter((appliance) => (
    appliance
    && typeof appliance.name === 'string'
    && ['wattage', 'quantity', 'hoursPerDay', 'daysPerMonth', 'monthlyKwh']
      .every((key) => Number.isFinite(Number(appliance[key])) && Number(appliance[key]) > 0)
  )).map((appliance) => ({
    name: appliance.name,
    wattage: Number(appliance.wattage),
    quantity: Number(appliance.quantity),
    hoursPerDay: Number(appliance.hoursPerDay),
    daysPerMonth: Number(appliance.daysPerMonth),
    monthlyKwh: Number(appliance.monthlyKwh),
  }))

  if (appliances.length !== result.appliances.length || appliances.length === 0) return null
  return {
    dailyConsumptionKwh,
    monthlyConsumptionKwh,
    tariffPerKwh,
    monthlyBill,
    appliances,
    calculatedAt: typeof result.calculatedAt === 'string' ? result.calculatedAt : '',
  }
}

export function readSavedSolarEstimate() {
  const estimate = readStoredObject('solarsmart-saved-estimate')
  if (!estimate) return null

  const systemSizeKw = Number(estimate.systemSizeKw)
  const monthlyGeneration = Number(estimate.monthlyGeneration)
  const annualGeneration = Number(estimate.annualGeneration)
  const installationCost = Number(estimate.installationCost)
  if (
    !Number.isFinite(systemSizeKw) || systemSizeKw < 0
    || !Number.isFinite(monthlyGeneration) || monthlyGeneration < 0
    || !Number.isFinite(annualGeneration) || annualGeneration < 0
    || !Number.isFinite(installationCost) || installationCost < 0
  ) return null

  return {
    ...estimate,
    systemSizeKw,
    monthlyGeneration,
    annualGeneration,
    installationCost,
    monthlySavings: estimate.monthlySavings === null || estimate.monthlySavings === undefined
      ? null
      : Number.isFinite(Number(estimate.monthlySavings)) ? Number(estimate.monthlySavings) : null,
    annualSavings: estimate.annualSavings === null || estimate.annualSavings === undefined
      ? null
      : Number.isFinite(Number(estimate.annualSavings)) ? Number(estimate.annualSavings) : null,
    paybackYears: estimate.paybackYears === null || estimate.paybackYears === undefined
      ? null
      : Number.isFinite(Number(estimate.paybackYears)) ? Number(estimate.paybackYears) : null,
  }
}

export function createEnergyRecommendations(result) {
  const appliances = [...result.appliances].sort((a, b) => b.monthlyKwh - a.monthlyKwh)
  const total = result.monthlyConsumptionKwh
  const top = appliances[0]
  const share = total > 0 ? (top.monthlyKwh / total) * 100 : 0
  const recommendations = []

  if (total > 0) {
    recommendations.push(
      `${top.name} is your largest listed load at ${top.monthlyKwh.toFixed(1)} kWh per month (${share.toFixed(0)}% of the calculated total). Review its operating schedule and settings first.`,
    )
  }

  const longRunning = appliances.find((appliance) => appliance.hoursPerDay >= 8)
  if (longRunning) {
    recommendations.push(
      `${longRunning.name} is listed as running ${longRunning.hoursPerDay} hours per day. Check whether its schedule can be shortened or shifted without affecting comfort or essential use.`,
    )
  }

  const coolingLoad = appliances.find(({ name }) => /air conditioner|\bac\b|cooler/i.test(name))
  if (coolingLoad) {
    recommendations.push(
      `For ${coolingLoad.name}, compare a moderate thermostat setting, clean filters and sensible room sealing; confirm the manufacturer's guidance for your equipment.`,
    )
  }

  if (recommendations.length < 3) {
    recommendations.push('Check standby loads and switch off equipment when it is not needed; your appliance list may not include every household load.')
  }

  recommendations.push('Compare this estimate with a recent utility bill. Actual usage varies with occupancy, weather, appliance condition and billing periods.')
  return recommendations
}

export function createReportSolarEstimate(result, savedEstimate = null) {
  if (savedEstimate) {
    const annualSavings = savedEstimate.annualSavings
    return {
      systemSizeKw: savedEstimate.systemSizeKw,
      monthlyGeneration: savedEstimate.monthlyGeneration,
      annualGeneration: savedEstimate.annualGeneration,
      installationCost: savedEstimate.installationCost,
      annualSavings,
      paybackYears: annualSavings > 0 ? savedEstimate.installationCost / annualSavings : null,
      assumptions: 'Uses your saved advanced SolarSmart calculator estimate and its recorded assumptions.',
    }
  }

  const peakSunHours = 5
  const performanceRatio = 0.8
  const installationCostPerKw = 62000
  const selfConsumption = 0.7
  const systemSizeKw = result.monthlyConsumptionKwh / (30 * peakSunHours * performanceRatio)
  const monthlyGeneration = systemSizeKw * peakSunHours * 30 * performanceRatio
  const annualGeneration = monthlyGeneration * 12
  const installationCost = systemSizeKw * installationCostPerKw
  const annualSavings = Math.min(result.monthlyConsumptionKwh, monthlyGeneration * selfConsumption)
    * result.tariffPerKwh * 12

  return {
    systemSizeKw,
    monthlyGeneration,
    annualGeneration,
    installationCost,
    annualSavings,
    paybackYears: annualSavings > 0 ? installationCost / annualSavings : null,
    assumptions: 'Report-only estimate: 5 peak-sun hours/day, 0.80 performance ratio, 70% self-consumption and ₹62,000/kW installation cost. Not a site design or quotation.',
  }
}
