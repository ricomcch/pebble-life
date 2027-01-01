import * as THREE from 'three';

export interface SceneAnchorDef {
  id: string;
  object: THREE.Object3D;
  offset?: THREE.Vector3;
}

export interface SceneController {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  target: THREE.Vector3;
  defaultSpherical: { radius: number; theta: number; phi: number };
  minRadius?: number;
  maxRadius?: number;
  minPhi?: number;
  maxPhi?: number;
  update: (dt: number, elapsed: number) => void;
  getPickTargets?: () => Array<{ id: string; object: THREE.Object3D }>;
  getAnchors?: () => SceneAnchorDef[];
  setHoveredId?: (id: string | null) => void;
  triggerCelebration?: (id?: string) => void;
  dispose: () => void;
}
