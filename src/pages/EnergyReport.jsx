import { useState } from 'react'
import { jsPDF } from 'jspdf'
import { ArrowUpRight, Download, FileText } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageIntro from '../components/PageIntro'
import {
  createEnergyRecommendations,
  createReportSolarEstimate,
  ELECTRICITY_EMISSION_FACTOR_KG_PER_KWH,
  readElectricityResult,
  readSavedSolarEstimate,
} from '../utils/energyModules'
import '../styles/energy-modules.css'

const money = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
const decimal = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 })

function downloadEnergyReport(result, solarEstimate, savedSolarEstimate) {
  const document = new jsPDF()
  const margin = 15
  const pageBottom = 280
  let y = 18

  function writeText(text, { heading = false, size = 10, gap = 4 } = {}) {
    document.setFont('helvetica', heading ? 'bold' : 'normal')
    document.setFontSize(size)
    const lines = document.splitTextToSize(String(text), 180)
    const lineHeight = size * 0.45
    if (y + lines.length * lineHeight > pageBottom) {
      document.addPage()
      y = 18
    }
    document.text(lines, margin, y)
    y += lines.length * lineHeight + gap
  }

  writeText('SolarSmart Energy Report', { heading: true, size: 20, gap: 5 })
  writeText(`Generated ${new Date().toLocaleString('en-IN')}`, { size: 9, gap: 7 })

  writeText('Electricity consumption', { heading: true, size: 14 })
  writeText(`Daily electricity consumption: ${decimal.format(result.dailyConsumptionKwh)} kWh`)
  writeText(`Monthly electricity consumption: ${decimal.format(result.monthlyConsumptionKwh)} kWh`)
  writeText(`Tariff used: INR ${decimal.format(result.tariffPerKwh)} per kWh`)
  writeText(`Estimated monthly bill: INR ${money.format(Math.round(result.monthlyBill))}`)
  writeText(`Appliances included: ${result.appliances.length}`, { gap: 6 })

  writeText('Appliance details', { heading: true, size: 14 })
  result.appliances.forEach((appliance) => {
    writeText(
      `${appliance.name}: ${appliance.quantity} x ${appliance.wattage} W, ${appliance.hoursPerDay} hours/day, ${appliance.daysPerMonth} days/month - ${decimal.format(appliance.monthlyKwh)} kWh/month`,
      { size: 9, gap: 3 },
    )
  })

  writeText('Solar planning estimate', { heading: true, size: 14, gap: 5 })
  writeText(`Estimated system capacity: ${decimal.format(solarEstimate.systemSizeKw)} kW`)
  writeText(`Estimated solar generation: ${decimal.format(solarEstimate.monthlyGeneration)} kWh/month; ${decimal.format(solarEstimate.annualGeneration)} kWh/year`)
  writeText(`Estimated installation cost: INR ${money.format(Math.round(solarEstimate.installationCost))}`)
  writeText(`Estimated annual bill savings: ${solarEstimate.annualSavings === null ? 'Not available' : `INR ${money.format(Math.round(solarEstimate.annualSavings))}`}`)
  writeText(`Simple payback period: ${solarEstimate.paybackYears === null ? 'Not available' : `${decimal.format(solarEstimate.paybackYears)} years`}`)
  writeText(solarEstimate.assumptions, { size: 9, gap: 7 })
  if (savedSolarEstimate && savedSolarEstimate.systemType === 'off-grid') {
    writeText('Saved estimate is an off-grid system; bill savings and payback are not represented as ordinary grid-bill savings.', { size: 9, gap: 7 })
  }

  const annualEmissionsKg = result.monthlyConsumptionKwh * 12 * ELECTRICITY_EMISSION_FACTOR_KG_PER_KWH
  writeText('Carbon estimate', { heading: true, size: 14 })
  writeText(`Estimated annual electricity emissions: ${decimal.format(annualEmissionsKg / 1000)} tonnes CO2e`)
  writeText(`Emission factor assumption: ${ELECTRICITY_EMISSION_FACTOR_KG_PER_KWH.toFixed(2)} kg CO2e/kWh (0.00072 tonnes/kWh).`, { size: 9, gap: 7 })

  writeText('Personalized energy-saving recommendations', { heading: true, size: 14 })
  createEnergyRecommendations(result).forEach((recommendation, index) => {
    writeText(`${index + 1}. ${recommendation}`, { size: 9, gap: 4 })
  })

  writeText('Important: All values are estimates based on entered usage and stated assumptions, not a quotation, engineering assessment or live utility/hardware data.', {
    size: 9,
    gap: 2,
  })
  document.save('solarsmart-energy-report.pdf')
}

export default function EnergyReport() {
  const [result] = useState(readElectricityResult)
  const [savedSolarEstimate] = useState(readSavedSolarEstimate)
  const [downloadError, setDownloadError] = useState('')
  const solarEstimate = result ? createReportSolarEstimate(result, savedSolarEstimate) : null
  const recommendations = result ? createEnergyRecommendations(result) : []

  function handleDownload() {
    if (!result || !solarEstimate) return
    setDownloadError('')
    try {
      downloadEnergyReport(result, solarEstimate, savedSolarEstimate)
    } catch (error) {
      console.error('Unable to generate the SolarSmart energy report.', error)
      setDownloadError('The PDF could not be generated. Please try again or use the browser print option.')
    }
  }

  return (
    <>
      <PageIntro
        eyebrow="DOWNLOADABLE ENERGY REPORT"
        title={<>Your energy details,<br className="desktop-break" /> together in one report.</>}
        description="Generate a PDF with your electricity use, appliance breakdown, solar estimate, carbon estimate and tailored recommendations."
        action="Open electricity calculator"
        to="/electricity-calculator"
      />
      <section className="container energy-module-layout section-block section-top">
        {!result ? (
          <div className="energy-module-card energy-module-empty">
            <span className="energy-module-icon"><FileText size={20} /></span>
            <span className="eyebrow">CALCULATE ELECTRICITY USE FIRST</span>
            <h2>Your report will use your own appliance details.</h2>
            <p>Save a valid result in the Electricity Calculator to include its consumption and appliance breakdown in a downloadable report.</p>
            <Link className="button" to="/electricity-calculator">Calculate electricity use <ArrowUpRight size={16} /></Link>
          </div>
        ) : (
          <div className="energy-module-card report-preview">
            <div className="energy-module-heading">
              <span className="energy-module-icon"><FileText size={20} /></span>
              <div><span className="eyebrow">REPORT PREVIEW</span><h2>Ready to download.</h2></div>
            </div>
            <div className="report-preview-grid">
              <div><span>Monthly consumption</span><strong>{decimal.format(result.monthlyConsumptionKwh)} kWh</strong></div>
              <div><span>Appliances</span><strong>{result.appliances.length}</strong></div>
              <div><span>Solar capacity estimate</span><strong>{decimal.format(solarEstimate.systemSizeKw)} kW</strong></div>
              <div><span>Annual solar generation</span><strong>{decimal.format(solarEstimate.annualGeneration)} kWh</strong></div>
            </div>
            <h3>Included recommendations</h3>
            <ul className="report-recommendations">
              {recommendations.slice(0, 3).map((recommendation) => <li key={recommendation}>{recommendation}</li>)}
            </ul>
            <p className="energy-module-note">{solarEstimate.assumptions}</p>
            <button className="button" onClick={handleDownload} type="button"><Download size={16} /> Download PDF report</button>
            {downloadError && <p className="energy-field-error" role="alert">{downloadError}</p>}
            <p className="energy-module-note">The PDF is generated in your browser. It contains only your saved calculator inputs and the assumptions listed in the report.</p>
          </div>
        )}
      </section>
    </>
  )
}
