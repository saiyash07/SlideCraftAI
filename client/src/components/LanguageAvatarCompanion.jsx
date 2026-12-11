import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

export const AVATAR_PRESETS = [
  { id: 'nova', name: 'Nova', bg: '#37346F', accent: '#00E5FF', hair: '#151629', skin: '#F4C7A1' },
  { id: 'aria', name: 'Aria', bg: '#FF705B', accent: '#FFF1E6', hair: '#3B2314', skin: '#E0AC69' },
  { id: 'kai', name: 'Kai', bg: '#0D9488', accent: '#A7F3D0', hair: '#1E293B', skin: '#C68642' },
  { id: 'vega', name: 'Vega', bg: '#6D28D9', accent: '#F472B6', hair: '#0F172A', skin: '#F1C27D' },
  { id: 'milo', name: 'Milo', bg: '#2563EB', accent: '#FACC15', hair: '#4B2C20', skin: '#FAD7B8' },
  { id: 'zara', name: 'Zara', bg: '#B91C1C', accent: '#FDE68A', hair: '#1C1917', skin: '#8D5524' },
];

export const LANGUAGE_GREETINGS = {
  English: {
    greeting: 'Hello! Let’s create something awesome!',
    subtitle: 'All slides, examples, and speaker notes will be crafted in English.',
  },
  Hindi: {
    greeting: 'नमस्ते! आइए कुछ बेहतरीन बनाते हैं!',
    subtitle: 'आपकी पूरी प्रस्तुति, आरेख और नोट्स स्पष्ट हिन्दी में बनेंगे।',
  },
  Spanish: {
    greeting: '¡Hola! ¡Vamos a crear algo increíble!',
    subtitle: 'Todas las diapositivas y notas se crearán en español.',
  },
  French: {
    greeting: 'Bonjour ! Créons quelque chose d’exceptionnel !',
    subtitle: 'Chaque diapositive et note sera rédigée intégralement en français.',
  },
};

export function AvatarFigure({ avatarId = 'nova', customAvatarUrl = '', waving = false, size = 54 }) {
  const preset = AVATAR_PRESETS.find((a) => a.id === avatarId) || AVATAR_PRESETS[0];

  if (customAvatarUrl) {
    return (
      <motion.div
        animate={waving ? { y: [0, -4, 0], rotate: [0, 3, -3, 0] } : { y: [0, -2, 0] }}
        transition={{ duration: waving ? 0.9 : 3, repeat: waving ? 1 : Infinity, ease: 'easeInOut' }}
        style={{ width: size, height: size }}
        className="relative rounded-full overflow-hidden border-2 border-white/80 shadow-md shrink-0 bg-[#151629]"
      >
        <img src={customAvatarUrl} alt="Studio Avatar" className="w-full h-full object-cover" />
      </motion.div>
    );
  }

  return (
    <motion.div
      animate={waving ? { y: [0, -5, 0], rotate: [0, -4, 4, 0] } : { y: [0, -2, 0] }}
      transition={{ duration: waving ? 0.85 : 3.2, repeat: waving ? 1 : Infinity, ease: 'easeInOut' }}
      style={{ width: size, height: size, backgroundColor: preset.bg }}
      className="relative rounded-full overflow-hidden border-2 border-white/80 shadow-md shrink-0 flex items-center justify-center"
    >
      <svg viewBox="0 0 64 64" className="w-full h-full">
        {/* Glow ring */}
        <circle cx="32" cy="32" r="29" fill="none" stroke={preset.accent} strokeWidth="1.5" strokeOpacity="0.45" />
        {/* Hair back */}
        <path d="M16 32 C16 16, 48 16, 48 32 L48 44 L16 44 Z" fill={preset.hair} />
        {/* Shoulders */}
        <path d="M12 62 C14 48, 50 48, 52 62 Z" fill={preset.accent} />
        {/* Face */}
        <circle cx="32" cy="31" r="13" fill={preset.skin} />
        {/* Hair fringe */}
        <path d="M19 28 C21 17, 43 17, 45 28 C38 22, 26 22, 19 28 Z" fill={preset.hair} />
        {/* Animated Blinking Eyes */}
        <motion.g
          animate={{ scaleY: [1, 1, 0.12, 1, 1] }}
          transition={{ duration: 4.2, times: [0, 0.46, 0.5, 0.54, 1], repeat: Infinity }}
          style={{ transformOrigin: '32px 30px' }}
        >
          <circle cx="27" cy="30" r="1.9" fill="#151629" />
          <circle cx="37" cy="30" r="1.9" fill="#151629" />
        </motion.g>
        {/* Warm smile */}
        <path d="M27.5 35.5 Q32 39 36.5 35.5" fill="none" stroke="#6B3E26" strokeWidth="1.8" strokeLinecap="round" />
        {/* Subtle waving hand when waving */}
        {waving && (
          <motion.circle
            cx="50"
            cy="42"
            r="4.2"
            fill={preset.skin}
            stroke="#FFFFFF"
            strokeWidth="1"
            animate={{ cy: [42, 36, 42] }}
            transition={{ duration: 0.45, repeat: 2 }}
          />
        )}
      </svg>
    </motion.div>
  );
}

/**
 * Slides in smoothly with a localized speech bubble whenever Language changes or when hovered.
 */
export function LanguageAvatarCompanion({ language = 'English', avatarId = 'nova', customAvatarUrl = '', triggerKey = '' }) {
  const [visible, setVisible] = useState(true);
  const [waving, setWaving] = useState(false);

  const info = LANGUAGE_GREETINGS[language] || LANGUAGE_GREETINGS.English;

  useEffect(() => {
    setVisible(true);
    setWaving(true);
    const waveTimer = setTimeout(() => setWaving(false), 1800);
    return () => clearTimeout(waveTimer);
  }, [language, triggerKey]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key={language}
          initial={{ opacity: 0, x: 42, scale: 0.94 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 32, scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 280, damping: 24 }}
          className="flex items-start gap-3.5 rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md p-3.5 text-white shadow-xl max-w-md"
        >
          <AvatarFigure avatarId={avatarId} customAvatarUrl={customAvatarUrl} waving={waving} size={50} />
          <div className="min-w-0 flex-1 pr-3">
            <div className="flex items-center gap-1.5">
              <span className="inline-block w-2 h-2 rounded-full bg-[#2AF598]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#00E5FF]">
                {language} Companion
              </span>
            </div>
            <p className="text-sm font-bold text-white leading-snug mt-0.5">{info.greeting}</p>
            <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">{info.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => setVisible(false)}
            className="text-white/50 hover:text-white p-1 cursor-pointer"
            aria-label="Hide greeting"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
