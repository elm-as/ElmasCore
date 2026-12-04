import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { usePortfolioRegistry } from './domains/portfolio/data/use-portfolio-registry';
import PortfolioLayout from './domains/portfolio/sections/PortfolioLayout';
import ContactPage from './pages/ContactPage';
import DataSciencePage from './pages/DataSciencePage';
import HomePage from './pages/HomePage';
import ProjectsPage from './pages/ProjectsPage';
import SkillsPage from './pages/SkillsPage';
import StudioPage from './pages/StudioPage';
import { ADMIN_PORTAL_ENABLED } from './lib/feature-flags';

const AdminPortalPage = ADMIN_PORTAL_ENABLED ? lazy(() => import('./pages/AdminPortalPage')) : null;

/**
 * ElmasCore: multi-tab portfolio on automatic Three.js voxel landscapes (admin console behind a feature flag).
 */
export default function App() {
  const { projects, teamMembers, githubSnapshot, totalStars } = usePortfolioRegistry();

  return (
    <Router>
      <Routes>
        <Route element={<PortfolioLayout />}>
          <Route
            path="/"
            element={
              <HomePage
                totalProjects={projects.length}
                totalStars={totalStars}
                githubSnapshot={githubSnapshot}
              />
            }
          />
          <Route path="/projects" element={<ProjectsPage projects={projects} />} />
          <Route path="/projects/:id" element={<ProjectsPage projects={projects} />} />
          <Route path="/datascience" element={<DataSciencePage />} />
          <Route path="/skills" element={<SkillsPage githubSnapshot={githubSnapshot} />} />
          <Route path="/studio" element={<StudioPage teamMembers={teamMembers} />} />
          <Route path="/team" element={<StudioPage teamMembers={teamMembers} />} />
          <Route path="/join" element={<StudioPage teamMembers={teamMembers} />} />
          <Route path="/about" element={<StudioPage teamMembers={teamMembers} />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route
            path="*"
            element={
              <HomePage
                totalProjects={projects.length}
                totalStars={totalStars}
                githubSnapshot={githubSnapshot}
              />
            }
          />
        </Route>

        {AdminPortalPage && (
          <Route
            path="/sys-portal-admin"
            element={
              <Suspense fallback={<div className="min-h-screen bg-[#08080C]" />}>
                <AdminPortalPage />
              </Suspense>
            }
          />
        )}
      </Routes>
    </Router>
  );
}
