export type ScenePresetId =
  | 'still-sunset-meadow'
  | 'dawn-meadow'
  | 'twilight-meadow'
  | 'moonpetal-meadow';

export interface ScenePreset {
  id: ScenePresetId;
  skyZenith: string;
  skyMid: string;
  skyHorizon: string;
  sunGlowColor: string;
  sunColor: string;
  sunPosition: [number, number, number];
  sunScale: number;
  starIntensity: number;
  hillNear: string;
  hillFar: string;
  cloudColor: string;
  cloudBelly: string;
  cloudOpacity: number;
  groundColor: string;
  fogColor: string;
  grassColor: string;
  flowerColors: [string, string, string];
  ambientColor: string;
  ambientIntensity: number;
  sunLightIntensity: number;
  fireflyColor: string;
}

export const SCENE_PRESETS: Record<ScenePresetId, ScenePreset> = {
  'still-sunset-meadow': {
    id: 'still-sunset-meadow',
    skyZenith: '#1B1836',
    skyMid: '#7C3E66',
    skyHorizon: '#F29F67',
    sunGlowColor: '#FFB36B',
    sunColor: '#FFF0C2',
    sunPosition: [14, 7.5, -48],
    sunScale: 6.4,
    starIntensity: 0.22,
    hillNear: '#2F2640',
    hillFar: '#463352',
    cloudColor: '#F7C9A9',
    cloudBelly: '#C96A6B',
    cloudOpacity: 0.86,
    groundColor: '#1E2429',
    fogColor: '#6C3D5B',
    grassColor: '#3B5249',
    flowerColors: ['#FBBF24', '#F9A8D4', '#FAF6EE'],
    ambientColor: '#F3B89A',
    ambientIntensity: 0.85,
    sunLightIntensity: 1.35,
    fireflyColor: '#FDE68A',
  },
  'dawn-meadow': {
    id: 'dawn-meadow',
    skyZenith: '#213B66',
    skyMid: '#6E88B5',
    skyHorizon: '#F5C49E',
    sunGlowColor: '#FFD6A5',
    sunColor: '#FFF7DF',
    sunPosition: [-16, 8.2, -48],
    sunScale: 5.8,
    starIntensity: 0.08,
    hillNear: '#334857',
    hillFar: '#4B637A',
    cloudColor: '#FCE9DC',
    cloudBelly: '#D8A29C',
    cloudOpacity: 0.88,
    groundColor: '#253536',
    fogColor: '#9DA7BD',
    grassColor: '#486B5A',
    flowerColors: ['#FDE68A', '#FBCFE8', '#FAF6EE'],
    ambientColor: '#F8D9C4',
    ambientIntensity: 1.0,
    sunLightIntensity: 1.45,
    fireflyColor: '#FEF3C7',
  },
  'twilight-meadow': {
    id: 'twilight-meadow',
    skyZenith: '#111329',
    skyMid: '#372959',
    skyHorizon: '#B85D6A',
    sunGlowColor: '#E07A68',
    sunColor: '#FFD5A8',
    sunPosition: [18, 4.6, -48],
    sunScale: 5.4,
    starIntensity: 0.62,
    hillNear: '#211C33',
    hillFar: '#312647',
    cloudColor: '#9F748F',
    cloudBelly: '#6B3D5C',
    cloudOpacity: 0.78,
    groundColor: '#171A24',
    fogColor: '#3C2A52',
    grassColor: '#2D3F3D',
    flowerColors: ['#FBBF24', '#C4B5FD', '#FAF6EE'],
    ambientColor: '#B992C7',
    ambientIntensity: 0.68,
    sunLightIntensity: 0.95,
    fireflyColor: '#FCD34D',
  },
  'moonpetal-meadow': {
    id: 'moonpetal-meadow',
    skyZenith: '#090D1A',
    skyMid: '#16203B',
    skyHorizon: '#2E3B5E',
    sunGlowColor: '#93C5FD',
    sunColor: '#F1F5F9',
    sunPosition: [-12, 12.5, -48],
    sunScale: 4.4,
    starIntensity: 1.0,
    hillNear: '#141B29',
    hillFar: '#1E283D',
    cloudColor: '#475577',
    cloudBelly: '#26314A',
    cloudOpacity: 0.65,
    groundColor: '#10151F',
    fogColor: '#19233C',
    grassColor: '#203335',
    flowerColors: ['#E2E8F0', '#93C5FD', '#FDE68A'],
    ambientColor: '#8EA8D8',
    ambientIntensity: 0.58,
    sunLightIntensity: 0.75,
    fireflyColor: '#BAE6FD',
  },
};

/**
 * Resolves the active 3D voxel meadow preset from the current portfolio route and local hour.
 */
export function resolveSceneFromContext(pathname: string, hour: number): ScenePresetId {
  if (pathname.startsWith('/contact')) return 'moonpetal-meadow';
  if (pathname.startsWith('/datascience')) return 'twilight-meadow';
  if (hour >= 21 || hour < 6) return 'moonpetal-meadow';
  if (hour >= 6 && hour < 10) return 'dawn-meadow';
  if (hour >= 18 && hour < 21) return 'twilight-meadow';
  return 'still-sunset-meadow';
}
