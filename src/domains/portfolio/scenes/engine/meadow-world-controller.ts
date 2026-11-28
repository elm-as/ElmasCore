import * as THREE from 'three';
import { SCENE_PRESETS, type ScenePreset, type ScenePresetId } from '../config/scene-presets';
import { buildMeadowFloraRig } from './voxel-meadow-flora';
import { buildSkyAndHillsRig } from './voxel-sky-hills';

export interface MeadowWorldController {
  setPreset: (presetId: ScenePresetId) => void;
  setPaused: (paused: boolean) => void;
  dispose: () => void;
}

/**
 * Mounts the persistent Three.js voxel meadow scene onto a canvas with continuous wind,
 * drifting voxel clouds, breathing sun halos, camera sway, and cursor parallax.
 */
export function mountMeadowWorld(
  canvas: HTMLCanvasElement,
  initialPresetId: ScenePresetId,
  initialPaused: boolean
): MeadowWorldController | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const initialPreset = SCENE_PRESETS[initialPresetId];
  const scene = new THREE.Scene();
  const fog = new THREE.FogExp2(initialPreset.fogColor, 0.018);
  scene.fog = fog;

  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 160);
  camera.position.set(0, 1.85, 6.5);
  camera.lookAt(0, 1.1, -18);

  const ambientLight = new THREE.AmbientLight(
    initialPreset.ambientColor,
    initialPreset.ambientIntensity
  );
  const sunLight = new THREE.DirectionalLight(
    initialPreset.sunColor,
    initialPreset.sunLightIntensity
  );
  sunLight.position.set(...initialPreset.sunPosition);
  scene.add(ambientLight, sunLight);

  const skyRig = buildSkyAndHillsRig(initialPreset);
  const floraRig = buildMeadowFloraRig(initialPreset);
  scene.add(skyRig.group, floraRig.group);

  let targetPreset: ScenePreset = initialPreset;
  let paused = initialPaused;
  let disposed = false;
  let rafId = 0;
  let lastTime = performance.now();
  let elapsed = 0;
  let pointerX = 0;
  let pointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;

  const baseCloudY = skyRig.cloudClusters.map((c) => c.position.y);

  const applyPresetInstant = (preset: ScenePreset) => {
    fog.color.set(preset.fogColor);
    ambientLight.color.set(preset.ambientColor);
    ambientLight.intensity = preset.ambientIntensity;
    sunLight.color.set(preset.sunColor);
    sunLight.intensity = preset.sunLightIntensity;
    sunLight.position.set(...preset.sunPosition);

    skyRig.skyUniforms.uZenith.value.set(preset.skyZenith);
    skyRig.skyUniforms.uMid.value.set(preset.skyMid);
    skyRig.skyUniforms.uHorizon.value.set(preset.skyHorizon);
    skyRig.skyUniforms.uSunGlow.value.set(preset.sunGlowColor);
    skyRig.skyUniforms.uSunDir.value.set(...preset.sunPosition).normalize();
    skyRig.skyUniforms.uStars.value = preset.starIntensity;
    skyRig.sunGroup.position.set(...preset.sunPosition);
    skyRig.sunCoreMat.color.set(preset.sunColor);
    skyRig.sunHaloMat.color.set(preset.sunGlowColor);
    skyRig.hillNearMat.color.set(preset.hillNear);
    skyRig.hillFarMat.color.set(preset.hillFar);
    skyRig.cloudMat.color.set(preset.cloudColor);
    skyRig.cloudMat.emissive.set(preset.cloudBelly);
    skyRig.cloudMat.opacity = preset.cloudOpacity;

    floraRig.groundMat.color.set(preset.groundColor);
    floraRig.grassMat.color.set(preset.grassColor);
    floraRig.fireflyMat.color.set(preset.fireflyColor);
  };

  const handlePointerMove = (e: MouseEvent) => {
    pointerX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
    pointerY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
  };
  window.addEventListener('mousemove', handlePointerMove, { passive: true });

  const handleResize = () => {
    if (disposed) return;
    const width = window.innerWidth;
    const height = Math.max(window.innerHeight, 1);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    renderer.render(scene, camera);
  };
  window.addEventListener('resize', handleResize);

  const renderFrame = (now: number) => {
    if (disposed) return;
    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;
    elapsed += dt;

    skyRig.skyUniforms.uTime.value = elapsed;

    // 1. Visibly drifting & gently bobbing voxel cloud clusters
    for (let i = 0; i < skyRig.cloudClusters.length; i += 1) {
      const cluster = skyRig.cloudClusters[i];
      cluster.position.x += dt * (1.25 + (i % 3) * 0.42);
      if (cluster.position.x > 44) cluster.position.x = -44;
      cluster.position.y = baseCloudY[i] + Math.sin(elapsed * 0.9 + i * 1.5) * 0.35;
    }

    // 2. Breathing sun & slowly rotating square voxel halos
    const sunPulse = 1 + 0.06 * Math.sin(elapsed * 1.5);
    skyRig.sunGroup.scale.setScalar(sunPulse);
    skyRig.sunGroup.rotation.z = Math.sin(elapsed * 0.45) * 0.12;
    skyRig.sunHaloMat.opacity = 0.25 + 0.09 * Math.sin(elapsed * 2.1);

    // 3. Wind-animated meadow grass, flowers & swirling fireflies
    floraRig.update(elapsed);

    // 4. Cinematic camera breathing + smooth pointer parallax
    smoothPointerX += (pointerX - smoothPointerX) * Math.min(1, dt * 3.5);
    smoothPointerY += (pointerY - smoothPointerY) * Math.min(1, dt * 3.5);
    const camSwayX = Math.sin(elapsed * 0.48) * 0.45 + smoothPointerX * 0.75;
    const camSwayY = 1.85 + Math.cos(elapsed * 0.62) * 0.14 - smoothPointerY * 0.28;
    camera.position.set(camSwayX, camSwayY, 6.5 + Math.sin(elapsed * 0.35) * 0.25);
    camera.lookAt(smoothPointerX * 1.1, 1.1 - smoothPointerY * 0.4, -18);

    renderer.render(scene, camera);
    if (!paused) {
      rafId = window.requestAnimationFrame(renderFrame);
    }
  };

  renderer.render(scene, camera);
  if (!paused) {
    rafId = window.requestAnimationFrame(renderFrame);
  }

  return {
    setPreset: (presetId: ScenePresetId) => {
      targetPreset = SCENE_PRESETS[presetId];
      applyPresetInstant(targetPreset);
      if (paused && !disposed) renderer.render(scene, camera);
    },
    setPaused: (nextPaused: boolean) => {
      if (paused === nextPaused || disposed) return;
      paused = nextPaused;
      if (paused) {
        window.cancelAnimationFrame(rafId);
        return;
      }
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(renderFrame);
    },
    dispose: () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handlePointerMove);
      skyRig.dispose();
      floraRig.dispose();
      renderer.dispose();
    },
  };
}
