import { getDeckChrome, getDepthProfile, getLanguageConfig } from './languageService.js';
import { cleanSentence } from './researchService.js';
import { formatSlideHeading } from './slideLayoutService.js';

/**
 * Curated, deeply informative subject-matter decks (not outlines) used:
 * 1) Directly in Demo Mode / offline environments
 * 2) As concrete exemplar domains including English, Hindi, and Spanish decks
 * 3) Combined dynamically with live Wikipedia research + additionalInfo + depth controls
 */

const CURATED_DECKS = {
  sunlight_en: {
    match: ['sunlight', 'sunshine', 'solar radiation', 'sun light'],
    lang: 'English',
    title: 'The Importance of Sunlight: Energy Source of Earth',
    subtitle: 'How Solar Radiation Sustains Plants, Animals, Humans & Climate Balance',
    slides: [
      {
        title: 'The Importance of Sunlight',
        layout: 'cover',
        mainContent: '“Look deep into nature, and then you will understand everything better.” — Albert Einstein. Sunlight travels 150 million km in 8 minutes to power almost every ecosystem on Earth.',
        bulletPoints: [
          'Supplies over 99.9% of the thermal energy warming Earth’s atmosphere and oceans',
          'Drives photosynthesis—the foundation of every terrestrial and marine food web',
          'Regulates human Vitamin D synthesis, circadian sleep cycles, and mood',
        ],
        explanation: 'Every breath of oxygen, crop harvest, wind current, and raincloud traces its energy back to solar radiation.',
        example: 'Earth intercepts ~173,000 terawatts of incoming sunlight continuously—over 10,000× total global human power demand.',
        imageQuery: 'Golden morning sunlight rays forest nature landscape',
        speakerNotes: 'Open with the extraordinary scale of solar energy and explain why sunlight is the primary engine behind life, weather, and ecosystems.',
      },
      {
        title: 'Why Sunlight Is Essential for Plants, Animals & Humans',
        layout: 'text-image',
        mainContent: 'Sunlight sustains biological life across kingdoms—fueling plant growth, animal navigation, and human physiology simultaneously.',
        bulletPoints: [
          'Plants: Chlorophyll captures red and blue wavelengths to turn CO₂ and water into glucose and oxygen',
          'Humans: Moderate UVB light triggers Vitamin D production for strong bones, immunity, and serotonin',
          'Animals: Reptiles, insects, and birds rely on solar warmth for thermoregulation and seasonal migration',
          'Ecosystems: Marine phytoplankton absorb sunlight to generate roughly half of Earth’s oxygen supply',
        ],
        explanation: 'Without steady sunlight, atmospheric temperatures would plunge below freezing and food chains would collapse rapidly.',
        example: 'Natural daylight cues align the suprachiasmatic nucleus (body clock) in humans, improving sleep quality and alertness.',
        imageQuery: 'Green plants leaves glowing sunlight forest photosynthesis',
        speakerNotes: 'Highlight how plants, animals, and humans each depend on distinct wavelengths and daily rhythms of sunlight.',
      },
      {
        title: 'How Sunlight Powers Photosynthesis & Food Chains',
        layout: 'diagram',
        diagram: {
          diagramType: 'flow',
          title: 'From Solar Photons to Living Ecosystems',
          nodes: [
            { label: 'Solar Photons', detail: 'Visible light strikes plant leaves & ocean algae' },
            { label: 'Chlorophyll Capture', detail: 'Light reactions split water & release oxygen (O₂)' },
            { label: 'Glucose Synthesis', detail: 'Calvin cycle converts CO₂ into plant carbohydrates' },
            { label: 'Food Web Energy', detail: 'Herbivores & humans consume stored solar energy' },
          ],
        },
        mainContent: 'Photosynthesis converts electromagnetic light energy into chemical sugars that feed virtually all complex life.',
        bulletPoints: [
          'Chloroplasts transform solar energy at ~3%–6% peak efficiency in healthy green crops',
          'Atmospheric oxygen (21% of air) is a direct byproduct of billions of years of sunlight-driven photosynthesis',
          'Fossil fuels—coal, oil, and natural gas—are themselves ancient compressed sunlight stored by prehistoric plants',
        ],
        explanation: 'Every calorie humans eat originated as photons captured by photosynthetic leaves or algae.',
        example: 'Tropical rainforests and kelp forests act as solar-powered carbon sinks pulling billions of tonnes of CO₂ annually.',
        imageQuery: 'Lush sunlit green forest canopy rays sunbeams',
        speakerNotes: 'Walk through the four-step flow showing how photons turn into oxygen, sugars, and energy for animals and people.',
      },
      {
        title: 'Earth’s Solar Radiation Spectrum & Energy Budget',
        layout: 'stats',
        chartData: {
          chartType: 'bar',
          title: 'Incoming Solar Energy at Earth’s Surface (%)',
          categories: ['Infrared (Heat)', 'Visible Light', 'Ultraviolet (UV)'],
          series: [{ name: 'Share (%)', values: [49, 43, 8] }],
        },
        mainContent: 'Sunlight reaching Earth’s surface is a balanced mix of warming infrared waves, visible spectrum light, and ultraviolet rays.',
        bulletPoints: [
          'Visible light (~43%) powers plant photosynthesis and human & animal vision',
          'Infrared radiation (~49%) warms land, oceans, and drives atmospheric winds and rainfall',
          'Ultraviolet light (~8% before ozone filtering) aids Vitamin D but harms cells in excess',
          'Earth reflects ~30% of incoming sunlight back to space via clouds, ice, and snow (albedo)',
        ],
        explanation: 'The stratospheric ozone layer absorbs ~97%–99% of harmful high-energy UV-C and UV-B radiation.',
        example: 'Bright polar snowfields reflect up to 85% of sunlight, helping keep Earth’s poles cool and stabilizing global climate.',
        imageQuery: 'Sun shining over blue ocean clouds Earth atmosphere',
        speakerNotes: 'Explain the three components of sunlight shown in the chart and introduce Earth’s albedo (reflection) effect.',
      },
      {
        title: 'How Global Warming Is Affecting Sunlight & Climate',
        layout: 'comparison',
        mainContent: 'Global warming does not make the Sun brighter—instead, greenhouse gases trap outgoing heat while melting ice reduces Earth’s reflection.',
        bulletPoints: [
          'Heat Trapping: Excess CO₂ and methane block outgoing infrared heat from escaping back to space',
          'Albedo Feedback: Melting Arctic sea ice exposes dark ocean water, which absorbs 90% of sunlight instead of reflecting it',
          'Haze & Dimming: Wildfire smoke and aerosol pollution scatter incoming sunlight, reducing crop photosynthesis locally',
          'Extreme Heat & UV Risk: Warmer oceans intensify heatwaves, droughts, and severe storms',
        ],
        explanation: 'Because dark oceans absorb far more solar heat than bright ice, warming accelerates itself in a feedback loop.',
        example: 'Clean solar photovoltaics directly replace coal & gas, turning abundant sunlight into zero-emission electricity.',
        imageQuery: 'Melting Arctic glacier sunlight ocean climate warming',
        speakerNotes: 'Clarify the crucial science: global warming changes how Earth retains solar heat and reflects light, while solar energy offers a clean solution.',
      },
      {
        title: 'Protecting Life & Harnessing Clean Solar Energy',
        layout: 'conclusion',
        mainContent: 'Balancing healthy sunlight exposure with clean solar power and climate stewardship protects ecosystems for future generations.',
        bulletPoints: [
          'Adopt clean solar panels to cut greenhouse emissions and slow global warming',
          'Protect forests and oceans that convert sunlight into breathable oxygen and food',
          'Practice sun-safe habits: enjoy morning daylight for Vitamin D while guarding against peak UV',
          'Preserve polar ice and wetlands to keep Earth’s natural solar energy budget in balance',
        ],
        explanation: 'Sunlight is humanity’s most abundant renewable gift—both sustaining biology and powering a zero-carbon future.',
        example: 'Every roof with solar panels and every preserved tree strengthens Earth’s living solar balance.',
        imageQuery: 'Solar panels sunlit green field clean energy nature',
        speakerNotes: 'Summarize how sunlight supports all life, how climate change alters Earth’s energy balance, and practical steps forward.',
      },
    ],
  },

  water_en: {
    match: ['water', 'hydrology', 'freshwater', 'drinking water', 'water conservation'],
    lang: 'English',
    title: 'The Importance of Water: Foundation of All Life',
    subtitle: 'Biological Necessity, Global Freshwater Cycles & Sustainable Stewardship',
    slides: [
      {
        title: 'The Importance of Water',
        layout: 'cover',
        mainContent: '“Thousands have lived without love, not one without water.” — W.H. Auden. Though 71% of Earth is covered in water, less than 1% is accessible freshwater.',
        bulletPoints: [
          'Human bodies are ~60% water; the brain and heart are ~73% water',
          'Only ~2.5% of global water is freshwater, mostly locked in glaciers',
          'Clean water underpins health, food security, energy, and ecosystems',
        ],
        explanation: 'Every cell, ecosystem, and economy relies directly on continuous access to clean, renewable water.',
        example: 'Oceans hold ~96.5% of Earth’s water while regulating planetary temperature and weather patterns.',
        imageQuery: 'Deep blue ocean sea waves sunlight aerial photography',
        speakerNotes: 'Open with W.H. Auden’s timeless quote and highlight the striking contrast: Earth looks blue from space, yet usable freshwater is remarkably scarce and precious.',
      },
      {
        title: 'Why Water Is Essential for Living Systems',
        layout: 'text-image',
        mainContent: 'Water is the universal biological solvent—transporting nutrients, regulating body temperature, and powering photosynthesis.',
        bulletPoints: [
          'Transports oxygen, minerals, and glucose through blood and plant xylem',
          'High specific heat capacity stabilizes Earth’s climate and human body heat',
          'Drives cellular metabolism, toxin filtration in kidneys, and joint lubrication',
          'Enables plants to split H₂O during photosynthesis, releasing atmospheric oxygen',
        ],
        explanation: 'Most humans can survive weeks without food, yet only about 3 to 5 days without drinking water.',
        example: 'Even mild 2% dehydration measurably reduces cognitive focus, memory, and physical endurance.',
        imageQuery: 'Clear fresh mountain river stream flowing water rocks',
        speakerNotes: 'Explain why water’s unique molecular polarity makes it irreplaceable for biology, nutrient transport, and climate stabilization.',
      },
      {
        title: 'The Global Hydrological Water Cycle',
        layout: 'diagram',
        diagram: {
          diagramType: 'cycle',
          title: 'How Earth Naturally Purifies & Circulates Water',
          nodes: [
            { label: 'Solar Evaporation', detail: 'Sun heats oceans & lakes, lifting pure vapor skyward' },
            { label: 'Condensation', detail: 'Vapor cools high in the troposphere to form clouds' },
            { label: 'Precipitation', detail: 'Rain & snow return freshwater to land and rivers' },
            { label: 'Runoff & Recharge', detail: 'Soil filters water into aquifers, lakes, and seas' },
          ],
        },
        mainContent: 'Solar energy continuously distills seawater into freshwater rain, replenishing rivers, wetlands, and underground aquifers.',
        bulletPoints: [
          'Nearly 90% of atmospheric moisture originates from ocean evaporation',
          'Forests and wetlands act as natural sponges slowing storm runoff',
          'Permeable soils filter pollutants before water reaches groundwater aquifers',
          'Climate warming accelerates evaporation, intensifying both droughts and floods',
        ],
        explanation: 'Protecting wetlands and forested watersheds preserves Earth’s built-in water purification engine.',
        example: 'Tropical mountain cloud forests capture fog directly from air to feed downstream drinking rivers year-round.',
        imageQuery: 'Ocean clouds rain waterfall nature hydrological cycle',
        speakerNotes: 'Walk through the four stages of the hydrological cycle and note how deforestation or concrete paving disrupts natural aquifer recharge.',
      },
      {
        title: 'Global Freshwater Distribution & Usage',
        layout: 'stats',
        chartData: {
          chartType: 'bar',
          title: 'Global Freshwater Withdrawal by Sector (%)',
          categories: ['Agriculture', 'Industry & Energy', 'Domestic & Cities'],
          series: [{ name: 'Share (%)', values: [70, 19, 11] }],
        },
        mainContent: 'Agriculture accounts for roughly 70% of all global freshwater withdrawals, followed by industry and municipal supply.',
        bulletPoints: [
          'Producing 1 kg of rice requires ~2,500 liters of water; 1 kg of beef ~15,000 liters',
          'Power plants, semiconductor fabs, and manufacturing rely on cooling & ultra-pure water',
          'Household drinking, sanitation, and cooking represent ~11% of total freshwater demand',
          'Urban population growth is driving rapid competition between farms and cities',
        ],
        explanation: 'Improving irrigation efficiency delivers the single largest global freshwater savings.',
        example: 'Switching from flood irrigation to precision drip irrigation cuts farm water waste by 30% to 60%.',
        imageQuery: 'Green agricultural farm irrigation water droplets crop',
        speakerNotes: 'Point to the chart: since agriculture uses 70% of freshwater, smarter crop irrigation and reducing food waste save enormous water volumes.',
      },
      {
        title: 'Public Health, Sanitation & Economic Vitality',
        layout: 'text-image',
        mainContent: 'Safe drinking water and sanitation prevent waterborne disease, unlock school attendance, and power clean energy.',
        bulletPoints: [
          'Clean WASH (Water, Sanitation, Hygiene) cuts diarrheal disease mortality dramatically',
          'Reliable local taps free millions of women and children from hours of daily water hauling',
          'Hydropower generates ~15% of global electricity as a renewable grid stabilizer',
          'Healthy rivers sustain inland fisheries that feed hundreds of millions worldwide',
        ],
        explanation: 'UN Sustainable Development Goal 6 recognizes clean water and sanitation as foundational to every other development goal.',
        example: 'Every $1 invested in clean water and sanitation yields an estimated $4+ return in health and productivity.',
        imageQuery: 'Clean drinking water glass droplet fresh pure',
        speakerNotes: 'Connect clean water directly to education, gender equity, public health, and economic resilience.',
      },
      {
        title: 'The Global Water Scarcity & Pollution Challenge',
        layout: 'comparison',
        mainContent: 'Over 2 billion people live in water-stressed regions as aquifer depletion, industrial runoff, and climate shifts intensify.',
        bulletPoints: [
          'Groundwater depletion: major aquifers are pumped faster than rainfall can refill them',
          'Chemical & plastic pollution: untreated sewage and agricultural nitrates degrade rivers',
          'Aging municipal pipes lose up to 25%–30% of treated water through hidden leaks',
          'Glacial retreat threatens seasonal meltwater for over a billion people in Asia & South America',
        ],
        explanation: 'Water scarcity is both a physical supply crisis and a management and infrastructure challenge.',
        example: 'Cities like Cape Town’s "Day Zero" warning showed how multi-year drought can push major metros to the brink.',
        imageQuery: 'Dry cracked river drought water scarcity climate change',
        speakerNotes: 'Outline the dual threats—over-extraction of aquifers plus contamination of surface rivers—that shrink usable supply.',
      },
      {
        title: 'Smart Conservation, Recycling & Desalination',
        layout: 'text-image',
        mainContent: 'Modern water security combines rainwater harvesting, wastewater recycling, smart leak sensors, and solar desalination.',
        bulletPoints: [
          'Rainwater harvesting & permeable pavements capture monsoon storms to recharge wells',
          'Greywater & membrane bioreactors recycle urban wastewater for industry and parks',
          'AI acoustic & pressure sensors pinpoint underground pipe leaks before mains burst',
          'Solar-powered reverse osmosis expands clean drinking supply in arid coastal regions',
        ],
        explanation: 'Circular water cities treat wastewater not as waste, but as a reliable local freshwater resource.',
        example: 'Singapore’s NEWater program recycles purified used water to supply up to 40% of the nation’s demand.',
        imageQuery: 'Modern water treatment plant filtration sustainability technology',
        speakerNotes: 'Highlight hopeful engineering solutions already working at city scale in Singapore, Israel, and India.',
      },
      {
        title: 'Protecting Every Drop: Actionable Water Stewardship',
        layout: 'conclusion',
        mainContent: 'Securing freshwater for future generations requires smart policy, efficient agriculture, watershed protection, and daily habits.',
        bulletPoints: [
          'Conserve at home: fix leaks promptly, install low-flow aerators, and harvest rainwater',
          'Protect local lakes, rivers, and wetlands from plastics, chemicals, and encroachment',
          'Support water-efficient farming, native drought-resilient plants, and reduced food waste',
          'Treat every liter of clean water as an irreplaceable shared planetary asset',
        ],
        explanation: 'When communities protect watersheds and modernize pipes, rivers recover faster than almost any other ecosystem.',
        example: 'Save water today—because every river, harvest, and living cell depends on what flows tomorrow.',
        imageQuery: 'Crystal clear ocean sea coral blue water nature conservation',
        speakerNotes: 'Close with practical daily actions and community stewardship steps that every listener can start immediately.',
      },
    ],
  },

  trees_en: {
    match: ['tree', 'trees', 'forest', 'forests', 'reforestation', 'deforestation'],
    lang: 'English',
    title: 'The Importance of Trees: Earth’s Living Infrastructure',
    subtitle: 'Ecological, Climatic, and Human Impact of Forests Worldwide',
    slides: [
      {
        title: 'The Importance of Trees',
        layout: 'cover',
        mainContent: 'Forests regulate global climate, anchor biodiversity, filter freshwater, and sustain livelihoods for billions.',
        bulletPoints: [
          'Over 3 trillion trees cover ~31% of Earth’s land area',
          'Forests store ~861 gigatonnes of terrestrial carbon',
          'More than 1.6 billion people depend directly on forests',
        ],
        explanation: 'Every forest canopy functions simultaneously as a solar-powered carbon sink, water filtration plant, and biological refuge.',
        example: 'The Amazon alone recycles roughly 20 billion tonnes of atmospheric moisture every single day.',
        imageQuery: 'Aerial lush green dense forest canopy morning sunlight',
        speakerNotes: 'Open by framing trees not merely as scenery, but as planetary life-support infrastructure that stabilizes temperature, rainfall, soil, and human health.',
      },
      {
        title: 'Carbon Sequestration & Oxygen Cycle',
        layout: 'diagram',
        diagram: {
          diagramType: 'cycle',
          title: 'How Trees Capture Carbon & Cool Air',
          nodes: [
            { label: 'Sunlight & CO₂ Intake', detail: 'Stomata absorb atmospheric carbon dioxide' },
            { label: 'Photosynthesis', detail: 'Leaves convert CO₂ + water into glucose' },
            { label: 'Biomass Storage', detail: 'Wood, roots & soil lock carbon for centuries' },
            { label: 'Oxygen & Cooling', detail: 'Releases O₂ and cools air via transpiration' },
          ],
        },
        mainContent: 'A mature broadleaf tree absorbs up to 22 kg of carbon dioxide annually while releasing vital oxygen.',
        bulletPoints: [
          'Global forests absorb ~2.6 billion tonnes of CO₂ per year (~30% of fossil emissions)',
          'Leaf transpiration cools surrounding urban neighbourhoods by 2°C to 5°C',
          'Root networks transfer up to 40% of captured carbon into subterranean fungal soils',
          'Old-growth trees accumulate carbon exponentially faster than young saplings',
        ],
        explanation: 'Tropical peatlands and boreal forests hold denser carbon stocks per hectare than almost any engineered facility.',
        example: 'Shade trees planted along city avenues reduce nearby residential air-conditioning energy demand by 15% to 35%.',
        imageQuery: 'Sunlight filtering through green forest leaves photosynthesis',
        speakerNotes: 'Walk listeners through the photosynthesis cycle shown in the diagram, emphasizing that carbon stays locked not only in trunks, but deep inside forest soils.',
      },
      {
        title: 'Biodiversity & Wildlife Sanctuaries',
        layout: 'text-image',
        mainContent: 'Terrestrial forests shelter over 80% of the world’s known amphibians, birds, mammals, and land plant species.',
        bulletPoints: [
          'Multi-layered canopies create distinct micro-habitats from forest floor to treetop',
          'Hollow trunks, deadwood, and moss sustain essential pollinators and decomposers',
          'Wildlife corridors connect fragmented habitats to preserve genetic diversity',
          'Mangrove root forests serve as nurseries for 75% of commercial tropical reef fish',
        ],
        explanation: 'Removing key canopy tree species triggers cascading collapses across insects, songbirds, and apex predators.',
        example: 'Costa Rica doubled forest cover from 26% to over 52%, sparking a dramatic rebound in toucans, tapirs, and jaguars.',
        imageQuery: 'Forest wildlife deer sunlight woodland habitat trees',
        speakerNotes: 'Highlight how biodiversity depends on vertical structure: shrubs, understory trees, emergent giants, and decaying logs all feed distinct species.',
      },
      {
        title: 'Soil Protection & Water Regulation',
        layout: 'text-image',
        mainContent: 'Root networks bind hillsides together while canopy leaves break heavy rainfall impact before droplets hit the ground.',
        bulletPoints: [
          'Forested watersheds cut topsoil erosion by up to 90% compared to bare cleared land',
          'Humus-rich woodland floors act like sponges, recharging underground aquifers steadily',
          'Riparian tree buffers filter agricultural nitrogen and sediment out of drinking rivers',
          'Deep roots anchor steep mountain slopes against catastrophic monsoon landslides',
        ],
        explanation: 'Without tree roots to slow surface runoff, heavy storms wash fertile topsoil downstream and trigger flash floods.',
        example: 'New York City invested in Catskill watershed forest conservation instead of spending $8B+ on filtration plants.',
        imageQuery: 'Clear forest stream waterfall moss roots trees',
        speakerNotes: 'Connect trees directly to clean tap water and flood prevention—often an overlooked economic benefit for cities downstream.',
      },
      {
        title: 'Urban Forests & Human Wellbeing',
        layout: 'stats',
        chartData: {
          chartType: 'bar',
          title: 'Measured Benefits of 30% Urban Tree Canopy',
          categories: ['Cooling (°C x10)', 'PM2.5 Removal (%)', 'Stormwater Cut (%)', 'Energy Saved (%)'],
          series: [{ name: 'Impact', values: [35, 24, 40, 25] }],
        },
        mainContent: 'Strategic urban tree canopies lower heat-related mortality, trap airborne particulates, and measurably reduce stress.',
        bulletPoints: [
          'Street trees intercept fine PM2.5 pollution and nitrogen dioxide along busy roadways',
          'Cities following the 3-30-300 rule see measurably lower cortisol and improved mental health',
          'Permeable tree pits capture stormwater runoff before aging city drains overflow',
          'Shaded asphalt lasts up to 2–3x longer by avoiding extreme thermal cracking',
        ],
        explanation: 'Every neighbourhood deserves equitable canopy coverage; low-canopy districts suffer up to 6°C hotter summer heatwaves.',
        example: 'Medellín’s 30 "Green Corridors" planted native trees along streets and cut urban surface temperatures by 2°C.',
        imageQuery: 'Green tree lined city street urban forest park',
        speakerNotes: 'Point to the chart metrics showing why mayors treat urban forestry as cost-effective heatwave and public-health infrastructure.',
      },
      {
        title: 'The Deforestation & Degradation Crisis',
        layout: 'text-image',
        mainContent: 'Earth loses roughly 10 million hectares of forest annually—driven mainly by commodity agriculture, logging, and wildfires.',
        bulletPoints: [
          'Cattle ranching, soy, palm oil, and timber expansion drive over 70% of tropical loss',
          'Fragmented forest edges dry out rapidly, turning carbon sinks into wildfire carbon sources',
          'Loss of coastal mangroves exposes millions of residents to severe storm surges',
          'Primary old-growth forest loss cannot be instantly offset by monoculture plantations',
        ],
        explanation: 'Planting fast-growing single-species timber lacks the resilience, soil fungi, and biodiversity of natural native forests.',
        example: 'Protecting existing primary forests avoids carbon release immediately rather than waiting 40 years for saplings to mature.',
        imageQuery: 'Deforestation cleared forest logging environmental damage',
        speakerNotes: 'Clarify the crucial difference between conserving intact old-growth ecosystems versus simplistic monoculture tree planting.',
      },
      {
        title: 'Science-Backed Reforestation & Stewardship',
        layout: 'comparison',
        mainContent: 'Effective restoration pairs strict forest protection with native multi-species planting and local community rights.',
        bulletPoints: [
          'Prioritize protecting intact primary forests first—conservation beats replacement',
          'Plant diverse native species mixes tailored to local rainfall, altitude, and soil fungi',
          'Scale agroforestry so farmers combine food crops with nitrogen-fixing shade trees',
          'Empower Indigenous land stewards whose territories consistently show the lowest deforestation',
        ],
        explanation: 'Satellites and drones now map forest survival rates in real time so restoration grants reward living canopy after 5+ years.',
        example: 'Ethiopia’s Green Legacy & Africa’s Great Green Wall demonstrate large-scale community-led restoration across degraded drylands.',
        imageQuery: 'Volunteers planting young tree saplings reforestation soil',
        speakerNotes: 'Explain why matching the right native tree to the right ecological biome determines long-term sapling survival.',
      },
      {
        title: 'Action Plan: From Policy to Daily Stewardship',
        layout: 'conclusion',
        mainContent: 'Safeguarding forests requires combined action across policy enforcement, supply chains, urban planning, and civic choices.',
        bulletPoints: [
          'Support zero-deforestation supply chains and FSC-certified timber & paper products',
          'Advocate for municipal 30% urban tree canopy targets in schools and neighbourhoods',
          'Fund local native-forest restoration projects with transparent multi-year survival audits',
          'Protect existing mature trees—one century-old oak equals hundreds of new seedlings',
        ],
        explanation: 'Every preserved tree protects water, wildlife, local microclimate, and generational carbon stability at once.',
        example: 'Plant native trees today—and equally defend the mature canopy already standing around your community.',
        imageQuery: 'Sunlit lush forest pathway conservation hope nature',
        speakerNotes: 'Close with practical steps the audience can take locally within their city, workplace, and consumer choices.',
      },
    ],
  },

  ai_healthcare_en: {
    match: ['healthcare', 'medical', 'clinical', 'hospital', 'radiology', 'diagnosis', 'medicine'],
    lang: 'English',
    title: 'Artificial Intelligence in Healthcare',
    subtitle: 'From Early Diagnostics & Clinical Workflows to Safe Deployment',
    slides: [
      {
        title: 'Artificial Intelligence in Healthcare',
        layout: 'cover',
        mainContent: 'Machine learning is shifting medicine from reactive acute care toward earlier detection, precision therapy, and clinician relief.',
        bulletPoints: [
          '1,000+ AI/ML-enabled medical devices cleared by regulators globally',
          'Deep learning excels at high-dimensional imaging, genomics, and risk triage',
          'Primary goal: augment clinicians and cut burnout, never replace human judgment',
        ],
        explanation: 'Hospitals generate ~50 petabytes of multimodal patient data per year—far beyond unassisted human review.',
        example: 'Radiology and pathology account for over 75% of currently deployed hospital AI clinical clearances.',
        imageQuery: 'Doctor analyzing digital medical brain scan hospital technology',
        speakerNotes: 'Set the premise clearly: clinical AI succeeds when it frees physicians from administrative load and spots subtle disease signals earlier.',
      },
      {
        title: 'Medical Imaging & Computer Vision',
        layout: 'text-image',
        mainContent: 'Convolutional and vision-transformer models scan CT, MRI, X-ray, and retinal images in seconds to flag urgent anomalies.',
        bulletPoints: [
          'Stroke triage algorithms alert neurovascular teams within minutes of head CT acquisition',
          'Mammography AI catches subtle micro-calcifications missed during single-reader fatigue',
          'Retinal fundus screening detects diabetic retinopathy in primary care clinics',
          'Digital pathology models quantify tumor margins and biopsy cellular markers rapidly',
        ],
        explanation: 'AI acts as a tireless second reader, prioritizing critical scans at the top of the radiologist worklist.',
        example: 'Randomized clinical screening trials in Sweden showed AI-supported mammography reading detected 20% more cancers with ~44% less screen-reading workload.',
        imageQuery: 'Radiologist reviewing MRI scan screen hospital diagnosis',
        speakerNotes: 'Emphasize workload triage alongside sensitivity: spotting an intracranial hemorrhage 30 minutes sooner directly preserves brain tissue.',
      },
      {
        title: 'Clinical Workflow & Decision Pipeline',
        layout: 'diagram',
        diagram: {
          diagramType: 'flow',
          title: 'End-to-End Human-in-the-Loop Clinical AI Pipeline',
          nodes: [
            { label: 'Multimodal EHR & Labs', detail: 'Vitals, notes, imaging & genomics unified via FHIR' },
            { label: 'Risk & Triage Model', detail: 'Computes calibrated sepsis, readmission & triage scores' },
            { label: 'Explainable Alert', detail: 'Surfaces top drivers + evidence to clinician UI' },
            { label: 'Physician Decision', detail: 'Doctor validates, treats & feeds outcome back' },
          ],
        },
        mainContent: 'Seamless EHR integration ensures predictive alerts arrive cleanly inside clinical context with clear reasoning.',
        bulletPoints: [
          'Interoperable HL7 FHIR pipelines prevent isolated data silos',
          'Calibrated confidence thresholds prevent bedside alarm fatigue',
          'Explainable feature attribution shows *why* a patient was flagged high-risk',
          'Mandatory clinician sign-off maintains clear medical accountability',
        ],
        explanation: 'Poorly tuned alert systems fail at the bedside; clinical UX matters as much as raw AUC accuracy.',
        example: 'Early-warning sepsis models deployed inside Johns Hopkins cut sepsis mortality noticeably when paired with rapid nurse response protocols.',
        imageQuery: 'Physician tablet electronic health record hospital ward',
        speakerNotes: 'Walk through each step of the pipeline and stress why black-box scores without explanation fail clinical trust.',
      },
      {
        title: 'Generative AI & Ambient Clinical Documentation',
        layout: 'text-image',
        mainContent: 'Ambient speech-to-SOAP models listen to consented patient visits and draft structured EHR notes automatically.',
        bulletPoints: [
          'Physicians typically spend nearly 2 hours on EHR charting for every hour of direct care',
          'Ambient clinical scribes draft structured assessment, plan, and billing codes in seconds',
          'Discharge summary simplifiers translate complex jargon into plain language for patients',
          'Doctors review and sign every draft to verify factual accuracy and prevent hallucinations',
        ],
        explanation: 'Restoring eye contact during appointments boosts both diagnostic rapport and patient adherence to treatment.',
        example: 'Major health systems deploying ambient AI scribes reported 30% to 50% reductions in after-hours "pajama time" charting.',
        imageQuery: 'Doctor conversing warmly with patient consultation clinic',
        speakerNotes: 'Contrast generative documentation—low clinical risk with huge immediate ROI—against autonomous diagnosis.',
      },
      {
        title: 'Predictive Analytics & Early Deterioration',
        layout: 'stats',
        chartData: {
          chartType: 'bar',
          title: 'Measured Operational Impact Across Hospital AI Programs (%)',
          categories: ['Triage Speed Up', 'Chart Time Cut', 'Early Detection', 'Readmission Drop'],
          series: [{ name: 'Improvement (%)', values: [42, 38, 28, 19] }],
        },
        mainContent: 'Time-series models analyze continuous ICU vitals and lab trends to anticipate deterioration hours before collapse.',
        bulletPoints: [
          'Detect subtle sepsis, acute kidney injury, and cardiac instability early',
          'Predict operating room durations and bed-turnovers to reduce ER crowding',
          'Forecast 30-day hospital readmission risk so discharge teams schedule follow-ups',
          'Identify high-cost utilization clusters for proactive preventive outreach',
        ],
        explanation: 'Shifting interventions forward by 4 to 6 hours significantly lowers ICU transfers and length of stay.',
        example: 'Emergency departments using AI bed-forecasting cut inpatient boarding delays during seasonal respiratory surges.',
        imageQuery: 'Intensive care hospital monitor patient vitals analytics',
        speakerNotes: 'Discuss both clinical predictions (sepsis, ICU) and operational predictions (OR scheduling, discharge bottlenecks).',
      },
      {
        title: 'Accelerated Drug Discovery & Precision Oncology',
        layout: 'text-image',
        mainContent: 'Protein-folding and generative molecular models shrink early candidate discovery from years to months.',
        bulletPoints: [
          'AlphaFold-class structural biology maps 3D target protein pockets at atomic resolution',
          'Generative chemistry filters millions of molecules for binding affinity and low toxicity',
          'Oncology models match tumor genomic mutations to targeted immunotherapies',
          'AI trial-matching pairs eligible patients with rare-disease clinical trials faster',
        ],
        explanation: 'While wet-lab synthesis and Phase I–III human trials remain essential, target selection failure rates drop markedly.',
        example: 'AI-discovered fibrosis and oncology compounds have entered Phase II human clinical trials in under 30 months.',
        imageQuery: 'Biomedical researcher microscope pharmaceutical laboratory genomics',
        speakerNotes: 'Remind the audience that wet-lab safety validation cannot be skipped—AI accelerates hypothesis generation and candidate filtering.',
      },
      {
        title: 'Remote Monitoring & Global Health Equity',
        layout: 'text-image',
        mainContent: 'Wearables and smartphone AI extend specialist-grade screening into rural clinics and home recovery.',
        bulletPoints: [
          'Smartwatch ECG algorithms screen continuously for silent atrial fibrillation',
          'Portable ultrasound probes paired with AI guidance empower community midwives',
          'Automated TB chest X-ray screening brings diagnostic power to understaffed rural clinics',
          'Multilingual patient portals reduce comprehension barriers in diverse communities',
        ],
        explanation: 'Where radiologists or cardiologists are scarce, lightweight edge AI elevates frontline primary care.',
        example: 'Point-of-care AI tuberculosis screening vans now evaluate hundreds of rural patients per day with immediate triage.',
        imageQuery: 'Telemedicine portable ultrasound healthcare clinic doctor tablet',
        speakerNotes: 'Highlight global access: the highest per-patient value of clinical AI often occurs where specialist doctors do not exist.',
      },
      {
        title: 'Clinical Risks: Bias, Drift & Privacy Governance',
        layout: 'comparison',
        mainContent: 'Algorithmic healthcare fails silently unless teams monitor dataset bias, model drift, and HIPAA/GDPR privacy.',
        bulletPoints: [
          'Demographic bias: models trained on one population underperform on underrepresented skin tones or ages',
          'Dataset shift: scanner upgrades or new clinical protocols degrade accuracy silently over time',
          'Automation bias: clinicians risk over-trusting a high-confidence wrong prediction',
          'Zero-retention encryption & federated learning protect sensitive patient records',
        ],
        explanation: 'Prospective multi-site validation and continuous post-deployment auditing are mandatory safety engineering.',
        example: 'Continuous MLOps shadow-monitoring flags accuracy drops immediately whenever hospital EHR coding rules change.',
        imageQuery: 'Cybersecurity data protection healthcare server compliance',
        speakerNotes: 'Cover the four pillars of safe AI: representative training data, external validation, drift monitoring, and strict patient privacy.',
      },
      {
        title: 'Regulatory Standards & Hospital Readiness',
        layout: 'text-image',
        mainContent: 'Mature clinical AI governance pairs FDA/CE/SaMD compliance with multidisciplinary hospital oversight committees.',
        bulletPoints: [
          'FDA Predetermined Change Control Plans (PCCP) govern safe model updates',
          'Silent "shadow mode" trials test local hospital performance before activating alerts',
          'Clinician-in-the-loop training builds healthy skepticism alongside workflow speed',
          'Clear ROI tracking covers patient safety outcomes, not just software seat licenses',
        ],
        explanation: 'Procurement teams evaluate model cards, subgroup fairness metrics, and rollback procedures prior to go-live.',
        example: 'Leading academic medical centers now require every vendor AI model to pass a local 90-day retrospective audit.',
        imageQuery: 'Medical team hospital meeting reviewing clinical data',
        speakerNotes: 'Stress that technology alone never transforms care—governance, shadow testing, and clinician training make deployment work.',
      },
      {
        title: 'The Future: Augmented, Human-Centered Care',
        layout: 'conclusion',
        mainContent: 'The winning healthcare paradigm combines machine pattern recognition with irreplaceable human empathy and ethics.',
        bulletPoints: [
          'Deploy low-risk, high-burden workflow tools (ambient scribing, scheduling) first',
          'Mandate subgroup fairness audits and continuous clinical outcome monitoring',
          'Build interoperable FHIR infrastructure instead of disconnected point-solution apps',
          'Keep physicians, nurses, and patients central to every design decision',
        ],
        explanation: 'AI will not replace doctors—but health systems with safe, human-centered AI will dramatically outperform those without.',
        example: 'Start with a single measurable clinical bottleneck, run a shadow trial, validate safety, then scale responsibly.',
        imageQuery: 'Future modern hospital care doctor patient smiling healthcare',
        speakerNotes: 'Conclude with a crisp four-step adoption roadmap for clinicians, hospital leaders, and builders.',
      },
    ],
  },

  renewable_hi: {
    match: ['renewable energy', 'solar', 'wind energy', 'नवीकरणीय ऊर्जा', 'clean energy'],
    lang: 'Hindi',
    title: 'नवीकरणीय ऊर्जा: स्वच्छ भविष्य की आधारशिला',
    subtitle: 'सौर, पवन, ऊर्जा भंडारण और सतत ग्रिड परिवर्तन का विश्लेषण',
    slides: [
      {
        title: 'नवीकरणीय ऊर्जा का परिचय',
        layout: 'cover',
        mainContent: 'सूर्य, पवन, जल और भू-तापीय स्रोतों से प्राप्त ऊर्जा कार्बन उत्सर्जन घटाते हुए स्वच्छ और टिकाऊ बिजली प्रदान करती है।',
        bulletPoints: [
          'वैश्विक बिजली उत्पादन में नवीकरणीय स्रोतों की हिस्सेदारी 30% से अधिक हो चुकी है',
          'पिछले दशक में सौर ऊर्जा की लागत लगभग 85% तक कम हुई है',
          'ऊर्जा सुरक्षा, स्वच्छ वायु और नए हरित रोजगारों का प्रमुख आधार',
        ],
        explanation: 'जीवाश्म ईंधन के विपरीत नवीकरणीय स्रोत प्राकृतिक रूप से पुनः पूरित होते हैं और जलवायु स्थिरता बनाए रखते हैं।',
        example: 'भारत 2030 तक 500 गीगावाट गैर-जीवाश्म ऊर्जा क्षमता हासिल करने की दिशा में तेजी से आगे बढ़ रहा है।',
        imageQuery: 'Solar panels and wind turbines clean renewable energy landscape',
        speakerNotes: 'प्रस्तुति की शुरुआत इस तथ्य से करें कि नवीकरणीय ऊर्जा अब केवल पर्यावरण का विकल्प नहीं, बल्कि सबसे किफायती ऊर्जा स्रोत बन चुकी है।',
      },
      {
        title: 'सौर ऊर्जा: फोटोवोल्टिक तकनीक और विकास',
        layout: 'text-image',
        mainContent: 'सौर पैनल सिलिकॉन अर्धचालक कोशिकाओं द्वारा सूर्य के प्रकाश को सीधे विद्युत ऊर्जा में परिवर्तित करते हैं।',
        bulletPoints: [
          'रूफटॉप सोलर घरों और कारखानों को अपनी बिजली स्वयं बनाने में सक्षम बनाता है',
          'विशाल सौर पार्क दूरदराज के क्षेत्रों में कम लागत पर सैकड़ों मेगावाट बिजली देते हैं',
          'फ्लोटिंग सोलर जलाशयों की सतह उपयोग कर भूमि की बचत और वाष्पीकरण रोकते हैं',
        ],
        explanation: 'बाईफेशियल सोलर मॉड्यूल दोनों सतहों से प्रकाश ग्रहण कर उत्पादन क्षमता 15% तक बढ़ाते हैं।',
        example: 'राजस्थान का भादला सोलर पार्क दुनिया के सबसे बड़े सौर ऊर्जा केंद्रों में शामिल है।',
        imageQuery: 'Large solar power plant photovoltaic panels sunlight',
        speakerNotes: 'समझाएँ कि सौर पैनल की घटती कीमतों और रूफटॉप योजनाओं ने इसे आम नागरिकों तक पहुँचाया है।',
      },
      {
        title: 'पवन एवं जलविद्युत प्रणालियाँ',
        layout: 'text-image',
        mainContent: 'तटवर्ती और अपतटीय पवन टरबाइन तथा आधुनिक जलविद्युत संयंत्र बड़े पैमाने पर स्वच्छ बेसलोड बिजली देते हैं।',
        bulletPoints: [
          'अपतटीय पवन ऊर्जा समुद्र की तेज और स्थिर हवाओं का लाभ उठाती है',
          'आधुनिक 15 मेगावाट टरबाइन एक चक्कर में पूरे घर को दिन भर की बिजली दे सकते हैं',
          'पंप-स्टोरेज जलविद्युत अतिरिक्त बिजली को पहाड़ी जलाशयों में संग्रहीत करता है',
        ],
        explanation: 'जहाँ धूप और हवा एक-दूसरे के पूरक समय पर चलते हैं, वहाँ हाइब्रिड संयंत्र स्थिर आपूर्ति सुनिश्चित करते हैं।',
        example: 'तमिलनाडु और गुजरात के तटीय क्षेत्रों में हाइब्रिड पवन-सौर गलियारे तेजी से विकसित हो रहे हैं।',
        imageQuery: 'Wind turbines offshore ocean renewable electricity generation',
        speakerNotes: 'बताएँ कि दिन में सौर और रात में पवन ऊर्जा मिलकर ग्रिड को संतुलित रखते हैं।',
      },
      {
        title: 'प्रमुख नवीकरणीय स्रोतों की तुलना',
        layout: 'stats',
        chartData: {
          chartType: 'bar',
          title: 'वैश्विक नई ऊर्जा क्षमता में हिस्सेदारी (%)',
          categories: ['सौर ऊर्जा', 'पवन ऊर्जा', 'जलविद्युत', 'बायो/भू-तापीय'],
          series: [{ name: 'क्षमता (%)', values: [58, 28, 10, 4] }],
        },
        mainContent: 'सभी स्वच्छ स्रोतों में सौर और पवन ऊर्जा सबसे तेज गति से स्थापित की जा रही हैं।',
        bulletPoints: [
          'सौर मॉड्यूल की स्थापना केवल कुछ महीनों में पूरी हो सकती है',
          'जलविद्युत ग्रिड की आवृत्ति स्थिर रखने में अत्यंत प्रभावी है',
          'हरित हाइड्रोजन भारी उद्योगों के डीकार्बोनाइजेशन में नई भूमिका निभा रहा है',
        ],
        explanation: 'किसी एक स्रोत पर निर्भर रहने के बजाय विविध ऊर्जा मिश्रण ग्रिड को विश्वसनीय बनाता है।',
        example: 'ग्रीन अमोनिया और हरित इस्पात उत्पादन में स्वच्छ बिजली का सीधा उपयोग बढ़ रहा है।',
        imageQuery: 'Modern hydroelectric dam clean water renewable power',
        speakerNotes: 'चार्ट के आँकड़ों से स्पष्ट करें कि नई वैश्विक बिजली क्षमता में सौर और पवन मिलकर 85% से अधिक योगदान दे रहे हैं।',
      },
      {
        title: 'स्मार्ट ग्रिड और ऊर्जा भंडारण प्रक्रिया',
        layout: 'diagram',
        diagram: {
          diagramType: 'flow',
          title: 'सौर/पवन उत्पादन से स्मार्ट उपभोक्ता तक प्रवाह',
          nodes: [
            { label: 'स्वच्छ उत्पादन', detail: 'सौर व पवन संयंत्रों से डीसी/एसी विद्युत' },
            { label: 'बैटरी भंडारण (BESS)', detail: 'अतिरिक्त ऊर्जा लिथियम/सोडियम बैटरी में संचित' },
            { label: 'स्मार्ट ग्रिड AI', detail: 'माँग के अनुसार रीयल-टाइम लोड संतुलन' },
            { label: 'हरित उपयोग', detail: 'ईवी चार्जिंग, घर और स्वच्छ उद्योग' },
          ],
        },
        mainContent: 'उन्नत बैटरी प्रणालियाँ और स्मार्ट मीटर अनियमित मौसम के बावजूद 24×7 स्थिर बिजली आपूर्ति सुनिश्चित करते हैं।',
        bulletPoints: [
          'लिथियम-आयरन-फॉस्फेट (LFP) बैटरियाँ सुरक्षित और लंबी उम्र वाली होती हैं',
          'स्मार्ट ग्रिड सेंसर सेकंडों में वोल्टेज और लोड संतुलित करते हैं',
          'इलेक्ट्रिक वाहन (V2G) भी आवश्यकता पड़ने पर ग्रिड को बिजली लौटा सकते हैं',
        ],
        explanation: 'बिना पर्याप्त भंडारण के दिन की अतिरिक्त सौर ऊर्जा व्यर्थ हो सकती है।',
        example: 'चौबीसों घंटे उपलब्ध सौर और बैटरी आधारित ऊर्जा टेंडर अब कोयले से सस्ती पीक बिजली उपलब्ध करा रहे हैं।',
        imageQuery: 'Grid scale battery energy storage smart substation',
        speakerNotes: 'फ्लोचार्ट के चारों चरणों के माध्यम से समझाएँ कि बैटरी और स्मार्ट ग्रिड मिलकर स्वच्छ ऊर्जा को 24 घंटे भरोसेमंद बनाते हैं।',
      },
      {
        title: 'आर्थिक, पर्यावरणीय और सामाजिक लाभ',
        layout: 'text-image',
        mainContent: 'स्वच्छ ऊर्जा संक्रमण ग्रीनहाउस गैस उत्सर्जन घटाने के साथ करोड़ों लोगों के स्वास्थ्य और ग्रामीण आय में सुधार लाता है।',
        bulletPoints: [
          'वायु प्रदूषण में कमी से श्वसन और हृदय रोगों का बोझ घटता है',
          'ईंधन आयात पर निर्भरता कम होने से विदेशी मुद्रा की बचत होती है',
          'सोलर पंप और माइक्रोग्रिड ग्रामीण कृषि की उत्पादकता बढ़ाते हैं',
        ],
        explanation: 'विश्व स्तर पर नवीकरणीय ऊर्जा क्षेत्र में 1.6 करोड़ से अधिक लोग कार्यरत हैं।',
        example: 'किसान अपनी बंजर भूमि पर कुसुम योजना के तहत सौर संयंत्र लगाकर अतिरिक्त आय कमा रहे हैं।',
        imageQuery: 'Rural solar water pump agriculture green farm field',
        speakerNotes: 'आर्थिक पक्ष पर जोर दें: स्वच्छ ऊर्जा केवल पर्यावरण नीति नहीं, बल्कि ऊर्जा आत्मनिर्भरता और रोजगार इंजन है।',
      },
      {
        title: 'प्रमुख चुनौतियाँ और तकनीकी समाधान',
        layout: 'comparison',
        mainContent: 'ग्रिड आधुनिकीकरण, भूमि उपलब्धता और खनिज आपूर्ति श्रृंखला जैसे अवरोधों को नवाचार से हल किया जा रहा है।',
        bulletPoints: [
          'चुनौती: मौसम पर निर्भरता → समाधान: बड़े पैमाने पर बैटरी व पंप स्टोरेज',
          'चुनौती: ट्रांसमिशन बाधा → समाधान: हाई-वोल्टेज ग्रीन एनर्जी कॉरिडोर',
          'चुनौती: पुराना कचरा → समाधान: 95% सोलर पैनल और बैटरी रीसाइक्लिंग नियम',
        ],
        explanation: 'एग्रीवोल्टाइक्स तकनीक एक ही खेत में फसल और सौर बिजली दोनों का उत्पादन संभव बनाती है।',
        example: 'नए सोडियम-आयन भंडारण सेल दुर्लभ खनिजों पर निर्भरता कम कर रहे हैं।',
        imageQuery: 'Electrical engineer inspecting modern solar smart grid infrastructure',
        speakerNotes: 'संतुलित दृष्टिकोण दिखाएँ—कमियों को स्वीकार करते हुए उनके ठोस इंजीनियरिंग समाधान प्रस्तुत करें।',
      },
      {
        title: 'निष्कर्ष एवं भावी कार्ययोजना',
        layout: 'conclusion',
        mainContent: 'नीतिगत सहयोग, स्मार्ट ग्रिड निवेश और जन-भागीदारी मिलकर 100% स्वच्छ ऊर्जा भविष्य को साकार कर सकते हैं।',
        bulletPoints: [
          'घरेलू व व्यावसायिक भवनों में रूफटॉप सोलर अपनाना',
          'स्वच्छ ऊर्जा भंडारण और हरित हाइड्रोजन अनुसंधान को गति देना',
          'स्थानीय समुदायों और युवाओं को हरित तकनीकी कौशल से जोड़ना',
        ],
        explanation: 'आज लिया गया हर स्वच्छ ऊर्जा निर्णय आने वाली पीढ़ियों के लिए सुरक्षित जलवायु सुनिश्चित करता है।',
        example: 'सस्ती सौर ऊर्जा + स्मार्ट भंडारण = स्वच्छ, आत्मनिर्भर और समृद्ध भविष्य।',
        imageQuery: 'Clean green sustainable city skyline solar wind future',
        speakerNotes: 'समापन में श्रोताओं को व्यक्तिगत और संस्थागत स्तर पर स्वच्छ ऊर्जा अपनाने का स्पष्ट संदेश दें।',
      },
    ],
  },

  digital_marketing_en: {
    match: ['digital marketing', 'marketing', 'seo', 'social media', 'growth marketing'],
    lang: 'English',
    title: 'Digital Marketing Strategies for Modern Growth',
    subtitle: 'Full-Funnel Acquisition, Retention & Data-Driven ROI',
    slides: [
      {
        title: 'Digital Marketing Strategies',
        layout: 'cover',
        mainContent: 'Modern digital marketing unifies intent capture, community trust, lifecycle retention, and measurable revenue attribution.',
        bulletPoints: [
          'Over 65% of global consumer discovery begins on search or social feeds',
          'First-party customer data now outperforms invasive third-party cookie tracking',
          'Sustainable growth pairs paid reach with compounding organic equity',
        ],
        explanation: 'Winning brands build interconnected journeys across search, social, email, and product experience rather than isolated campaigns.',
        example: 'B2B and D2C leaders allocate 40%+ of digital budgets toward retention, lifecycle messaging, and organic content.',
        imageQuery: 'Digital marketing team strategy dashboard analytics office',
        speakerNotes: 'Frame digital marketing as an integrated revenue system rather than random social media posting.',
      },
      {
        title: 'Audience Segmentation & Buyer Personas',
        layout: 'text-image',
        mainContent: 'High-converting campaigns segment buyers by real pain points, purchase urgency, and channel behaviour rather than guesswork.',
        bulletPoints: [
          'Jobs-to-be-Done interviews uncover exact phrases customers search before buying',
          'Behavioural cohorts separate first-time researchers from repeat champions',
          'ICP (Ideal Customer Profile) scoring prevents wasted ad spend on poor-fit clicks',
          'Tailored value propositions lift landing-page conversion rates by 2x to 3x',
        ],
        explanation: 'Generic messaging attracts clicks that bounce; precision positioning makes the buyer feel immediately understood.',
        example: 'Segmenting SaaS onboarding emails by role (founder vs engineer) raises activation rates dramatically.',
        imageQuery: 'UX marketing persona research whiteboard sticky notes team',
        speakerNotes: 'Show why messaging precision lowers customer acquisition cost before touching ad settings.',
      },
      {
        title: 'Full-Funnel Acquisition Architecture',
        layout: 'diagram',
        diagram: {
          diagramType: 'flow',
          title: 'Modern Conversion & Retention Flywheel',
          nodes: [
            { label: 'TOFU: Discovery', detail: 'SEO, short-form video & creator reach' },
            { label: 'MOFU: Consideration', detail: 'Lead magnets, webinars & comparison guides' },
            { label: 'BOFU: Conversion', detail: 'High-intent search ads, demos & social proof' },
            { label: 'Retention & Referral', detail: 'Lifecycle email, loyalty & advocacy loops' },
          ],
        },
        mainContent: 'Every funnel stage serves a distinct psychological goal—from problem awareness to frictionless purchase and repeat advocacy.',
        bulletPoints: [
          'Top-of-Funnel earns attention with helpful education, not premature hard sells',
          'Middle-of-Funnel builds credibility with benchmarks, demos, and case evidence',
          'Bottom-of-Funnel removes checkout/demo friction with clear guarantees and reviews',
          'Retention loops turn existing customers into the lowest-CAC growth channel',
        ],
        explanation: 'Pouring paid ad budget into a leaky landing page wastes spend; fix mid/bottom conversion first.',
        example: 'Replacing a 7-field form with interactive demo booking often doubles qualified lead pipeline.',
        imageQuery: 'Marketing conversion funnel analytics laptop strategy graph',
        speakerNotes: 'Trace how prospects move across the 4 flywheel stages and why retention reduces reliance on paid ads.',
      },
      {
        title: 'Search Engine Optimisation (SEO) & Intent',
        layout: 'text-image',
        mainContent: 'Technical speed, authoritative topic clusters, and genuine product expertise capture compounding high-intent search traffic.',
        bulletPoints: [
          'Map keywords to commercial intent: informational guides vs product comparison queries',
          'Core Web Vitals, clean URL structure, and schema markup boost crawl efficiency',
          'E-E-A-T signals (first-hand proof, original research, real authors) outperform generic AI text',
          'Internal linking channels authority from viral guides straight to conversion pages',
        ],
        explanation: 'Unlike paid ads that stop the day spend pauses, evergreen SEO content compounds monthly ROI.',
        example: 'Interactive calculators and free diagnostic tools earn 5x more organic backlinks than standard blog posts.',
        imageQuery: 'SEO search engine keyword analytics laptop workspace',
        speakerNotes: 'Explain why search is moving toward helpfulness, first-hand case studies, and structured answers.',
      },
      {
        title: 'Paid Media, Retargeting & Creative Testing',
        layout: 'text-image',
        mainContent: 'Algorithmic ad bidding on Google, Meta, and LinkedIn rewards sharp creative hooks paired with server-side conversion tracking.',
        bulletPoints: [
          'Creative quality accounts for over 50% of paid social performance variance',
          'Exact-match Search & Shopping ads harvest buyers actively comparing solutions',
          'Warm retargeting sequences address specific objections (pricing, setup, security)',
          'Holdout tests verify true incremental lift instead of claiming credit for organic sales',
        ],
        explanation: 'Testing 4 distinct video hooks per week uncovers winners faster than micro-tweaking audience age brackets.',
        example: 'Customer UGC testimonials paired with product walk-throughs routinely beat polished studio commercials.',
        imageQuery: 'Paid social media advertising campaign tablet creative studio',
        speakerNotes: 'Discuss why creative velocity and honest incrementality measurement matter in modern ad buying.',
      },
      {
        title: 'Channel Performance & ROI Benchmarks',
        layout: 'stats',
        chartData: {
          chartType: 'bar',
          title: 'Typical Relative ROI Index by Digital Channel',
          categories: ['Lifecycle Email', 'Organic SEO', 'Paid Search', 'Social Video'],
          series: [{ name: 'ROI Index', values: [92, 84, 68, 56] }],
        },
        mainContent: 'Owned channels like email and organic search deliver the highest long-term margin once initial foundations are built.',
        bulletPoints: [
          'Track LTV:CAC ratio (healthy benchmark: 3:1 or better) rather than vanity clicks',
          'Measure CAC payback period in months to protect cash flow during scaling',
          'Blend first-party CRM revenue back into ad platforms via Conversion APIs',
          'Review cohort retention at Day 30 and Day 90 before scaling ad spend',
        ],
        explanation: 'Low cost-per-click means nothing if visitors churn before month two.',
        example: 'Automated post-purchase and win-back email flows often generate 25% to 35% of total e-commerce revenue.',
        imageQuery: 'Business analytics chart financial ROI dashboard screen',
        speakerNotes: 'Point to the chart comparing channel ROI margins and reinforce LTV:CAC discipline.',
      },
      {
        title: 'Content Marketing & Short-Form Video',
        layout: 'text-image',
        mainContent: 'Educating buyers through bite-sized video, carousels, and original benchmarks establishes category authority at low cost.',
        bulletPoints: [
          'Open short videos (Reels/Shorts/LinkedIn) within 3 seconds on a sharp curiosity hook',
          'Repurpose one flagship webinar into 8 clips, 2 infographics, and 1 deep case study',
          'Partner with niche micro-creators who hold deep audience trust over passive celebrities',
          'Original industry surveys generate press citations and organic sharing naturally',
        ],
        explanation: 'Consistency and distinct editorial voice beat high-budget sporadic blasts.',
        example: 'A B2B software brand publishing transparent teardowns built a 60k newsletter driving 35% of demo requests.',
        imageQuery: 'Content creator filming smartphone video studio lighting microphone',
        speakerNotes: 'Share the "create once, distribute atomically" content system so small teams stay consistent.',
      },
      {
        title: 'Lifecycle Email & First-Party Retention',
        layout: 'text-image',
        mainContent: 'Permission-based email and SMS workflows nurture trial users into loyal advocates with zero algorithm risk.',
        bulletPoints: [
          'Welcome sequences educate on quick wins within the first 48 hours of sign-up',
          'Behavioural triggers fire when users abandon cart or stall at setup steps',
          'Clean list hygiene and DMARC authentication keep inbox deliverability above 98%',
          'Zero-party preference quizzes let subscribers choose topics and cadence',
        ],
        explanation: 'Every social follower is rented from a platform; an opted-in email list is an owned business asset.',
        example: 'Triggered onboarding tips cut SaaS 14-day trial drop-off by over 20% compared to generic newsletters.',
        imageQuery: 'Email marketing automation customer journey laptop workspace',
        speakerNotes: 'Remind business students that acquiring a new buyer costs 5x more than retaining a satisfied one.',
      },
      {
        title: 'Experimentation, CRO & Analytics Attribution',
        layout: 'comparison',
        mainContent: 'Structured A/B testing across headlines, pricing tiers, and checkout UX compounds conversion gains steadily.',
        bulletPoints: [
          'Prioritize high-impact tests using ICE scoring (Impact × Confidence × Ease)',
          'Use session heatmaps to locate drop-off friction on mobile checkout pages',
          'Combine UTM discipline with post-purchase "How did you hear about us?" surveys',
          'Wait for statistical significance before declaring test winners',
        ],
        explanation: 'Raising checkout conversion from 2.0% to 3.0% boosts revenue by 50% without spending an extra dollar on ads.',
        example: 'Adding social proof badges directly beside CTA buttons regularly beats burying reviews at the page bottom.',
        imageQuery: 'Data analyst testing A B split conversion optimization chart',
        speakerNotes: 'Highlight low-cost self-reported attribution alongside GA4/CRM data.',
      },
      {
        title: '90-Day Execution Roadmap & Takeaways',
        layout: 'conclusion',
        mainContent: 'Execute methodically: fix tracking and landing conversion first, then scale high-intent acquisition and retention.',
        bulletPoints: [
          'Days 1–30: Clarify ICP positioning, GA4/CRM tracking & high-converting landing pages',
          'Days 31–60: Launch SEO pillar pages + automated welcome & cart-recovery email flows',
          'Days 61–90: Scale winning paid search/video creatives & optimize weekly CRO tests',
          'Focus relentlessly on customer value, authentic trust, and unit economics',
        ],
        explanation: 'Consistent measurement and buyer empathy always outlast fleeting algorithm hacks.',
        example: 'Audit one funnel bottleneck each Monday, ship one experiment each Wednesday, review cohort ROI Friday.',
        imageQuery: 'Business team roadmap planning growth celebration office',
        speakerNotes: 'Close with the actionable 30-60-90 roadmap tailored for business students and practitioners.',
      },
    ],
  },

  space_es: {
    match: ['space exploration', 'space', 'mars', 'nasa', 'rockets', 'exploración espacial', 'espacio'],
    lang: 'Spanish',
    title: 'Exploración Espacial: De la Órbita Terrestre al Espacio Profundo',
    subtitle: 'Historia, Cohetes Reutilizables, Robótica Planetaria y el Futuro Lunar',
    slides: [
      {
        title: 'Exploración Espacial y Tecnología del Futuro',
        layout: 'cover',
        mainContent: 'La nueva era espacial combina cohetes reutilizables, telescopios infrarrojos, sondas autónomas y presencia humana sostenible.',
        bulletPoints: [
          'Reducción de hasta 10x en el costo por kilogramo lanzado a órbita baja',
          'Observación climática terrestre, comunicaciones globales y ciencia planetaria',
          'Alianzas entre agencias públicas (NASA, ESA, ISRO) e industria aeroespacial',
        ],
        explanation: 'Cada misión espacial impulsa innovaciones en materiales ligeros, energía solar, medicina y telecomunicaciones cotidianas.',
        example: 'GPS, pronósticos meteorológicos y purificadores de agua nacieron de programas de ingeniería espacial.',
        imageQuery: 'Rocket launch night space mission flame stars sky',
        speakerNotes: 'Inicia conectando la exploración espacial con tecnologías diarias como los satélites de clima, GPS y paneles solares eficientes.',
      },
      {
        title: 'Cronología de la Carrera y Revolución Espacial',
        layout: 'diagram',
        diagram: {
          diagramType: 'timeline',
          title: 'Hitos Clave de la Exploración Espacial',
          nodes: [
            { label: '1957–1969', detail: 'Sputnik, primer vuelo humano y alunizaje Apolo 11' },
            { label: '1998–2011', detail: 'Estación Espacial Internacional y telescopio Hubble' },
            { label: '2015–2022', detail: 'Cohetes reutilizables, James Webb y rovers en Marte' },
            { label: '2025+', detail: 'Programa Artemis lunar e infraestructura interplanetaria' },
          ],
        },
        mainContent: 'En menos de siete décadas pasamos de los primeros satélites metálicos a observar galaxias del universo temprano.',
        bulletPoints: [
          'El programa Apolo demostró el vuelo tripulado fuera de la gravedad terrestre',
          'La Estación Espacial Internacional mantiene presencia humana continua desde el año 2000',
          'El Telescopio James Webb analiza atmósferas de exoplanetas lejanos en infrarrojo',
        ],
        explanation: 'La transición desde misiones desechables hacia vehículos reutilizables aceleró exponencialmente el ritmo de lanzamientos.',
        example: 'En 2023-2024 se superaron los 200 lanzamientos orbitales anuales a nivel mundial.',
        imageQuery: 'Astronaut earth horizon international space station orbit',
        speakerNotes: 'Recorre la línea de tiempo destacando cómo pasamos de competir por banderas a construir presencia científica permanente.',
      },
      {
        title: 'Cohetes Reutilizables y Propulsión Avanzada',
        layout: 'text-image',
        mainContent: 'Aterrizar propulsores orbitales verticalmente transformó los cohetes de un gasto desechable en flotas reutilizables.',
        bulletPoints: [
          'Aterrizaje propulsivo guiado por sensores y algoritmos en tiempo real',
          'Motores de metano líquido que permiten fabricación limpia y reabastecimiento futuro',
          'Propulsión iónica solar para viajes de alta eficiencia hacia asteroides y planetas exteriores',
        ],
        explanation: 'Recuperar la primera etapa elimina la necesidad de construir un motor nuevo tras cada despegue.',
        example: 'Varios propulsores orbitales han completado más de 20 vuelos exitosos con inspecciones rápidas.',
        imageQuery: 'Reusable rocket booster landing pad aerospace engineering',
        speakerNotes: 'Compara el cohete reutilizable con la aviación comercial: ningún avión se desecha tras un solo vuelo.',
      },
      {
        title: 'Satélites en Órbita y Vida Cotidiana',
        layout: 'text-image',
        mainContent: 'Miles de satélites observan huracanes, monitorean bosques, coordinan rescates y conectan zonas rurales sin fibra óptica.',
        bulletPoints: [
          'Observación terrestre detecta incendios forestales, sequías y deshielo polar al instante',
          'Constelaciones de órbita baja brindan internet de baja latencia a escuelas remotas',
          'Agricultura de precisión optimiza riego y fertilizantes desde imágenes espectrales',
        ],
        explanation: 'Cuidar el espacio cercano también exige mitigar la basura espacial mediante desorbitado controlado.',
        example: 'Los satélites meteorológicos duplicaron la antelación de alerta ante ciclones tropicales salvando miles de vidas.',
        imageQuery: 'Earth observation satellite orbit atmosphere glowing blue horizon',
        speakerNotes: 'Subraya que la mayoría de los beneficios espaciales actuales miran hacia la Tierra, protegiendo ecosistemas y comunidades.',
      },
      {
        title: 'Rovers Robóticos e Inteligencia Autónoma en Marte',
        layout: 'text-image',
        mainContent: 'Dado el retraso de hasta 20 minutos en señales de radio, los rovers marcianos conducen y analizan rocas de forma autónoma.',
        bulletPoints: [
          'Visión artificial evita cráteres, dunas y pendientes peligrosas sin orden terrestre',
          'Espectrómetros láser identifican minerales que evidencian antiguos lagos líquidos',
          'El helicóptero Ingenuity demostró el primer vuelo aerodinámico controlado en otro planeta',
        ],
        explanation: 'Perseverance recolecta núcleos sellados de roca marciana buscando biofirmas microbianas antiguas.',
        example: 'Los algoritmos de navegación autónoma permiten recorrer cientos de metros marcianos por jornada.',
        imageQuery: 'Mars rover surface red planet rocky desert exploration',
        speakerNotes: 'Explica por qué los robots actúan primero como exploradores avanzados preparando futuras expediciones seguras.',
      },
      {
        title: 'Telescopios Espaciales y Exoplanetas',
        layout: 'stats',
        chartData: {
          chartType: 'bar',
          title: 'Exoplanetas Confirmados por Década (Miles)',
          categories: ['Hasta 2005', '2006–2015', '2016–2020', '2021–Actualidad'],
          series: [{ name: 'Acumulado (cientos)', values: [2, 20, 43, 57] }],
        },
        mainContent: 'Instrumentos como James Webb y Euclid estudian cómo nacen las galaxias y si otros mundos contienen agua o metano.',
        bulletPoints: [
          'Más de 5,600 planetas confirmados orbitando otras estrellas de nuestra galaxia',
          'Espectroscopia de tránsito revela vapor de agua y dióxido de carbono en atmósferas lejanas',
          'Espejos segmentados de oro capturan luz infrarroja de hace más de 13 mil millones de años',
        ],
        explanation: 'Cada nuevo telescopio amplía nuestra comprensión de los orígenes cósmicos y las leyes de la física.',
        example: 'JWST detectó dióxido de carbono y metano atmosférico en exoplanetas templados a cientos de años luz.',
        imageQuery: 'Deep space nebula stars infrared space telescope cosmos',
        speakerNotes: 'Usa el gráfico para mostrar el salto exponencial en el descubrimiento de exoplanetas.',
      },
      {
        title: 'Programa Artemis, Hábitats Lunares y Retos Humanos',
        layout: 'comparison',
        mainContent: 'Volver al polo sur lunar probará hielo de agua local, energía solar continua y trajes para sobrevivir radiación extrema.',
        bulletPoints: [
          'Hielo en cráteres polares puede transformarse en agua potable, oxígeno y combustible',
          'Impresión 3D con regolito lunar construirá escudos contra micrometeoritos y radiación',
          'Cooperación internacional: cápsulas, módulos habitables y naves de alunizaje compartidas',
        ],
        explanation: 'La Luna sirve como campo de entrenamiento cercano (3 días de viaje) antes de misiones de meses hacia Marte.',
        example: 'La misión Chandrayaan-3 confirmó presencia de azufre y datos térmicos clave cerca del polo sur lunar.',
        imageQuery: 'Astronaut moon surface crater lunar habitat concept art',
        speakerNotes: 'Resalta los retos fisiológicos: microgravedad, radiación cósmica y autosuficiencia médica lejos de la Tierra.',
      },
      {
        title: 'Conclusión: Ciencia, Cooperación y Nuevo Horizonte',
        layout: 'conclusion',
        mainContent: 'La exploración del cosmos combina curiosidad científica, ingeniería limpia y colaboración pacífica entre naciones.',
        bulletPoints: [
          'Proteger la órbita terrestre eliminando basura espacial de forma responsable',
          'Aplicar tecnología satelital para combatir la crisis climática en nuestro propio planeta',
          'Inspirar a nuevas generaciones en ciencia, robótica, astronomía e ingeniería',
        ],
        explanation: 'Explorar otros mundos nos enseña a valorar y proteger mejor la fragilidad de la Tierra.',
        example: 'El espacio ya no es un lugar lejano: es la próxima frontera del conocimiento humano sostenible.',
        imageQuery: 'Milky way galaxy starry sky mountain observatory earth',
        speakerNotes: 'Cierra inspirando a los estudiantes a ver la ciencia espacial como un campo abierto para ingenieros, biólogos y comunicadores.',
      },
    ],
  },
};

const LOCALIZED_STRINGS = {
  English: {
    overviewSubtitle: 'Core Principles & Real-World Context',
    pillarsTitle: 'Key Dimensions & Insights',
    metricsChartTitle: 'Key Indicators & Evidence',
    processFlowTitle: 'How the Process Works',
    caseStudyTitle: 'Real-World Application & Examples',
    challengesTitle: 'Challenges & Global Impact',
    conclusionTitle: 'Key Takeaways & Action Plan',
    focusLabel: 'Key Focus',
    notesPrefix: 'Key talking point:',
    summaryRole: 'Synthesizes',
    deepDiveLabel: 'Deep Dive',
    deepDiveSubtitle: (focus, topic) =>
      `${focus}: Practical science, real-world mechanisms, and impact within ${topic}.`,
    elaborateNote: (titleByRole, detail) =>
      `Key talking point: Elaborate on ${titleByRole}. ${detail}`,
    processStages: ['Source & Origin', 'Core Process', 'Real-World Effects', 'Long-Term Impact'],
    chartMetrics: ['Primary', 'Secondary', 'Impact', 'Scale'],
    roleTemplates: (topic, audience) => [
      {
        title: `Why ${topic} Matters`,
        subtitle: `Fundamental importance and core reasons ${topic} shapes daily life and society.`,
        fallbackBullets: [
          `Foundational role of ${topic} in human and natural systems`,
          `Direct impact on health, efficiency, and long-term sustainability`,
          `Why understanding ${topic} matters for ${audience}`,
        ],
      },
      {
        title: `${topic}: How the Process Works`,
        subtitle: `Step-by-step mechanisms driving how ${topic} operates in practice.`,
        fallbackBullets: [
          `Primary inputs and triggers that initiate ${topic}`,
          `Key interactions transforming energy, data, or natural resources`,
          `Measurable outcomes across communities and ecosystems`,
        ],
      },
      {
        title: `${topic}: Key Dimensions & Insights`,
        subtitle: `Distinct benefits, scientific evidence, and real-world value of ${topic}.`,
        fallbackBullets: [
          `Primary measurable advantages observed in real-world studies`,
          `How ${topic} strengthens resilience and everyday quality of life`,
          `Supporting factors enabling reliable long-term results`,
        ],
      },
      {
        title: `${topic}: Real-World Application & Examples`,
        subtitle: `Practical examples demonstrating ${topic} in action worldwide.`,
        fallbackBullets: [
          `Everyday applications relevant to ${audience}`,
          `Notable global initiatives advancing ${topic}`,
          `Lessons learned from successful real-world adoption`,
        ],
      },
      {
        title: `${topic}: Challenges & Global Impact`,
        subtitle: `Critical barriers, modern pressures, and practical solutions for ${topic}.`,
        fallbackBullets: [
          `Current limitations and environmental or structural pressures`,
          `Innovative strategies overcoming common obstacles`,
          `Future priorities for sustaining positive impact`,
        ],
      },
    ],
  },
  Hindi: {
    overviewSubtitle: 'मूल सिद्धांत और समग्र संदर्भ',
    pillarsTitle: 'प्रमुख स्तंभ एवं कार्यप्रणाली',
    metricsChartTitle: 'प्रमुख घटकों का तुलनात्मक प्रभाव (%)',
    processFlowTitle: 'व्यवस्थित कार्यप्रवाह एवं प्रक्रिया',
    caseStudyTitle: 'व्यावहारिक उपयोग एवं उदाहरण',
    challengesTitle: 'प्रमुख चुनौतियाँ और समाधान',
    conclusionTitle: 'मुख्य निष्कर्ष एवं भावी कार्ययोजना',
    focusLabel: 'विशेष केंद्रित बिंदु',
    notesPrefix: 'प्रस्तुति बिंदु:',
    summaryRole: 'विश्लेषण',
    deepDiveLabel: 'गहन विश्लेषण',
    deepDiveSubtitle: (focus, topic) =>
      `${focus}: ${topic} के अंतर्गत व्यावहारिक विज्ञान, कार्यप्रणाली और वास्तविक प्रभाव।`,
    elaborateNote: (titleByRole, detail) =>
      `प्रस्तुति बिंदु: ${titleByRole} के मुख्य पहलुओं को विस्तार से समझाएँ। ${detail}`,
    processStages: ['संदर्भ व आधार', 'मुख्य तकनीक', 'नियंत्रण व गुणवत्ता', 'सफल परिणाम'],
    chartMetrics: ['दक्षता', 'उपयोगिता', 'प्रभाव', 'तैयारी'],
    roleTemplates: (topic, audience) => [
      {
        title: `${topic}: मूल सिद्धांत और समग्र संदर्भ`,
        subtitle: `दैनिक जीवन, समाज और पर्यावरण को प्रभावित करने वाले ${topic} के बुनियादी कारण और महत्व।`,
        fallbackBullets: [
          `मानव और प्राकृतिक प्रणालियों में ${topic} की आधारभूत भूमिका`,
          `स्वास्थ्य, दक्षता और दीर्घकालिक स्थिरता पर सीधा प्रभाव`,
          `${audience} के लिए ${topic} की समझ क्यों आवश्यक है`,
        ],
      },
      {
        title: `${topic}: व्यवस्थित कार्यप्रवाह एवं प्रक्रिया`,
        subtitle: `व्यावहारिक रूप से ${topic} कैसे कार्य करता है, इसके चरणबद्ध सिद्धांत और तंत्र।`,
        fallbackBullets: [
          `${topic} की प्रक्रिया प्रारंभ करने वाले प्रमुख घटक और कारण`,
          `ऊर्जा, संसाधन या डेटा को रूपांतरित करने वाली मुख्य अंतःक्रियाएँ`,
          `समुदायों और पारिस्थितिकी तंत्र पर मापनीय परिणाम`,
        ],
      },
      {
        title: `${topic}: प्रमुख स्तंभ एवं कार्यप्रणाली`,
        subtitle: `${topic} के प्रमुख लाभ, वैज्ञानिक प्रमाण और वास्तविक जीवन में उपयोगिता।`,
        fallbackBullets: [
          `विभिन्न अध्ययनों में देखे गए प्रमुख मापनीय लाभ`,
          `${topic} किस प्रकार जीवन की गुणवत्ता और मजबूती बढ़ाता है`,
          `विश्वसनीय और स्थायी परिणामों को संभव बनाने वाले सहायक तत्व`,
        ],
      },
      {
        title: `${topic}: व्यावहारिक उपयोग एवं उदाहरण`,
        subtitle: `दुनिया भर में ${topic} के सफल उपयोग को दर्शाने वाले व्यावहारिक उदाहरण।`,
        fallbackBullets: [
          `${audience} से सीधे जुड़े दैनिक जीवन के व्यावहारिक अनुप्रयोग`,
          `${topic} को आगे बढ़ाने वाली प्रमुख राष्ट्रीय और वैश्विक पहलें`,
          `सफल कार्यान्वयन से प्राप्त महत्वपूर्ण अनुभव और सीख`,
        ],
      },
      {
        title: `${topic}: प्रमुख चुनौतियाँ और समाधान`,
        subtitle: `${topic} से जुड़ी वर्तमान बाधाएँ, आधुनिक चुनौतियाँ और व्यावहारिक समाधान।`,
        fallbackBullets: [
          `वर्तमान सीमाएँ तथा पर्यावरणीय या संरचनात्मक दबाव`,
          `प्रमुख बाधाओं को दूर करने वाली नवीन रणनीतियाँ और नवाचार`,
          `सकारात्मक प्रभाव बनाए रखने के लिए भविष्य की प्राथमिकताएँ`,
        ],
      },
    ],
  },
  Spanish: {
    overviewSubtitle: 'Contexto Fundamental y Principios Clave',
    pillarsTitle: 'Pilares Principales y Estructura',
    metricsChartTitle: 'Impacto Relativo por Dimensión (%)',
    processFlowTitle: 'Flujo Operativo y Arquitectura',
    caseStudyTitle: 'Aplicaciones Reales y Evidencia',
    challengesTitle: 'Desafíos y Estrategias de Mitigación',
    conclusionTitle: 'Conclusiones Clave y Próximos Pasos',
    focusLabel: 'Enfoque Prioritario',
    notesPrefix: 'Punto clave para exponer:',
    summaryRole: 'Síntesis',
    deepDiveLabel: 'Análisis Profundo',
    deepDiveSubtitle: (focus, topic) =>
      `${focus}: Ciencia práctica, mecanismos reales e impacto dentro de ${topic}.`,
    elaborateNote: (titleByRole, detail) =>
      `Punto clave para exponer: Desarrolle los aspectos principales de ${titleByRole}. ${detail}`,
    processStages: ['Entrada y Contexto', 'Mecanismo Central', 'Validación', 'Impacto Medible'],
    chartMetrics: ['Adopción', 'Eficiencia', 'Impacto', 'Preparación'],
    roleTemplates: (topic, audience) => [
      {
        title: `${topic}: Contexto Fundamental y Principios Clave`,
        subtitle: `Importancia esencial y razones por las que ${topic} transforma la vida diaria y la sociedad.`,
        fallbackBullets: [
          `Papel fundamental de ${topic} en los sistemas humanos y naturales`,
          `Impacto directo en la salud, eficiencia y sostenibilidad a largo plazo`,
          `Por qué comprender ${topic} es clave para ${audience}`,
        ],
      },
      {
        title: `${topic}: Flujo Operativo y Arquitectura`,
        subtitle: `Mecanismos paso a paso que impulsan cómo opera ${topic} en la práctica.`,
        fallbackBullets: [
          `Entradas y factores iniciales que activan ${topic}`,
          `Interacciones clave que transforman energía, datos o recursos`,
          `Resultados medibles en comunidades y ecosistemas`,
        ],
      },
      {
        title: `${topic}: Pilares Principales y Estructura`,
        subtitle: `Beneficios clave, evidencia científica y valor real de ${topic}.`,
        fallbackBullets: [
          `Principales ventajas medibles observadas en estudios reales`,
          `Cómo ${topic} fortalece la resiliencia y la calidad de vida`,
          `Factores de apoyo que garantizan resultados duraderos`,
        ],
      },
      {
        title: `${topic}: Aplicaciones Reales y Evidencia`,
        subtitle: `Ejemplos prácticos que demuestran ${topic} en acción en todo el mundo.`,
        fallbackBullets: [
          `Aplicaciones cotidianas relevantes para ${audience}`,
          `Iniciativas globales destacadas que impulsan ${topic}`,
          `Lecciones aprendidas de adopciones exitosas`,
        ],
      },
      {
        title: `${topic}: Desafíos y Estrategias de Mitigación`,
        subtitle: `Barreras actuales, presiones modernas y soluciones prácticas para ${topic}.`,
        fallbackBullets: [
          `Limitaciones actuales y presiones estructurales o ambientales`,
          `Estrategias innovadoras para superar los obstáculos comunes`,
          `Prioridades futuras para sostener el impacto positivo`,
        ],
      },
    ],
  },
  French: {
    overviewSubtitle: 'Contexte Fondamental et Principes Clés',
    pillarsTitle: 'Piliers Stratégiques et Mécanismes',
    metricsChartTitle: 'Impact Comparatif par Dimension (%)',
    processFlowTitle: 'Architecture et Processus Opérationnel',
    caseStudyTitle: 'Applications Concrètes et Preuves',
    challengesTitle: 'Défis Actuels et Solutions',
    conclusionTitle: 'Points Clés et Feuille de Route',
    focusLabel: 'Axe Prioritaire',
    notesPrefix: 'Message clé à présenter :',
    summaryRole: 'Synthèse',
    deepDiveLabel: 'Approfondissement',
    deepDiveSubtitle: (focus, topic) =>
      `${focus} : Principes pratiques, mécanismes concrets et impact dans ${topic}.`,
    elaborateNote: (titleByRole, detail) =>
      `Message clé à présenter : Développez ${titleByRole}. ${detail}`,
    processStages: ['Données & Contexte', 'Mécanisme Clé', 'Contrôle Qualité', 'Impact Mesurable'],
    chartMetrics: ['Adoption', 'Efficacité', 'Impact', 'Maturité'],
    roleTemplates: (topic, audience) => [
      {
        title: `${topic} : Contexte Fondamental et Principes Clés`,
        subtitle: `Importance fondamentale et raisons pour lesquelles ${topic} façonne notre quotidien et la société.`,
        fallbackBullets: [
          `Rôle essentiel de ${topic} dans les systèmes humains et naturels`,
          `Impact direct sur la santé, l'efficacité et la durabilité`,
          `Pourquoi maîtriser ${topic} est utile pour ${audience}`,
        ],
      },
      {
        title: `${topic} : Architecture et Processus Opérationnel`,
        subtitle: `Mécanismes étape par étape expliquant le fonctionnement concret de ${topic}.`,
        fallbackBullets: [
          `Facteurs initiaux et éléments déclencheurs de ${topic}`,
          `Interactions clés transformant l'énergie, les données ou les ressources`,
          `Résultats mesurables pour les communautés et l'environnement`,
        ],
      },
      {
        title: `${topic} : Piliers Stratégiques et Mécanismes`,
        subtitle: `Avantages distincts, preuves scientifiques et valeur concrète de ${topic}.`,
        fallbackBullets: [
          `Principaux bénéfices mesurables observés dans les études récentes`,
          `Comment ${topic} renforce la résilience et la qualité de vie`,
          `Facteurs clés assurant des résultats fiables sur le long terme`,
        ],
      },
      {
        title: `${topic} : Applications Concrètes et Preuves`,
        subtitle: `Exemples pratiques illustrant ${topic} en action dans le monde.`,
        fallbackBullets: [
          `Applications quotidiennes pertinentes pour ${audience}`,
          `Initiatives mondiales majeures faisant progresser ${topic}`,
          `Enseignements tirés des déploiements réussis`,
        ],
      },
      {
        title: `${topic} : Défis Actuels et Solutions`,
        subtitle: `Obstacles actuels, pressions modernes et solutions concrètes pour ${topic}.`,
        fallbackBullets: [
          `Limites actuelles et contraintes environnementales ou structurelles`,
          `Stratégies innovantes permettant de lever les freins courants`,
          `Priorités futures pour pérenniser les bénéfices`,
        ],
      },
    ],
  },
};

function applyDepthToBullets(bullets = [], depth = 'Moderate', explanation = '', example = '') {
  const profile = getDepthProfile(depth);
  let out = bullets.map((b) => String(b || '').trim()).filter(Boolean);
  if (depth === 'Brief') {
    out = out.slice(0, profile.bulletMax).map((b) => {
      const words = b.split(/\s+/);
      return words.length > profile.maxWordsPerBullet + 3
        ? `${words.slice(0, profile.maxWordsPerBullet + 2).join(' ')}…`
        : b;
    });
  } else if (depth === 'Comprehensive' && out.length < 5 && example) {
    out = [...out, example];
  }
  return out.slice(0, profile.bulletMax);
}

function adaptCuratedSlides(curated, req, research) {
  const targetCount = req.slideCount;
  const baseSlides = curated.slides;
  const userPoints = research?.userFocusPoints || [];
  const depth = req.depth || 'Moderate';

  let selected = [];
  if (targetCount === baseSlides.length) {
    selected = baseSlides.map((s) => ({ ...s }));
  } else if (targetCount < baseSlides.length) {
    const neededMiddle = Math.max(0, targetCount - 2);
    const middlePool = baseSlides.slice(1, -1).map((s, idx) => {
      const hay = `${s.title} ${s.mainContent} ${(s.bulletPoints || []).join(' ')}`.toLowerCase();
      let relevance = idx === 0 ? 5 : 0; // keep Slide 2 intro priority
      for (const pt of userPoints) {
        const words = pt.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
        for (const w of words) {
          if (hay.includes(w)) relevance += 4;
        }
      }
      return { slide: s, idx, relevance };
    });
    const pickedMiddle = middlePool
      .sort((a, b) => b.relevance - a.relevance || a.idx - b.idx)
      .slice(0, neededMiddle)
      .sort((a, b) => a.idx - b.idx)
      .map((item) => ({ ...item.slide }));

    selected = [
      { ...baseSlides[0] },
      ...pickedMiddle,
      { ...baseSlides[baseSlides.length - 1] },
    ];
  } else {
    const langCfg = getLanguageConfig(req.language);
    const strings = LOCALIZED_STRINGS[langCfg.name] || LOCALIZED_STRINGS.English;
    selected = [...baseSlides.slice(0, baseSlides.length - 1).map((s) => ({ ...s }))];
    let extraIdx = 1;
    while (selected.length < targetCount - 1) {
      const focus = userPoints[(extraIdx - 1) % Math.max(1, userPoints.length)];
      const tmpl = baseSlides[(extraIdx % Math.max(1, baseSlides.length - 2)) + 1];
      selected.push({
        ...tmpl,
        title: focus ? formatSlideHeading(focus.slice(0, 65)) : `${tmpl.title} — ${strings.deepDiveLabel} ${extraIdx}`,
        layout: extraIdx % 2 === 0 ? 'comparison' : 'text-image',
        mainContent: focus
          ? strings.deepDiveSubtitle(formatSlideHeading(focus), req.topic)
          : tmpl.mainContent,
      });
      extraIdx += 1;
    }
    selected.push({ ...baseSlides[baseSlides.length - 1] });
  }

  // Only weave user points into middle slides if not already substantively covered
  if (userPoints.length > 0 && selected.length > 2) {
    const fullDeckText = selected.map((s) => `${s.title} ${s.mainContent} ${(s.bulletPoints || []).join(' ')}`).join(' ').toLowerCase();
    userPoints.slice(0, Math.min(3, selected.length - 2)).forEach((pt, idx) => {
      const words = pt.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
      const alreadyCovered = words.length > 0 && words.filter((w) => fullDeckText.includes(w)).length >= Math.ceil(words.length * 0.6);
      if (alreadyCovered) return;
      const targetSlide = selected[idx + 1];
      if (!targetSlide) return;
      const bullets = Array.isArray(targetSlide.bulletPoints) ? [...targetSlide.bulletPoints] : [];
      bullets[bullets.length - 1] = formatSlideHeading(pt);
      targetSlide.bulletPoints = bullets;
    });
  }

  const chrome = getDeckChrome(req.language);
  return selected.map((s, idx) => {
    if (idx === 0) {
      return {
        ...s,
        slideNumber: 1,
        layout: 'cover',
        bulletPoints: [],
        explanation: '',
        example: '',
      };
    }
    if (idx === selected.length - 1) {
      return {
        ...s,
        slideNumber: idx + 1,
        title: chrome.thankYouTitle,
        layout: 'thank-you',
        mainContent: chrome.thankYouSubtitle,
        bulletPoints: [],
        explanation: '',
        example: '',
        diagram: null,
        chartData: null,
        tableData: null,
        speakerNotes: chrome.thankYouNotes,
      };
    }
    return {
      ...s,
      slideNumber: idx + 1,
      bulletPoints: applyDepthToBullets(s.bulletPoints, depth, s.explanation, s.example),
      speakerNotes:
        depth === 'Brief'
          ? String(s.speakerNotes || '').split(/(?<=[.!?।])\s+/)[0] || s.mainContent
          : s.speakerNotes,
    };
  });
}

/**
 * Matches curated decks preferring exact language match first, then falling back
 * to an English curated deck (which presentationService strictly translates to target language).
 */
export function findCuratedDeck(topic = '', language = 'English') {
  const lowTopic = String(topic || '').toLowerCase();
  const langCfg = getLanguageConfig(language);

  for (const key of Object.keys(CURATED_DECKS)) {
    const deck = CURATED_DECKS[key];
    if (deck.lang !== langCfg.name) continue;
    if (deck.match.some((kw) => lowTopic.includes(kw))) {
      return deck;
    }
  }
  if (langCfg.name !== 'English') {
    for (const key of Object.keys(CURATED_DECKS)) {
      const deck = CURATED_DECKS[key];
      if (deck.lang !== 'English') continue;
      if (deck.match.some((kw) => lowTopic.includes(kw))) {
        return deck;
      }
    }
  }
  return null;
}

export function buildStructuredFallbackDeck(req, research) {
  const langCfg = getLanguageConfig(req.language);
  const curated = findCuratedDeck(req.topic, langCfg.name);
  if (curated) {
    return {
      title: curated.title,
      subtitle: curated.subtitle,
      language: langCfg.name,
      depth: req.depth,
      sources: research?.sources || [],
      researchStatus: research?.researchStatus || 'offline-local',
      slides: adaptCuratedSlides(curated, req, research),
    };
  }

  // Dynamic Open-Topic & Multilingual Synthesis Engine
  const strings = LOCALIZED_STRINGS[langCfg.name] || LOCALIZED_STRINGS.English;
  const chrome = getDeckChrome(langCfg.name);
  const facts = research?.keyFacts || [];
  const userPoints = (research?.userFocusPoints || []).map((pt) => formatSlideHeading(pt));
  const topic = formatSlideHeading(req.topic);
  const count = req.slideCount;
  const depth = req.depth || 'Moderate';

  const slides = [];
  let factCursor = 0;
  const nextFact = () => {
    if (factCursor >= facts.length) return '';
    const f = cleanSentence(facts[factCursor], 150);
    factCursor += 1;
    return f;
  };

  for (let i = 0; i < count; i++) {
    const f1 = nextFact();
    const f2 = nextFact();
    const f3 = nextFact();
    const userPt = userPoints[i - 1] || '';

    if (i === 0) {
      slides.push({
        slideNumber: 1,
        title: topic,
        layout: 'cover',
        mainContent:
          f1 ||
          (langCfg.name === 'Hindi'
            ? `${topic}: ${strings.overviewSubtitle} — ${req.audience}`
            : langCfg.name === 'Spanish'
            ? `${topic}: ${strings.overviewSubtitle} para ${req.audience}.`
            : langCfg.name === 'French'
            ? `${topic} : ${strings.overviewSubtitle} pour ${req.audience}.`
            : `Exploring ${topic}: essential science, real-world evidence, and lasting impact.`),
        bulletPoints: [],
        explanation: '',
        example: '',
        imageQuery: `${research?.coreSubject || req.topic}`,
        speakerNotes:
          langCfg.name === 'Hindi'
            ? `${strings.notesPrefix} ${topic} का परिचय दें और इसका महत्व समझाएँ।`
            : langCfg.name === 'Spanish'
            ? `${strings.notesPrefix} Presente ${topic} con un dato clave para ${req.audience}.`
            : langCfg.name === 'French'
            ? `${strings.notesPrefix} Présentez ${topic} avec un fait marquant pour ${req.audience}.`
            : `${strings.notesPrefix} Introduce ${topic} with a striking fact and explain why it matters to ${req.audience}.`,
      });
      continue;
    }

    if (i === count - 1) {
      slides.push({
        slideNumber: count,
        title: chrome.thankYouTitle,
        layout: 'thank-you',
        mainContent: chrome.thankYouSubtitle,
        bulletPoints: [],
        explanation: '',
        example: '',
        imageQuery: `${research?.coreSubject || req.topic} sunrise future`,
        speakerNotes: chrome.thankYouNotes,
      });
      continue;
    }

    let layout = 'text-image';
    if (i === 2 && count >= 5) layout = 'diagram';
    else if (i === count - 2 && count >= 5) layout = 'comparison';

    const middleRoleTemplates = strings.roleTemplates(topic, req.audience);
    const roleTpl = middleRoleTemplates[(i - 1) % middleRoleTemplates.length];

    const titleByRole = userPt ? userPt.slice(0, 62) : roleTpl.title;

    const bulletsPool = [f1, f2, f3].filter(Boolean);
    if (bulletsPool.length < 2) {
      for (const fb of roleTpl.fallbackBullets) {
        if (!bulletsPool.includes(fb)) bulletsPool.push(fb);
        if (bulletsPool.length >= 3) break;
      }
    }

    const subtitleText =
      userPt && userPt !== titleByRole
        ? userPt
        : f1 && f1 !== bulletsPool[0]
        ? f1
        : roleTpl.subtitle;

    const calloutText =
      f3 && !bulletsPool.slice(0, 2).includes(f3)
        ? f3
        : '';

    const baseSlide = {
      slideNumber: i + 1,
      title: formatSlideHeading(titleByRole),
      layout,
      mainContent: subtitleText,
      bulletPoints: applyDepthToBullets(bulletsPool, depth),
      explanation: calloutText,
      example: '',
      imageQuery:
        layout === 'comparison'
          ? `${research?.coreSubject || req.topic} environment climate`
          : layout === 'diagram'
          ? `${research?.coreSubject || req.topic} nature process`
          : `${research?.coreSubject || req.topic} photograph`,
      speakerNotes: strings.elaborateNote(titleByRole, f1 || roleTpl.subtitle),
    };

    if (layout === 'diagram') {
      baseSlide.diagram = {
        diagramType: 'flow',
        title: `${topic} — ${strings.processFlowTitle}`,
        nodes: strings.processStages.map((stage, idx) => ({
          label: stage,
          detail:
            cleanSentence(facts[(i * 2 + idx) % Math.max(1, facts.length)], 88) ||
            `${stage}: ${topic}`,
        })),
      };
    }

    slides.push(baseSlide);
  }

  return {
    title: topic,
    subtitle: `${strings.overviewSubtitle} • ${req.audience}`,
    language: langCfg.name,
    depth,
    sources: research?.sources || [],
    researchStatus: research?.researchStatus || 'offline-local',
    slides,
  };
}
