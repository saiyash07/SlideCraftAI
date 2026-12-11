// Fast, zero-latency AI-style clean vector illustration generator
// Generates simple, modern, topic-specific SVG illustrations tailored to the topic,
// slide subject, and active presentation template palette.

function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function detectIllustrationScene(text = '') {
  const s = String(text).toLowerCase();
  if (/solar\s*car|electric\s*car|electric\s*vehicle|\bev\b|autonomous\s*car|vehicle/.test(s)) {
    return 'solar_car';
  }
  if (/bear|grizzly|panda|polar\s*bear|wildlife|forest\s*animal/.test(s)) return 'bear';
  if (/coffee|espresso|cafe|latte|bakery|restaurant|food|culinary/.test(s)) return 'coffee';
  if (/quantum|qubit|atom|physics|particle/.test(s)) return 'quantum';
  if (/space|rocket|mars|moon|lunar|planet|orbit|astronomy|nasa|satellite/.test(s)) {
    return 'space';
  }
  if (/cyber|security|phishing|malware|ransomware|hack|password|encryption|zero\s*trust/.test(s)) {
    return 'cyber';
  }
  if (/climate|sustainab|green|solar|wind|renewable|carbon|ecology|environment/.test(s)) {
    return 'climate';
  }
  if (/health|medical|clinic|hospital|biotech|doctor|patient|dna|medicine/.test(s)) {
    return 'health';
  }
  if (/education|student|college|school|campus|university|learning|classroom|study/.test(s)) {
    return /ai|artificial/.test(s) ? 'ai_edu' : 'education';
  }
  if (/ai|artificial\s*intelligence|neural|machine\s*learning|deep\s*learning|robot|llm/.test(s)) {
    return 'ai';
  }
  if (/market|seo|brand|growth|funnel|sales|finance|stock|fintech|business|startup/.test(s)) {
    return 'business';
  }
  if (/city|urban|architecture|smart\s*city|building/.test(s)) return 'city';
  return 'topic_emblem';
}

function buildSceneArtwork(scene, accent, secondary, idx) {
  switch (scene) {
    case 'solar_car':
      return `
        <circle cx="320" cy="64" r="30" fill="${secondary}" opacity="0.9"/>
        <g stroke="${secondary}" stroke-width="2.5" stroke-linecap="round" opacity="0.65">
          <line x1="320" y1="18" x2="320" y2="28"/><line x1="274" y1="64" x2="284" y2="64"/>
          <line x1="286" y1="30" x2="294" y2="38"/><line x1="354" y1="30" x2="346" y2="38"/>
        </g>
        <line x1="28" y1="216" x2="372" y2="216" stroke="${accent}" stroke-opacity="0.45" stroke-width="2"/>
        <path d="M72 192 L95 148 Q112 126 148 126 L232 126 Q266 126 286 150 L324 166 Q338 172 338 192 Z" fill="#171E3E" stroke="${accent}" stroke-width="2.5"/>
        <path d="M126 134 L244 134 L264 156 L114 156 Z" fill="${accent}" fill-opacity="0.32" stroke="${accent}" stroke-width="1.5"/>
        <line x1="164" y1="134" x2="160" y2="156" stroke="${accent}" stroke-width="1.2"/>
        <line x1="204" y1="134" x2="204" y2="156" stroke="${accent}" stroke-width="1.2"/>
        <circle cx="132" cy="196" r="22" fill="#0B0F20" stroke="${accent}" stroke-width="3"/>
        <circle cx="132" cy="196" r="8" fill="${secondary}"/>
        <circle cx="272" cy="196" r="22" fill="#0B0F20" stroke="${accent}" stroke-width="3"/>
        <circle cx="272" cy="196" r="8" fill="${secondary}"/>
      `;

    case 'bear':
      return `
        <circle cx="310" cy="64" r="26" fill="${secondary}" opacity="0.85"/>
        <path d="M0 220 L85 130 L165 200 L248 112 L335 190 L400 145 L400 280 L0 280 Z" fill="#152238" opacity="0.7"/>
        <path d="M128 196 C128 158 156 134 202 134 C248 134 282 160 282 196 L282 224 L256 224 L256 202 L226 202 L226 224 L184 224 L184 202 L154 202 L154 224 L128 224 Z" fill="${accent}" fill-opacity="0.22" stroke="${accent}" stroke-width="2.5"/>
        <circle cx="144" cy="144" r="10" fill="#0B0F20" stroke="${accent}" stroke-width="2.5"/>
        <circle cx="176" cy="140" r="10" fill="#0B0F20" stroke="${accent}" stroke-width="2.5"/>
        <circle cx="160" cy="162" r="24" fill="#111936" stroke="${accent}" stroke-width="2.5"/>
        <circle cx="152" cy="158" r="2.8" fill="#FFFFFF"/><circle cx="168" cy="158" r="2.8" fill="#FFFFFF"/>
        <ellipse cx="160" cy="170" rx="7" ry="5" fill="${secondary}"/>
      `;

    case 'coffee':
      return `
        <path d="M168 92 Q160 72 172 54" fill="none" stroke="${secondary}" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M198 88 Q190 66 202 48" fill="none" stroke="${accent}" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M228 92 Q220 72 232 54" fill="none" stroke="${secondary}" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M132 114 H264 V174 C264 208 236 224 198 224 C160 224 132 208 132 174 Z" fill="#171E3E" stroke="${accent}" stroke-width="3"/>
        <path d="M264 130 H282 C296 130 302 140 302 154 C302 168 296 178 282 178 H264" fill="none" stroke="${accent}" stroke-width="3"/>
        <line x1="112" y1="234" x2="286" y2="234" stroke="${secondary}" stroke-width="3" stroke-linecap="round"/>
      `;

    case 'space':
      return `
        <circle cx="66" cy="52" r="2" fill="#FFF" opacity="0.8"/><circle cx="332" cy="48" r="2.5" fill="#FFF" opacity="0.7"/>
        <circle cx="348" cy="196" r="1.8" fill="#FFF" opacity="0.6"/><circle cx="54" cy="204" r="1.8" fill="#FFF" opacity="0.6"/>
        <ellipse cx="205" cy="145" rx="135" ry="38" fill="none" stroke="${secondary}" stroke-width="2" stroke-dasharray="6 5" transform="rotate(-14 205 145)"/>
        <circle cx="205" cy="145" r="56" fill="#162147" stroke="${accent}" stroke-width="2.5"/>
        <path d="M294 64 L310 92 L294 86 L278 92 Z" fill="${accent}"/>
        <circle cx="188" cy="130" r="12" fill="${secondary}" opacity="0.45"/>
      `;

    case 'cyber':
      return `
        <g stroke="${secondary}" stroke-opacity="0.28" stroke-width="1">
          <line x1="0" y1="70" x2="400" y2="70"/><line x1="0" y1="140" x2="400" y2="140"/><line x1="0" y1="210" x2="400" y2="210"/>
          <line x1="100" y1="0" x2="100" y2="280"/><line x1="200" y1="0" x2="200" y2="280"/><line x1="300" y1="0" x2="300" y2="280"/>
        </g>
        <path d="M200 50 L266 78 V142 C266 186 238 214 200 228 C162 214 134 186 134 142 V78 Z" fill="#121836" stroke="${accent}" stroke-width="3"/>
        <path d="M178 142 L194 158 L226 122" fill="none" stroke="${secondary}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      `;

    case 'climate':
      return `
        <circle cx="305" cy="64" r="28" fill="${secondary}" opacity="0.88"/>
        <path d="M0 206 Q110 146 225 188 T400 164 L400 280 L0 280 Z" fill="#10362D"/>
        <path d="M0 228 Q140 180 260 216 T400 202 L400 280 L0 280 Z" fill="#164E3F"/>
        <line x1="125" y1="110" x2="125" y2="206" stroke="#ECFDF5" stroke-width="3"/>
        <path d="M125 110 L98 82 M125 110 L158 100 M125 110 L118 145" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>
        <line x1="215" y1="132" x2="215" y2="206" stroke="#ECFDF5" stroke-width="2.5"/>
        <path d="M215 132 L195 110 M215 132 L242 124 M215 132 L210 160" stroke="${accent}" stroke-width="2.5" stroke-linecap="round"/>
      `;

    case 'health':
      return `
        <rect x="70" y="64" width="260" height="150" rx="16" fill="#121836" stroke="${accent}" stroke-opacity="0.45" stroke-width="2"/>
        <polyline points="92,144 138,144 156,102 178,184 198,120 216,144 308,144" fill="none" stroke="${accent}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="288" cy="92" r="14" fill="${secondary}" fill-opacity="0.25" stroke="${secondary}" stroke-width="2"/>
        <line x1="288" y1="85" x2="288" y2="99" stroke="${secondary}" stroke-width="2.5"/>
        <line x1="281" y1="92" x2="295" y2="92" stroke="${secondary}" stroke-width="2.5"/>
      `;

    case 'education':
    case 'ai_edu':
      return `
        <path d="M84 96 Q142 82 200 104 Q258 82 316 96 V206 Q258 192 200 214 Q142 192 84 206 Z" fill="#141C3B" stroke="${accent}" stroke-width="2.5"/>
        <line x1="200" y1="104" x2="200" y2="214" stroke="${secondary}" stroke-width="2"/>
        <circle cx="200" cy="64" r="18" fill="${secondary}" fill-opacity="0.25" stroke="${secondary}" stroke-width="2.5"/>
        <circle cx="144" cy="64" r="7" fill="${accent}"/><circle cx="256" cy="64" r="7" fill="${accent}"/>
        <line x1="151" y1="64" x2="182" y2="64" stroke="${accent}" stroke-width="1.5" stroke-dasharray="3 3"/>
        <line x1="218" y1="64" x2="249" y2="64" stroke="${accent}" stroke-width="1.5" stroke-dasharray="3 3"/>
      `;

    case 'quantum':
      return `
        <ellipse cx="200" cy="142" rx="110" ry="38" fill="none" stroke="${accent}" stroke-width="2" transform="rotate(28 200 142)"/>
        <ellipse cx="200" cy="142" rx="110" ry="38" fill="none" stroke="${secondary}" stroke-width="2" transform="rotate(-28 200 142)"/>
        <ellipse cx="200" cy="142" rx="110" ry="38" fill="none" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="1.5"/>
        <circle cx="200" cy="142" r="18" fill="${accent}"/>
        <circle cx="290" cy="108" r="7" fill="${secondary}"/><circle cx="110" cy="176" r="7" fill="#FFFFFF"/>
      `;

    case 'ai':
      return `
        <g stroke="${secondary}" stroke-width="1.8" stroke-opacity="0.6">
          <line x1="96" y1="90" x2="200" y2="140"/><line x1="96" y1="140" x2="200" y2="140"/><line x1="96" y1="190" x2="200" y2="140"/>
          <line x1="200" y1="140" x2="304" y2="90"/><line x1="200" y1="140" x2="304" y2="140"/><line x1="200" y1="140" x2="304" y2="190"/>
        </g>
        <circle cx="96" cy="90" r="10" fill="#151D3E" stroke="${accent}" stroke-width="2.5"/>
        <circle cx="96" cy="140" r="10" fill="#151D3E" stroke="${accent}" stroke-width="2.5"/>
        <circle cx="96" cy="190" r="10" fill="#151D3E" stroke="${accent}" stroke-width="2.5"/>
        <circle cx="200" cy="140" r="24" fill="${accent}" fill-opacity="0.22" stroke="${accent}" stroke-width="3"/>
        <circle cx="200" cy="140" r="9" fill="${secondary}"/>
        <circle cx="304" cy="90" r="10" fill="#151D3E" stroke="${secondary}" stroke-width="2.5"/>
        <circle cx="304" cy="140" r="10" fill="#151D3E" stroke="${secondary}" stroke-width="2.5"/>
        <circle cx="304" cy="190" r="10" fill="#151D3E" stroke="${secondary}" stroke-width="2.5"/>
      `;

    case 'business':
      return `
        <rect x="86" y="156" width="38" height="62" rx="6" fill="${secondary}" fill-opacity="0.45" stroke="${secondary}" stroke-width="2"/>
        <rect x="144" y="126" width="38" height="92" rx="6" fill="${accent}" fill-opacity="0.35" stroke="${accent}" stroke-width="2"/>
        <rect x="202" y="96" width="38" height="122" rx="6" fill="${accent}" fill-opacity="0.65" stroke="${accent}" stroke-width="2"/>
        <rect x="260" y="66" width="38" height="152" rx="6" fill="${secondary}" stroke="${secondary}" stroke-width="2"/>
        <polyline points="86,138 162,102 220,76 298,46" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
      `;

    case 'city':
      return `
        <rect x="64" y="128" width="46" height="102" rx="4" fill="#141C3B" stroke="${secondary}" stroke-width="2"/>
        <rect x="122" y="84" width="56" height="146" rx="4" fill="#182247" stroke="${accent}" stroke-width="2.5"/>
        <rect x="190" y="106" width="50" height="124" rx="4" fill="#141C3B" stroke="${secondary}" stroke-width="2"/>
        <rect x="252" y="66" width="64" height="164" rx="4" fill="#1C2854" stroke="${accent}" stroke-width="2.5"/>
        <line x1="36" y1="230" x2="364" y2="230" stroke="${accent}" stroke-width="2"/>
      `;

    default: {
      const variant = idx % 3;
      if (variant === 0) {
        return `
          <circle cx="200" cy="136" r="64" fill="none" stroke="${accent}" stroke-width="2.5" stroke-dasharray="8 6"/>
          <circle cx="200" cy="136" r="38" fill="${secondary}" fill-opacity="0.2" stroke="${secondary}" stroke-width="2.5"/>
          <circle cx="200" cy="136" r="10" fill="${accent}"/>
          <circle cx="200" cy="72" r="7" fill="${secondary}"/><circle cx="264" cy="136" r="7" fill="${accent}"/><circle cx="136" cy="136" r="7" fill="#FFFFFF"/>
        `;
      }
      if (variant === 1) {
        return `
          <rect x="64" y="82" width="112" height="112" rx="14" fill="#141C3B" stroke="${accent}" stroke-width="2.5"/>
          <rect x="224" y="82" width="112" height="112" rx="14" fill="#141C3B" stroke="${secondary}" stroke-width="2.5"/>
          <path d="M176 138 H224" stroke="#FFFFFF" stroke-width="3" stroke-dasharray="4 4"/>
          <circle cx="120" cy="138" r="22" fill="${accent}" fill-opacity="0.35"/>
          <circle cx="280" cy="138" r="22" fill="${secondary}" fill-opacity="0.35"/>
        `;
      }
      return `
        <polyline points="68,188 136,132 198,154 268,94 332,110" fill="none" stroke="${accent}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="136" cy="132" r="7" fill="${secondary}"/><circle cx="268" cy="94" r="8" fill="#FFFFFF"/>
      `;
    }
  }
}

export function buildTopicIllustrationSvg({
  topic = '',
  slideTitle = '',
  slideIndex = 0,
  bg = '#0B0F20',
  accent = '#00E5FF',
  secondary = '#7C5CFF',
}) {
  const combined = `${topic} ${slideTitle}`;
  const scene = detectIllustrationScene(combined);
  const label = escapeXml((topic || slideTitle || 'Slide Visual').slice(0, 36));
  const artwork = buildSceneArtwork(scene, accent, secondary, slideIndex);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 280" width="800" height="560">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${bg}"/>
      <stop offset="100%" stop-color="#131936"/>
    </linearGradient>
  </defs>
  <rect width="400" height="280" fill="url(#bgGrad)"/>
  <circle cx="72" cy="54" r="90" fill="${secondary}" opacity="0.12"/>
  <circle cx="330" cy="220" r="95" fill="${accent}" opacity="0.12"/>
  ${artwork}
  <rect x="20" y="238" width="360" height="26" rx="6" fill="#070914" fill-opacity="0.82" stroke="${accent}" stroke-opacity="0.35"/>
  <text x="32" y="255" font-family="Arial, Helvetica, sans-serif" font-size="11" font-weight="bold" fill="#FFFFFF">${label}</text>
</svg>`;
}

export function buildTopicIllustrationDataUri(opts) {
  const svg = buildTopicIllustrationSvg(opts);
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}
