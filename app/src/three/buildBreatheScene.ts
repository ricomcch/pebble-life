import * as THREE from 'three';
import { addSunlitRig, mat } from './geometryHelpers';
import { SceneController } from './types';

/**
 * 14-second calm breathing cycle:
 * 0..4s Inhale (expand) · 4..8s Hold (float softly) · 8..14s Exhale (contract gently)
 */
export function getBreathPhase(elapsed: number): {
  label: string;
  sublabel: string;
  scale: number;
} {
  const t = elapsed % 14;
  if (t < 4) {
    const p = t / 4;
    const smooth = 0.5 - 0.5 * Math.cos(p * Math.PI);
    return { label: 'Breathe In', sublabel: `${Math.ceil(4 - t)}s`, scale: 0.78 + smooth * 0.44 };
  }
  if (t < 8) {
    return { label: 'Hold Softly', sublabel: `${Math.ceil(8 - t)}s`, scale: 1.22 };
  }
  const p = (t - 8) / 6;
  const smooth = 0.5 - 0.5 * Math.cos(p * Math.PI);
  return { label: 'Breathe Out', sublabel: `${Math.ceil(14 - t)}s`, scale: 1.22 - smooth * 0.44 };
}

export function buildBreatheScene(): SceneController {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  const target = new THREE.Vector3(0, 0, 0);

  addSunlitRig(scene);

  const root = new THREE.Group();
  scene.add(root);

  // Inner serene glowing pebble-orb
  const coreMat = mat(0x88b89c, {
    emissive: 0x6ba084,
    emissiveIntensity: 0.35,
    roughness: 0.25,
    metalness: 0.08,
  });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.92, 4), coreMat);
  root.add(core);

  // Translucent outer halo shell
  const haloMat = new THREE.MeshStandardMaterial({
    color: 0xdff0e6,
    transparent: true,
    opacity: 0.34,
    roughness: 0.15,
  });
  const halo = new THREE.Mesh(new THREE.SphereGeometry(1.18, 28, 24), haloMat);
  root.add(halo);

  // Concentric calm water-ripple rings
  const rings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(1.55 + i * 0.52, 0.025, 10, 48),
      new THREE.MeshStandardMaterial({
        color: 0x9ec4ad,
        transparent: true,
        opacity: 0.45 - i * 0.1,
        roughness: 0.4,
      })
    );
    r.rotation.x = Math.PI / 2;
    r.position.y = -0.95;
    root.add(r);
    rings.push(r);
  }

  // Orbiting serene golden motes
  const motes: Array<{ mesh: THREE.Mesh; radius: number; speed: number; phase: number; yOff: number }> = [];
  const moteMat = mat(0xffe08a, { emissive: 0xf7b944, emissiveIntensity: 0.8 });
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), moteMat);
    root.add(m);
    motes.push({
      mesh: m,
      radius: 1.5 + (i % 4) * 0.38,
      speed: 0.25 + (i % 3) * 0.12,
      phase: (i / 16) * Math.PI * 2,
      yOff: ((i % 5) - 2) * 0.38,
    });
  }

  return {
    scene,
    camera,
    target,
    defaultSpherical: { radius: 6.4, theta: 0.4, phi: 1.25 },
    minRadius: 4.5,
    maxRadius: 9,
    update: (_dt, elapsed) => {
      const { scale } = getBreathPhase(elapsed);
      core.scale.setScalar(scale);
      core.rotation.y = elapsed * 0.22;
      halo.scale.setScalar(scale * 1.12);
      coreMat.emissiveIntensity = 0.22 + (scale - 0.78) * 0.7;

      rings.forEach((r, idx) => {
        const s = 0.85 + scale * 0.28 + Math.sin(elapsed * 0.8 + idx) * 0.04;
        r.scale.setScalar(s);
      });

      motes.forEach((m) => {
        const a = elapsed * m.speed + m.phase;
        const rad = m.radius * (0.9 + scale * 0.16);
        m.mesh.position.set(
          Math.cos(a) * rad,
          m.yOff + Math.sin(elapsed * 0.9 + m.phase) * 0.22,
          Math.sin(a) * rad
        );
      });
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
