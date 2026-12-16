import { useMemo, useState } from 'react'
import { ArrowUpRight, Map, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import LocationCard from '../components/LocationCard'
import LocationComparison from '../components/LocationComparison'
import LocationSearch from '../components/LocationSearch'
import PageIntro from '../components/PageIntro'
import RooftopSuitability from '../components/RooftopSuitability'
import SolarPotential from '../components/SolarPotential'
import { locationData } from '../data/locationData'
import { useSolarLocation } from '../context/SolarLocationContext'

export default function LocationExplorer() {
  const { selectedLocation, selectLocation, selectManualLocation, updateSunlightHours } = useSolarLocation()
  const [directoryQuery, setDirectoryQuery] = useState('')
  const directoryLocations = useMemo(() => locationData.filter(({ city, state }) => (
    `${city} ${state}`.toLocaleLowerCase('en-IN').includes(directoryQuery.trim().toLocaleLowerCase('en-IN'))
  )), [directoryQuery])

  function chooseManualLocation(city, state) {
    const existing = locationData.find((location) => location.city.toLocaleLowerCase('en-IN') === city.toLocaleLowerCase('en-IN'))
    if (existing) {
      selectLocation(existing)
      return
    }
    selectManualLocation(city, state, 5)
  }

  return (
    <>
      <PageIntro
        eyebrow="LOCATION EXPLORER"
        title={<>Find your local<br className="desktop-break" /> solar potential.</>}
        description="Explore editable sample sunlight estimates for Indian cities. Choose a location to use it throughout your SolarSmart calculator."
        action="Use this location in calculator"
        to="/calculator"
      />
      <section className="container location-explorer-page section-block section-top">
        <LocationSearch
          onManualSelect={chooseManualLocation}
          onSelect={selectLocation}
          selectedLocation={selectedLocation}
        />

        <div className="location-overview">
          <LocationCard location={selectedLocation} />
          <SolarPotential location={selectedLocation} onSunlightChange={updateSunlightHours} />
        </div>

        <div className="location-calculator-link">
          <div><span className="eyebrow">KEEP PLANNING</span><strong>Use {selectedLocation.city}'s {Number(selectedLocation.peakSunHours).toFixed(1)} hour assumption in your estimate.</strong></div>
          <Link className="button" to="/calculator">Open solar calculator <ArrowUpRight size={15} /></Link>
        </div>

        <div className="location-tools-grid">
          <RooftopSuitability />
        </div>

        <LocationComparison selectedLocation={selectedLocation} />

        <section className="location-directory" aria-labelledby="location-directory-title">
          <div className="location-directory-heading">
            <span className="location-section-icon"><Map size={18} /></span>
            <div><span className="eyebrow">LOCATION DIRECTORY</span><h2 id="location-directory-title">Browse sample locations.</h2></div>
          </div>
          <div className="map-fallback-note">
            <MapPin size={17} />
            <p>An interactive map is not enabled in this project, and this sample dataset does not include verified coordinates. Use this city list instead—no placeholder map pins or live-weather claims.</p>
          </div>
          <label className="directory-search" htmlFor="directory-search">
            <span className="sr-only">Filter location directory</span>
            <input id="directory-search" onChange={(event) => setDirectoryQuery(event.target.value)} placeholder="Filter by city or state..." value={directoryQuery} />
          </label>
          {directoryLocations.length ? (
            <div className="location-directory-grid">
              {directoryLocations.map((location) => (
                <button
                  aria-pressed={selectedLocation.id === location.id}
                  className={selectedLocation.id === location.id ? 'is-selected' : ''}
                  key={location.id}
                  onClick={() => selectLocation(location)}
                  type="button"
                >
                  <span><MapPin size={15} /><strong>{location.city}</strong></span>
                  <small>{location.state} · {location.peakSunHours.toFixed(1)} sample hrs/day</small>
                </button>
              ))}
            </div>
          ) : (
            <div className="empty-state location-empty"><MapPin size={21} /><h2>No sample location matches</h2><p>Use the location search above to add a manual location and your own sunlight estimate.</p></div>
          )}
        </section>
      </section>
    </>
  )
}
