// Smart prompt- & slide-aware automatic image resolver
// Maps topic, objective, slide title, and visual cues to distinct curated photography per slide

const IMAGE_CATALOG = {
  ai_core: [
    {
      url: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1000&q=80',
      caption: 'Neural Architecture & AI Compute',
    },
    {
      url: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1000&q=80',
      caption: 'Autonomous Systems & Intelligence',
    },
    {
      url: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=1000&q=80',
      caption: 'Model Training & Code Pipelines',
    },
    {
      url: 'https://images.unsplash.com/photo-1531746790731-6c087fecd65a?auto=format&fit=crop&w=1000&q=80',
      caption: 'Human-AI Interface Design',
    },
  ],
  education: [
    {
      url: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1000&q=80',
      caption: 'Collaborative Campus Learning',
    },
    {
      url: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1000&q=80',
      caption: 'Modern Classroom Transformation',
    },
    {
      url: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=80',
      caption: 'Interactive Student Study Workflows',
    },
    {
      url: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1000&q=80',
      caption: 'Research & Academic Mastery',
    },
  ],
  healthcare: [
    {
      url: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1000&q=80',
      caption: 'Clinical Technology & Diagnostics',
    },
    {
      url: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=1000&q=80',
      caption: 'Biotech & Laboratory Innovation',
    },
    {
      url: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1000&q=80',
      caption: 'Precision Engineering Systems',
    },
  ],
  climate: [
    {
      url: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=1000&q=80',
      caption: 'Clean Renewable Wind Energy',
    },
    {
      url: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1000&q=80',
      caption: 'Utility-Scale Solar Transition',
    },
    {
      url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1000&q=80',
      caption: 'Ecosystem & Forest Conservation',
    },
    {
      url: 'https://images.unsplash.com/photo-1518173946687-a4c8892bbd9f?auto=format&fit=crop&w=1000&q=80',
      caption: 'Sustainable Water & Biosphere',
    },
  ],
  cyber: [
    {
      url: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1000&q=80',
      caption: 'Network Defence & Threat Monitoring',
    },
    {
      url: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1000&q=80',
      caption: 'Zero-Trust Access & Authentication',
    },
    {
      url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1000&q=80',
      caption: 'Encrypted Data Infrastructure',
    },
    {
      url: 'https://images.unsplash.com/photo-1614064641938-3bbee52942c7?auto=format&fit=crop&w=1000&q=80',
      caption: 'Cyber Incident Protection',
    },
  ],
  marketing: [
    {
      url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=80',
      caption: 'Growth Analytics & Attribution',
    },
    {
      url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80',
      caption: 'Conversion & Funnel Dashboards',
    },
    {
      url: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1000&q=80',
      caption: 'Brand Strategy & Team Workshops',
    },
    {
      url: 'https://images.unsplash.com/photo-1533750349088-cd871a92f312?auto=format&fit=crop&w=1000&q=80',
      caption: 'Digital Campaign Execution',
    },
  ],
  space: [
    {
      url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1000&q=80',
      caption: 'Orbital Earth Observation',
    },
    {
      url: 'https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?auto=format&fit=crop&w=1000&q=80',
      caption: 'Reusable Launch Vehicles',
    },
    {
      url: 'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&w=1000&q=80',
      caption: 'Planetary Exploration & Mars',
    },
    {
      url: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=1000&q=80',
      caption: 'Deep-Space Horizons',
    },
  ],
  quantum_tech: [
    {
      url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=1000&q=80',
      caption: 'Quantum Physics & Computing',
    },
    {
      url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=80',
      caption: 'Silicon Hardware & Processors',
    },
    {
      url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1000&q=80',
      caption: 'High-Speed Engineering Studio',
    },
  ],
  finance: [
    {
      url: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1000&q=80',
      caption: 'Capital Markets & FinTech',
    },
    {
      url: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1000&q=80',
      caption: 'Unit Economics & Forecasting',
    },
  ],
  architecture: [
    {
      url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=80',
      caption: 'Modern Urban Architecture',
    },
    {
      url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1000&q=80',
      caption: 'Future Design Workspace',
    },
  ],
  wildlife_bear: [
    {
      url: 'https://images.unsplash.com/photo-1589656966895-2f33e7653819?auto=format&fit=crop&w=1000&q=80',
      caption: 'Wildlife & Natural Habitat',
    },
    {
      url: 'https://images.unsplash.com/photo-1530595467537-0b5996c41f2d?auto=format&fit=crop&w=1000&q=80',
      caption: 'Grizzly & Forest Ecology',
    },
    {
      url: 'https://images.unsplash.com/photo-1568162603664-fcd658421851?auto=format&fit=crop&w=1000&q=80',
      caption: 'Alpine Bear Conservation',
    },
  ],
  food: [
    {
      url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&q=80',
      caption: 'Artisan Coffee & Craft',
    },
    {
      url: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=80',
      caption: 'Culinary & Nutrition',
    },
  ],
  general: [
    {
      url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1000&q=80',
      caption: 'Strategic Presentation Session',
    },
    {
      url: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1000&q=80',
      caption: 'Systems Architecture & Planning',
    },
    {
      url: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1000&q=80',
      caption: 'Collaborative Tech Execution',
    },
    {
      url: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=1000&q=80',
      caption: 'Executive Keynote Delivery',
    },
  ],
};

export function detectImageDomain(text = '') {
  const s = String(text).toLowerCase();
  if (/bear|wildlife|grizzly|panda|polar|animal|lion|tiger|fauna/.test(s)) return 'wildlife_bear';
  if (/food|coffee|restaurant|nutrition|culinary|diet|cafe/.test(s)) return 'food';
  if (/quantum|qubit|semiconductor|hardware|chip|robotics/.test(s)) return 'quantum_tech';
  if (/health|medical|clinic|hospital|biotech|doctor|patient/.test(s)) return 'healthcare';
  if (/education|student|college|school|campus|classroom|university|learning/.test(s)) {
    return /ai|artificial intelligence|machine learning/.test(s) ? 'ai_core' : 'education';
  }
  if (/ai|artificial intelligence|neural|llm|machine learning|deep learning|automation/.test(s)) {
    return 'ai_core';
  }
  if (/climate|sustainab|green|carbon|solar|wind|renewable|eco|environment/.test(s)) {
    return 'climate';
  }
  if (/cyber|security|phishing|malware|ransomware|hack|zero trust|password|encryption/.test(s)) {
    return 'cyber';
  }
  if (/market|seo|brand|social media|growth|conversion|funnel|advertising/.test(s)) {
    return 'marketing';
  }
  if (/space|rocket|mars|moon|lunar|planet|orbit|astronomy|nasa|satellite/.test(s)) {
    return 'space';
  }
  if (/finance|fintech|invest|stock|economy|revenue|banking|crypto/.test(s)) {
    return 'finance';
  }
  if (/city|urban|architecture|design|building|smart city/.test(s)) {
    return 'architecture';
  }
  return 'general';
}

export function resolveSlideImage({
  topic = '',
  objective = '',
  slide = {},
  slideIndex = 0,
}) {
  // Respect explicit user-selected image URL if provided
  if (slide?.imageUrl && slide.imageUrl.trim()) {
    return {
      url: slide.imageUrl.trim(),
      fallbackUrl: slide.fallbackImageUrl ? slide.fallbackImageUrl.trim() : '',
      caption: slide.imageCaption || slide.suggestedVisual || slide.title || 'Slide Visual',
      domain: detectImageDomain(`${topic} ${slide.title || ''}`),
    };
  }

  // Combine slide-level cues first, then topic & objective
  const slideText = `${slide?.title || ''} ${slide?.suggestedVisual || ''} ${slide?.mainContent || ''}`;
  const slideDomain = detectImageDomain(slideText);
  const deckDomain = detectImageDomain(`${topic} ${objective}`);

  // If topic is AI in Education, blend education & ai_core across slides for richer visual variety!
  let domain = slideDomain !== 'general' ? slideDomain : deckDomain;
  if (
    /education|student|campus|classroom/.test(`${topic} ${objective}`.toLowerCase()) &&
    /ai|artificial intelligence/.test(`${topic} ${objective}`.toLowerCase())
  ) {
    domain = slideIndex % 2 === 0 ? 'ai_core' : 'education';
  }

  const pool = IMAGE_CATALOG[domain] || IMAGE_CATALOG.general;
  const picked = pool[slideIndex % pool.length];

  return {
    url: picked.url,
    caption: slide?.suggestedVisual ? slide.suggestedVisual.slice(0, 56) : picked.caption,
    domain,
  };
}

export function getCatalogImagesForTopic(topic = '', objective = '') {
  const domain = detectImageDomain(`${topic} ${objective}`);
  return [
    ...(IMAGE_CATALOG[domain] || []),
    ...IMAGE_CATALOG.general,
  ].slice(0, 8);
}
