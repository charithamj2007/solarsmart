export const locationData = [
  {
    id: 'bengaluru-karnataka',
    city: 'Bengaluru',
    state: 'Karnataka',
    peakSunHours: 5.1,
    suitability: 'Good',
    potentialScore: 78,
    solarNote: 'A useful starting estimate for a city with a pronounced dry season and a rainy monsoon period.',
  },
  {
    id: 'tumakuru-karnataka',
    city: 'Tumakuru',
    state: 'Karnataka',
    peakSunHours: 5.3,
    suitability: 'Good',
    potentialScore: 81,
    solarNote: 'A sample planning value for comparison; local weather and roof conditions change actual output.',
  },
  {
    id: 'mysuru-karnataka',
    city: 'Mysuru',
    state: 'Karnataka',
    peakSunHours: 5.2,
    suitability: 'Good',
    potentialScore: 80,
    solarNote: 'A sample planning value for comparison; local weather and roof conditions change actual output.',
  },
  {
    id: 'chennai-tamil-nadu',
    city: 'Chennai',
    state: 'Tamil Nadu',
    peakSunHours: 5.2,
    suitability: 'Good',
    potentialScore: 80,
    solarNote: 'A sample planning value for comparison; local weather and roof conditions change actual output.',
  },
  {
    id: 'hyderabad-telangana',
    city: 'Hyderabad',
    state: 'Telangana',
    peakSunHours: 5.5,
    suitability: 'High',
    potentialScore: 85,
    solarNote: 'A sample planning value for comparison; seasonal cloud, shade and roof orientation still matter.',
  },
  {
    id: 'mumbai-maharashtra',
    city: 'Mumbai',
    state: 'Maharashtra',
    peakSunHours: 4.8,
    suitability: 'Moderate',
    potentialScore: 74,
    solarNote: 'The sample estimate reflects a broad planning assumption, not live local weather observations.',
  },
  {
    id: 'delhi-delhi',
    city: 'Delhi',
    state: 'Delhi',
    peakSunHours: 4.9,
    suitability: 'Moderate',
    potentialScore: 75,
    solarNote: 'The sample estimate reflects a broad planning assumption, not live local weather observations.',
  },
  {
    id: 'pune-maharashtra',
    city: 'Pune',
    state: 'Maharashtra',
    peakSunHours: 5.3,
    suitability: 'Good',
    potentialScore: 81,
    solarNote: 'A sample planning value for comparison; local weather and roof conditions change actual output.',
  },
  {
    id: 'jaipur-rajasthan',
    city: 'Jaipur',
    state: 'Rajasthan',
    peakSunHours: 5.7,
    suitability: 'High',
    potentialScore: 88,
    solarNote: 'A sample planning value for comparison; site-specific assessment is still needed for a reliable estimate.',
  },
  {
    id: 'ahmedabad-gujarat',
    city: 'Ahmedabad',
    state: 'Gujarat',
    peakSunHours: 5.6,
    suitability: 'High',
    potentialScore: 86,
    solarNote: 'A sample planning value for comparison; site-specific assessment is still needed for a reliable estimate.',
  },
  {
    id: 'kolkata-west-bengal',
    city: 'Kolkata',
    state: 'West Bengal',
    peakSunHours: 4.6,
    suitability: 'Moderate',
    potentialScore: 71,
    solarNote: 'The sample estimate reflects a broad planning assumption, not live local weather observations.',
  },
  {
    id: 'kochi-kerala',
    city: 'Kochi',
    state: 'Kerala',
    peakSunHours: 4.5,
    suitability: 'Moderate',
    potentialScore: 69,
    solarNote: 'The sample estimate reflects a broad planning assumption, not live local weather observations.',
  },
]

export const POPULAR_CITY_IDS = [
  'bengaluru-karnataka',
  'tumakuru-karnataka',
  'mysuru-karnataka',
  'chennai-tamil-nadu',
  'hyderabad-telangana',
  'mumbai-maharashtra',
  'delhi-delhi',
  'pune-maharashtra',
  'jaipur-rajasthan',
]

export const INDIAN_STATES = [...new Set(locationData.map(({ state }) => state))]
  .sort((left, right) => left.localeCompare(right))

export function getSuitability(hours) {
  if (hours >= 5.5) return 'High'
  if (hours >= 5) return 'Good'
  return 'Moderate'
}

export function getPotentialScore(hours) {
  return Math.max(0, Math.min(100, Math.round((hours / 6.5) * 100)))
}

export function createManualLocation(city, state, peakSunHours = 5) {
  const cleanCity = city.trim()
  const cleanState = state.trim() || 'Unspecified state'
  const hours = Math.max(1, Math.min(8, Number(peakSunHours) || 5))

  return {
    id: `manual-${cleanCity.toLocaleLowerCase('en-IN').replace(/[^a-z0-9]+/g, '-')}`,
    city: cleanCity,
    state: cleanState,
    peakSunHours: hours,
    suitability: 'User estimate',
    potentialScore: getPotentialScore(hours),
    solarNote: 'You entered this location manually. The sunlight-hours value is an editable planning assumption.',
    sourceLabel: 'User-entered planning assumption',
    isCustom: true,
  }
}
