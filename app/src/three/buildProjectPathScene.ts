import * as THREE from 'three';
import { LifeProject } from '../types';
import { getProjectProgress } from '../theme';
import {
  addSunlitRig,
  createBiomeMiniature,
  createCloud,
  createFenceSegment,
  createPineTree,
  createSakuraTree,
  mat,
} from './geometryHelpers';
import { SceneAnchorDef, SceneController } from './types';

function createMiniFlag(color: number): THREE.Group {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.62, 8), mat(0xf5efe2));
  pole.position.y = 0.31;
  pole.castShadow = true;
  g.add(pole);

  const pennant = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.19, 0.03),
    mat(color, { emissive: color, emissiveIntensity: 0.25 })
  );
  pennant.position.set(0.16, 0.5, 0);
  pennant.castShadow = true;
  g.add(pennant);
  return g;
}

function createCuteMovingTruck(): THREE.Group {
  const g = new THREE.Group();
  const cargo = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.22), mat(0xf8f4ec));
  cargo.position.set(-0.06, 0.17, 0);
  cargo.castShadow = true;
  g.add(cargo);

  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.2), mat(0xe39e4c));
  cab.position.set(0.2, 0.14, 0);
  cab.castShadow = true;
  g.add(cab);

  const wheelMat = mat(0x3a3e42);
  [
    [-0.16, 0.06, 0.11],
    [-0.16, 0.06, -0.11],
    [0.18, 0.06, 0.11],
    [0.18, 0.06, -0.11],
  ].forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 10), wheelMat);
    w.rotation.x = Math.PI / 2;
    w.position.set(wx, wy, wz);
    g.add(w);
  });
  return g;
}

export function buildProjectPathScene(
  project: LifeProject,
  selectedStageId?: string | null
): SceneController {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  const target = new THREE.Vector3(0, 1.05, 0);

  addSunlitRig(scene);

  const root = new THREE.Group();
  scene.add(root);

  const stages = project.stages;
  const count = stages.length;
  const progress = getProjectProgress(stages);

  // Multi-tiered terraced isometric hill!
  const tierEarthMat = mat(0xc79567, { roughness: 0.85 });
  const tierGrassMat = mat(0xa8cb7c, { roughness: 0.88 });

  const tiers: Array<[number, number, number, number, number, number]> = [
    [4.4, 0.52, 4.4, 0, -0.26, 0],
    [3.35, 0.58, 3.35, -0.18, 0.28, -0.24],
    [2.35, 0.58, 2.35, 0.12, 0.86, -0.45],
    [1.65, 0.56, 1.65, 0, 1.42, -0.65],
  ];

  tiers.forEach(([w, h, d, x, y, z]) => {
    const dirt = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), tierEarthMat);
    dirt.position.set(x, y, z);
    dirt.castShadow = true;
    dirt.receiveShadow = true;
    root.add(dirt);

    const grass = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.12, d + 0.08), tierGrassMat);
    grass.position.set(x, y + h / 2 + 0.04, z);
    grass.receiveShadow = true;
    root.add(grass);
  });

  // Winding stepping-stone coordinates ascending the hill (widely spaced for crisp pins)
  const stepSlots: Array<[number, number, number]> = [
    [0.55, 0.08, 1.75],
    [-1.65, 0.64, 0.72],
    [0.15, 1.22, 0.35],
    [1.45, 1.22, -0.78],
    [-0.15, 1.78, -0.88],
  ];

  const pickTargets: Array<{ id: string; object: THREE.Object3D }> = [];
  const anchors: SceneAnchorDef[] = [];
  const animatedNodes: Array<{
    id: string;
    group: THREE.Group;
    flag?: THREE.Group;
    baseY: number;
    isActive: boolean;
    padMat: THREE.MeshStandardMaterial;
  }> = [];

  // Mini stairs connecting consecutive stepping stones
  const stairMat = mat(0xdbd6ca, { roughness: 0.84 });
  for (let i = 0; i < Math.min(count, stepSlots.length) - 1; i++) {
    const [x1, y1, z1] = stepSlots[i];
    const [x2, y2, z2] = stepSlots[i + 1];
    for (let s = 1; s <= 3; s++) {
      const t = s / 4;
      const stair = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.24), stairMat);
      stair.position.set(
        x1 + (x2 - x1) * t,
        y1 + (y2 - y1) * t,
        z1 + (z2 - z1) * t
      );
      stair.lookAt(x2, stair.position.y, z2);
      stair.castShadow = true;
      stair.receiveShadow = true;
      root.add(stair);
    }
  }

  let activeTruck: THREE.Group | null = null;

  stages.forEach((stage, idx) => {
    const slot =
      idx < stepSlots.length
        ? stepSlots[idx]
        : [
            Math.cos(idx) * 0.9,
            1.78,
            -0.65 + Math.sin(idx) * 0.4,
          ];
    const [sx, sy, sz] = slot;

    const nodeGroup = new THREE.Group();
    nodeGroup.position.set(sx, sy, sz);

    const isDone = stage.status === 'done';
    const isActive = stage.status === 'active';
    const isSelected = stage.id === selectedStageId;

    const padColor = isDone ? 0x89d1a7 : isActive ? 0xffcb57 : 0xe9e1d2;
    const padMat = mat(padColor, {
      emissive: isActive ? 0xf5a623 : isDone ? 0x54a876 : 0x000000,
      emissiveIntensity: isActive ? 0.55 : isDone ? 0.22 : 0,
      roughness: 0.45,
    });

    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 0.76), padMat);
    pad.position.y = 0.07;
    pad.castShadow = true;
    pad.receiveShadow = true;
    nodeGroup.add(pad);

    let flag: THREE.Group | undefined;
    if (isDone) {
      flag = createMiniFlag(0x52a675);
      flag.position.y = 0.14;
      nodeGroup.add(flag);
    } else if (isActive) {
      flag = createMiniFlag(0xf4a236);
      flag.position.y = 0.14;
      nodeGroup.add(flag);

      // Cute miniature prop next to active stage
      activeTruck = createCuteMovingTruck();
      activeTruck.position.set(0.55, 0.02, 0.15);
      activeTruck.rotation.y = -0.5;
      nodeGroup.add(activeTruck);
    }

    if (isSelected) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.56, 0.035, 8, 24),
        mat(0x5f8d72, { emissive: 0x5f8d72, emissiveIntensity: 0.5 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.16;
      nodeGroup.add(ring);
    }

    root.add(nodeGroup);
    pickTargets.push({ id: stage.id, object: nodeGroup });
    anchors.push({
      id: stage.id,
      object: nodeGroup,
      offset: new THREE.Vector3(0, 0.85, 0),
    });

    animatedNodes.push({
      id: stage.id,
      group: nodeGroup,
      flag,
      baseY: sy,
      isActive,
      padMat,
    });
  });

  // Summit miniature biome landmark + finish checkered flag
  const summitMini = createBiomeMiniature(project.biome, Math.max(0.45, progress.ratio));
  summitMini.position.set(0, 1.82, -0.78);
  summitMini.scale.setScalar(0.82);
  root.add(summitMini);

  const finishFlag = createMiniFlag(0x2f3538);
  finishFlag.position.set(0.62, 1.82, -0.82);
  root.add(finishFlag);

  // Scenery: trees, fences & drifting clouds
  const sceneryTrees: Array<[number, number, number, number, boolean]> = [
    [-1.78, 0.04, 1.15, 0.9, false],
    [1.65, 0.04, 0.95, 0.85, false],
    [-1.55, 0.62, -1.15, 0.85, false],
    [1.45, 0.62, -1.35, 0.8, true],
  ];
  sceneryTrees.forEach(([x, y, z, sc, isSakura]) => {
    const t = isSakura ? createSakuraTree(sc) : createPineTree(sc);
    t.position.set(x, y, z);
    root.add(t);
  });

  const f1 = createFenceSegment(0.8);
  f1.position.set(1.38, 0.04, 1.75);
  root.add(f1);

  const f2 = createFenceSegment(0.75);
  f2.position.set(-1.55, 0.62, -0.25);
  f2.rotation.y = Math.PI / 2;
  root.add(f2);

  const clouds: THREE.Group[] = [];
  [
    [-2.4, 2.7, -1.8, 0.62],
    [2.3, 2.95, -1.4, 0.56],
  ].forEach(([x, y, z, sc]) => {
    const c = createCloud(sc);
    c.position.set(x, y, z);
    root.add(c);
    clouds.push(c);
  });

  // Celebration particles
  const particles: Array<{ mesh: THREE.Mesh; vel: THREE.Vector3; life: number }> = [];
  const starGeo = new THREE.OctahedronGeometry(0.1, 0);
  const starMat = mat(0xffd75e, { emissive: 0xffb830, emissiveIntensity: 0.75 });

  let hoveredId: string | null = null;

  return {
    scene,
    camera,
    target,
    defaultSpherical: { radius: 8.6, theta: 0.58, phi: 1.05 },
    minRadius: 5.2,
    maxRadius: 13.5,
    minPhi: 0.55,
    maxPhi: 1.32,
    getPickTargets: () => pickTargets,
    getAnchors: () => anchors,
    setHoveredId: (id) => {
      hoveredId = id;
    },
    triggerCelebration: (stageId) => {
      const node = animatedNodes.find((n) => n.id === stageId) || animatedNodes.find((n) => n.isActive);
      const origin = node ? node.group.position : new THREE.Vector3(0, 1.2, 0);
      for (let i = 0; i < 18; i++) {
        const m = new THREE.Mesh(starGeo, starMat);
        m.position.set(origin.x, origin.y + 0.5, origin.z);
        root.add(m);
        const a = Math.random() * Math.PI * 2;
        const spd = 1.0 + Math.random() * 1.4;
        particles.push({
          mesh: m,
          vel: new THREE.Vector3(Math.cos(a) * spd, 2.4 + Math.random() * 1.6, Math.sin(a) * spd),
          life: 1,
        });
      }
    },
    update: (dt, elapsed) => {
      root.position.y = Math.sin(elapsed * 1.1) * 0.04;

      clouds.forEach((c, i) => {
        c.position.x += Math.sin(elapsed * 0.4 + i) * 0.002;
      });

      animatedNodes.forEach((n, idx) => {
        const isHov = n.id === hoveredId;
        const targetY = n.baseY + (isHov ? 0.14 : 0);
        n.group.position.y += (targetY - n.group.position.y) * Math.min(1, dt * 10);

        if (n.isActive) {
          n.padMat.emissiveIntensity = 0.48 + Math.sin(elapsed * 3.2) * 0.22;
          if (n.flag) {
            n.flag.position.y = 0.18 + Math.sin(elapsed * 3.4) * 0.07;
          }
        } else if (n.flag) {
          n.flag.rotation.y = Math.sin(elapsed * 1.6 + idx) * 0.14;
        }
      });

      if (activeTruck) {
        activeTruck.position.y = 0.02 + Math.abs(Math.sin(elapsed * 4)) * 0.025;
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt * 0.9;
        p.mesh.position.addScaledVector(p.vel, dt);
        p.vel.y -= 5 * dt;
        p.mesh.rotation.y += dt * 5;
        p.mesh.scale.setScalar(Math.max(0.01, p.life));
        if (p.life <= 0) {
          root.remove(p.mesh);
          particles.splice(i, 1);
        }
      }
    },
    dispose: () => {
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mm) => mm.dispose());
          else m.material?.dispose();
        }
      });
    },
  };
}
