import React from 'react';
import StudioSection from '../domains/portfolio/sections/StudioSection';
import { useSeo } from '../domains/seo/use-seo';
import type { OsTeamMember } from '../domains/team/team-types';

interface StudioPageProps {
  teamMembers: OsTeamMember[];
}

/**
 * Dedicated Studio, Manifesto & Team tab.
 */
export default function StudioPage({ teamMembers }: StudioPageProps) {
  useSeo({
    title: 'Studio & Manifeste | ElmasCore',
    description:
      'Pôles techniques, direction et charte ELMAS.md du studio d’ingénierie ElmasCore fondé par Elmas Tresor Oulobo.',
    keywords: ['Studio ElmasCore', 'Elmas Tresor Oulobo', 'ELMAS.md', 'Recrutement tech'],
  });

  return <StudioSection teamMembers={teamMembers} />;
}
