import * as THREE from 'three';
import { BiomeType } from '../types';
import { BIOME_META } from '../theme';
import { addSunlitRig, createBiomeMiniature, createCloud, mat } from './geometryHelpers';
import { SceneController } from './types';

export function buildSingleTilePreviewScene(biome: BiomeType): SceneController {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  const target = new THREE.Vector3(0, 0.45, 0);

  addSunlitRig(scene);

  const root = new THREE.Group();
  scene.add(root);

  const meta = BIOME_META[biome] || BIOME_META.garden;
  const accent = new THREE.Color(meta.color);

  // Tactile tile base
  const wood = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.24, 2.25), mat(0xcfa578));
  wood.position.y = -0.12;
  wood.castShadow = true;
  wood.receiveShadow = true;
  root.add(wood);

  const grass = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.1, 2.12), mat(0xb2d287));
  grass.position.y = 0.04;
  grass.receiveShadow = true;
  root.add(grass);

  // Shimmering creation ring around the rising tile
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.58, 0.032, 10, 42),
    mat(accent, { emissive: accent, emissiveIntensity: 0.65 })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.14;
  root.add(ring);

  const mini = createBiomeMiniature(biome, 0.72);
  mini.position.y = 0.09;
  mini.scale.setScalar(1.06);
  root.add(mini);

  const c1 = createCloud(0.5);
  c1.position.set(-1.7, 1.5, -1.2);
  root.add(c1);

  return {
    scene,
    camera,
    target,
    defaultSpherical: { radius: 5.2, theta: Math.PI / 4, phi: 1.05 },
    minRadius: 3.6,
    maxRadius: 8,
    update: (_dt, elapsed) => {
      root.rotation.y = elapsed * 0.45;
      root.position.y = Math.sin(elapsed * 1.6) * 0.06;
      ring.scale.setScalar(1 + Math.sin(elapsed * 2.2) * 0.04);
      const orbitRing = mini.getObjectByName('orbitRing');
      if (orbitRing) orbitRing.rotation.z = elapsed * 0.9;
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
