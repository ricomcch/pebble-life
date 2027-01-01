import * as THREE from 'three';
import { addSunlitRig, createCloud, createPineTree, mat } from './geometryHelpers';
import { SceneController } from './types';

export function buildMomoScene(): SceneController {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  const target = new THREE.Vector3(0, 0.65, 0);

  addSunlitRig(scene);

  const root = new THREE.Group();
  scene.add(root);

  // Sunlit Cozy Wooden Balcony Deck
  const woodMat = mat(0xd2a375, { roughness: 0.78 });
  const woodDark = mat(0xb88659, { roughness: 0.82 });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.24, 3.2), woodMat);
  deck.position.y = -0.12;
  deck.receiveShadow = true;
  root.add(deck);

  // Deck plank grooves
  for (let i = -2; i <= 2; i++) {
    const seam = new THREE.Mesh(new THREE.BoxGeometry(5.62, 0.02, 0.03), woodDark);
    seam.position.set(0, 0.005, i * 0.62);
    root.add(seam);
  }

  // Balcony railing behind Momo
  const railTop = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.1, 0.12), woodDark);
  railTop.position.set(0, 0.92, -1.38);
  railTop.castShadow = true;
  root.add(railTop);

  for (let i = -5; i <= 5; i++) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.94, 0.08), woodMat);
    post.position.set(i * 0.5, 0.46, -1.38);
    post.castShadow = true;
    root.add(post);
  }

  // --- REAL 3D MOMO THE SPROUT-BIRD COMPANION ---
  const momo = new THREE.Group();
  momo.position.set(-0.22, 0.02, 0.12);

  // Plump sage-green outer body
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.68, 28, 22),
    mat(0x9fc59b, { roughness: 0.72 })
  );
  body.scale.set(1.02, 1.08, 0.96);
  body.position.y = 0.74;
  body.castShadow = true;
  momo.add(body);

  // Warm cream belly patch
  const belly = new THREE.Mesh(
    new THREE.SphereGeometry(0.56, 22, 18),
    mat(0xfdf7e7, { roughness: 0.78 })
  );
  belly.scale.set(0.92, 0.96, 0.78);
  belly.position.set(0, 0.68, 0.22);
  momo.add(belly);

  // Cute smiling eyes & rosy cheeks
  const eyeMat = mat(0x2d2a28, { roughness: 0.25 });
  const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), eyeMat);
  leftEye.position.set(-0.22, 0.86, 0.61);
  momo.add(leftEye);

  const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), eyeMat);
  rightEye.position.set(0.22, 0.86, 0.61);
  momo.add(rightEye);

  const cheekMat = mat(0xf3a7a0, { roughness: 0.8 });
  [-0.35, 0.35].forEach((cx) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), cheekMat);
    cheek.scale.set(1.2, 0.7, 0.45);
    cheek.position.set(cx, 0.75, 0.56);
    momo.add(cheek);
  });

  // Cute warm orange beak
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.19, 12), mat(0xf2a541));
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.77, 0.69);
  momo.add(beak);

  // Little orange feet
  [-0.22, 0.22].forEach((fx) => {
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mat(0xe8993c));
    foot.scale.set(1.1, 0.45, 1.45);
    foot.position.set(fx, 0.06, 0.12);
    momo.add(foot);
  });

  // Left & right wings (right wing waves happily!)
  const leftWing = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 14, 12),
    mat(0x8eb88a, { roughness: 0.75 })
  );
  leftWing.scale.set(0.65, 1.35, 0.8);
  leftWing.position.set(-0.68, 0.66, 0.02);
  leftWing.rotation.z = 0.35;
  leftWing.castShadow = true;
  momo.add(leftWing);

  const rightWingPivot = new THREE.Group();
  rightWingPivot.position.set(0.64, 0.78, 0.04);
  const rightWing = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 14, 12),
    mat(0x8eb88a, { roughness: 0.75 })
  );
  rightWing.scale.set(0.65, 1.35, 0.8);
  rightWing.position.set(0.12, 0.14, 0);
  rightWing.rotation.z = -0.75;
  rightWing.castShadow = true;
  rightWingPivot.add(rightWing);
  momo.add(rightWingPivot);

  // Two cute sprouting leaves on top of Momo's head!
  const sproutGroup = new THREE.Group();
  sproutGroup.position.set(0, 1.44, 0);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.026, 0.16, 8), mat(0x5b9158));
  stem.position.y = 0.07;
  sproutGroup.add(stem);

  const leafMat = mat(0x74b36d, { roughness: 0.65 });
  const leafL = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), leafMat);
  leafL.scale.set(1.4, 0.38, 0.75);
  leafL.position.set(-0.14, 0.16, 0);
  leafL.rotation.z = 0.38;
  sproutGroup.add(leafL);

  const leafR = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), leafMat);
  leafR.scale.set(1.4, 0.38, 0.75);
  leafR.position.set(0.14, 0.16, 0);
  leafR.rotation.z = -0.38;
  sproutGroup.add(leafR);

  momo.add(sproutGroup);
  root.add(momo);

  // Cute 3D Desk Calendar beside Momo
  const calGroup = new THREE.Group();
  calGroup.position.set(1.12, 0.02, 0.25);
  calGroup.rotation.y = -0.25;
  const calStand = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.66, 0.26), mat(0xc79263));
  calStand.position.y = 0.33;
  calStand.castShadow = true;
  calGroup.add(calStand);

  const calPage = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.56, 0.06), mat(0xfffdf8));
  calPage.position.set(0, 0.35, 0.12);
  calGroup.add(calPage);

  const calHeader = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.07), mat(0xd86c5c));
  calHeader.position.set(0, 0.56, 0.12);
  calGroup.add(calHeader);
  root.add(calGroup);

  // Floating spinning Golden Star Coin above calendar
  const coin = new THREE.Group();
  coin.position.set(1.12, 1.28, 0.25);
  const coinDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.07, 20),
    mat(0xffcf54, { emissive: 0xf4a825, emissiveIntensity: 0.45, metalness: 0.35, roughness: 0.28 })
  );
  coinDisc.rotation.x = Math.PI / 2;
  coin.add(coinDisc);
  root.add(coin);

  // Potted cozy houseplant on left side of balcony
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.28, 12), mat(0xc97b5d));
  pot.position.set(-1.55, 0.14, 0.25);
  pot.castShadow = true;
  root.add(pot);
  const plant = createPineTree(0.75, 0x6ba26e);
  plant.position.set(-1.55, 0.24, 0.25);
  root.add(plant);

  // Distant drifting tiny floating cloud islands in background
  const c1 = createCloud(0.8);
  c1.position.set(-2.3, 1.9, -3.5);
  root.add(c1);
  const c2 = createCloud(0.7);
  c2.position.set(2.4, 2.1, -3.8);
  root.add(c2);

  let hopVel = 0;
  let hopY = 0;

  return {
    scene,
    camera,
    target,
    defaultSpherical: { radius: 5.4, theta: 0.08, phi: 1.36 },
    minRadius: 3.8,
    maxRadius: 8.5,
    minPhi: 0.9,
    maxPhi: 1.5,
    getPickTargets: () => [{ id: 'momo', object: momo }],
    triggerCelebration: () => {
      hopVel = 3.2;
    },
    update: (dt, elapsed) => {
      // Hop physics when user taps Momo or completes a task
      if (hopY > 0 || hopVel !== 0) {
        hopY += hopVel * dt;
        hopVel -= 10.5 * dt;
        if (hopY <= 0) {
          hopY = 0;
          hopVel = 0;
        }
      }

      // Gentle breathing & idle joy
      momo.position.y = 0.02 + hopY + Math.sin(elapsed * 2.2) * 0.025;
      rightWingPivot.rotation.z = Math.sin(elapsed * 4.5) * 0.28 + (hopY > 0 ? 0.45 : 0);
      sproutGroup.rotation.z = Math.sin(elapsed * 2.6) * 0.14;

      // Occasional cute eye blink
      const blinkCycle = elapsed % 4.2;
      const eyeScaleY = blinkCycle > 4.02 ? 0.15 : 1;
      leftEye.scale.y = eyeScaleY;
      rightEye.scale.y = eyeScaleY;

      // Spinning floating golden star coin
      coin.rotation.y = elapsed * 1.4;
      coin.position.y = 1.28 + Math.sin(elapsed * 2.4) * 0.08;

      c1.position.x = -2.3 + Math.sin(elapsed * 0.25) * 0.35;
      c2.position.x = 2.4 + Math.cos(elapsed * 0.2) * 0.35;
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
