import { locationData } from './locationData'

export const solarTopics = [
  {
    title: 'How rooftop solar works',
    category: 'Solar basics',
    description: 'Panels turn sunlight into direct-current electricity. An inverter makes it usable at home, while the grid can support you when the sun is not shining.',
    to: '/awareness',
  },
  {
    title: 'Understand your solar estimate',
    category: 'Planning',
    description: 'Your monthly bill, roof area and local sunlight help estimate an appropriately sized system. A site visit is needed for a reliable quotation.',
    to: '/calculator',
  },
  {
    title: 'Explore residential support',
    category: 'Schemes',
    description: 'Browse official government portals and check current eligibility, application steps and subsidy availability for your location.',
    to: '/schemes',
  },
  {
    title: 'Choose a qualified installer',
    category: 'Getting started',
    description: 'Compare credentials, warranties, equipment specifications and itemized quotes before choosing an installation partner.',
    to: '/services',
  },
]

export const cityData = locationData.map((location) => ({
  ...location,
  sunlight: location.peakSunHours,
  potential: location.suitability,
  color: location.peakSunHours >= 5.5 ? 'sun' : location.peakSunHours >= 5 ? 'leaf' : 'blue',
}))

export const monthlyGeneration = [
  { month: 'Jan', generation: 268 },
  { month: 'Feb', generation: 292 },
  { month: 'Mar', generation: 336 },
  { month: 'Apr', generation: 354 },
  { month: 'May', generation: 362 },
  { month: 'Jun', generation: 316 },
  { month: 'Jul', generation: 286 },
  { month: 'Aug', generation: 294 },
  { month: 'Sep', generation: 306 },
  { month: 'Oct', generation: 318 },
  { month: 'Nov', generation: 292 },
  { month: 'Dec', generation: 274 },
]

export const awarenessTopics = [
  {
    number: '01',
    title: 'Start with your electricity bill',
    description: 'Look at a full year of usage if possible. Seasonal patterns help you size a system that fits the way your household actually uses power.',
    iconName: 'receipt',
  },
  {
    number: '02',
    title: 'Check the roof, not just the map',
    description: 'Shade, orientation, usable area and roof condition all affect system design. A professional site assessment turns a broad estimate into a real plan.',
    iconName: 'roof',
  },
  {
    number: '03',
    title: 'Compare the complete offer',
    description: 'Ask for an itemized quote that names panel and inverter models, warranties, installation scope, approvals, and expected generation.',
    iconName: 'compare',
  },
]

export const schemeLinks = [
  {
    name: 'PM Surya Ghar: Muft Bijli Yojana',
    category: 'Residential rooftop solar',
    description: 'Explore the official national portal for scheme guidelines, eligibility, registered vendors and application updates.',
    href: 'https://pmsuryaghar.gov.in/',
    action: 'Visit official portal',
  },
  {
    name: 'Ministry of New and Renewable Energy',
    category: 'National guidance',
    description: 'Find official renewable-energy policies, programme information and public notices from the Government of India.',
    href: 'https://mnre.gov.in/',
    action: 'Explore MNRE',
  },
  {
    name: 'PM-KUSUM',
    category: 'Agriculture and solar',
    description: 'Review programme information for farmers and agricultural solarisation on the official ministry portal.',
    href: 'https://pmkusum.mnre.gov.in/',
    action: 'Explore PM-KUSUM',
  },
]

export const serviceTypes = [
  {
    title: 'Rooftop solar installer',
    description: 'Design, approvals, installation and commissioning for homes and small businesses.',
    tags: ['Site survey', 'Grid connection', 'Installation'],
  },
  {
    title: 'Solar maintenance',
    description: 'Keep panels and equipment working well with routine inspections and servicing.',
    tags: ['Panel cleaning', 'System check', 'Repairs'],
  },
  {
    title: 'Energy consultation',
    description: 'Get an independent review of your energy needs, proposals and system sizing.',
    tags: ['Bill review', 'System design', 'Quote review'],
  },
]

export const solarPanelTypes = [
  {
    slug: 'monocrystalline',
    title: 'Monocrystalline solar panels',
    description: 'A widely used crystalline-silicon panel type. Compare the module specification, warranty, roof fit and installed-system design rather than choosing by label alone.',
  },
  {
    slug: 'polycrystalline',
    title: 'Polycrystalline solar panels',
    description: 'Another crystalline-silicon panel design. Its suitability depends on the specific product, available roof area, site conditions and the complete system proposal.',
  },
  {
    slug: 'thin-film',
    title: 'Thin-film solar panels',
    description: 'A different approach to making photovoltaic modules, used in selected applications. Check the product datasheet and ask an installer whether it suits your roof.',
  },
]

export const solarFaqs = [
  {
    question: 'How does rooftop solar work?',
    answer: 'Solar panels convert sunlight into direct-current electricity. An inverter converts it into electricity your home can use; your grid connection can supply power when your solar system is not generating enough.',
    keywords: 'panels sunlight inverter electricity grid rooftop',
  },
  {
    question: 'What affects solar panel generation?',
    answer: 'Local sunlight, season, shading, roof direction, system design and equipment all influence generation. A site assessment helps account for conditions that a quick online estimate cannot see.',
    keywords: 'generation sunlight shade shading roof orientation site assessment',
  },
  {
    question: 'How much does solar installation cost?',
    answer: 'There is no single site-specific price in this estimate. SolarSmart shows an illustrative planning figure; equipment, roof work, location and approvals affect an actual itemized installation quote.',
    keywords: 'installation price costs budget estimate quote',
  },
  {
    question: 'How should I maintain rooftop solar panels?',
    answer: 'Maintenance needs depend on the site and equipment. Ask your installer about safe cleaning, system monitoring, inspection guidance and the support covered by your warranty.',
    keywords: 'maintenance cleaning monitoring inspection service',
  },
]

export const solarHowItWorks = [
  {
    step: '01',
    title: 'Sunlight reaches the panels',
    description: 'Photovoltaic cells in each module absorb light and create direct-current (DC) electricity.',
    iconName: 'sun',
  },
  {
    step: '02',
    title: 'An inverter converts the power',
    description: 'The inverter changes DC electricity into alternating-current (AC) electricity used by common household appliances.',
    iconName: 'activity',
  },
  {
    step: '03',
    title: 'Your home uses solar first',
    description: 'Solar electricity can serve active household loads. The grid or a battery may support energy needs when generation is lower.',
    iconName: 'home',
  },
  {
    step: '04',
    title: 'Manage extra or stored energy',
    description: 'Depending on the system and local approvals, excess power may be exported to the grid or stored in batteries.',
    iconName: 'battery',
  },
]

export const solarSystemTypes = [
  {
    title: 'On-grid',
    description: 'Connected to the utility grid. It can reduce grid imports while solar is available; export credit and outage behavior depend on local rules and system protection.',
    bestFor: 'Homes with a reliable grid connection',
    iconName: 'grid',
  },
  {
    title: 'Off-grid',
    description: 'Operates independently of the utility grid and needs batteries for energy after sunlight hours. Storage, backup duration and loads need careful design.',
    bestFor: 'Sites without a dependable grid connection',
    iconName: 'battery',
  },
  {
    title: 'Hybrid',
    description: 'Combines a grid connection with battery storage. The inverter, battery controls and utility permissions determine how backup and export operate.',
    bestFor: 'Homes seeking grid connection and backup',
    iconName: 'hybrid',
  },
]

export const solarBenefits = [
  {
    title: 'Make use of your rooftop',
    description: 'A well-designed system can generate electricity close to where it is used, subject to roof and site suitability.',
    iconName: 'roof',
  },
  {
    title: 'Understand energy costs',
    description: 'Self-consumed solar may reduce grid electricity purchases. Actual bill impact depends on your tariff, usage timing and utility policy.',
    iconName: 'savings',
  },
  {
    title: 'Support cleaner electricity',
    description: 'Solar generation can reduce reliance on grid electricity during sunny hours. The overall environmental impact depends on the full system lifecycle and local grid mix.',
    iconName: 'leaf',
  },
]

export const householdSolarTips = [
  'Run flexible appliances such as washing machines during sunny hours when practical.',
  'Check shade from trees, vents and nearby buildings at different times of day.',
  'Track generation and household use so you can shift flexible loads to solar hours.',
  'Follow the installer’s safe cleaning and maintenance guidance; do not climb or handle electrical equipment yourself.',
]

export const farmerSolarTips = [
  'Match pump capacity and operating schedules to actual water needs and the available solar system.',
  'Use efficient pumps and irrigation practices to reduce avoidable energy and water demand.',
  'Plan for seasonal water requirements, cloudy periods and any backup power needs.',
  'Confirm equipment warranties, service access and current programme details with the relevant official source.',
]

export const solarFacts = [
  {
    title: 'Sunlight is the input',
    description: 'Photovoltaic panels make electricity from light; direct, cloud-free sunshine is not a requirement, though output varies with conditions.',
  },
  {
    title: 'The inverter is essential',
    description: 'Most household appliances use AC electricity, so a solar inverter converts the panels’ DC output into usable AC power.',
  },
  {
    title: 'Storage changes the design',
    description: 'Batteries can make energy available later, but their capacity, usable depth and power rating need to match the loads and backup goal.',
  },
]

export const renewableEnergyNote = 'Renewable energy sources replenish naturally, but every energy system has material, land and end-of-life impacts. Improving efficiency, using clean electricity thoughtfully and planning for responsible installation and recycling all contribute to environmental protection.'
