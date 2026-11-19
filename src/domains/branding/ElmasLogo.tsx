import React from 'react';

interface ElmasLogoProps {
  className?: string;
}

/**
 * Geometric monogram mark for ElmasCore.
 */
export const ElmasLogo = ({ className = 'w-7 h-7' }: ElmasLogoProps) => (
  <svg
    viewBox="0 0 110 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M 0 50 L 25 0 L 65 0 L 55 20 L 35 20 L 25 40 L 60 40 L 50 60 L 25 60 L 35 80 L 25 100 Z"
      fill="currentColor"
    />
    <path
      d="M 32 100 L 85 100 L 110 50 L 85 0 L 72 0 L 62 20 L 75 20 L 90 50 L 75 80 L 42 80 Z"
      fill="currentColor"
      fillOpacity="0.42"
    />
  </svg>
);
