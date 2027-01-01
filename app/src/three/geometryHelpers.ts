import * as THREE from 'three';
import { BiomeType } from '../types';

export function mat(
  color: THREE.ColorRepresentation,
  opts: Partial<THREE.MeshStandardMaterialParameters> = {}
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.72,
    metalness: 0.04,
    ...opts,
  });
}

export function addSunlitRig(scene: THREE.Scene) {
  const hemi = new THREE.HemisphereLight(0xfff9ee, 0xc9d7c5, 1.15);
  hemi.position.set(0, 12, 0);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff4dd, 1.35);
  sun.position.set(7.5, 12.5, 6.5);
  sun.castShadow = true;
  sun.shadow.mapSize.width = 1024;
  sun.shadow.mapSize.height = 1024;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 32;
  const d = 8.5;
  sun.shadow.camera.left = -d;
  sun.shadow.camera.right = d;
  sun.shadow.camera.top = d;
  sun.shadow.camera.bottom = -d;
  sun.shadow.bias = -0.0008;
  scene.add(sun);

  const rim = new THREE.DirectionalLight(0xd9ecf7, 0.45);
  rim.position.set(-7, 5, -6);
  scene.add(rim);
}

export function createCloud(scale = 1): THREE.Group {
  const group = new THREE.Group();
  const cloudMat = mat(0xffffff, { roughness: 0.92, metalness: 0 });
  const parts: Array<[number, number, number, number]> = [
    [0, 0, 0, 0.42],
    [-0.32, -0.06, 0.05, 0.3],
    [0.34, -0.08, -0.04, 0.28],
    [0.12, 0.14, 0.08, 0.26],
  ];
  parts.forEach(([x, y, z, r]) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), cloudMat);
    m.position.set(x, y, z);
    group.add(m);
  });
  group.scale.setScalar(scale);
  return group;
}

export function createPineTree(scale = 1, tint = 0x5c8b63): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.08, 0.26, 8),
    mat(0x8b6244)
  );
  trunk.position.y = 0.13;
  trunk.castShadow = true;
  g.add(trunk);

  const leafMat = mat(tint, { roughness: 0.85 });
  const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.45, 8), leafMat);
  c1.position.y = 0.44;
  c1.castShadow = true;
  g.add(c1);

  const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.38, 8), leafMat);
  c2.position.y = 0.68;
  c2.castShadow = true;
  g.add(c2);

  g.scale.setScalar(scale);
  return g;
}

export function createSakuraTree(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.085, 0.42, 8),
    mat(0x7c5742)
  );
  trunk.position.y = 0.21;
  trunk.castShadow = true;
  g.add(trunk);

  const blossomMat = mat(0xf3adc0, { roughness: 0.85 });
  const blossomLight = mat(0xfad2de, { roughness: 0.85 });
  const puffs: Array<[number, number, number, number, boolean]> = [
    [0, 0.52, 0, 0.26, false],
    [-0.18, 0.45, 0.1, 0.19, true],
    [0.19, 0.48, -0.08, 0.2, false],
    [0.04, 0.66, 0.06, 0.18, true],
  ];
  puffs.forEach(([x, y, z, r, light]) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), light ? blossomLight : blossomMat);
    s.position.set(x, y, z);
    s.castShadow = true;
    g.add(s);
  });

  g.scale.setScalar(scale);
  return g;
}

export function createFenceSegment(length = 0.72): THREE.Group {
  const g = new THREE.Group();
  const wood = mat(0xb88b61, { roughness: 0.82 });
  const posts = 3;
  for (let i = 0; i < posts; i++) {
    const px = -length / 2 + (length / (posts - 1)) * i;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.05), wood);
    post.position.set(px, 0.1, 0);
    post.castShadow = true;
    g.add(post);
  }
  const rail1 = new THREE.Mesh(new THREE.BoxGeometry(length + 0.04, 0.035, 0.025), wood);
  rail1.position.set(0, 0.14, 0);
  g.add(rail1);
  const rail2 = new THREE.Mesh(new THREE.BoxGeometry(length + 0.04, 0.035, 0.025), wood);
  rail2.position.set(0, 0.07, 0);
  g.add(rail2);
  return g;
}

/**
 * Real procedural 3D biome miniature that visually evolves with progressRatio (0..1)
 */
export function createBiomeMiniature(biome: BiomeType, progressRatio: number): THREE.Group {
  const g = new THREE.Group();
  const p = Math.max(0, Math.min(1, progressRatio));

  if (biome === 'garden') {
    // Sunlit Miniature Schoolhouse & Garden
    const wall = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.62, 0.72), mat(0xfbf1de));
    wall.position.set(-0.08, 0.31, -0.05);
    wall.castShadow = true;
    wall.receiveShadow = true;
    g.add(wall);

    // Roof appears at p >= 0.25 (or translucent timber when early)
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(0.84, 0.44, 4),
      mat(0xd76b5b, { roughness: 0.68 })
    );
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.05, 1, 0.78);
    roof.position.set(-0.08, 0.84, -0.05);
    roof.castShadow = true;
    g.add(roof);

    // Clock tower grows with progress
    const towerH = 0.28 + p * 0.28;
    const tower = new THREE.Mesh(new THREE.BoxGeometry(0.32, towerH, 0.32), mat(0xfbf1de));
    tower.position.set(-0.08, 0.78 + towerH / 2, -0.05);
    tower.castShadow = true;
    g.add(tower);

    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.28, 4), mat(0xc75c4d));
    spire.rotation.y = Math.PI / 4;
    spire.position.set(-0.08, 0.78 + towerH + 0.14, -0.05);
    g.add(spire);

    // Clock dial
    const clock = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.085, 0.03, 14),
      mat(0xfffdf8, { emissive: 0xffe49c, emissiveIntensity: 0.25 })
    );
    clock.rotation.x = Math.PI / 2;
    clock.position.set(-0.08, 0.78 + towerH * 0.55, 0.12);
    g.add(clock);

    // Door & warm windows
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, 0.04), mat(0x9b6b48));
    door.position.set(-0.08, 0.14, 0.32);
    g.add(door);

    const winMat = mat(0xffdf8e, { emissive: 0xf7b955, emissiveIntensity: p >= 0.5 ? 0.55 : 0.18 });
    [-0.36, 0.2].forEach((wx) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.03), winMat);
      win.position.set(wx, 0.36, 0.32);
      g.add(win);
    });

    const tree = createPineTree(0.75 + p * 0.25, 0x67986d);
    tree.position.set(0.62, 0, 0.18);
    g.add(tree);

    return g;
  }

  if (biome === 'build') {
    // Cozy Miniature Home — visibly builds from framed timber + boxes to finished warm home!
    const baseWall = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.58, 0.78), mat(0xf6ead5));
    baseWall.position.set(-0.06, 0.29, -0.06);
    baseWall.castShadow = true;
    baseWall.receiveShadow = true;
    g.add(baseWall);

    // Door
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.3, 0.04), mat(0xa97248));
    door.position.set(-0.22, 0.15, 0.34);
    g.add(door);

    // Warm window
    const win = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.18, 0.04),
      mat(0xffe198, { emissive: 0xf5b84b, emissiveIntensity: p >= 0.75 ? 0.65 : 0.2 })
    );
    win.position.set(0.14, 0.33, 0.34);
    g.add(win);

    // Roof: pitched beams while under construction, solid warm tiles when >= 0.8
    if (p < 0.8) {
      // Exposed timber roof frame + scaffolding + moving cartons!
      const beamMat = mat(0xbd8a56);
      const ridge = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.06, 0.06), beamMat);
      ridge.position.set(-0.06, 0.86, -0.06);
      g.add(ridge);

      [-0.4, -0.14, 0.12, 0.36].forEach((rx) => {
        const rafterL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.54, 0.05), beamMat);
        rafterL.position.set(rx, 0.72, 0.14);
        rafterL.rotation.x = -0.74;
        g.add(rafterL);

        const rafterR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.54, 0.05), beamMat);
        rafterR.position.set(rx, 0.72, -0.26);
        rafterR.rotation.x = 0.74;
        g.add(rafterR);
      });

      // Half-tiled slope showing active progress
      if (p >= 0.4) {
        const halfRoof = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.07, 0.56), mat(0xd3885b));
        halfRoof.position.set(-0.06, 0.74, -0.24);
        halfRoof.rotation.x = -0.68;
        halfRoof.castShadow = true;
        g.add(halfRoof);
      }

      // Scaffolding frame on right side
      const scafMat = mat(0x8899a6, { metalness: 0.25 });
      [0.48, 0.72].forEach((sx) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.68, 6), scafMat);
        pole.position.set(sx, 0.34, 0.18);
        g.add(pole);
      });
      const plank = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.16), beamMat);
      plank.position.set(0.6, 0.34, 0.18);
      g.add(plank);

      // Cute moving cardboard boxes
      const boxMat = mat(0xd8a86e);
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.18), boxMat);
      b1.position.set(0.26, 0.08, 0.52);
      b1.castShadow = true;
      g.add(b1);
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.13, 0.14), mat(0xc7955b));
      b2.position.set(0.45, 0.065, 0.46);
      b2.castShadow = true;
      g.add(b2);
    } else {
      // Finished cozy home roof + chimney!
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.76, 0.46, 4), mat(0xcf7e58));
      roof.rotation.y = Math.PI / 4;
      roof.scale.set(1.02, 1, 0.88);
      roof.position.set(-0.06, 0.81, -0.06);
      roof.castShadow = true;
      g.add(roof);

      const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.3, 0.14), mat(0xb5694e));
      chimney.position.set(0.2, 0.88, -0.18);
      g.add(chimney);

      const bush = createPineTree(0.7, 0x6a9a6e);
      bush.position.set(0.58, 0, 0.32);
      g.add(bush);
    }

    return g;
  }

  if (biome === 'sanctuary') {
    // Personal Growth — Sunlit Park Running Track & Zen Fountain
    const trackOuter = new THREE.Mesh(
      new THREE.TorusGeometry(0.54, 0.11, 10, 28),
      mat(0xdc8d64, { roughness: 0.82 })
    );
    trackOuter.rotation.x = Math.PI / 2;
    trackOuter.position.y = 0.04;
    trackOuter.scale.set(1.08, 0.92, 0.32);
    trackOuter.receiveShadow = true;
    g.add(trackOuter);

    // Fountain pool in middle
    const basin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.29, 0.12, 18),
      mat(0xe7dfd2)
    );
    basin.position.y = 0.06;
    basin.castShadow = true;
    g.add(basin);

    const water = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.04, 18),
      mat(0x7ac3d4, { roughness: 0.18, metalness: 0.1 })
    );
    water.position.y = 0.11;
    g.add(water);

    // Rising water jet & golden milestone orbs around track
    const jet = new THREE.Mesh(
      new THREE.ConeGeometry(0.05, 0.26 + p * 0.18, 10),
      mat(0xbce8f3, { transparent: true, opacity: 0.85 })
    );
    jet.position.y = 0.24;
    g.add(jet);

    const t1 = createPineTree(0.85, 0x61946b);
    t1.position.set(-0.56, 0, -0.42);
    g.add(t1);
    const t2 = createPineTree(0.68, 0x73a477);
    t2.position.set(0.58, 0, -0.35);
    g.add(t2);
    if (p >= 0.5) {
      const sakura = createSakuraTree(0.62);
      sakura.position.set(0.52, 0, 0.44);
      g.add(sakura);
    }
    return g;
  }

  if (biome === 'voyage') {
    // Travel & Voyage — Miniature Train, Torii Gate & Blossoming Sakura!
    const railMat = mat(0x787d82, { metalness: 0.3 });
    [-0.14, 0.14].forEach((rz) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.03, 0.04), railMat);
      rail.position.set(0, 0.02, rz - 0.12);
      g.add(rail);
    });

    // Cute retro Japanese red & cream train car
    const trainGroup = new THREE.Group();
    const bodyBottom = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.17, 0.3), mat(0xd1524a));
    bodyBottom.position.y = 0.14;
    bodyBottom.castShadow = true;
    trainGroup.add(bodyBottom);

    const bodyTop = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.15, 0.28), mat(0xfbf4e6));
    bodyTop.position.y = 0.29;
    bodyTop.castShadow = true;
    trainGroup.add(bodyTop);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.05, 0.3), mat(0x6d747a));
    roof.position.y = 0.39;
    trainGroup.add(roof);

    const winMat = mat(0x425b6e, { roughness: 0.25 });
    [-0.22, 0, 0.22].forEach((wx) => {
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.3), winMat);
      w.position.set(wx, 0.29, 0);
      trainGroup.add(w);
    });
    trainGroup.position.set(-0.18 + p * 0.22, 0.02, -0.12);
    g.add(trainGroup);

    // Vermilion Torii gate in front
    const toriiMat = mat(0xcf493e);
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.44, 8), toriiMat);
    p1.position.set(0.05, 0.22, 0.38);
    p1.castShadow = true;
    g.add(p1);
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.44, 8), toriiMat);
    p2.position.set(0.42, 0.22, 0.38);
    p2.castShadow = true;
    g.add(p2);
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.055, 0.08), toriiMat);
    topBar.position.set(0.235, 0.44, 0.38);
    g.add(topBar);
    const subBar = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.035, 0.05), toriiMat);
    subBar.position.set(0.235, 0.35, 0.38);
    g.add(subBar);

    const sakura = createSakuraTree(0.85 + p * 0.2);
    sakura.position.set(0.56, 0, -0.25);
    g.add(sakura);

    return g;
  }

  if (biome === 'observatory') {
    // Study, Finance & Creative Goals — Sunlit Observatory Dome + Brass Star Ring
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.44, 0.5, 0.42, 16),
      mat(0xf5efe3)
    );
    base.position.y = 0.21;
    base.castShadow = true;
    g.add(base);

    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.44, 18, 14, 0, Math.PI * 2, 0, Math.PI / 2),
      mat(0x6d93b5, { roughness: 0.45, metalness: 0.2 })
    );
    dome.position.y = 0.42;
    dome.castShadow = true;
    g.add(dome);

    const scope = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.085, 0.48, 10),
      mat(0xd7a84f, { metalness: 0.45, roughness: 0.35 })
    );
    scope.position.set(0.18, 0.72, 0.16);
    scope.rotation.z = -0.65;
    scope.rotation.x = 0.35;
    g.add(scope);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.58, 0.022, 8, 28),
      mat(0xe7be67, { emissive: 0xe7be67, emissiveIntensity: 0.35 })
    );
    ring.position.y = 0.58 + p * 0.12;
    ring.rotation.x = Math.PI / 2.6;
    ring.name = 'orbitRing';
    g.add(ring);

    const t = createPineTree(0.7, 0x5c8c72);
    t.position.set(-0.56, 0, 0.32);
    g.add(t);
    return g;
  }

  // celebration — Cozy Festive Pavilion & Glowing Lantern Arches
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.62, 0.1, 12), mat(0xc79564));
  deck.position.y = 0.05;
  deck.castShadow = true;
  g.add(deck);

  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.54, 8), mat(0xf6ede0));
    col.position.set(Math.cos(a) * 0.42, 0.34, Math.sin(a) * 0.42);
    col.castShadow = true;
    g.add(col);
  }
  const canopy = new THREE.Mesh(
    new THREE.ConeGeometry(0.68, 0.36, 8),
    mat(0xdc808f, { roughness: 0.68 })
  );
  canopy.position.y = 0.78;
  canopy.castShadow = true;
  g.add(canopy);

  const lanternMat = mat(0xffe184, { emissive: 0xf7b944, emissiveIntensity: 0.75 });
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI * 2) / 6;
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), lanternMat);
    orb.position.set(Math.cos(a) * 0.52, 0.58 + (i % 2) * 0.06, Math.sin(a) * 0.52);
    g.add(orb);
  }
  const sakura = createSakuraTree(0.7);
  sakura.position.set(0.62, 0, -0.3);
  g.add(sakura);
  return g;
}
