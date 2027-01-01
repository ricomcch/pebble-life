import React, { useEffect, useMemo, useRef } from 'react';
import { PanResponder, StyleProp, View, ViewStyle } from 'react-native';
import { ExpoWebGLRenderingContext, GLView } from 'expo-gl';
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

/**
 * Native iOS & Android ThreeViewport powered by expo-gl + Three.js WebGLRenderer.
 * Shares 100% of the exact same procedural 3D scenes with Web!
 */
export const ThreeViewport: React.FC<ThreeViewportProps> = ({
  buildScene,
  deps,
  style,
  onPick,
  onAnchorsUpdate,
  celebrationTrigger,
  interactive = true,
}) => {
  const controllerRef = useRef<SceneController | null>(null);
  const sphericalRef = useRef({ radius: 9, theta: 0.78, phi: 1.02 });
  const targetSphericalRef = useRef({ radius: 9, theta: 0.78, phi: 1.02 });
  const sizeRef = useRef({ width: 1, height: 1 });
  const rafRef = useRef<number>(0);

  useEffect(() => {
    if (celebrationTrigger && celebrationTrigger.seq > 0) {
      controllerRef.current?.triggerCelebration?.(celebrationTrigger.targetId);
    }
  }, [celebrationTrigger?.seq, celebrationTrigger?.targetId]);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafRef.current);
      controllerRef.current?.dispose();
    };
  }, deps);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => interactive,
        onMoveShouldSetPanResponder: () => interactive,
        onPanResponderMove: (_evt, gesture) => {
          const ctrl = controllerRef.current;
          if (!ctrl) return;
          const minPhi = ctrl.minPhi ?? 0.5;
          const maxPhi = ctrl.maxPhi ?? 1.42;
          targetSphericalRef.current.theta -= gesture.vx * 0.06;
          targetSphericalRef.current.phi = Math.max(
            minPhi,
            Math.min(maxPhi, targetSphericalRef.current.phi - gesture.vy * 0.04)
          );
        },
        onPanResponderRelease: (evt, gesture) => {
          const ctrl = controllerRef.current;
          if (!ctrl || Math.hypot(gesture.dx, gesture.dy) > 10) return;
          const targets = ctrl.getPickTargets?.();
          if (!targets || targets.length === 0) return;
          const { locationX, locationY } = evt.nativeEvent;
          const { width, height } = sizeRef.current;
          const ndc = new THREE.Vector2(
            (locationX / Math.max(1, width)) * 2 - 1,
            -(locationY / Math.max(1, height)) * 2 + 1
          );
          const raycaster = new THREE.Raycaster();
          raycaster.setFromCamera(ndc, ctrl.camera);
          const hits = raycaster.intersectObjects(
            targets.map((t) => t.object),
            true
          );
          if (hits.length > 0) {
            let obj: THREE.Object3D | null = hits[0].object;
            while (obj) {
              const found = targets.find((t) => t.object === obj);
              if (found) {
                onPick?.(found.id);
                break;
              }
              obj = obj.parent;
            }
          }
        },
      }),
    [interactive, onPick]
  );

  const onContextCreate = (gl: ExpoWebGLRenderingContext) => {
    cancelAnimationFrame(rafRef.current);
    controllerRef.current?.dispose();

    const width = gl.drawingBufferWidth;
    const height = gl.drawingBufferHeight;
    const canvasShim = {
      width,
      height,
      style: {},
      addEventListener: () => {},
      removeEventListener: () => {},
      clientHeight: height,
      clientWidth: width,
    } as unknown as HTMLCanvasElement;

    const renderer = new THREE.WebGLRenderer({
      canvas: canvasShim,
      context: gl as unknown as WebGLRenderingContext,
      antialias: true,
      alpha: true,
    });
    renderer.setSize(width, height, false);

    const ctrl = buildScene();
    controllerRef.current = ctrl;
    ctrl.camera.aspect = width / Math.max(1, height);
    ctrl.camera.updateProjectionMatrix();

    sphericalRef.current = { ...ctrl.defaultSpherical };
    targetSphericalRef.current = { ...ctrl.defaultSpherical };

    let last = Date.now();
    let elapsed = 0;
    let frame = 0;
    const tempVec = new THREE.Vector3();

    const loop = () => {
      rafRef.current = requestAnimationFrame(loop);
      const now = Date.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt;
      frame++;

      const sp = sphericalRef.current;
      const tp = targetSphericalRef.current;
      sp.theta += (tp.theta - sp.theta) * Math.min(1, dt * 8);
      sp.phi += (tp.phi - sp.phi) * Math.min(1, dt * 8);
      sp.radius += (tp.radius - sp.radius) * Math.min(1, dt * 8);

      ctrl.camera.position.set(
        ctrl.target.x + sp.radius * Math.sin(sp.phi) * Math.sin(sp.theta),
        ctrl.target.y + sp.radius * Math.cos(sp.phi),
        ctrl.target.z + sp.radius * Math.sin(sp.phi) * Math.cos(sp.theta)
      );
      ctrl.camera.lookAt(ctrl.target);

      ctrl.update(dt, elapsed);
      renderer.render(ctrl.scene, ctrl.camera);
      gl.endFrameEXP();

      if (onAnchorsUpdate && frame % 3 === 0) {
        const { width: w, height: h } = sizeRef.current;
        const defs = ctrl.getAnchors?.() || [];
        onAnchorsUpdate(
          defs.map((def) => {
            def.object.getWorldPosition(tempVec);
            if (def.offset) tempVec.add(def.offset);
            tempVec.project(ctrl.camera);
            return {
              id: def.id,
              x: (tempVec.x * 0.5 + 0.5) * w,
              y: (-tempVec.y * 0.5 + 0.5) * h,
              visible: tempVec.z < 1 && tempVec.z > -1,
            };
          })
        );
      }
    };
    loop();
  };

  return (
    <View
      style={[{ width: '100%', height: '100%', overflow: 'hidden' }, style]}
      onLayout={(e) => {
        sizeRef.current = {
          width: e.nativeEvent.layout.width,
          height: e.nativeEvent.layout.height,
        };
      }}
      {...panResponder.panHandlers}
    >
      <GLView
        key={JSON.stringify(deps)}
        style={{ flex: 1 }}
        onContextCreate={onContextCreate}
      />
    </View>
  );
};
