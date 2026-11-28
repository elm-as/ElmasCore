import * as THREE from 'three';
import type { ScenePreset } from '../config/scene-presets';

export interface SkyUniformMap {
  [uniform: string]: THREE.IUniform;
  uZenith: { value: THREE.Color };
  uMid: { value: THREE.Color };
  uHorizon: { value: THREE.Color };
  uSunGlow: { value: THREE.Color };
  uSunDir: { value: THREE.Vector3 };
  uStars: { value: number };
  uTime: { value: number };
}

export interface SkyHillsRig {
  group: THREE.Group;
  skyUniforms: SkyUniformMap;
  sunGroup: THREE.Group;
  sunCoreMat: THREE.MeshBasicMaterial;
  sunHaloMat: THREE.MeshBasicMaterial;
  hillNearMat: THREE.MeshLambertMaterial;
  hillFarMat: THREE.MeshLambertMaterial;
  cloudMat: THREE.MeshLambertMaterial;
  cloudClusters: THREE.Group[];
  dispose: () => void;
}

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uZenith;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  uniform vec3 uSunGlow;
  uniform vec3 uSunDir;
  uniform float uStars;
  uniform float uTime;
  varying vec3 vWorldDir;

  float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  void main() {
    vec3 dir = normalize(vWorldDir);
    float h = clamp(dir.y * 1.35 + 0.08, 0.0, 1.0);

    vec3 lowMix = mix(uHorizon, uMid, smoothstep(0.0, 0.36, h));
    vec3 skyCol = mix(lowMix, uZenith, smoothstep(0.28, 0.92, h));

    // Animated atmospheric aurora / sunset light ribbons
    float ribbonWave = sin(dir.x * 6.5 + uTime * 0.55) * cos(dir.z * 4.0 - uTime * 0.35);
    float ribbonMask = smoothstep(0.12, 0.65, h) * (1.0 - smoothstep(0.65, 0.95, h));
    skyCol += uSunGlow * (0.045 + 0.035 * ribbonWave) * ribbonMask;

    float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
    float pulse = 0.92 + 0.08 * sin(uTime * 1.6);
    skyCol += uSunGlow * pow(sunDot, 5.0) * 0.44 * pulse;
    skyCol += uSunGlow * pow(sunDot, 24.0) * 0.38 * pulse;

    vec2 starCell = floor(dir.xz / max(dir.y + 0.35, 0.15) * 38.0);
    float starSeed = hash21(starCell);
    float twinkle = 0.5 + 0.5 * sin(uTime * 2.8 + starSeed * 50.0);
    float starMask = step(0.988, starSeed) * smoothstep(0.12, 0.52, h);
    skyCol += vec3(0.98, 0.96, 1.0) * starMask * twinkle * max(uStars, 0.35);

    gl_FragColor = vec4(skyCol, 1.0);
  }
`;

function createSteppedHills(
  boxGeo: THREE.BoxGeometry,
  material: THREE.Material,
  spec: { zCenter: number; count: number; baseY: number; amp: number; seed: number }
): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(boxGeo, material, spec.count);
  const dummy = new THREE.Object3D();

  for (let i = 0; i < spec.count; i += 1) {
    const t = i / (spec.count - 1) - 0.5;
    const x = t * 116;
    const valleyDip = Math.min(1, Math.max(0, (Math.abs(x) - 5.5) / 22));
    const ridgeWave =
      Math.sin(i * 0.42 + spec.seed) * 0.5 + Math.cos(i * 0.19 - spec.seed) * 0.5;
    const height = Math.max(1.4, (2.2 + (ridgeWave + 1) * spec.amp) * (0.28 + 0.72 * valleyDip));
    const steppedHeight = Math.round(height * 2) / 2;
    const zJitter = ((i * 7) % 5) - 2;

    dummy.position.set(x, spec.baseY + steppedHeight * 0.5, spec.zCenter + zJitter * 1.35);
    dummy.scale.set(3.4, steppedHeight, 3.6);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }

  mesh.instanceMatrix.needsUpdate = true;
  return mesh;
}

const CLOUD_OFFSETS: Array<[number, number, number, number, number, number]> = [
  [0, 0, 0, 4.6, 0.76, 2.3],
  [-2.5, -0.18, 0.3, 3.0, 0.58, 1.9],
  [2.6, -0.12, -0.2, 3.3, 0.62, 2.0],
  [0.5, 0.45, -0.1, 2.7, 0.55, 1.7],
];

function createCloudCluster(
  boxGeo: THREE.BoxGeometry,
  material: THREE.Material,
  origin: [number, number, number]
): THREE.Group {
  const cluster = new THREE.Group();
  cluster.position.set(origin[0], origin[1], origin[2]);

  for (const [ox, oy, oz, sx, sy, sz] of CLOUD_OFFSETS) {
    const block = new THREE.Mesh(boxGeo, material);
    block.position.set(ox, oy, oz);
    block.scale.set(sx, sy, sz);
    cluster.add(block);
  }

  return cluster;
}

/**
 * Builds the voxel sky dome, stepped sunset sun with additive square halos,
 * terraced voxel horizon hills, and drifting blocky clouds.
 */
export function buildSkyAndHillsRig(preset: ScenePreset): SkyHillsRig {
  const group = new THREE.Group();
  const sunPos = new THREE.Vector3(...preset.sunPosition);

  const skyUniforms: SkyUniformMap = {
    uZenith: { value: new THREE.Color(preset.skyZenith) },
    uMid: { value: new THREE.Color(preset.skyMid) },
    uHorizon: { value: new THREE.Color(preset.skyHorizon) },
    uSunGlow: { value: new THREE.Color(preset.sunGlowColor) },
    uSunDir: { value: sunPos.clone().normalize() },
    uStars: { value: preset.starIntensity },
    uTime: { value: 0 },
  };

  const skyGeo = new THREE.SphereGeometry(95, 28, 20);
  const skyMat = new THREE.ShaderMaterial({
    vertexShader: SKY_VERTEX_SHADER,
    fragmentShader: SKY_FRAGMENT_SHADER,
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  group.add(new THREE.Mesh(skyGeo, skyMat));

  const sunGroup = new THREE.Group();
  sunGroup.position.copy(sunPos);
  const sunPlaneGeo = new THREE.PlaneGeometry(1, 1);

  const sunCoreMat = new THREE.MeshBasicMaterial({
    color: preset.sunColor,
    fog: false,
  });
  const sunHaloMat = new THREE.MeshBasicMaterial({
    color: preset.sunGlowColor,
    transparent: true,
    opacity: 0.3,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });

  const coreMesh = new THREE.Mesh(sunPlaneGeo, sunCoreMat);
  coreMesh.scale.setScalar(preset.sunScale);

  const innerHalo = new THREE.Mesh(sunPlaneGeo, sunHaloMat);
  innerHalo.scale.setScalar(preset.sunScale * 1.52);
  innerHalo.position.z = -0.2;

  const outerHalo = new THREE.Mesh(sunPlaneGeo, sunHaloMat);
  outerHalo.scale.setScalar(preset.sunScale * 2.25);
  outerHalo.position.z = -0.4;

  sunGroup.add(outerHalo, innerHalo, coreMesh);
  group.add(sunGroup);

  const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
  const hillNearMat = new THREE.MeshLambertMaterial({ color: preset.hillNear });
  const hillFarMat = new THREE.MeshLambertMaterial({ color: preset.hillFar });

  const nearHills = createSteppedHills(unitBoxGeo, hillNearMat, {
    zCenter: -33,
    count: 42,
    baseY: -1.1,
    amp: 2.9,
    seed: 1.2,
  });
  const farHills = createSteppedHills(unitBoxGeo, hillFarMat, {
    zCenter: -41,
    count: 46,
    baseY: -0.9,
    amp: 4.3,
    seed: 3.7,
  });
  group.add(farHills, nearHills);

  const cloudMat = new THREE.MeshLambertMaterial({
    color: preset.cloudColor,
    emissive: preset.cloudBelly,
    emissiveIntensity: 0.42,
    transparent: true,
    opacity: preset.cloudOpacity,
  });

  const cloudOrigins: Array<[number, number, number]> = [
    [-28, 9.6, -34],
    [-11, 11.2, -39],
    [7, 10.4, -36],
    [23, 9.8, -33],
    [-2, 12.6, -43],
    [15, 11.8, -40],
  ];
  const cloudClusters = cloudOrigins.map((origin) =>
    createCloudCluster(unitBoxGeo, cloudMat, origin)
  );
  cloudClusters.forEach((c) => group.add(c));

  return {
    group,
    skyUniforms,
    sunGroup,
    sunCoreMat,
    sunHaloMat,
    hillNearMat,
    hillFarMat,
    cloudMat,
    cloudClusters,
    dispose: () => {
      skyGeo.dispose();
      skyMat.dispose();
      sunPlaneGeo.dispose();
      sunCoreMat.dispose();
      sunHaloMat.dispose();
      unitBoxGeo.dispose();
      hillNearMat.dispose();
      hillFarMat.dispose();
      cloudMat.dispose();
    },
  };
}
