import * as THREE from 'three';
import type { ScenePreset } from '../config/scene-presets';

export interface MeadowFloraRig {
  group: THREE.Group;
  groundMat: THREE.MeshLambertMaterial;
  grassMat: THREE.MeshLambertMaterial;
  fireflyMat: THREE.PointsMaterial;
  fireflies: THREE.Points;
  update: (elapsed: number) => void;
  dispose: () => void;
}

interface GrassBladeSpec {
  x: number;
  z: number;
  h: number;
  baseRotY: number;
  phase: number;
}

interface FlowerSpec {
  x: number;
  y: number;
  z: number;
  scale: number;
  baseRotY: number;
  phase: number;
}

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

/**
 * Builds the voxel meadow ground plane, wind-animated instanced grass & flowers, and glowing fireflies.
 */
export function buildMeadowFloraRig(preset: ScenePreset): MeadowFloraRig {
  const group = new THREE.Group();
  const rand = seededRandom(4207);

  const groundGeo = new THREE.PlaneGeometry(140, 80);
  const groundMat = new THREE.MeshLambertMaterial({ color: preset.groundColor });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -1.2, -18);
  group.add(ground);

  const bladeGeo = new THREE.BoxGeometry(0.14, 0.58, 0.14);
  const grassMat = new THREE.MeshLambertMaterial({ color: preset.grassColor });
  const bladeCount = 540;
  const grassMesh = new THREE.InstancedMesh(bladeGeo, grassMat, bladeCount);
  const dummy = new THREE.Object3D();
  const bladeSpecs: GrassBladeSpec[] = [];

  for (let i = 0; i < bladeCount; i += 1) {
    const x = (rand() - 0.5) * 44;
    const z = -1.5 - rand() * 28;
    const h = 0.55 + rand() * 1.15;
    const baseRotY = rand() * Math.PI;
    const phase = rand() * Math.PI * 2;
    bladeSpecs.push({ x, z, h, baseRotY, phase });

    dummy.position.set(x, -1.2 + 0.58 * h * 0.5, z);
    dummy.rotation.set(0, baseRotY, 0);
    dummy.scale.set(1, h, 1);
    dummy.updateMatrix();
    grassMesh.setMatrixAt(i, dummy.matrix);
  }
  grassMesh.instanceMatrix.needsUpdate = true;
  group.add(grassMesh);

  const petalGeo = new THREE.BoxGeometry(0.17, 0.17, 0.17);
  const petalMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const flowerCount = 104;
  const flowerMesh = new THREE.InstancedMesh(petalGeo, petalMat, flowerCount);
  const palette = preset.flowerColors.map((hex) => new THREE.Color(hex));
  const flowerSpecs: FlowerSpec[] = [];

  for (let i = 0; i < flowerCount; i += 1) {
    const x = (rand() - 0.5) * 34;
    const z = -2.2 - rand() * 22;
    const y = -0.76 + rand() * 0.28;
    const scale = 0.78 + rand() * 0.52;
    const baseRotY = rand() * Math.PI;
    const phase = rand() * Math.PI * 2;
    flowerSpecs.push({ x, y, z, scale, baseRotY, phase });

    dummy.position.set(x, y, z);
    dummy.rotation.set(0, baseRotY, 0);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    flowerMesh.setMatrixAt(i, dummy.matrix);
    flowerMesh.setColorAt(i, palette[i % palette.length]);
  }
  flowerMesh.instanceMatrix.needsUpdate = true;
  if (flowerMesh.instanceColor) flowerMesh.instanceColor.needsUpdate = true;
  group.add(flowerMesh);

  const fireflyCount = 110;
  const fireflyGeo = new THREE.BufferGeometry();
  const basePositions = new Float32Array(fireflyCount * 3);
  const positions = new Float32Array(fireflyCount * 3);

  for (let i = 0; i < fireflyCount; i += 1) {
    const x = (rand() - 0.5) * 32;
    const y = -0.45 + rand() * 5.2;
    const z = -1.8 - rand() * 22;
    basePositions[i * 3] = x;
    basePositions[i * 3 + 1] = y;
    basePositions[i * 3 + 2] = z;
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
  }

  fireflyGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const fireflyMat = new THREE.PointsMaterial({
    color: preset.fireflyColor,
    size: 0.22,
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const fireflies = new THREE.Points(fireflyGeo, fireflyMat);
  group.add(fireflies);

  const update = (elapsed: number) => {
    // 1. Traveling wind wave across all 540 voxel grass blades
    for (let i = 0; i < bladeCount; i += 1) {
      const b = bladeSpecs[i];
      const windWave =
        Math.sin(elapsed * 2.3 + b.x * 0.32 + b.z * 0.24 + b.phase) * 0.26 +
        Math.cos(elapsed * 1.4 - b.x * 0.18) * 0.1;
      dummy.position.set(b.x + windWave * 0.14, -1.2 + 0.58 * b.h * 0.5, b.z);
      dummy.rotation.set(windWave * 0.45, b.baseRotY, -windWave * 0.85);
      dummy.scale.set(1, b.h, 1);
      dummy.updateMatrix();
      grassMesh.setMatrixAt(i, dummy.matrix);
    }
    grassMesh.instanceMatrix.needsUpdate = true;

    // 2. Swaying & bobbing voxel flowers
    for (let i = 0; i < flowerCount; i += 1) {
      const f = flowerSpecs[i];
      const sway = Math.sin(elapsed * 2.1 + f.x * 0.3 + f.phase) * 0.22;
      const bob = Math.cos(elapsed * 1.8 + f.phase) * 0.05;
      dummy.position.set(f.x + sway * 0.25, f.y + bob, f.z);
      dummy.rotation.set(sway * 0.5, f.baseRotY + elapsed * 0.25, -sway * 0.7);
      dummy.scale.setScalar(f.scale * (0.95 + 0.08 * Math.sin(elapsed * 2.6 + f.phase)));
      dummy.updateMatrix();
      flowerMesh.setMatrixAt(i, dummy.matrix);
    }
    flowerMesh.instanceMatrix.needsUpdate = true;

    // 3. Swirling, rising glowing fireflies & golden pollen
    const attr = fireflyGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < fireflyCount; i += 1) {
      const bx = basePositions[i * 3];
      const by = basePositions[i * 3 + 1];
      const bz = basePositions[i * 3 + 2];
      const rise = ((elapsed * (0.32 + (i % 5) * 0.06) + i * 0.7) % 4.6) - 0.5;
      attr.setXYZ(
        i,
        bx + Math.sin(elapsed * 0.95 + i * 1.7) * 1.35,
        by * 0.35 + rise + Math.cos(elapsed * 1.4 + i * 2.1) * 0.38,
        bz + Math.cos(elapsed * 0.75 + i * 1.3) * 0.85
      );
    }
    attr.needsUpdate = true;
    fireflyMat.size = 0.2 + 0.05 * Math.sin(elapsed * 3.2);
  };

  return {
    group,
    groundMat,
    grassMat,
    fireflyMat,
    fireflies,
    update,
    dispose: () => {
      groundGeo.dispose();
      groundMat.dispose();
      bladeGeo.dispose();
      grassMat.dispose();
      petalGeo.dispose();
      petalMat.dispose();
      fireflyGeo.dispose();
      fireflyMat.dispose();
    },
  };
}
