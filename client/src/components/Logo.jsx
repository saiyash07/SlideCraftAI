import React from 'react';
import { motion } from 'framer-motion';

export function Logo({ light = false, size = 'md' }) {
  const box = size === 'sm' ? 'w-8 h-8' : 'w-9 h-9';
  const txt = size === 'sm' ? 'text-base sm:text-lg' : 'text-xl';

  return (
    <motion.div
      whileHover={{ scale: 1.03 }}
      transition={{ type: 'spring', stiffness: 360, damping: 22 }}
      className="group flex items-center gap-2.5 select-none"
    >
      {/* Creative Animated Stacked-Slide Aura Icon */}
      <div className={`relative ${box} flex items-center justify-center shrink-0`}>
        <motion.div
          animate={{ rotate: [0, 8, -6, 0], scale: [1, 1.08, 0.96, 1] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-0 rounded-xl bg-gradient-to-tr from-[#7C5CFF] via-[#EC4899] to-[#00E5FF] opacity-80 blur-[5px] group-hover:opacity-100 transition-opacity"
        />
        <div className="relative w-full h-full rounded-xl bg-gradient-to-br from-[#7C5CFF] via-[#A855F7] to-[#FF5E7E] p-[1.5px] shadow-lg">
          <div className="w-full h-full rounded-[10px] bg-[#0B0E1D] flex items-center justify-center overflow-hidden">
            <svg viewBox="0 0 28 28" className="w-5 h-5" fill="none">
              <motion.rect
                x="4"
                y="7"
                width="14"
                height="10.5"
                rx="2.2"
                stroke="#00E5FF"
                strokeWidth="2"
                animate={{ y: [7, 6.2, 7] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
              />
              <motion.path
                d="M10 21H22.5V10.5"
                stroke="#FF705B"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                animate={{ opacity: [0.65, 1, 0.65] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              />
              <motion.circle
                cx="22"
                cy="6"
                r="2.2"
                fill="#2AF598"
                animate={{ scale: [1, 1.35, 1], opacity: [0.8, 1, 0.8] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Animated Gradient Brand Typography */}
      <div className="flex items-center gap-1.5">
        <span
          className={`font-display ${txt} font-extrabold tracking-tight leading-none ${
            light
              ? 'bg-gradient-to-r from-white via-[#E9D5FF] to-[#00E5FF] bg-clip-text text-transparent'
              : 'bg-gradient-to-r from-[#151629] via-[#5B21B6] to-[#EC4899] bg-clip-text text-transparent'
          }`}
        >
          SlideCraft
        </span>
        <motion.span
          animate={{
            boxShadow: [
              '0 0 0px rgba(124,92,255,0.4)',
              '0 0 12px rgba(0,229,255,0.65)',
              '0 0 0px rgba(124,92,255,0.4)',
            ],
          }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          className="inline-flex items-center rounded-md bg-gradient-to-r from-[#7C5CFF] via-[#9333EA] to-[#FF5E7E] px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-sm"
        >
          AI
        </motion.span>
      </div>
    </motion.div>
  );
}
