import React from 'react';
import { Outlet } from 'react-router-dom';
import IntroCurtain from '../motion/IntroCurtain';
import MagneticCursor from '../motion/MagneticCursor';
import PortfolioFooter from './PortfolioFooter';
import PortfolioNav from './PortfolioNav';

/**
 * Shared persistent shell wrapping all multi-tab portfolio routes.
 */
export default function PortfolioLayout() {
  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#52525B] flex flex-col">
      <IntroCurtain />
      <MagneticCursor />
      <PortfolioNav />

      <main id="portfolio-main" tabIndex={-1} className="flex-1 focus:outline-none">
        <Outlet />
      </main>

      <PortfolioFooter />
    </div>
  );
}
