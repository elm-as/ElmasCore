import React from 'react';

/**
 * Whisper-quiet single-line footer leaving the foreground meadow completely uncluttered.
 */
export default function PortfolioFooter() {
  return (
    <footer className="relative z-20 px-5 sm:px-8 py-3 pointer-events-none">
      <div className="max-w-[1280px] mx-auto flex items-center justify-between text-[11px] text-[#FAF6EE]/60">
        <span className="font-mono">ElmasCore · Abidjan</span>
        <span className="font-mono hidden sm:inline">From Data to Systems</span>
      </div>
    </footer>
  );
}
