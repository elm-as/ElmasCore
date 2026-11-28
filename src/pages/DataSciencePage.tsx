import React from 'react';
import DataScienceShowcase from '../domains/portfolio/sections/DataScienceShowcase';
import { useSeo } from '../domains/seo/use-seo';

/**
 * Dedicated tab for all 15 sovereign Data Science & ML systems.
 */
export default function DataSciencePage() {
  useSeo({
    title: 'DataScience Hub (15 Systèmes) — ElmasCore',
    description:
      'Quinze dépôts autonomes de Data Science : fraude Kaggle #26, triage HRRP +$4.42M, détection zero-day UNSW-NB15, climat et survie NASA.',
    keywords: ['DataScience Hub', 'Kaggle', 'LightGBM', 'PyTorch', 'Causal DML', 'Conformal'],
  });

  return <DataScienceShowcase />;
}
