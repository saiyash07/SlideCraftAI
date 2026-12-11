import React from 'react';
import { FlaskConical, Sparkles } from 'lucide-react';
import { useSlideCraftStore } from '../hooks/useSlideCraftStore';

export function ModeBadge() {
  const { effectiveDemoMode, serverHealth } = useSlideCraftStore();

  if (!effectiveDemoMode && serverHealth.aiConfigured) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-medium text-emerald-800">
        <Sparkles className="w-3 h-3" />
        Gemini Live ({serverHealth.model})
      </span>
    );
  }

  return (
    <span
      title="Running in Demo Mode using structured sample data. Add GEMINI_API_KEY in server/.env for live Gemini generation."
      className="inline-flex items-center gap-1.5 rounded-md bg-[#F6F3EC] border border-[#DFD8CA] px-2.5 py-1 text-[11px] font-medium text-[#37346F]"
    >
      <FlaskConical className="w-3 h-3 text-[#FF705B]" />
      Demo Mode
    </span>
  );
}

export function DemoModeBanner({ className = '' }) {
  const { effectiveDemoMode, serverHealth } = useSlideCraftStore();
  if (!effectiveDemoMode) return null;

  return (
    <div
      className={`border-b border-[#E5E0D5] bg-[#EDE8DD]/70 px-4 sm:px-8 py-2 text-xs text-[#25252C] flex items-center justify-between gap-3 ${className}`}
    >
      <div className="flex items-center gap-2">
        <FlaskConical className="w-3.5 h-3.5 text-[#FF705B] shrink-0" />
        <span>
          <strong className="font-semibold">Demo Mode:</strong>{' '}
          {!serverHealth.aiConfigured
            ? 'Gemini API key not set on backend — displaying structured sample data rather than live AI responses.'
            : 'Demo Mode override active in Settings.'}
        </span>
      </div>
    </div>
  );
}
