import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { navigateWithTransition } from '../domains/portfolio/motion/view-transition';
import FeaturedFlagships from '../domains/portfolio/sections/FeaturedFlagships';
import ProjectArchiveIndex from '../domains/portfolio/sections/ProjectArchiveIndex';
import ProjectCaseStudyModal from '../domains/portfolio/sections/ProjectCaseStudyModal';
import type { OsProject } from '../domains/projects/project-types';
import { useSeo } from '../domains/seo/use-seo';

interface ProjectsPageProps {
  projects: OsProject[];
}

/**
 * Dedicated Systems & Works tab combining flagship gallery, interactive archive, and case-study modal.
 */
export default function ProjectsPage({ projects }: ProjectsPageProps) {
  const { id: routeSlug } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const [activeProject, setActiveProject] = useState<OsProject | null>(null);

  useSeo({
    title: 'Systèmes & Travaux — ElmasCore',
    description:
      'Travaux choisis et archive complète des systèmes logiciels, moteurs 2D/3D et architectures de sécurité ElmasCore.',
    keywords: ['Projets ElmasCore', 'OpenStats', 'DaloaMarket', 'NerdsBattle', 'Kiln', 'GateShield'],
  });

  useEffect(() => {
    if (!routeSlug) {
      setActiveProject(null);
      return;
    }
    const found = projects.find((p) => p.slug === routeSlug || p.id === routeSlug) ?? null;
    setActiveProject(found);
  }, [routeSlug, projects]);

  const handleOpenProject = (project: OsProject) => {
    setActiveProject(project);
    navigate(`/projects/${project.slug || project.id}`);
  };

  const handleCloseProject = () => {
    setActiveProject(null);
    if (routeSlug) {
      navigateWithTransition(() => navigate('/projects'));
    }
  };

  return (
    <div>
      <FeaturedFlagships projects={projects} onSelectProject={handleOpenProject} />
      <ProjectArchiveIndex projects={projects} onSelectProject={handleOpenProject} />
      <ProjectCaseStudyModal project={activeProject} onClose={handleCloseProject} />
    </div>
  );
}
