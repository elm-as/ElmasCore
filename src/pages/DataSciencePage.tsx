import React from 'react';
import DataScienceShowcase from '../domains/portfolio/sections/DataScienceShowcase';
import { DATASCIENCE_SYSTEMS } from '../domains/portfolio/data/datascience-showcase';
import { useSeo } from '../domains/seo/use-seo';

/**
 * Dedicated tab for every Data Science & ML system of the hub.
 */
export default function DataSciencePage() {
  useSeo({
    title: `DataScience Hub (${DATASCIENCE_SYSTEMS.length} Systèmes) | ElmasCore`,
    description:
      'Vingt-cinq études reproductibles sur données publiques : stress tests bancaires FDIC, VaR / ES Bâle, IFRS 9, LCB-FT par graphes, fraude Kaggle #26 et santé.',
    keywords: ['DataScience Hub', 'Risque bancaire', 'Bâle', 'IFRS 9', 'LCB-FT', 'Kaggle', 'LightGBM', 'PyTorch'],
  });

  return <DataScienceShowcase />;
}
