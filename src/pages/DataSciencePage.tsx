import React from 'react';
import DataScienceShowcase from '../domains/portfolio/sections/DataScienceShowcase';
import { useSeo } from '../domains/seo/use-seo';

/**
 * Dedicated matte-chalk gallery tab for the 11 sovereign Data Science & ML systems.
 */
export default function DataSciencePage() {
  useSeo({
    title: 'DataScience Hub (11 Systèmes) — ElmasCore',
    description:
      'Onze dépôts autonomes de Data Science : fraude Kaggle, scoring crédit sans fuite, survie NASA, énergie DE-LU 2024 et équité clinique.',
    keywords: ['DataScience Hub', 'Kaggle', 'LightGBM', 'PyTorch', 'Causal DML', 'Survival Analysis'],
  });

  return <DataScienceShowcase />;
}
