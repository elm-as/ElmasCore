import React from 'react';
import type { GitHubSnapshot } from '../domains/github/github-types';
import SkillsAndGitHubSection from '../domains/portfolio/sections/SkillsAndGitHubSection';
import { useSeo } from '../domains/seo/use-seo';

interface SkillsPageProps {
  githubSnapshot: GitHubSnapshot;
}

/**
 * Dedicated Skills, Data/Dev Software Logos (Excel, Power BI, Stata, EViews, R, DuckDB...) & Live GitHub `@elm-as` Stats page.
 */
export default function SkillsPage({ githubSnapshot }: SkillsPageProps) {
  useSeo({
    title: 'Skills, Logiciels Data/Dev & Stats GitHub | ElmasCore',
    description:
      'Arsenal logiciel Data Science & Économétrie (Excel, Power BI, Stata, EViews, R, SPSS, DuckDB, Jupyter), outils Dev et statistiques GitHub @elm-as en direct.',
    keywords: [
      'Excel',
      'Power BI',
      'Stata',
      'EViews',
      'RStudio',
      'DuckDB',
      'Python',
      'TypeScript',
      'Rust',
      'Go',
      'GitHub elm-as',
    ],
  });

  return <SkillsAndGitHubSection githubSnapshot={githubSnapshot} />;
}
