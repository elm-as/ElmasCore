import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { usePortfolioRegistry } from './domains/portfolio/data/use-portfolio-registry';
import PortfolioLayout from './domains/portfolio/sections/PortfolioLayout';
import AdminPortalPage from './pages/AdminPortalPage';
import ContactPage from './pages/ContactPage';
import DataSciencePage from './pages/DataSciencePage';
import HomePage from './pages/HomePage';
import ProjectsPage from './pages/ProjectsPage';
import StudioPage from './pages/StudioPage';

/**
 * ElmasCore — Multi-Tab Editorial & 3D WebGL Portfolio + SysAdmin Portal (/admin).
 */
export default function App() {
  const { projects, teamMembers, totalStars } = usePortfolioRegistry();

  return (
    <Router>
      <Routes>
        <Route element={<PortfolioLayout />}>
          <Route
            path="/"
            element={<HomePage totalProjects={projects.length} totalStars={totalStars} />}
          />
          <Route path="/projects" element={<ProjectsPage projects={projects} />} />
          <Route path="/projects/:id" element={<ProjectsPage projects={projects} />} />
          <Route path="/datascience" element={<DataSciencePage />} />
          <Route path="/studio" element={<StudioPage teamMembers={teamMembers} />} />
          <Route path="/team" element={<StudioPage teamMembers={teamMembers} />} />
          <Route path="/join" element={<StudioPage teamMembers={teamMembers} />} />
          <Route path="/skills" element={<StudioPage teamMembers={teamMembers} />} />
          <Route path="/about" element={<StudioPage teamMembers={teamMembers} />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route
            path="*"
            element={<HomePage totalProjects={projects.length} totalStars={totalStars} />}
          />
        </Route>

        <Route path="/sys-portal-admin" element={<AdminPortalPage />} />
        <Route path="/admin" element={<AdminPortalPage />} />
      </Routes>
    </Router>
  );
}
