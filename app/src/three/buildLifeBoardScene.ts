import * as THREE from 'three';
import { LifeProject } from '../types';
import { BIOME_META, getProjectProgress } from '../theme';
import { addSunlitRig, createBiomeMiniature, createCloud, mat } from './geometryHelpers';
import { SceneAnchorDef, SceneController } from './types';

function computeTilePositions(count: number): Array<[number, number]> {
  if (count <= 1) return [[0, 0]];
  if (count === 2) return [[-1.35, 0], [1.35, 0]];
  if (count === 3) return [[-1.35, -0.9], [1.35, -0.9], [0, 1.2]];
  if (count === 4) {
    return [
      [-1.38, -1.28],
      [1.38, -1.28],
      [-1.38, 1.28],
      [1.38, 1.28],
    ];
  }
  const cols = Math.ceil(Math.sqrt(count));
  const rows = Math.ceil(count / cols);
  const gap = 2.65;
  const result: Array<[number, number]> = [];
  for (let i = 0; i < count; i++) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    result.push([(c - (cols - 1) / 2) * gap, (r - (rows - 1) / 2) * gap]);
  }
  return result;
}

export function buildLifeBoardScene(
  projects: LifeProject[],
  selectedProjectId?: string | null
): SceneController {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  const target = new THREE.Vector3(0, 0.25, 0);

  addSunlitRig(scene);

  const root = new THREE.Group();
  scene.add(root);

  const positions = computeTilePositions(projects.length);
  const maxExtent = positions.reduce(
    (acc, [x, z]) => Math.max(acc, Math.abs(x), Math.abs(z)),
    1.4
  );
  const boardHalf = maxExtent + 1.55;

  // Warm wooden tabletop plinth under lush pastel meadow grass
  const woodBase = new THREE.Mesh(
    new THREE.BoxGeometry(boardHalf * 2, 0.34, boardHalf * 2),
    mat(0xc59a6e, { roughness: 0.78 })
  );
  woodBase.position.y = -0.27;
  woodBase.receiveShadow = true;
  woodBase.castShadow = true;
  root.add(woodBase);

  const grassTop = new THREE.Mesh(
    new THREE.BoxGeometry(boardHalf * 2 - 0.1, 0.18, boardHalf * 2 - 0.1),
    mat(0xa9cb7c, { roughness: 0.88 })
  );
  grassTop.position.y = -0.02;
  grassTop.receiveShadow = true;
  root.add(grassTop);

  // Cozy warm center wooden courtyard square connecting tiles
  const centerPlank = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 0.06, 1.55),
    mat(0xe7d2b4, { roughness: 0.82 })
  );
  centerPlank.position.y = 0.08;
  centerPlank.receiveShadow = true;
  root.add(centerPlank);

  // Tiny decorative stones & wildflowers around board perimeter
  const stoneMat = mat(0xd3cfc4);
  const flowerColors = [0xf7d774, 0xf3a9bc, 0xffffff];
  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * Math.PI * 2;
    const r = boardHalf - 0.38;
    const flower = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 8, 6),
      mat(flowerColors[i % flowerColors.length])
    );
    flower.position.set(Math.cos(angle) * r, 0.1, Math.sin(angle) * r);
    root.add(flower);

    if (i % 2 === 0) {
      const pebble = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.04, 8), stoneMat);
      pebble.position.set(Math.cos(angle + 0.25) * (r * 0.42), 0.08, Math.sin(angle + 0.25) * (r * 0.42));
      root.add(pebble);
    }
  }

  // Drifting sunlit clouds
  const clouds: Array<{ mesh: THREE.Group; baseX: number; baseY: number; speed: number }> = [];
  [
    [-3.1, 2.55, -2.5, 0.72, 0.18],
    [3.0, 2.7, -2.1, 0.65, 0.14],
    [0.4, 3.1, -3.4, 0.55, 0.11],
  ].forEach(([x, y, z, sc, speed]) => {
    const c = createCloud(sc);
    c.position.set(x, y, z);
    root.add(c);
    clouds.push({ mesh: c, baseX: x, baseY: y, speed });
  });

  // Project 3D Tiles
  const tileEntries: Array<{
    id: string;
    group: THREE.Group;
    mini: THREE.Group;
    baseY: number;
    glowMat: THREE.MeshStandardMaterial;
    bounceVel: number;
    bounceOffset: number;
  }> = [];

  const pickTargets: Array<{ id: string; object: THREE.Object3D }> = [];
  const anchors: SceneAnchorDef[] = [];

  projects.forEach((proj, idx) => {
    const [tx, tz] = positions[idx] || [0, 0];
    const progress = getProjectProgress(proj.stages);
    const meta = BIOME_META[proj.biome] || BIOME_META.garden;
    const accent = new THREE.Color(proj.accentColor || meta.color);

    const tileGroup = new THREE.Group();
    tileGroup.position.set(tx, 0.11, tz);

    // Tactile chamfered base tile
    const woodTrim = new THREE.Mesh(
      new THREE.BoxGeometry(2.12, 0.16, 2.12),
      mat(0xd7ba93, { roughness: 0.75 })
    );
    woodTrim.position.y = 0.08;
    woodTrim.castShadow = true;
    woodTrim.receiveShadow = true;
    tileGroup.add(woodTrim);

    const padTop = new THREE.Mesh(
      new THREE.BoxGeometry(1.94, 0.1, 1.94),
      mat(0xf5f2e8, { roughness: 0.85 })
    );
    padTop.position.y = 0.17;
    padTop.receiveShadow = true;
    tileGroup.add(padTop);

    // Glowing 3D Progress Bar along front-right edge of tile (real 3D gauge!)
    const trackBg = new THREE.Mesh(
      new THREE.BoxGeometry(1.76, 0.06, 0.1),
      mat(0xe3ded3)
    );
    trackBg.position.set(0, 0.22, 0.92);
    tileGroup.add(trackBg);

    const fillWidth = Math.max(0.14, 1.76 * progress.ratio);
    const glowMat = mat(accent, {
      emissive: accent,
      emissiveIntensity: selectedProjectId === proj.id ? 0.65 : 0.35,
      roughness: 0.4,
    });
    const trackFill = new THREE.Mesh(
      new THREE.BoxGeometry(fillWidth, 0.075, 0.12),
      glowMat
    );
    trackFill.position.set(-1.76 / 2 + fillWidth / 2, 0.225, 0.92);
    tileGroup.add(trackFill);

    // Subtle colored grass inset pad
    const innerPad = new THREE.Mesh(
      new THREE.BoxGeometry(1.74, 0.04, 1.66),
      mat(proj.biome === 'voyage' ? 0xe7f0d8 : 0xbad78f, { roughness: 0.88 })
    );
    innerPad.position.set(0, 0.22, -0.04);
    innerPad.receiveShadow = true;
    tileGroup.add(innerPad);

    // Real 3D Procedural Biome Miniature
    const mini = createBiomeMiniature(proj.biome, progress.ratio);
    mini.position.set(0, 0.24, -0.04);
    mini.scale.setScalar(0.95);
    tileGroup.add(mini);

    root.add(tileGroup);
    pickTargets.push({ id: proj.id, object: tileGroup });
    anchors.push({
      id: proj.id,
      object: tileGroup,
      offset: new THREE.Vector3(0, 1.45, 0),
    });

    tileEntries.push({
      id: proj.id,
      group: tileGroup,
      mini,
      baseY: 0.11,
      glowMat,
      bounceVel: 0,
      bounceOffset: 0,
    });
  });

  // Celebration star particle pool
  const particles: Array<{ mesh: THREE.Mesh; vel: THREE.Vector3; life: number }> = [];
  const starGeo = new THREE.OctahedronGeometry(0.11, 0);
  const starMat = mat(0xffd75e, { emissive: 0xffb830, emissiveIntensity: 0.75, roughness: 0.25 });

  let hoveredId: string | null = null;

  const triggerCelebration = (projectId?: string) => {
    const entry = tileEntries.find((t) => t.id === projectId) || tileEntries[0];
    if (!entry) return;
    entry.bounceVel = 2.9;
    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(starGeo, starMat);
      m.position.set(
        entry.group.position.x + (Math.random() - 0.5) * 0.8,
        entry.group.position.y + 0.9,
        entry.group.position.z + (Math.random() - 0.5) * 0.8
      );
      root.add(m);
      const a = Math.random() * Math.PI * 2;
      const spd = 1.1 + Math.random() * 1.4;
      particles.push({
        mesh: m,
        vel: new THREE.Vector3(Math.cos(a) * spd, 2.5 + Math.random() * 1.8, Math.sin(a) * spd),
        life: 1.0,
      });
    }
  };

  return {
    scene,
    camera,
    target,
    defaultSpherical: {
      radius: Math.max(9.2, boardHalf * 3.15),
      theta: Math.PI / 4,
      phi: 1.02,
    },
    minRadius: 5.5,
    maxRadius: 16,
    minPhi: 0.55,
    maxPhi: 1.32,
    getPickTargets: () => pickTargets,
    getAnchors: () => anchors,
    setHoveredId: (id) => {
      hoveredId = id;
    },
    triggerCelebration,
    update: (dt, elapsed) => {
      // Gentle board breathing float
      root.position.y = Math.sin(elapsed * 1.15) * 0.06;

      // Drifting clouds
      clouds.forEach((c, idx) => {
        c.mesh.position.x = c.baseX + Math.sin(elapsed * c.speed + idx * 1.7) * 0.45;
        c.mesh.position.y = c.baseY + Math.cos(elapsed * 0.9 + idx) * 0.06;
      });

      // Tile hover lift, gentle bounce & spinning rings
      tileEntries.forEach((entry, idx) => {
        const isHot = entry.id === hoveredId || entry.id === selectedProjectId;
        const targetLift = isHot ? 0.16 : 0;

        if (entry.bounceOffset > 0 || entry.bounceVel !== 0) {
          entry.bounceOffset += entry.bounceVel * dt;
          entry.bounceVel -= 9.5 * dt;
          if (entry.bounceOffset <= 0) {
            entry.bounceOffset = 0;
            entry.bounceVel = 0;
          }
        }

        const desiredY = entry.baseY + targetLift + entry.bounceOffset;
        entry.group.position.y += (desiredY - entry.group.position.y) * Math.min(1, dt * 10);
        entry.glowMat.emissiveIntensity =
          (isHot ? 0.72 : 0.32) + Math.sin(elapsed * 2.4 + idx) * 0.08;

        const orbitRing = entry.mini.getObjectByName('orbitRing');
        if (orbitRing) {
          orbitRing.rotation.z = elapsed * 0.7;
        }
      });

      // Update star celebration particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt * 0.95;
        p.mesh.position.addScaledVector(p.vel, dt);
        p.vel.y -= 5.2 * dt;
        p.mesh.rotation.x += dt * 4;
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
