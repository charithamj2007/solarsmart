import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageIntro from '../components/PageIntro'
import RooftopSuitability from '../components/RooftopSuitability'
import '../styles/energy-modules.css'

export default function RooftopChecker() {
  return (
    <>
      <PageIntro
        eyebrow="SOLAR ROOFTOP SUITABILITY CHECKER"
        title={<>See what your roof<br className="desktop-break" /> could accommodate.</>}
        description="Estimate indicative solar capacity from available roof area and simple shading/layout assumptions."
        action="Plan a solar system"
        to="/calculator"
      />
      <section className="container energy-module-layout section-block section-top">
        <div className="energy-module-card">
          <RooftopSuitability />
          <p className="energy-module-note">
            Capacity is limited by both usable roof area (an indicative 5.5 m² per kW) and consumption-based sizing using the selected location's sample sunshine value. This is a planning estimate only; setbacks, roof strength, orientation, equipment and local approvals need a professional site assessment.
          </p>
          <Link className="text-link" to="/calculator">Continue to the advanced solar calculator <ArrowUpRight size={15} /></Link>
        </div>
      </section>
    </>
  )
}
