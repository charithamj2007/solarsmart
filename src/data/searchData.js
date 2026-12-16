import {
  awarenessTopics, cityData, schemeLinks, serviceTypes, solarFaqs,
  solarPanelTypes, solarTopics,
} from './solarData'

export const SEARCH_CATEGORIES = [
  'All',
  'Solar Information',
  'Locations',
  'Government Schemes',
  'Services',
  'Calculator',
]

export const POPULAR_SEARCHES = [
  'solar panel types',
  'solar installation costs',
  'PM Surya Ghar',
  'Bengaluru',
  'solar calculator',
]

const solarInformation = [
  ...solarPanelTypes.map((panel) => ({
    id: `panel-${panel.slug}`,
    title: panel.title,
    description: panel.description,
    category: 'Solar Information',
    icon: 'panels',
    keywords: `${panel.title} solar panel type photovoltaic modules`,
    href: `/awareness#solar-panel-types`,
  })),
  {
    id: 'solar-installation-costs',
    title: 'Solar installation costs',
    description: 'The calculator uses an illustrative ₹62,000 per kW planning assumption. Actual prices vary by equipment, roof, location and approvals; request an itemized site-specific quote.',
    category: 'Calculator',
    icon: 'calculator',
    keywords: 'solar installation cost price system budget rupees estimate quote',
    href: '/calculator#solar-installation-costs',
  },
  {
    id: 'solar-benefits',
    title: 'Benefits of solar energy',
    description: 'Explore how rooftop solar may help offset grid electricity use, support cleaner energy and inform your household energy choices.',
    category: 'Solar Information',
    icon: 'leaf',
    keywords: 'solar energy benefits savings clean renewable environment rooftop',
    href: '/#solar-benefits',
  },
  {
    id: 'solar-maintenance',
    title: 'Solar panel maintenance',
    description: 'Learn about panel cleaning, routine system checks and the service questions to ask an installer.',
    category: 'Services',
    icon: 'wrench',
    keywords: 'solar panel maintenance cleaning inspection inverter service repairs',
    href: '/services',
  },
  ...solarFaqs.map((faq, index) => ({
    id: `solar-faq-${index + 1}`,
    title: faq.question,
    description: faq.answer,
    category: 'Solar Information',
    icon: 'help',
    keywords: `solar FAQ frequently asked question ${faq.keywords}`,
    href: `/awareness#solar-faq`,
  })),
]

export const searchDocuments = [
  {
    id: 'solar-calculator',
    title: 'Solar calculator',
    description: 'Estimate a starting system size, potential annual savings, generation and indicative cost from your monthly bill, roof area and nearest city.',
    category: 'Calculator',
    icon: 'calculator',
    keywords: 'solar energy calculator estimate monthly bill needs rooftop kWh',
    href: '/calculator',
  },
  ...solarTopics.map((topic, index) => ({
    id: `solar-topic-${index + 1}`,
    title: topic.title,
    description: topic.description,
    category: topic.to === '/calculator'
      ? 'Calculator'
      : topic.to === '/schemes'
        ? 'Government Schemes'
        : topic.to === '/services'
          ? 'Services'
          : 'Solar Information',
    icon: topic.to === '/calculator' ? 'calculator' : 'sun',
    keywords: `${topic.category} solar ${topic.title}`,
    href: topic.to,
  })),
  ...awarenessTopics.map((topic) => ({
    id: `awareness-${topic.number}`,
    title: topic.title,
    description: topic.description,
    category: 'Solar Information',
    icon: 'book',
    keywords: `solar awareness guide ${topic.title}`,
    href: '/awareness',
  })),
  ...solarInformation,
  ...cityData.map((city) => ({
    id: `location-${city.city.toLowerCase()}`,
    title: `${city.city}, ${city.state} solar potential`,
    description: `SolarSmart's illustrative location snapshot lists ${city.sunlight} peak sun hours per day for ${city.city}. Local weather, shading and roof conditions affect actual generation.`,
    category: 'Locations',
    icon: 'map',
    keywords: `${city.city} ${city.state} solar city location sunlight peak sun hours`,
    href: `/calculator?city=${encodeURIComponent(city.city)}`,
  })),
  ...schemeLinks.map((scheme, index) => ({
    id: `scheme-${index + 1}`,
    title: scheme.name,
    description: scheme.description,
    category: 'Government Schemes',
    icon: 'government',
    keywords: `${scheme.category} government scheme subsidy solar ${scheme.name}`,
    href: '/schemes',
  })),
  ...serviceTypes.map((service, index) => ({
    id: `service-${index + 1}`,
    title: service.title,
    description: service.description,
    category: 'Services',
    icon: 'wrench',
    keywords: `${service.title} solar service ${service.tags.join(' ')}`,
    href: '/services',
  })),
]
