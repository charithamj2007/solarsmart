export const SOLAR_PERFORMANCE_FACTOR = 0.78
export const GRID_EMISSIONS_TONNES_PER_KWH = 0.00072
export const DEFAULT_CALCULATOR_PERFORMANCE_RATIO = 0.8
export const FLAT_ROOF_AREA_PER_KW = 100
export const SLOPED_ROOF_AREA_PER_KW = 110
export const BATTERY_DEPTH_OF_DISCHARGE = 0.8
export const BATTERY_EFFICIENCY = 0.9

const invalidEstimate = (errors) => ({
  valid: false,
  errors,
  dailyConsumption: 0,
  systemSizeKw: 0,
  monthlyGeneration: 0,
  annualGeneration: 0,
  currentMonthlyBill: 0,
  monthlySavings: null,
  annualSavings: null,
  installationCost: 0,
  paybackYears: null,
  selfConsumedKwh: 0,
  exportedKwh: 0,
  exportCredit: 0,
  gridBillAfterSolar: null,
  requiredRoofArea: 0,
  rooftopStatus: 'Unavailable',
  batteryCapacityKwh: null,
})

export function calculateAdvancedSolarEstimate(inputs, peakSunHours) {
  const numeric = Object.fromEntries(
    Object.entries(inputs).map(([key, value]) => [key, value === '' ? Number.NaN : Number(value)]),
  )
  const sunlight = Number(peakSunHours)
  const errors = []
  const ranges = [
    ['monthlyConsumption', 0, 100000, 'Monthly electricity consumption must be between 0 and 100,000 kWh.'],
    ['monthlyBill', 0, 10000000, 'Monthly electricity bill must be between ₹0 and ₹10,000,000.'],
    ['tariff', 0.01, 1000, 'Electricity tariff must be greater than ₹0 and no more than ₹1,000 per unit.'],
    ['roofArea', 1, 100000, 'Available roof area must be between 1 and 100,000 sq. ft.'],
    ['performanceRatio', 0.1, 1, 'Performance ratio must be between 0.1 and 1.0.'],
    ['installationCostPerKw', 0, 10000000, 'Installation cost must be between ₹0 and ₹10,000,000 per kW.'],
    ['panelWattage', 100, 1000, 'Panel rating must be between 100 and 1,000 watts.'],
  ]
  if (inputs.systemType === 'on-grid') {
    ranges.push(
      ['selfConsumption', 0, 100, 'Self-consumption must be between 0% and 100%.'],
      ['exportCreditPerKwh', 0, 1000, 'Export credit must be between ₹0 and ₹1,000 per kWh.'],
    )
  } else {
    ranges.push(
      ['essentialLoad', 0, 100, 'Essential load must be between 0% and 100%.'],
      ['backupHours', 1, 72, 'Backup duration must be between 1 and 72 hours.'],
    )
  }

  ranges.forEach(([key, min, max, message]) => {
    if (!Number.isFinite(numeric[key]) || numeric[key] < min || numeric[key] > max) errors.push(message)
  })
  if (!Number.isFinite(sunlight) || sunlight < 1 || sunlight > 8) {
    errors.push('Peak sun hours must be between 1 and 8 hours per day.')
  }
  if (!['Flat', 'Sloped'].includes(inputs.roofType)) errors.push('Choose a valid roof type.')
  if (!['Low', 'Medium', 'High'].includes(inputs.shading)) errors.push('Choose a valid shading condition.')
  if (!['on-grid', 'off-grid'].includes(inputs.systemType)) errors.push('Choose an on-grid or off-grid system.')
  if (errors.length) return invalidEstimate(errors)

  const dailyConsumption = numeric.monthlyConsumption / 30
  const systemSizeKw = dailyConsumption / (sunlight * numeric.performanceRatio)
  const monthlyGeneration = systemSizeKw * sunlight * 30 * numeric.performanceRatio
  const annualGeneration = monthlyGeneration * 12
  const currentMonthlyBill = numeric.monthlyConsumption * numeric.tariff
  const installationCost = systemSizeKw * numeric.installationCostPerKw
  const panelCount = systemSizeKw === 0 ? 0 : Math.ceil(systemSizeKw * 1000 / numeric.panelWattage)
  const roofAreaPerKw = inputs.roofType === 'Sloped' ? SLOPED_ROOF_AREA_PER_KW : FLAT_ROOF_AREA_PER_KW
  const requiredRoofArea = systemSizeKw * roofAreaPerKw
  const rooftopStatus = systemSizeKw === 0
    ? 'No system needed for current usage'
    : numeric.roofArea >= requiredRoofArea
      ? 'Suitable'
      : numeric.roofArea >= requiredRoofArea * 0.7
        ? 'Limited'
        : 'Insufficient'
  const selfConsumedKwh = Math.min(
    numeric.monthlyConsumption,
    monthlyGeneration * numeric.selfConsumption / 100,
  )
  const exportedKwh = Math.max(0, monthlyGeneration - selfConsumedKwh)
  const monthlySavings = inputs.systemType === 'on-grid'
    ? Math.min(currentMonthlyBill, selfConsumedKwh * numeric.tariff + exportedKwh * numeric.exportCreditPerKwh)
    : null
  const annualSavings = monthlySavings === null ? null : monthlySavings * 12
  const gridBillAfterSolar = monthlySavings === null ? null : Math.max(0, currentMonthlyBill - monthlySavings)
  const paybackYears = annualSavings > 0 ? installationCost / annualSavings : null
  const batteryCapacityKwh = inputs.systemType === 'off-grid'
    ? dailyConsumption * numeric.essentialLoad / 100 * (numeric.backupHours / 24)
      / (BATTERY_DEPTH_OF_DISCHARGE * BATTERY_EFFICIENCY)
    : null

  return {
    valid: true,
    errors: [],
    dailyConsumption,
    systemSizeKw,
    panelCount,
    panelWattage: numeric.panelWattage,
    monthlyGeneration,
    annualGeneration,
    currentMonthlyBill,
    monthlySavings,
    annualSavings,
    installationCost,
    paybackYears,
    selfConsumedKwh,
    exportedKwh: inputs.systemType === 'on-grid' ? exportedKwh : 0,
    exportCredit: inputs.systemType === 'on-grid' ? exportedKwh * numeric.exportCreditPerKwh : 0,
    gridBillAfterSolar,
    requiredRoofArea,
    rooftopStatus,
    batteryCapacityKwh,
  }
}

export function estimateAnnualGeneration(systemSizeKw, peakSunHours) {
  const systemSize = Math.max(0, Number(systemSizeKw) || 0)
  const sunlight = Math.max(0, Number(peakSunHours) || 0)
  return Math.round(systemSize * sunlight * 30 * 12 * SOLAR_PERFORMANCE_FACTOR)
}
