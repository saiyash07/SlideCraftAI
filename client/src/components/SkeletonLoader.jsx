import React from 'react';

export function SkeletonCard({ lines = 4 }) {
  return (
    <div className="border border-[#E5E0D5] bg-white rounded-lg p-6 animate-pulse space-y-3">
      <div className="h-4 bg-[#EAE5DA] rounded w-1/3" />
      {Array.from({ length: lines }).map((_, idx) => (
        <div
          key={idx}
          className={`h-3 bg-[#F2EFE8] rounded ${idx === lines - 1 ? 'w-2/3' : 'w-full'}`}
        />
      ))}
    </div>
  );
}
