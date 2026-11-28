import React, { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import IntroCurtain from '../motion/IntroCurtain';
import StillSunsetMeadowStage from '../scenes/StillSunsetMeadowStage';
import { resolveSceneFromContext, type ScenePresetId } from '../scenes/config/scene-presets';
import PortfolioFooter from './PortfolioFooter';
import PortfolioNav from './PortfolioNav';
import SkyClockHud from './SkyClockHud';

/**
 * Full-viewport 100svh shell with zero outer page scrollbars so the animated 3D world fills the window.
 */
export default function PortfolioLayout() {
  const { pathname } = useLocation();
  const [hourTick, setHourTick] = useState<number>(() => new Date().getHours());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHourTick(new Date().getHours());
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const activeScene: ScenePresetId = resolveSceneFromContext(pathname, hourTick);

  return (
    <div className="relative h-[100svh] overflow-hidden text-[#FAF6EE] flex flex-col justify-between">
      <StillSunsetMeadowStage presetId={activeScene} paused={false} />
      <IntroCurtain />
      <PortfolioNav />
      <SkyClockHud />

      <main
        id="portfolio-main"
        tabIndex={-1}
        className="relative z-10 w-full max-w-[1280px] mx-auto flex-1 flex items-center justify-start px-5 sm:px-8 pt-16 pb-2 focus:outline-none"
      >
        <Outlet />
      </main>

      <PortfolioFooter />
    </div>
  );
}
