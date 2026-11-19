import React from 'react';

const DISCIPLINES = [
  'Rust & C++17 OpenGL',
  'DuckDB & SciPy',
  'PyTorch & LightGBM',
  'Flutter & Offline-First',
  'PostgreSQL RLS & Escrow',
  'Causal Inference & Survival',
] as const;

/**
 * Light architectural typographic ribbon playing continuously.
 */
export default function KineticMarquee() {
  return (
    <div className="relative py-8 bg-[#FFFFFF] border-b border-[#0A0A0D]/10 overflow-hidden">
      <div aria-hidden="true" className="flex whitespace-nowrap select-none">
        <div className="kinetic-marquee-track items-center gap-12 pr-12">
          {[...DISCIPLINES, ...DISCIPLINES].map((label, idx) => (
            <span
              key={`${label}-${idx}`}
              className="font-editorial text-4xl md:text-6xl text-[#0A0A0D]/22 italic"
            >
              {label}
              <span className="ml-12 text-[#0A0A0D]/10 not-italic">/</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
