import React, { useEffect, useRef, useState } from 'react';
import { SCENE_PRESETS, type ScenePresetId } from './config/scene-presets';
import { mountMeadowWorld, type MeadowWorldController } from './engine/meadow-world-controller';

interface StillSunsetMeadowStageProps {
  presetId: ScenePresetId;
  paused: boolean;
}

/**
 * Full-bleed persistent Three.js voxel meadow backdrop with continuous 60fps wind, clouds, sun pulse, and fireflies.
 */
export default function StillSunsetMeadowStage({
  presetId,
  paused,
}: StillSunsetMeadowStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const controllerRef = useRef<MeadowWorldController | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctrl = mountMeadowWorld(canvas, presetId, paused);
    if (!ctrl) {
      setFallbackMode(true);
      return;
    }

    controllerRef.current = ctrl;
    return () => {
      ctrl.dispose();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    controllerRef.current?.setPreset(presetId);
  }, [presetId]);

  useEffect(() => {
    controllerRef.current?.setPaused(paused);
  }, [paused]);

  const preset = SCENE_PRESETS[presetId];

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none"
      style={{
        background: `linear-gradient(180deg, ${preset.skyZenith} 0%, ${preset.skyMid} 54%, ${preset.skyHorizon} 86%, ${preset.groundColor} 100%)`,
      }}
    >
      {!fallbackMode && <canvas ref={canvasRef} className="w-full h-full block" />}

      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(10, 9, 14, 0.08) 0%, rgba(10, 9, 14, 0.32) 100%)',
        }}
      />
    </div>
  );
}
