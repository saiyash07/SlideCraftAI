import React from 'react';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';

export function StatusBadge({ status, label }) {
  const normalized = String(status || '').toUpperCase();

  const map = {
    PASS: {
      cls: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      icon: <CheckCircle2 className="w-3 h-3" />,
      text: label || 'PASS',
    },
    APPROVED: {
      cls: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      icon: <CheckCircle2 className="w-3 h-3" />,
      text: label || 'Approved',
    },
    EXPORTED: {
      cls: 'bg-[#151629] text-white border-[#151629]',
      icon: <CheckCircle2 className="w-3 h-3 text-[#FF705B]" />,
      text: label || 'Exported',
    },
    WARNING: {
      cls: 'bg-amber-50 text-amber-800 border-amber-200',
      icon: <AlertTriangle className="w-3 h-3" />,
      text: label || 'Warning',
    },
    PASS_WITH_WARNINGS: {
      cls: 'bg-amber-50 text-amber-800 border-amber-200',
      icon: <AlertTriangle className="w-3 h-3" />,
      text: label || 'Pass (Warnings)',
    },
    FAIL: {
      cls: 'bg-rose-50 text-rose-800 border-rose-200',
      icon: <XCircle className="w-3 h-3" />,
      text: label || 'Fail',
    },
    NEEDS_REVIEW: {
      cls: 'bg-rose-50 text-rose-800 border-rose-200',
      icon: <XCircle className="w-3 h-3" />,
      text: label || 'Needs Review',
    },
  };

  const entry = map[normalized] || {
    cls: 'bg-[#F6F3EC] text-[#25252C] border-[#E5E0D5]',
    icon: <Info className="w-3 h-3 text-[#37346F]" />,
    text: label || status || 'Draft',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium ${entry.cls}`}
    >
      {entry.icon}
      <span>{entry.text}</span>
    </span>
  );
}
