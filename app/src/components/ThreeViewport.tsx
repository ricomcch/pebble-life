import React, { useEffect, useRef } from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import * as THREE from 'three';
import { ProjectedAnchor } from '../types';
import { SceneController } from '../three/types';

interface ThreeViewportProps {
  buildScene: () => SceneController;
  deps: any[];
  style?: StyleProp<ViewStyle>;
  onPick?: (id: string) => void;
  onAnchorsUpdate?: (anchors: ProjectedAnchor[]) => void;
  celebrationTrigger?: { seq: number; targetId?: string } | null;
  interactive?: boolean;
}

export const ThreeViewport: React.FC<ThreeViewportProps> = ({
  buildScene,
  deps,
  style,
  onPick,
  onAnchorsUpdate,
  celebrationTrigger,
  interactive = true,
}) => {
  const hostRef = useRef<any>(null);
  const controllerRef = useRef<SceneController | null>(null);
  const onPickRef = useRef(onPick);
  const onAnchorsRef = useRef(onAnchorsUpdate);

  onPickRef.current = onPick;
  onAnchorsRef.current = onAnchorsUpdate;

  useEffect(() => {
    if (celebrationTrigger && celebrationTrigger.seq > 0) {
      controllerRef.current?.triggerCelebration?.(celebrationTrigger.targetId);
    }
  }, [celebrationTrigger?.seq, celebrationTrigger?.targetId]);

  useEffect(() => {
    const container = hostRef.current as HTMLElement | null;
    if (!container) return;

    const canvas = document.createElement('canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.touchAction = 'none';
    canvas.style.cursor = interactive ? 'grab' : 'default';
    container.innerHTML = '';
    container.appendChild(canvas);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    const ctrl = buildScene();
    controllerRef.current = ctrl;

    const spherical = { ...ctrl.defaultSpherical };
    const targetSpherical = { ...ctrl.defaultSpherical };
    const minRadius = ctrl.minRadius ?? 4.5;
    const maxRadius = ctrl.maxRadius ?? 15;
    const minPhi = ctrl.minPhi ?? 0.5;
    const maxPhi = ctrl.maxPhi ?? 1.42;

    const updateCameraPos = () => {
      const { radius, theta, phi } = spherical;
      ctrl.camera.position.set(
        ctrl.target.x + radius * Math.sin(phi) * Math.sin(theta),
        ctrl.target.y + radius * Math.cos(phi),
        ctrl.target.z + radius * Math.sin(phi) * Math.cos(theta)
      );
      ctrl.camera.lookAt(ctrl.target);
    };

    const syncSize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      renderer.setSize(w, h, false);
      ctrl.camera.aspect = w / h;
      ctrl.camera.updateProjectionMatrix();
    };
    syncSize();
    updateCameraPos();

    const ro = new ResizeObserver(syncSize);
    ro.observe(container);

    // Raycasting & Orbit Drag Interaction
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let dragging = false;
    let movedDist = 0;
    let lastX = 0;
    let lastY = 0;

    const pickAt = (clientX: number, clientY: number): string | null => {
      const targets = ctrl.getPickTargets?.();
      if (!targets || targets.length === 0) return null;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, ctrl.camera);

      const roots = targets.map((t) => t.object);
      const hits = raycaster.intersectObjects(roots, true);
      if (hits.length === 0) return null;

      let obj: THREE.Object3D | null = hits[0].object;
      while (obj) {
        const match = targets.find((t) => t.object === obj);
        if (match) return match.id;
        obj = obj.parent;
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!interactive) return;
      dragging = true;
      movedDist = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.style.cursor = 'grabbing';
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!interactive) return;
      if (dragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        movedDist += Math.hypot(dx, dy);
        lastX = e.clientX;
        lastY = e.clientY;
        targetSpherical.theta -= dx * 0.0085;
        targetSpherical.phi = Math.max(
          minPhi,
          Math.min(maxPhi, targetSpherical.phi - dy * 0.0065)
        );
      } else {
        const hitId = pickAt(e.clientX, e.clientY);
        ctrl.setHoveredId?.(hitId);
        canvas.style.cursor = hitId ? 'pointer' : 'grab';
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!interactive) return;
      const wasClick = dragging && movedDist < 8;
      dragging = false;
      canvas.style.cursor = 'grab';
      if (wasClick) {
        const hitId = pickAt(e.clientX, e.clientY);
        if (hitId) {
          onPickRef.current?.(hitId);
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (!interactive) return;
      e.preventDefault();
      targetSpherical.radius = Math.max(
        minRadius,
        Math.min(maxRadius, targetSpherical.radius + e.deltaY * 0.006)
      );
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let frameCount = 0;
    const tempVec = new THREE.Vector3();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;
      frameCount++;

      // Smooth damped camera orbit
      const damp = Math.min(1, dt * 8);
      spherical.theta += (targetSpherical.theta - spherical.theta) * damp;
      spherical.phi += (targetSpherical.phi - spherical.phi) * damp;
      spherical.radius += (targetSpherical.radius - spherical.radius) * damp;
      updateCameraPos();

      ctrl.update(dt, elapsed);
      renderer.render(ctrl.scene, ctrl.camera);

      // Project 3D anchors to 2D screen coordinates for crisp floating tags (every 2 frames)
      if (onAnchorsRef.current && frameCount % 2 === 0) {
        const defs = ctrl.getAnchors?.() || [];
        const w = container.clientWidth;
        const h = container.clientHeight;
        if (w > 0 && h > 0) {
          const projected: ProjectedAnchor[] = defs.map((def) => {
            def.object.getWorldPosition(tempVec);
            if (def.offset) tempVec.add(def.offset);
            tempVec.project(ctrl.camera);
            return {
              id: def.id,
              x: (tempVec.x * 0.5 + 0.5) * w,
              y: (-tempVec.y * 0.5 + 0.5) * h,
              visible: tempVec.z < 1 && tempVec.z > -1,
            };
          });
          onAnchorsRef.current(projected);
        }
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      ctrl.dispose();
      renderer.dispose();
      controllerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return <View ref={hostRef} style={[{ width: '100%', height: '100%', overflow: 'hidden' }, style]} />;
};
