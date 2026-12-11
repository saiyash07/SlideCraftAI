import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { SlideCanvas } from './SlideCanvas';

/**
 * Landing-page hero animation, reused inside the studio "generating" overlay.
 * Same floating slide cards, same live typewriter, same grid + glow backdrop —
 * but typing the user's REAL topic and the current pipeline stage.
 */

// Short live lines typed onto the slide for each pipeline stage
const STAGE_LINES = {
  research: {
    body: 'Gathering verified facts and context for your audience.',
    bullets: ['Topic research', 'Audience framing', 'Your custom notes'],
  },
  structure: {
    body: 'Writing real subject content, slide by slide.',
    bullets: ['Narrative flow', 'Depth & language', 'Zero repetition'],
  },
  imagery: {
    body: 'Matching a unique photograph to every slide.',
    bullets: ['Slide-specific queries', 'HD photography', 'No duplicates'],
  },
  layout: {
    body: 'Placing diagrams, charts and editable boxes on 16:9.',
    bullets: ['Diagrams & charts', 'Theme styling', 'PPTX-ready layout'],
  },
};

const TYPE_SPEED_MS = 38;

export function StudioGenerationStage({ topic, stageId, themeId = 'neon-cyber', reducedMotion = false }) {
  const title = (topic || 'Your Presentation').trim();
  const lines = STAGE_LINES[stageId] || STAGE_LINES.research;
  const fullLen = title.length + lines.body.length + lines.bullets.join('').length + lines.bullets.length * 2;

  const [charCount, setCharCount] = useState(reducedMotion ? fullLen : 0);

  // Typewriter: the topic keeps typing across stages (never restarts);
  // only the stage text + bullets retype when the stage changes.
  useEffect(() => {
    if (reducedMotion) {
      setCharCount(fullLen);
      return undefined;
    }
    setCharCount((prev) => Math.min(prev, title.length));
    const id = setInterval(() => {
      setCharCount((prev) => (prev >= fullLen ? prev : prev + 1));
    }, TYPE_SPEED_MS);
    return () => clearInterval(id);
  }, [stageId, title, fullLen, reducedMotion]);

  const titleLen = title.length;
  const bodyEnd = titleLen + lines.body.length;
  const typingTitle = charCount < titleLen;
  const typingBody = charCount >= titleLen && charCount < bodyEnd;

  const typedTitle = title.slice(0, Math.min(charCount, titleLen)) + (typingTitle ? '▌' : '');
  const typedBody =
    charCount > titleLen
      ? lines.body.slice(0, charCount - titleLen) + (typingBody ? '▌' : '')
      : '';

  let cursor = bodyEnd;
  const typedBullets = lines.bullets.map((b) => {
    const start = cursor;
    cursor += b.length + 2;
    if (charCount <= start) return '…';
    const active = charCount < start + b.length;
    return b.slice(0, charCount - start) + (active ? '▌' : '');
  });

  const liveSlide = (layout) => ({
    title: typedTitle || ' ',
    mainContent: typedBody,
    bulletPoints: typedBullets,
    layout,
  });

  // Same gentle float as the landing hero (disabled with Reduced Motion)
  const float = (distance, duration) =>
    reducedMotion
      ? {}
      : {
          animate: { y: [0, distance, 0] },
          transition: { repeat: Infinity, duration, ease: 'easeInOut' },
        };

  return (
    <div className="relative rounded-2xl border border-white/10 bg-[#070812] overflow-hidden">
      {/* Landing hero backdrop: grid lines + soft radial glows */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(124,92,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,229,255,0.18) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            'radial-gradient(circle at 22% 18%, rgba(124,92,255,0.24), transparent 48%), radial-gradient(circle at 80% 78%, rgba(0,229,255,0.18), transparent 48%)',
        }}
      />

      <div className="relative h-[250px] sm:h-[300px] flex items-center justify-center px-4">
        {/* Back card 1 */}
        <motion.div
          {...float(-8, 5.5)}
          style={{ willChange: 'transform' }}
          className="hidden sm:block absolute left-4 top-4 w-[52%] rounded-xl overflow-hidden shadow-2xl border border-[#C084FC]/35 opacity-80"
        >
          <SlideCanvas slide={liveSlide('stats')} index={1} totalSlides={8} topic={title} themeId="aurora-dream" compact />
        </motion.div>

        {/* Back card 2 */}
        <motion.div
          {...float(8, 6.4)}
          style={{ willChange: 'transform' }}
          className="hidden sm:block absolute right-4 bottom-4 w-[52%] rounded-xl overflow-hidden shadow-2xl border border-[#2AF598]/35 opacity-80"
        >
          <SlideCanvas slide={liveSlide('text-image')} index={2} totalSlides={8} topic={title} themeId="emerald-biotech" compact />
        </motion.div>

        {/* Foreground card in the user's chosen theme */}
        <motion.div
          {...float(-5, 4.8)}
          style={{ willChange: 'transform' }}
          className="relative z-20 w-[92%] sm:w-[70%] rounded-xl overflow-hidden shadow-[0_28px_70px_rgba(0,0,0,0.75)] border border-[#00E5FF]/40"
        >
          <SlideCanvas slide={liveSlide('cover')} index={0} totalSlides={8} topic={title} themeId={themeId} compact />
        </motion.div>
      </div>
    </div>
  );
}
