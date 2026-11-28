import * as THREE from 'three';

export interface VoxelStation {
  id: string;
  title: string;
  district: string;
  tag: string;
  position: THREE.Vector3;
  progress: number;
}

// 7 Portfolio Checkpoints inside the Park environment
export const VOXEL_STATIONS: VoxelStation[] = [
  {
    id: 'intro',
    title: 'Park Plaza',
    district: 'Central Entrance',
    tag: '01 / 07 — Welcome',
    position: new THREE.Vector3(0, 0, 42),
    progress: 0.05
  },
  {
    id: 'education',
    title: 'Education',
    district: 'West Garden Promenade',
    tag: '02 / 07 — Education',
    position: new THREE.Vector3(-24, 0, 20),
    progress: 0.20
  },
  {
    id: 'skills',
    title: 'Skills & Tech',
    district: 'East Tech Workshop',
    tag: '03 / 07 — Skills',
    position: new THREE.Vector3(24, 0, 20),
    progress: 0.35
  },
  {
    id: 'experience',
    title: 'Experience',
    district: 'Northwest Corporate Pavilion',
    tag: '04 / 07 — Experience',
    position: new THREE.Vector3(-28, 0, -22),
    progress: 0.52
  },
  {
    id: 'projects',
    title: 'Projects',
    district: 'Northeast Project Hub',
    tag: '05 / 07 — Projects',
    position: new THREE.Vector3(28, 0, -22),
    progress: 0.68
  },
  {
    id: 'sky-island',
    title: 'Certifications',
    district: 'Grand Fountain Terrace',
    tag: '06 / 07 — Certifications',
    position: new THREE.Vector3(0, 0, -42),
    progress: 0.84
  },
  {
    id: 'contact',
    title: 'Contact',
    district: 'Gazebo Overlook',
    tag: '07 / 07 — Contact',
    position: new THREE.Vector3(0, 0, 10),
    progress: 0.98
  }
];

export const VOXEL_WAYPOINTS = VOXEL_STATIONS.map((s) => s.position);
export const VOXEL_SPLINE = new THREE.CatmullRomCurve3(VOXEL_WAYPOINTS);
VOXEL_SPLINE.curveType = 'centripetal';
VOXEL_SPLINE.tension = 0.4;

export interface SplineSample {
  position: THREE.Vector3;
  tangent: THREE.Vector3;
  cameraPosition: THREE.Vector3;
  cameraLookAt: THREE.Vector3;
  isFloating: boolean;
}

export function getSplineDataAtProgress(t: number): SplineSample {
  const clampedT = Math.max(0, Math.min(1, t));
  const position = VOXEL_SPLINE.getPointAt(clampedT);
  const tangent = VOXEL_SPLINE.getTangentAt(clampedT).normalize();

  const cameraPosition = position.clone().add(new THREE.Vector3(0, 4.0, 7.5));
  const cameraLookAt = position.clone().add(new THREE.Vector3(0, 1.2, -3.0));

  return {
    position,
    tangent,
    cameraPosition,
    cameraLookAt,
    isFloating: false
  };
}
