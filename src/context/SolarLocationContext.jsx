import { createContext, useCallback, useContext, useMemo } from 'react'
import useLocalStorage from '../hooks/useLocalStorage'
import { createManualLocation, getPotentialScore, getSuitability, locationData } from '../data/locationData'

const defaultLocation = locationData.find(({ city }) => city === 'Bengaluru') || locationData[0]
const LocationContext = createContext(null)

function isValidLocation(location) {
  return Boolean(
    location
    && typeof location.city === 'string'
    && typeof location.state === 'string'
    && Number.isFinite(Number(location.peakSunHours))
    && Number(location.peakSunHours) >= 1
    && Number(location.peakSunHours) <= 8,
  )
}

export function SolarLocationProvider({ children }) {
  const [storedLocation, setStoredLocation] = useLocalStorage('solarsmart-selected-location', defaultLocation)
  const selectedLocation = isValidLocation(storedLocation) ? storedLocation : defaultLocation

  const selectLocation = useCallback((location) => {
    if (isValidLocation(location)) {
      setStoredLocation({
        ...location,
        peakSunHours: Number(location.peakSunHours),
      })
    }
  }, [setStoredLocation])

  const selectManualLocation = useCallback((city, state, peakSunHours) => {
    const manualLocation = createManualLocation(city, state, peakSunHours)
    setStoredLocation(manualLocation)
    return manualLocation
  }, [setStoredLocation])

  const updateSunlightHours = useCallback((value) => {
    const hours = Number(value)
    if (!Number.isFinite(hours) || hours < 1 || hours > 8) return
    setStoredLocation((current) => {
      const location = isValidLocation(current) ? current : defaultLocation
      return {
        ...location,
        peakSunHours: hours,
        suitability: location.isCustom ? 'User estimate' : getSuitability(hours),
        potentialScore: getPotentialScore(hours),
        sourceLabel: location.isCustom
          ? 'User-entered planning assumption'
          : 'User-adjusted planning assumption',
      }
    })
  }, [setStoredLocation])

  const value = useMemo(() => ({
    selectedLocation,
    selectLocation,
    selectManualLocation,
    updateSunlightHours,
  }), [selectedLocation, selectLocation, selectManualLocation, updateSunlightHours])

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>
}

export function useSolarLocation() {
  const context = useContext(LocationContext)
  if (!context) throw new Error('useSolarLocation must be used within SolarLocationProvider')
  return context
}
