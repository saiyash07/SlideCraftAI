import { estimatePromptQuality } from '../utils/promptScoreUtils.js';

export const PREDEFINED_TEST_CASES = [
  {
    id: 'tc-1',
    name: 'Test Case 1',
    topic: 'Importance of Trees',
    audience: 'College Students',
    slideCount: 8,
    durationMinutes: 10,
    depth: 'Detailed',
    language: 'English',
    objective: 'Present the ecological, climatic, soil/water, and urban importance of trees with solutions.',
    tone: 'Educational',
    complexity: 'Intermediate',
    additionalInfo: 'Cover carbon sequestration, biodiversity, urban cooling, and deforestation.',
  },
  {
    id: 'tc-2',
    name: 'Test Case 2',
    topic: 'Artificial Intelligence in Healthcare',
    audience: 'Healthcare Leaders & Medical Students',
    slideCount: 10,
    durationMinutes: 14,
    depth: 'Comprehensive',
    language: 'English',
    objective: 'Analyze clinical AI imaging, workflows, predictive alerts, drug discovery, and governance.',
    tone: 'Professional',
    complexity: 'Advanced',
    additionalInfo: 'Include clinical imaging, ambient documentation, dataset bias, and FDA compliance.',
  },
  {
    id: 'tc-3',
    name: 'Test Case 3',
    topic: 'Renewable Energy',
    audience: 'सामान्य दर्शक एवं छात्र',
    slideCount: 8,
    durationMinutes: 10,
    depth: 'Moderate',
    language: 'Hindi',
    objective: 'सौर, पवन, स्मार्ट ग्रिड और ऊर्जा भंडारण के महत्व को सरल और प्रभावी ढंग से प्रस्तुत करना।',
    tone: 'Educational',
    complexity: 'Intermediate',
    additionalInfo: 'सौर ऊर्जा, पवन ऊर्जा, बैटरी भंडारण और चुनौतियों पर ध्यान दें।',
  },
  {
    id: 'tc-4',
    name: 'Test Case 4',
    topic: 'Digital Marketing Strategies',
    audience: 'Business Students',
    slideCount: 10,
    durationMinutes: 15,
    depth: 'Detailed',
    language: 'English',
    objective: 'Demonstrate full-funnel acquisition, SEO, paid creative testing, retention, and ROI benchmarks.',
    tone: 'Academic',
    complexity: 'Intermediate',
    additionalInfo: 'Include SEO, social media video, email retention, and attribution.',
  },
  {
    id: 'tc-5',
    name: 'Test Case 5',
    topic: 'Space Exploration',
    audience: 'Estudiantes Universitarios',
    slideCount: 8,
    durationMinutes: 10,
    depth: 'Moderate',
    language: 'Spanish',
    objective: 'Presentar la evolución de cohetes reutilizables, rovers en Marte, telescopios y el programa Artemis.',
    tone: 'Educational',
    complexity: 'Intermediate',
    additionalInfo: 'Incluir línea de tiempo espacial, Marte, exoplanetas y el programa lunar Artemis.',
  },
];

function buildSampleBrief(req) {
  const paceMinutes = (req.durationMinutes / req.slideCount).toFixed(1);
  const structureMap = {
    'Artificial Intelligence in Education': [
      'Title & Framing: AI in Higher Education',
      'Introduction: Why Traditional Classrooms Are Evolving',
      'Core Pillar 1: Adaptive & Personalised Learning Systems',
      'Core Pillar 2: Automated Feedback & Academic Assistants',
      'Real-World Applications on Campus',
      'Ethical Risks: Bias, Academic Integrity & Privacy',
      'Future Readiness: Skills College Students Need',
      'Conclusion, Takeaways & Suggested References',
    ],
    'Climate Change and Sustainability': [
      'Title: Climate Change and Practical Sustainability',
      'Introduction: Understanding Global Warming Basics',
      'Key Drivers: Greenhouse Gases & Energy Systems',
      'Observable Impacts on Weather & Ecosystems',
      'Clean Energy Transition: Solar, Wind & Storage',
      'Circular Economy & Waste Reduction',
      'Sustainable Food & Urban Mobility Choices',
      'Individual vs Policy-Level Action',
      'Real-World Community Success Story',
      'Conclusion & Everyday Action Checklist',
    ],
    'Cybersecurity Awareness': [
      'Title: Cybersecurity Awareness for Modern Teams',
      'Introduction: Why Human Behaviour Is the First Line of Defence',
      'Threat Vector 1: Phishing & Social Engineering',
      'Threat Vector 2: Credential Reuse & Weak Authentication',
      'Threat Vector 3: Ransomware & Unsecured Networks',
      'Workplace Case Study: Spotting a Red-Flag Email',
      'Preventive Best Practices & Incident Reporting',
      'Conclusion & Daily Security Checklist',
    ],
    'Digital Marketing Strategies': [
      'Title: Modern Digital Marketing Strategies',
      'Introduction: Evolution from Traditional to Data-Driven Channels',
      'Search Engine Optimisation (SEO) & Content Authority',
      'Paid Acquisition: Search & Social Ad Funnels',
      'Social Media Community & Creator Partnerships',
      'Email Lifecycle & Retention Automation',
      'Conversion Rate Optimisation & Landing Pages',
      'Analytics, Attribution & KPI Measurement',
      'Applied Brand Case Study',
      'Conclusion & Strategic Takeaways',
    ],
    'Space Exploration and Future Technology': [
      'Title: Journey Beyond Earth — Space Exploration & Future Tech',
      'Introduction: Why Humans Explore Space',
      'Reusable Rockets & Lower Launch Costs',
      'Robotic Explorers: Mars Rovers & Deep-Space Telescopes',
      'Living in Orbit: Space Stations & Habitats',
      'Space Tech You Use Every Day (GPS, Weather, Materials)',
      'Future Frontiers: Lunar Bases & Interplanetary Travel',
      'Conclusion & Careers in Space Science',
    ],
  };

  const suggestedStructure =
    structureMap[req.topic] || buildGenericOutline(req.topic, req.slideCount);

  return {
    topic: req.topic,
    audience: req.audience,
    objective: req.objective,
    expectedDepth: `${req.complexity} depth (~${paceMinutes} min per slide across ${req.slideCount} slides)`,
    appropriateTone: `${req.tone} tone tailored for ${req.audience} in ${req.language}`,
    suggestedSlideStructure: suggestedStructure.slice(0, req.slideCount),
    keyFocusAreas: [
      `Direct alignment with objective: ${req.objective}`,
      `Avoid overlap across consecutive slides by assigning a single distinct angle per slide`,
      `Include concrete examples relatable to ${req.audience}`,
    ],
    isDemo: true,
    mode: 'demo',
  };
}

function buildGenericOutline(topic, count) {
  const base = [
    `Title: ${topic}`,
    `Introduction & Relevance of ${topic}`,
    `Background & Core Foundations`,
    `Primary Mechanisms & Key Frameworks`,
    `Practical Applications & Case Example`,
    `Challenges, Limitations & Risk Analysis`,
    `Emerging Trends & Future Outlook`,
    `Strategic Synthesis & Actionable Takeaways`,
  ];
  const extras = [
    `Comparative Perspective & Benchmarks`,
    `Implementation Roadmap & Best Practices`,
    `Measurement Metrics & Evaluation`,
    `Stakeholder Impact & Real-World Evidence`,
  ];
  while (base.length < count) {
    const next = extras[(base.length - 8) % extras.length];
    base.splice(base.length - 1, 0, `${next} — ${topic}`);
  }
  return base.slice(0, count);
}

export function buildDemoInitialPrompt(req) {
  const promptText = `Create a ${req.slideCount}-slide presentation on "${req.topic}" for ${req.audience}.
The presentation should last about ${req.durationMinutes} minutes and achieve this objective: ${req.objective}.
Use a ${req.tone.toLowerCase()} tone in ${req.language} and include bullet points, visuals, and speaker notes for each slide.`;

  return {
    version: 1,
    label: 'Version 1 — Initial Prompt',
    prompt: promptText,
    weaknesses: [
      'Lacks an explicit AI role and presentation design perspective.',
      'Does not assign distinct responsibilities to each slide, which often causes AI models to repeat the same introductory points.',
      'Provides no bullet-length limits, explanation depth rules, or visual format guidance.',
      'Does not specify structured output fields or accuracy/anti-filler constraints.',
    ],
    scores: estimatePromptQuality(promptText, req),
    isDemo: true,
    mode: 'demo',
  };
}

export function buildDemoImprovedPrompt(req, brief) {
  const outline = (brief?.suggestedSlideStructure || buildGenericOutline(req.topic, req.slideCount))
    .map((s, idx) => `  - Slide ${idx + 1}: ${s}`)
    .join('\n');

  const promptText = `Act as an expert instructional presentation designer and subject-matter communicator.

Presentation Objective:
${req.objective}

Target Audience & Register:
- Audience: ${req.audience}
- Complexity: ${req.complexity}
- Tone: ${req.tone} | Language: ${req.language}
- Constraints: Exactly ${req.slideCount} slides designed for a ${req.durationMinutes}-minute talk.

Logical Sequencing Plan:
${outline}

Content & Quality Directives:
1. Avoid repetition: Every slide must introduce a new concept, angle, or example without restating earlier slides.
2. Provide concise, scannable slide bullets paired with clear explanations tailored to ${req.audience}.
3. Include relevant, grounded real-world examples where appropriate.
4. Provide actionable presenter speaker notes for every slide aligned with the ${req.durationMinutes}-minute pacing.`;

  return {
    version: 2,
    label: 'Version 2 — Improved Prompt',
    prompt: promptText,
    improvementsOverV1: [
      'Added an explicit expert presentation designer role definition.',
      'Embedded audience complexity, tone, language, and pacing constraints.',
      'Introduced a slide-by-slide sequencing blueprint to eliminate overlapping slides.',
      'Added explicit anti-repetition, example inclusion, and speaker note instructions.',
    ],
    scores: estimatePromptQuality(promptText, req),
    isDemo: true,
    mode: 'demo',
  };
}

export function buildDemoFinalPrompt(req, brief) {
  const outline = (brief?.suggestedSlideStructure || buildGenericOutline(req.topic, req.slideCount))
    .map((s, idx) => `  - Slide ${idx + 1}: ${s}`)
    .join('\n');

  const promptText = `You are a senior presentation strategist, educator, and visual communication architect.

[PRESENTATION CONTEXT]
- Topic: ${req.topic}
- Target Audience: ${req.audience} (${req.complexity} level)
- Communication Objective: ${req.objective}
- Tone & Language: ${req.tone} in ${req.language}
- Format & Pacing: Exactly ${req.slideCount} slides for a ${req.durationMinutes}-minute presentation (~${(req.durationMinutes / req.slideCount).toFixed(1)} min/slide).
${req.style ? `- Preferred Visual Style: ${req.style}\n` : ''}${req.additionalInstructions ? `- Additional Instructions: ${req.additionalInstructions}\n` : ''}
[SLIDE-BY-SLIDE CONTENT DISTRIBUTION]
Follow this non-overlapping narrative progression so each slide uniquely advances the objective:
${outline}

[STRICT SLIDE DESIGN & FORMATTING RULES]
1. Slide Titles: Write crisp, insight-led titles (max 9 words) that state the takeaway rather than generic labels.
2. Bullet Point Limitations: Use 3 to 5 concise bullets per content slide (under 15 words per bullet); never dump paragraphs onto slides.
3. Explanations & Examples: Provide a clear, audience-appropriate explanation and a concrete, relatable real-world example or evidence point for core slides.
4. Visual Suggestions: Specify a concrete graphic, diagram, comparison matrix, or chart suited to each slide's message.
5. Speaker Notes: Write natural, 40–70 word presenter talking points per slide that expand on the bullets without reading them verbatim.
6. Conclusion & References: End with specific, actionable takeaways tied to the objective and include credible source/reference suggestions when factual claims appear.

[ACCURACY & ANTI-REPETITION CHECKS]
- Do NOT repeat concepts, definitions, or bullet phrasing across different slides.
- Avoid generic filler sentences or unsupported statistics; cite established frameworks or suggest verifiable sources instead.
- Return valid structured JSON containing slideNumber, slideType, title, mainContent, bulletPoints, explanation, example, suggestedVisual, and speakerNotes for every slide.`;

  return {
    version: 3,
    label: 'Version 3 — Final Optimised Prompt',
    prompt: promptText,
    improvementsOverV2: [
      'Added strict bullet-length and title-conciseness constraints to keep slides scannable.',
      'Mandated structured per-slide fields (explanation, grounded example, visual specification, and 40–70 word speaker notes).',
      'Added explicit conclusion specificity, reference suggestions, and factual/anti-repetition verification rules.',
      'Defined exact structured JSON output expectations for reliable downstream slide rendering and PPTX automation.',
    ],
    scores: estimatePromptQuality(promptText, req),
    isDemo: true,
    mode: 'demo',
  };
}

const SAMPLE_DECKS = {
  'Artificial Intelligence in Education': [
    {
      slideNumber: 1,
      slideType: 'title',
      title: 'Artificial Intelligence in Higher Education',
      mainContent: 'How intelligent systems are reshaping learning, feedback, and campus workflows for college students.',
      bulletPoints: [
        'Audience: College Students | Duration: 10 Minutes',
        'Objective: Explain how AI is transforming education',
        'Focus: Adaptive tools, academic support, and responsible adoption',
      ],
      explanation: 'Sets the stage for how AI moves beyond novelty chatbots into structured academic workflows.',
      example: 'University pilot programmes integrating AI tutors into introductory computer science and writing labs.',
      suggestedVisual: 'Clean hero banner showing a student workspace connected to adaptive learning nodes.',
      speakerNotes: 'Welcome everyone. Over the next ten minutes, we will explore how artificial intelligence is changing how college students learn, receive feedback, and prepare for modern careers—along with the critical guardrails you need to use it responsibly.',
    },
    {
      slideNumber: 2,
      slideType: 'introduction',
      title: 'Why Traditional Classrooms Need Adaptability',
      mainContent: 'One-size-fits-all lecture pacing leaves gaps when 100+ students enter with different backgrounds.',
      bulletPoints: [
        'Large lecture halls limit real-time personalised Q&A',
        'Delayed grading slows down concept correction',
        'Students study outside 9-to-5 office hours',
      ],
      explanation: 'Highlights structural bottlenecks in higher education that AI tools are uniquely suited to address.',
      example: 'A first-year calculus course where 40% of students struggle on prerequisite algebra steps.',
      suggestedVisual: 'Split comparison: Fixed-pace classroom timeline vs. responsive feedback loop.',
      speakerNotes: 'Think about a typical 150-seat lecture hall. Even the most dedicated professor cannot pause for every individual question or grade problem sets overnight. AI helps bridge that timing and personalisation gap without replacing human mentorship.',
    },
    {
      slideNumber: 3,
      slideType: 'concept',
      title: 'Adaptive Learning Engines Personalise Study Paths',
      mainContent: 'AI platforms diagnose mastery gaps and dynamically adjust practice difficulty.',
      bulletPoints: [
        'Knowledge-tracing models map mastered vs. weak concepts',
        'Spaced repetition schedules optimise memory retention',
        'Hints scaffold problem solving instead of giving raw answers',
      ],
      explanation: 'Adaptive learning engines evaluate student responses in real time to select the next best exercise.',
      example: 'Khanmigo and Duolingo Max adapting question difficulty immediately after a learner misses a step.',
      suggestedVisual: 'Flowchart showing Student Response -> Mastery Model -> Next Tailored Activity.',
      speakerNotes: 'The first major shift is adaptive learning. Rather than assigning identical worksheets to everyone, AI tracks which concepts you have mastered and serves targeted practice right at the edge of your skill level.',
    },
    {
      slideNumber: 4,
      slideType: 'concept',
      title: 'Instant Feedback and Research Assistance',
      mainContent: 'Generative AI accelerates drafting, code debugging, and literature synthesis.',
      bulletPoints: [
        'Line-by-line explanations for programming errors',
        'Structured critique on essay clarity and argument flow',
        'Rapid summarisation of dense academic papers',
      ],
      explanation: 'When used as a Socratic coach, AI turns passive reading into active iterative refinement.',
      example: 'Using an AI coding assistant to explain why a recursion base case fails rather than copying the fix.',
      suggestedVisual: 'Before/after card showing raw draft or stack trace alongside structured diagnostic feedback.',
      speakerNotes: 'Second, consider feedback speed. Waiting two weeks for lab feedback stalls momentum. Today, students can test hypotheses, debug code logic, and spot structural gaps in essays within seconds—provided they inspect every suggestion critically.',
    },
    {
      slideNumber: 5,
      slideType: 'example',
      title: 'Campus Operations and Accessibility Gains',
      mainContent: 'Beyond coursework, AI expands access for multilingual and neurodivergent learners.',
      bulletPoints: [
        'Live lecture transcription and multilingual captions',
        'Text-to-speech and simplified reading guides',
        '24/7 administrative advising for course prerequisites',
      ],
      explanation: 'Accessibility tools powered by speech recognition and NLP lower barriers across diverse campuses.',
      example: 'Real-time captioning helping international students review technical terminology after STEM lectures.',
      suggestedVisual: 'Three-icon grid highlighting Captions, Reading Support, and Smart Advising.',
      speakerNotes: 'Transformation is not limited to homework. Automated lecture transcripts, instant translations, and smarter advising bots make campus resources far more inclusive for international students and learners with different accessibility needs.',
    },
    {
      slideNumber: 6,
      slideType: 'analysis',
      title: 'Critical Risks: Hallucinations, Bias, and Integrity',
      mainContent: 'Uncritical reliance on AI undermines deep learning and introduces factual errors.',
      bulletPoints: [
        'Models can fabricate citations and statistics confidently',
        'Over-offloading writing weakens critical reasoning skills',
        'Training data biases affect grading and recommendation tools',
      ],
      explanation: 'Academic rigor requires verifying primary sources and maintaining transparent authorship.',
      example: 'Students submitting fabricated journal DOIs generated by an unverified language model.',
      suggestedVisual: 'Warning matrix pairing each AI risk with a practical student verification habit.',
      speakerNotes: 'However, AI introduces real hazards. Language models predict plausible text—they do not verify truth. Fabricated citations, subtle bias, and skipping the struggle of writing can hurt both your grades and your long-term competence.',
    },
    {
      slideNumber: 7,
      slideType: 'analysis',
      title: 'Building AI Literacy for Future Careers',
      mainContent: 'Employers expect graduates who can prompt, audit, and collaborate with AI systems.',
      bulletPoints: [
        'Formulate precise context-rich prompts and constraints',
        'Cross-check outputs against primary peer-reviewed sources',
        'Follow course syllabi and institutional disclosure policies',
      ],
      explanation: 'Shifts the student role from passive consumer to critical AI orchestrator.',
      example: 'Documenting prompt iterations and verification steps in an engineering design portfolio.',
      suggestedVisual: '3-step competency loop: Prompt -> Verify -> Synthesise.',
      speakerNotes: 'Graduating with AI literacy means knowing how to direct tools cleanly, spot where they fail, and add human judgement. Treat AI as a junior lab partner whose work you always review and sign off on.',
    },
    {
      slideNumber: 8,
      slideType: 'conclusion',
      title: 'Conclusion and Practical Next Steps',
      mainContent: 'AI enhances college learning when paired with curiosity, verification, and academic integrity.',
      bulletPoints: [
        'Use adaptive AI to diagnose gaps, not bypass practice',
        'Verify every claim and citation independently',
        'Suggested reading: UNESCO Guidance on Generative AI in Education (2023)',
      ],
      explanation: 'Synthesises the core transformation while leaving students with concrete habits and credible references.',
      example: 'Start your next study session by asking an AI tutor to quiz you with three conceptual questions.',
      suggestedVisual: 'Summary takeaway banner with three actionable checklist items and reference footer.',
      speakerNotes: 'To wrap up: AI is transforming education by making personalisation and rapid feedback widely accessible, yet true mastery still belongs to the learner. Audit outputs, respect academic policies, and use these tools to deepen understanding. Thank you.',
    },
  ],
  'Climate Change and Sustainability': [
    {
      slideNumber: 1,
      slideType: 'title',
      title: 'Climate Change and Practical Sustainability',
      mainContent: 'Understanding planetary warming drivers and actionable solutions for everyday life and communities.',
      bulletPoints: [
        'Audience: General Audience | Duration: 12 Minutes',
        'Objective: Explain climate change and practical sustainability solutions',
        'Scope: Science basics, impacts, clean energy, and daily actions',
      ],
      explanation: 'Introduces the presentation with an accessible, solution-oriented framing.',
      example: 'Global transition from fossil-heavy grids toward community solar and circular cities.',
      suggestedVisual: 'Split graphic showing Earth atmosphere balance alongside renewable energy icons.',
      speakerNotes: 'Hello everyone. Today we will unpack the science behind climate change in plain language and focus on practical sustainability solutions that communities and households can genuinely adopt.',
    },
    {
      slideNumber: 2,
      slideType: 'introduction',
      title: 'The Greenhouse Effect in Simple Terms',
      mainContent: 'Heat-trapping gases naturally warm Earth, but excess emissions overload the balance.',
      bulletPoints: [
        'Sunlight warms Earth surface and radiates upward as heat',
        'Carbon dioxide and methane trap outgoing infrared energy',
        'Industrial fossil fuel use raised atmospheric CO2 by ~50%',
      ],
      explanation: 'Clarifies the physical mechanism without dense atmospheric physics jargon.',
      example: 'Think of greenhouse gases like adding extra blankets on a bed—heat escapes much more slowly.',
      suggestedVisual: 'Simple diagram of incoming sunlight vs. trapped heat around Earth.',
      speakerNotes: 'To understand climate change, picture a blanket. A thin natural blanket of gases keeps Earth livable. Since the Industrial Revolution, burning coal, oil, and gas has thickened that blanket, trapping extra heat.',
    },
    {
      slideNumber: 3,
      slideType: 'concept',
      title: 'Where Global Emissions Come From',
      mainContent: 'Five everyday sectors account for nearly all human-caused greenhouse emissions.',
      bulletPoints: [
        'Electricity and heat generation from fossil fuels',
        'Road, aviation, and maritime transportation',
        'Manufacturing (steel, cement) and agriculture/land use',
      ],
      explanation: 'Shows why solving climate change requires changes across power, transport, industry, and food.',
      example: 'Cement and steel production alone generate roughly 15% of global industrial emissions.',
      suggestedVisual: 'Horizontal bar chart breaking down emissions by Energy, Transport, Industry, Agriculture, and Buildings.',
      speakerNotes: 'Where does that extra carbon come from? Mostly from powering buildings, moving people and goods, making materials like steel and concrete, and producing food. Seeing the breakdown helps us target high-impact fixes.',
    },
    {
      slideNumber: 4,
      slideType: 'analysis',
      title: 'Observable Impacts Around the World',
      mainContent: 'Rising average temperatures intensify extreme weather, sea-level rise, and ecosystem stress.',
      bulletPoints: [
        'More frequent heatwaves and prolonged regional droughts',
        'Warmer oceans fueling heavier rainfall and coastal flooding',
        'Disrupted crop yields and shifting wildlife habitats',
      ],
      explanation: 'Connects global average temperature rise to tangible local disruptions.',
      example: 'Coastal municipalities upgrading stormwater drainage due to heavier single-day rainfall events.',
      suggestedVisual: 'Four-quadrant impact visual: Heat, Oceans, Food Systems, Infrastructure.',
      speakerNotes: 'Even a 1.2 degree Celsius global average rise shifts the odds of extreme events. Warmer air holds more moisture, which turns normal storms into floods while drying out other regions.',
    },
    {
      slideNumber: 5,
      slideType: 'concept',
      title: 'Clean Energy Transition: Solar, Wind, and Storage',
      mainContent: 'Renewable electricity has become the cheapest new power source in most regions.',
      bulletPoints: [
        'Utility solar and wind costs dropped sharply over the last decade',
        'Grid-scale batteries store daytime solar for evening peaks',
        'Heat pumps replace gas furnaces at triple the efficiency',
      ],
      explanation: 'Highlights proven engineering solutions already scaling globally.',
      example: 'Regions pairing rooftop solar with community battery banks to stabilise evening electricity prices.',
      suggestedVisual: 'Clean energy flow diagram: Solar/Wind -> Battery Storage -> Electrified Homes & EVs.',
      speakerNotes: 'Now for the encouraging news: clean energy technology has scaled faster than expected. Pairing cheap solar and wind with modern batteries and electric heat pumps cuts emissions directly at the source.',
    },
    {
      slideNumber: 6,
      slideType: 'concept',
      title: 'The Circular Economy: Beyond Recycling',
      mainContent: 'Designing products for repair, reuse, and material recovery cuts industrial waste.',
      bulletPoints: [
        'Prioritise durability and right-to-repair over disposables',
        'Refurbish electronics to reduce rare-earth mining demand',
        'Compost organics to prevent landfill methane emissions',
      ],
      explanation: 'Shifts focus from end-of-pipe recycling to eliminating waste by design.',
      example: 'Modular smartphones and laptop designs allowing users to swap batteries in five minutes.',
      suggestedVisual: 'Circular loop icon comparing Linear (Take-Make-Waste) vs. Circular (Make-Use-Repair-Recover).',
      speakerNotes: 'Sustainability is not just about blue recycling bins. A circular economy keeps materials in use longer through repairable electronics, refillable packaging, and composting food scraps so they do not release methane in landfills.',
    },
    {
      slideNumber: 7,
      slideType: 'example',
      title: 'Smarter Mobility and Sustainable Diets',
      mainContent: 'Everyday transport and food choices strongly influence household carbon footprints.',
      bulletPoints: [
        'Walking, cycling, and public transit cut urban tailpipe emissions',
        'Electric vehicles reduce lifetime emissions as grids green',
        'Plant-rich meals and cutting food waste save land and water',
      ],
      explanation: 'Translates macro sectors into approachable personal habits without guilt.',
      example: 'Shifting two weekly meals to plant-forward recipes and planning groceries to cut household food waste.',
      suggestedVisual: 'Two-column card comparing Mobility upgrades and Kitchen/Food waste habits.',
      speakerNotes: 'On a personal level, two areas carry outsized leverage: how we move and what we waste. Combining transit or EVs with smarter grocery planning reduces both emissions and monthly household expenses.',
    },
    {
      slideNumber: 8,
      slideType: 'analysis',
      title: 'Individual Action Meets Systemic Policy',
      mainContent: 'Lasting climate progress combines personal habits with civic and corporate change.',
      bulletPoints: [
        'Consumer choices send market signals for greener products',
        'City zoning, transit funding, and building codes multiply impact',
        'Corporate supply-chain standards drive industrial decarbonisation',
      ],
      explanation: 'Avoids placing the entire burden on individuals while showing how civic participation matters.',
      example: 'Local residents supporting municipal bike-lane networks and green energy aggregation.',
      suggestedVisual: 'Concentric circles: Household Habits -> Community Initiatives -> National Policy.',
      speakerNotes: 'People often ask whether individual actions even matter. They do—especially when combined with community action and policy. Voting for clean transit, joining local energy programmes, and supporting transparent businesses scale change.',
    },
    {
      slideNumber: 9,
      slideType: 'example',
      title: 'Real-World Success: Cities Leading Transition',
      mainContent: 'Urban centres worldwide prove green infrastructure improves public health and resilience.',
      bulletPoints: [
        'Urban tree canopies cool neighbourhoods during summer heatwaves',
        'Electrified bus fleets cut urban air pollution and noise',
        'Energy-efficient retrofits lower utility bills for renters',
      ],
      explanation: 'Demonstrates immediate quality-of-life co-benefits of sustainability projects.',
      example: 'Copenhagen and Singapore expanding shaded transit corridors and sponge-city parks.',
      suggestedVisual: 'Before/after urban street illustration showing shaded trees, bike lanes, and electric buses.',
      speakerNotes: 'Sustainability is not about sacrifice—look at cities investing in urban trees, electric buses, and cool roofs. Those upgrades cut emissions while making streets quieter, cleaner, and healthier today.',
    },
    {
      slideNumber: 10,
      slideType: 'conclusion',
      title: 'Conclusion and Your Practical Starting Checklist',
      mainContent: 'Every fraction of a degree prevented matters—start with high-impact, practical steps.',
      bulletPoints: [
        'Audit home energy efficiency and shift to clean power options',
        'Cut food waste and choose repairable, durable goods',
        'Suggested source: IPCC Sixth Assessment Synthesis Report (2023)',
      ],
      explanation: 'Leaves the general audience empowered with three concrete steps and a credible scientific reference.',
      example: 'Pick one home efficiency upgrade and one weekly mobility or food habit to test this month.',
      suggestedVisual: 'Clean 3-step action card with IPCC reference citation at bottom.',
      speakerNotes: 'In closing, climate change is a solvable engineering and coordination challenge. Start with one practical change at home, support clean initiatives in your community, and stay informed through credible science. Thank you.',
    },
  ],
  'Cybersecurity Awareness': [
    {
      slideNumber: 1,
      slideType: 'title',
      title: 'Cybersecurity Awareness for Working Professionals',
      mainContent: 'Recognising everyday digital threats and building reliable preventive workplace habits.',
      bulletPoints: [
        'Audience: Working Professionals | Duration: 10 Minutes',
        'Objective: Educate users on cyber threats and prevention',
        'Focus: Phishing, authentication, ransomware, and response',
      ],
      explanation: 'Frames cybersecurity as a practical daily professional skill rather than purely an IT issue.',
      example: 'Protecting company client records, financial approvals, and remote access accounts.',
      suggestedVisual: 'Midnight navy shield icon linked to email, laptop, and cloud workspace badges.',
      speakerNotes: 'Welcome team. Most workplace security incidents start not with complex code exploits, but with an everyday email or password shortcut. In ten minutes, we will cover the top threats you face and simple habits that stop them.',
    },
    {
      slideNumber: 2,
      slideType: 'introduction',
      title: 'Why Human Vigilance Is the Core Defence',
      mainContent: 'Technical firewalls cannot stop an attack if an employee unknowingly grants access.',
      bulletPoints: [
        'Attackers target busy staff with urgent, realistic requests',
        'Remote and hybrid work expand endpoints beyond office networks',
        'Early reporting limits blast radius before data leaves the system',
      ],
      explanation: 'Explains why every employee plays an active security role alongside IT tools.',
      example: 'A finance coordinator pausing to verify an unusual vendor bank-change request by phone.',
      suggestedVisual: 'Layered security diagram highlighting People, Process, and Technology.',
      speakerNotes: 'Modern organisations spend heavily on firewalls and endpoint tools, yet attackers routinely bypass them by targeting human trust. When you pause and verify, you act as the strongest layer in our security architecture.',
    },
    {
      slideNumber: 3,
      slideType: 'concept',
      title: 'Threat 1: Phishing and Social Engineering',
      mainContent: 'Deceptive emails, texts, and calls manipulate urgency or authority to steal credentials.',
      bulletPoints: [
        'Urgent payroll, IT password reset, or executive gift-card lures',
        'Lookalike domains swapping letters (e.g., rnicrosoft vs microsoft)',
        'Unexpected attachments (.zip, macro-enabled docs) or QR codes',
      ],
      explanation: 'Breaks down concrete warning signs professionals can spot in under ten seconds.',
      example: 'An email claiming your HR benefits expire in two hours unless you log in via an unfamiliar link.',
      suggestedVisual: 'Annotated mock email highlighting 4 red flags: Sender domain, Urgency, Link URL, Attachment.',
      speakerNotes: 'Phishing remains the number-one entry point. Always hover over links before clicking, inspect the exact sender domain, and treat sudden urgency around money or logins as a mandatory stop-and-verify signal.',
    },
    {
      slideNumber: 4,
      slideType: 'concept',
      title: 'Threat 2: Password Reuse and Weak Access',
      mainContent: 'Reusing personal passwords at work lets a single public data breach unlock corporate systems.',
      bulletPoints: [
        'Credential stuffing bots test leaked email-password pairs automatically',
        'Short or predictable passwords fall rapidly to automated cracking',
        'Multi-Factor Authentication (MFA) blocks most stolen-password logins',
      ],
      explanation: 'Shows why unique passphrases plus phishing-resistant MFA drastically cut account takeover risk.',
      example: 'Using a work password manager to generate unique 16-character passphrases paired with authenticator MFA.',
      suggestedVisual: 'Comparison visual: Single reused lock vs. Password Manager + MFA hardware/app verification.',
      speakerNotes: 'If you use the same password on a shopping site and your work inbox, a breach at that retailer compromises our company. Use our approved password manager for unique passphrases and never approve unexpected MFA push prompts.',
    },
    {
      slideNumber: 5,
      slideType: 'concept',
      title: 'Threat 3: Ransomware and Unsecured Networks',
      mainContent: 'Malicious payloads encrypt shared drives and expose sensitive data on untrusted networks.',
      bulletPoints: [
        'Ransomware spreads via unpatched software and infected links',
        'Public airport or cafe Wi-Fi enables traffic interception',
        'Unapproved USB drives or shadow SaaS apps bypass IT oversight',
      ],
      explanation: 'Connects routine device hygiene—updates, VPNs, and approved apps—to preventing costly downtime.',
      example: 'Enabling company VPN before opening client files on hotel Wi-Fi during business travel.',
      suggestedVisual: 'Three-card threat overview: Unpatched OS, Public Wi-Fi, Shadow Apps.',
      speakerNotes: 'Beyond email, watch your environment. Keep OS and browser updates on schedule, switch on the corporate VPN on public Wi-Fi, and avoid uploading company files into unvetted third-party web tools.',
    },
    {
      slideNumber: 6,
      slideType: 'example',
      title: 'Workplace Scenario: Auditing a Suspicious Request',
      mainContent: 'Applying a 30-second verification checklist prevents business email compromise.',
      bulletPoints: [
        'Step 1: Check sender address character-by-character',
        'Step 2: Confirm unusual payment or access changes via known phone',
        'Step 3: Report suspicious messages using the IT phishing button',
      ],
      explanation: 'Walks professionals through a concrete real-world decision sequence.',
      example: 'An email purportedly from the CFO asks to wire funds before 5 PM; calling the CFO desk line exposes the spoof.',
      suggestedVisual: '3-step decision flow: Pause -> Verify Out-of-Band -> Report to Security.',
      speakerNotes: 'Let us walk through a real scenario. Suppose you get an urgent wire or login request from leadership. Never reply to the email thread to verify—call a known internal extension or message them on our verified workspace chat.',
    },
    {
      slideNumber: 7,
      slideType: 'analysis',
      title: 'Preventive Daily Habits and Incident Response',
      mainContent: 'Fast, blame-free reporting turns a potential breach into a contained near-miss.',
      bulletPoints: [
        'Lock workstations (Win+L / Ctrl+Cmd+Q) whenever stepping away',
        'Store confidential files only in encrypted company repositories',
        'Report accidental clicks immediately—minutes matter for containment',
      ],
      explanation: 'Encourages psychological safety so employees report mistakes immediately instead of hiding them.',
      example: 'Notifying IT within two minutes of clicking a suspect link so session tokens can be revoked instantly.',
      suggestedVisual: 'Daily Hygiene Checklist paired with Incident Escalation workflow.',
      speakerNotes: 'If you ever do click something suspicious, do not panic or stay quiet. Security teams prefer a five-minute false alarm over a five-day silent breach. Immediate reporting lets IT revoke sessions and protect everyone.',
    },
    {
      slideNumber: 8,
      slideType: 'conclusion',
      title: 'Conclusion: Your 4-Point Security Commitment',
      mainContent: 'Consistent everyday habits protect our clients, colleagues, and company reputation.',
      bulletPoints: [
        'Verify urgent requests out-of-band before clicking or transferring',
        'Use unique passphrases + MFA on every work account',
        'Suggested reference: NIST Cybersecurity Framework & CISA Phishing Guidance',
      ],
      explanation: 'Reinforces key preventive behaviours with authoritative security standards.',
      example: 'Check your top three work logins today to ensure unique passwords and MFA are active.',
      suggestedVisual: 'Summary grid of the 4 core security habits with NIST/CISA reference note.',
      speakerNotes: 'To summarise: inspect links, use unique passphrases with MFA, secure remote connections, and report early. Small daily precautions keep our workplace resilient. Thank you for your attention.',
    },
  ],
  'Digital Marketing Strategies': [
    {
      slideNumber: 1,
      slideType: 'title',
      title: 'Digital Marketing Strategies and Applications',
      mainContent: 'Integrating search, content, paid media, lifecycle retention, and analytics for measurable growth.',
      bulletPoints: [
        'Audience: Business Students | Duration: 15 Minutes',
        'Objective: Explain digital marketing strategies and applications',
        'Scope: Full-funnel acquisition, conversion, and attribution',
      ],
      explanation: 'Frames digital marketing as an integrated full-funnel business discipline.',
      example: 'Comparing how B2B SaaS and D2C retail brands combine organic and paid channels.',
      suggestedVisual: 'Modern marketing funnel graphic linking Awareness, Consideration, Conversion, and Retention.',
      speakerNotes: 'Welcome everyone. Over the next fifteen minutes, we will examine the core digital marketing strategies driving modern businesses—moving systematically across the customer funnel from discovery to long-term retention.',
    },
    {
      slideNumber: 2,
      slideType: 'introduction',
      title: 'Shift from Broadcast Ads to Measurable Funnels',
      mainContent: 'Digital channels allow precise audience targeting, experimentation, and real-time ROI tracking.',
      bulletPoints: [
        'Two-way engagement replaces one-way mass broadcasting',
        'Granular segmentation by intent, behaviour, and lifecycle stage',
        'Continuous A/B testing lowers customer acquisition cost (CAC)',
      ],
      explanation: 'Establishes why business students must connect marketing channels to unit economics.',
      example: 'Tracking cost per qualified lead in search ads versus print magazine placements.',
      suggestedVisual: 'Side-by-side table: Traditional Broadcast vs. Performance Digital Funnel.',
      speakerNotes: 'Unlike legacy billboards or print ads, digital marketing connects every campaign touchpoint to measurable user behaviour. That shift makes marketing directly accountable to customer acquisition cost and lifetime value.',
    },
    {
      slideNumber: 3,
      slideType: 'concept',
      title: 'Search Engine Optimisation (SEO) and Content Authority',
      mainContent: 'SEO captures high-intent demand organically by matching helpful content to user queries.',
      bulletPoints: [
        'Technical SEO: Fast page loads, crawlability, and clean structure',
        'On-page strategy: Answering search intent with authoritative guides',
        'Compounding ROI: Evergreen articles drive traffic without ad spend',
      ],
      explanation: 'Explains how SEO builds long-term defensible traffic assets.',
      example: 'HubSpot publishing free templates and calculators that rank for thousands of buyer keywords.',
      suggestedVisual: 'Three-pillar diagram: Technical Foundation, Intent Content, Authority Links.',
      speakerNotes: 'Let us start at high-intent discovery: SEO. When buyers actively search for solutions, ranking organically builds trust and compounds over time because you do not pay for every single click.',
    },
    {
      slideNumber: 4,
      slideType: 'concept',
      title: 'Paid Acquisition: Search and Paid Social Funnels',
      mainContent: 'Paid media delivers immediate reach and scalable testing when paired with tight targeting.',
      bulletPoints: [
        'Paid Search (PPC) captures existing bottom-of-funnel intent',
        'Paid Social creates demand among lookalike and interest audiences',
        'Creative iteration and negative keywords prevent wasted budget',
      ],
      explanation: 'Contrasts demand capture (search) with demand generation (social).',
      example: 'An e-commerce brand testing three short-form video hooks on social while bidding on brand terms in search.',
      suggestedVisual: 'Two-card matrix comparing PPC Intent Capture vs. Paid Social Demand Generation.',
      speakerNotes: 'Paid search and paid social play very different roles. Search captures people already looking to buy today, while social introduces your product visually to people who fit your buyer profile but have not searched yet.',
    },
    {
      slideNumber: 5,
      slideType: 'concept',
      title: 'Social Community and Creator Partnerships',
      mainContent: 'Authentic storytelling and niche creators build credibility faster than polished brand ads.',
      bulletPoints: [
        'Micro-creators often achieve higher engagement and trust per dollar',
        'User-generated content (UGC) provides relatable social proof',
        'Platform-native formats outperform recycled corporate banners',
      ],
      explanation: 'Highlights how social trust transfers from credible creators to emerging brands.',
      example: 'A fitness brand partnering with collegiate athletes for honest training-day product demos.',
      suggestedVisual: 'Creator-to-Customer trust flywheel graphic.',
      speakerNotes: 'Modern buyers are sceptical of generic brand claims. Partnering with niche creators and encouraging genuine customer reviews turns social channels into scalable word-of-mouth engines.',
    },
    {
      slideNumber: 6,
      slideType: 'concept',
      title: 'Email Marketing and Lifecycle Automation',
      mainContent: 'Owned channels protect margins by nurturing leads and retaining repeat customers.',
      bulletPoints: [
        'Zero algorithm dependency: Direct inbox access to subscribers',
        'Behavioural triggers: Welcome series, onboarding, cart recovery',
        'Retention economics: Raising repeat purchase rate lifts LTV',
      ],
      explanation: 'Explains why email and CRM automation remain among the highest-ROI digital channels.',
      example: 'A SaaS product sending tailored onboarding tips based on which features a trial user clicked.',
      suggestedVisual: 'Automated lifecycle timeline: Signup -> Welcome -> Activation -> Renewal.',
      speakerNotes: 'Acquiring a customer once is expensive; keeping them is where profit lives. Automated email and lifecycle messaging guide new users to their first success milestone without relying on paid retargeting.',
    },
    {
      slideNumber: 7,
      slideType: 'analysis',
      title: 'Conversion Rate Optimisation (CRO) and Landing Pages',
      mainContent: 'Improving post-click page clarity multiplies return across all traffic channels.',
      bulletPoints: [
        'Match ad headline directly to landing page value proposition',
        'Eliminate form friction and clarify next-step CTAs',
        'Use A/B split testing to validate layout hypotheses',
      ],
      explanation: 'Demonstrates the leverage of fixing leaks in the conversion funnel before buying more traffic.',
      example: 'Simplifying a B2B demo request form from 9 fields to 3 fields to lift conversion rate.',
      suggestedVisual: 'Funnel leak graphic showing 2% -> 4% conversion doubling revenue at equal ad spend.',
      speakerNotes: 'Before doubling your ad budget, inspect your landing page. Doubling a conversion rate from two percent to four percent doubles your leads without spending an extra dollar on clicks.',
    },
    {
      slideNumber: 8,
      slideType: 'analysis',
      title: 'Marketing Analytics, KPIs, and Attribution',
      mainContent: 'Business decisions depend on tracking CAC, LTV, ROAS, and multi-touch journeys.',
      bulletPoints: [
        'Vanity metrics (impressions) vs. revenue metrics (CAC, LTV)',
        'Multi-touch attribution weighs awareness and closing channels',
        'Cohort analysis reveals whether acquired customers actually stay',
      ],
      explanation: 'Equips business students with the core financial metrics used by marketing leaders.',
      example: 'Comparing LTV:CAC ratios across organic SEO leads versus paid social cohorts after 6 months.',
      suggestedVisual: 'KPI dashboard mockup showing CAC, LTV, Conversion Rate, and Channel Attribution.',
      speakerNotes: 'In boardrooms, likes and impressions rarely win budgets. Focus on Customer Acquisition Cost, Lifetime Value, and cohort retention so you can prove which channels generate durable profit.',
    },
    {
      slideNumber: 9,
      slideType: 'example',
      title: 'Applied Case: Omnichannel Launch Playbook',
      mainContent: 'A coordinated D2C skincare launch illustrates how channels reinforce one another.',
      bulletPoints: [
        'Pre-launch: Creator teasers + waitlist email capture',
        'Launch week: Paid social retargeting + branded search defence',
        'Post-launch: Replenishment email flows + educational SEO blog',
      ],
      explanation: 'Synthesises individual tactics into a cohesive Go-To-Market campaign sequence.',
      example: 'Converting early waitlist subscribers at launch, then retargeting video viewers with social proof.',
      suggestedVisual: 'Three-phase campaign timeline: Pre-Launch, Launch Spike, Evergreen Retention.',
      speakerNotes: 'Look at how these pieces interlock in practice: creators build early waitlist signups, search and social capture launch demand, and automated email plus SEO drive profitable repeat orders months later.',
    },
    {
      slideNumber: 10,
      slideType: 'conclusion',
      title: 'Conclusion and Strategic Framework',
      mainContent: 'Winning digital strategies align customer intent, clear messaging, and unit economics.',
      bulletPoints: [
        'Balance short-term paid acquisition with compounding owned/organic assets',
        'Optimise conversion journeys before scaling ad spend',
        'Suggested reading: Kotler et al., Marketing 5.0 & Google Analytics documentation',
      ],
      explanation: 'Summarises core strategic principles for business students entering marketing or product roles.',
      example: 'Audit any brand you admire this week by mapping its search, social, landing page, and email flow.',
      suggestedVisual: 'Strategic triad card: Reach + Relevance + Retention.',
      speakerNotes: 'To conclude, great digital marketing is never a collection of isolated hacks. Pair clear positioning with full-funnel measurement, protect retention through owned channels, and let real customer data guide every iteration. Thank you.',
    },
  ],
  'Space Exploration and Future Technology': [
    {
      slideNumber: 1,
      slideType: 'title',
      title: 'Space Exploration and Future Technology',
      mainContent: 'Discovering how rockets, robots, and space inventions shape life on Earth and beyond.',
      bulletPoints: [
        'Audience: School Students | Duration: 10 Minutes',
        'Objective: Introduce space exploration and emerging technologies',
        'Topics: Reusable rockets, Mars rovers, daily tech, future bases',
      ],
      explanation: 'Sparks curiosity with accessible, exciting language suited to school students.',
      example: 'Watching a rocket booster land upright on an ocean platform after launching satellites.',
      suggestedVisual: 'Vibrant space illustration showing Earth horizon, rocket launch, and Mars rover.',
      speakerNotes: 'Hi everyone! Have you ever wondered how astronauts live in orbit or how technology built for space ends up in your backpack or phone? Over the next ten minutes, let us explore the future of space!',
    },
    {
      slideNumber: 2,
      slideType: 'introduction',
      title: 'Why Do Humans Explore Space?',
      mainContent: 'Curiosity, planetary science, and protecting Earth drive missions beyond our atmosphere.',
      bulletPoints: [
        'Answer big questions about how planets and stars formed',
        'Monitor Earth climate, storms, and forests from orbit',
        'Inspire breakthroughs in robotics, medicine, and clean power',
      ],
      explanation: 'Explains both the scientific wonder and practical Earth benefits of space exploration.',
      example: 'Weather satellites spotting hurricanes days early so coastal towns can prepare safely.',
      suggestedVisual: 'Three-bubble infographic: Discovery, Earth Protection, New Inventions.',
      speakerNotes: 'Space exploration is not just about visiting distant worlds—it also helps us protect our home planet. Satellites track wildfires, predict storms, and help engineers invent tougher, lighter materials.',
    },
    {
      slideNumber: 3,
      slideType: 'concept',
      title: 'Reusable Rockets Changed Everything',
      mainContent: 'Landing and reusing rocket boosters makes launching satellites dramatically cheaper.',
      bulletPoints: [
        'Older rockets burned up or sank in the ocean after one flight',
        'Modern boosters steer themselves back with grid fins and sensors',
        'Lower launch costs let universities and students build mini-satellites',
      ],
      explanation: 'Uses a clear airplane analogy so school students immediately grasp why reusability matters.',
      example: 'Imagine throwing away a commercial airplane after one trip—reusable rockets fix that problem.',
      suggestedVisual: 'Comparison graphic: Single-use rocket vs. Self-landing reusable booster.',
      speakerNotes: 'Think about flying on an airplane: it would cost millions per ticket if we threw the plane away after one flight! Reusable rockets work the same way—landing safely so they can fly again.',
    },
    {
      slideNumber: 4,
      slideType: 'example',
      title: 'Robotic Explorers: Rovers and Space Telescopes',
      mainContent: 'Smart robots go where conditions are too harsh or distant for astronauts today.',
      bulletPoints: [
        'Mars rovers test rocks and search for signs of ancient water',
        'Autonomous navigation helps rovers avoid boulders on Mars',
        'Infrared space telescopes peer back billions of years in time',
      ],
      explanation: 'Shows how robotics and AI work together across millions of kilometres of space.',
      example: 'NASA Perseverance rover and Ingenuity helicopter scouting rocky Mars craters together.',
      suggestedVisual: 'Showcase card of a Mars rover with labels: Camera Mast, Robotic Arm, Solar/Nuclear Power.',
      speakerNotes: 'Because radio signals take up to twenty minutes to reach Mars, rovers cannot be driven like remote-control cars. Engineers give them smart onboard software to dodge rocks and pick science targets safely.',
    },
    {
      slideNumber: 5,
      slideType: 'concept',
      title: 'Living and Working in Orbit',
      mainContent: 'Space stations act as floating science laboratories in microgravity.',
      bulletPoints: [
        'Astronauts float because the station is in continuous free fall',
        'Closed-loop systems recycle up to 98% of onboard water',
        'Microgravity experiments grow cleaner crystals and human tissue',
      ],
      explanation: 'Connects daily astronaut life to real biology and materials research.',
      example: 'Studying how plants grow upward without gravity inside orbital growth chambers.',
      suggestedVisual: 'Cross-section diagram of an orbital space lab with solar arrays and research modules.',
      speakerNotes: 'Aboard orbital space stations, astronauts experience weightlessness while orbiting Earth sixteen times every day. They recycle nearly every drop of water and run experiments that gravity makes impossible on the ground.',
    },
    {
      slideNumber: 6,
      slideType: 'example',
      title: 'Space Tech You Already Use Every Day',
      mainContent: 'Inventions created for astronauts quietly power modern everyday gadgets.',
      bulletPoints: [
        'Smartphone camera sensors evolved from tiny spacecraft imagers',
        'GPS satellites guide maps, rideshares, and emergency rescues',
        'Scratch-resistant lenses, memory foam, and cordless tools',
      ],
      explanation: 'Makes space engineering relatable to students daily lives.',
      example: 'Every time you open a phone map or snap a photo, you are relying on space-era engineering.',
      suggestedVisual: 'Grid linking Space Origin -> Everyday Item (Camera, GPS, Sneakers/Foam, Cordless Drill).',
      speakerNotes: 'You might not realise it, but you use space technology before breakfast! From phone camera chips and GPS navigation to cordless vacuums and memory foam, NASA and space spin-offs are everywhere.',
    },
    {
      slideNumber: 7,
      slideType: 'analysis',
      title: 'Next Frontiers: Lunar Bases and Deep Space',
      mainContent: 'Emerging propulsion, 3D-printed habitats, and AI assistants aim for sustainable Moon stays.',
      bulletPoints: [
        '3D printers could build radiation shields using Moon dust',
        'Solar and compact nuclear power keep bases running in lunar night',
        'Laser communications beam HD data across millions of miles',
      ],
      explanation: 'Introduces realistic near-future technologies students could help build in their careers.',
      example: 'Artemis missions planning sustainable science outposts near the Moon south pole ice deposits.',
      suggestedVisual: 'Futuristic Moon base concept showing 3D-printed dome, solar towers, and rover.',
      speakerNotes: 'What comes next? Instead of brief visits, engineers are designing 3D-printed habitats using local Moon dust, laser internet links, and ice-mining rovers to make the Moon a stepping stone toward Mars.',
    },
    {
      slideNumber: 8,
      slideType: 'conclusion',
      title: 'Conclusion: Your Future in Space Science',
      mainContent: 'Space exploration needs coders, biologists, artists, and engineers—not only pilots.',
      bulletPoints: [
        'Reusable rockets and smart robots are opening a new space era',
        'Space tech improves daily life and climate monitoring on Earth',
        'Explore more: NASA Space Place & ESA Kids learning portals',
      ],
      explanation: 'Closes with an encouraging, inclusive call to curiosity for school students.',
      example: 'Join a school robotics club or try building a simple satellite tracking project.',
      suggestedVisual: 'Inspiring career badges: Robotics, Coding, Earth Science, Habitat Design.',
      speakerNotes: 'To wrap up: space is no longer just for astronauts in capsules—it needs programmers, doctors, designers, and curious students like you. Keep asking questions, and maybe one day your code or experiment will fly in orbit. Thank you!',
    },
  ],
};

function buildDynamicCustomSlides(req) {
  const outline = buildGenericOutline(req.topic, req.slideCount);
  const pace = (req.durationMinutes / req.slideCount).toFixed(1);
  const extraRaw = (req.additionalInstructions || '').trim();
  const extraClauses = extraRaw
    ? extraRaw
        .split(/[,;\n.]+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 3)
    : [];

  return outline.map((heading, idx) => {
    const slideNumber = idx + 1;
    let slideType = 'concept';
    if (idx === 0) slideType = 'title';
    else if (idx === 1) slideType = 'introduction';
    else if (idx === outline.length - 1) slideType = 'conclusion';
    else if (idx % 3 === 1) slideType = 'example';
    else if (idx >= outline.length - 2) slideType = 'analysis';

    const cleanTitle = heading.replace(/^[^:]+:\s*/, '').slice(0, 78);
    const focusClause =
      extraClauses.length > 0
        ? extraClauses[(idx - 1 + extraClauses.length) % extraClauses.length]
        : '';

    if (slideType === 'title') {
      return {
        slideNumber,
        slideType,
        title: req.topic,
        mainContent: `${req.objective}`,
        bulletPoints: [
          `Audience: ${req.audience} (${req.complexity} level)`,
          `Pacing: ${req.slideCount} slides over ${req.durationMinutes} min (~${pace} min/slide)`,
          extraRaw ? `Key focus: ${extraRaw.slice(0, 75)}` : `Tone: ${req.tone} in ${req.language}`,
        ],
        explanation: `Sets clear expectations for "${req.topic}", connecting directly to ${req.audience} and the stated goal: ${req.objective}`,
        example: extraRaw
          ? `Tailored around presenter guidance: ${extraRaw.slice(0, 90)}`
          : `Structured to keep every slide strictly focused on ${req.topic}.`,
        suggestedVisual: `${req.topic} hero photography paired with section agenda.`,
        speakerNotes: `Welcome everyone. Over the next ${req.durationMinutes} minutes, we will explore ${req.topic} specifically for ${req.audience}. Our core objective is to ${req.objective.toLowerCase()} ${extraRaw ? `We will also pay special attention to ${extraRaw}.` : ''}`,
      };
    }

    if (slideType === 'conclusion') {
      return {
        slideNumber,
        slideType,
        title: `Conclusion & Actionable Takeaways: ${req.topic}`,
        mainContent: `Synthesising the core principles of ${req.topic} to achieve: ${req.objective}`,
        bulletPoints: [
          `Core insight: How ${req.topic} directly serves ${req.audience}`,
          focusClause
            ? `Priority takeaway on ${focusClause}`
            : `Practical application step for ${req.topic} starting this week`,
          `Critical checklist: verify domain data, edge cases, and real-world impact`,
          `Suggested next reading: peer-reviewed literature & primary documentation on ${req.topic}`,
        ],
        explanation: `Draws together the evidence, mechanisms, and trade-offs of ${req.topic} into concrete steps calibrated for ${req.complexity.toLowerCase()} understanding.`,
        example: `Review one specific case of ${req.topic} discussed today and map how it applies to your own context.`,
        suggestedVisual: `Three-column summary grid capturing key takeaways for ${req.topic}.`,
        speakerNotes: `To wrap up our session on ${req.topic}, let us revisit our goal: ${req.objective} Keep these three takeaways front of mind as you apply ${req.topic} in practice, and let us open the floor for questions.`,
      };
    }

    const angleTemplates = [
      {
        label: `Why ${req.topic} Matters Today`,
        title: `Introduction & Context: ${req.topic}`,
        main: `Establishes the real-world relevance and urgency of ${req.topic} for ${req.audience}.`,
        bullets: [
          `Core context: What defines ${req.topic} in modern practice`,
          `Relevance to ${req.audience}: Solving real challenges aligned with "${req.objective.slice(0, 52)}"`,
          focusClause
            ? `Dedicated spotlight: ${focusClause}`
            : `Key shift driving renewed focus on ${req.topic}`,
          `Scope of this ${req.durationMinutes}-minute exploration`,
        ],
        explanation: `Before diving into mechanics, this slide grounds ${req.topic} in tangible problems that ${req.audience} care about so every following concept has clear purpose.`,
        example: `Opening real-world illustration showing ${req.topic} in action today.`,
        visual: `Context photograph & timeline highlighting the rise of ${req.topic}.`,
      },
      {
        label: `Core Mechanisms of ${req.topic}`,
        title: `Foundational Principles of ${req.topic}`,
        main: `Unpacks the essential building blocks, concepts, and terminology behind ${req.topic}.`,
        bullets: [
          `Primary elements and how each component interacts inside ${req.topic}`,
          `Core causal mechanism driving outcomes in ${req.topic}`,
          focusClause
            ? `Specific consideration: ${focusClause}`
            : `Common misconception clarified for ${req.complexity.toLowerCase()} learners`,
          `How foundational principles link back to ${req.objective.slice(0, 48)}`,
        ],
        explanation: `Defines the exact mechanics of ${req.topic} at ${req.complexity.toLowerCase()} depth, ensuring ${req.audience} grasp how the pieces fit together without jargon overload.`,
        example: `Step-by-step breakdown of a core ${req.topic} process from input to result.`,
        visual: `Layered system schematic illustrating the architecture of ${req.topic}.`,
      },
      {
        label: `Practical Application of ${req.topic}`,
        title: `Real-World Applications: ${req.topic}`,
        main: `Examines how ${req.topic} is implemented operationally to deliver measurable value.`,
        bullets: [
          `Workflow stage 1: Preparing inputs and framing ${req.topic} goals`,
          `Workflow stage 2: Executing core ${req.topic} practices cleanly`,
          focusClause
            ? `Applied focus requested: ${focusClause}`
            : `Workflow stage 3: Measuring outcomes against success criteria`,
          `Key enabling tools and practices used by practitioners`,
        ],
        explanation: `Bridges theory and execution by showing ${req.audience} exactly how ${req.topic} operates step by step in real environments.`,
        example: `End-to-end walkthrough demonstrating ${req.topic} applied to a realistic scenario.`,
        visual: `Process flow diagram paired with domain photography of ${req.topic}.`,
      },
      {
        label: `Case Study in ${req.topic}`,
        title: `Case Evidence & Impact: ${req.topic}`,
        main: `Inspects a concrete case demonstrating what works—and why—in ${req.topic}.`,
        bullets: [
          `Baseline challenge before adopting structured ${req.topic} methods`,
          `Targeted strategy deployed to address ${req.objective.slice(0, 50)}`,
          `Observed improvements in clarity, reliability, or efficiency`,
          focusClause
            ? `Lesson connected to ${focusClause}`
            : `Transferable lessons ${req.audience} can replicate immediately`,
        ],
        explanation: `Grounds ${req.topic} in observed evidence rather than abstract claims, highlighting measurable before-and-after differences.`,
        example: `Detailed practitioner case study illustrating ${req.topic} under real constraints.`,
        visual: `Before-and-after impact matrix highlighting concrete outcomes.`,
      },
      {
        label: `Challenges & Guardrails in ${req.topic}`,
        title: `Risks, Limitations & Guardrails`,
        main: `Evaluates common pitfalls, trade-offs, and failure modes within ${req.topic}.`,
        bullets: [
          `Frequent bottlenecks when scaling ${req.topic} initiatives`,
          `Quality, ethical, or resource trade-offs ${req.audience} must weigh`,
          `Preventive guardrails to avoid costly errors in ${req.topic}`,
          focusClause
            ? `Risk mitigation for ${focusClause}`
            : `Verification habits that keep ${req.topic} outcomes reliable`,
        ],
        explanation: `A balanced ${req.tone.toLowerCase()} presentation addresses limitations honestly, helping ${req.audience} anticipate obstacles before they arise.`,
        example: `Checklist pairing top mistakes in ${req.topic} with practical corrective actions.`,
        visual: `Risk-versus-mitigation comparison table.`,
      },
      {
        label: `Comparative Evaluation of ${req.topic}`,
        title: `Comparing Approaches in ${req.topic}`,
        main: `Contrasts competing strategies in ${req.topic} using transparent decision criteria.`,
        bullets: [
          `Evaluation axes: effectiveness, complexity, cost, and speed`,
          `Where traditional methods fall short versus modern ${req.topic} approaches`,
          `Matching the right ${req.topic} strategy to audience & context`,
          focusClause
            ? `Comparative note on ${focusClause}`
            : `Decision rule for choosing the best-fit path`,
        ],
        explanation: `Equips ${req.audience} to evaluate options critically rather than treating ${req.topic} as one-size-fits-all.`,
        example: `Side-by-side comparison evaluating two distinct ways to apply ${req.topic}.`,
        visual: `Two-column comparative chart across key decision criteria.`,
      },
      {
        label: `Future Outlook for ${req.topic}`,
        title: `Emerging Trends & Future of ${req.topic}`,
        main: `Explores how ${req.topic} is evolving and what ${req.audience} should prepare for next.`,
        bullets: [
          `Upcoming innovations reshaping standards in ${req.topic}`,
          `Skills and mindset ${req.audience} need for future readiness`,
          `Open questions and active frontiers in ${req.topic}`,
          focusClause
            ? `Forward look at ${focusClause}`
            : `Near-term milestones vs. long-term transformation`,
        ],
        explanation: `Connects today's foundational mastery of ${req.topic} to the shifts already emerging over the next three to five years.`,
        example: `Three-horizon roadmap (Today, Near-Term, Long-Term) for ${req.topic}.`,
        visual: `Horizon progression timeline showcasing the future of ${req.topic}.`,
      },
    ];
    const tpl = angleTemplates[(idx - 1) % angleTemplates.length];

    return {
      slideNumber,
      slideType,
      title: tpl.title || cleanTitle,
      mainContent: tpl.main,
      bulletPoints: tpl.bullets,
      explanation: tpl.explanation,
      example: tpl.example,
      suggestedVisual: tpl.visual,
      speakerNotes: `On Slide ${slideNumber}, we examine ${tpl.title.toLowerCase()}. ${tpl.explanation} Notice how ${tpl.example.toLowerCase()} directly helps ${req.audience} understand ${req.topic} without repeating earlier points.`,
    };
  });
}

export function generateDemoPresentation(req) {
  const matched = SAMPLE_DECKS[req.topic];
  let slides;

  if (matched && matched.length === Number(req.slideCount)) {
    slides = matched.map((s) => ({ ...s, bulletPoints: [...s.bulletPoints] }));
  } else if (matched) {
    // Adapt sample deck to requested slideCount cleanly
    const base = matched.map((s) => ({ ...s, bulletPoints: [...s.bulletPoints] }));
    if (req.slideCount < base.length) {
      slides = [
        base[0],
        ...base.slice(1, req.slideCount - 1),
        base[base.length - 1],
      ].map((s, idx) => ({ ...s, slideNumber: idx + 1 }));
    } else {
      const dynamic = buildDynamicCustomSlides(req);
      slides = [
        ...base.slice(0, base.length - 1),
        ...dynamic.slice(base.length - 1, req.slideCount - 1),
        base[base.length - 1],
      ].map((s, idx) => ({ ...s, slideNumber: idx + 1 }));
    }
  } else {
    slides = buildDynamicCustomSlides(req);
  }

  return {
    title: req.topic,
    subtitle: `Prepared for ${req.audience} • ${req.durationMinutes} min`,
    slides,
    isDemo: true,
    mode: 'demo',
    demoNotice:
      'Generated in Demo Mode using structured sample data because no Gemini API key is active (or Demo Mode is selected).',
  };
}

export function buildDemoBrief(req) {
  return buildSampleBrief(req);
}
