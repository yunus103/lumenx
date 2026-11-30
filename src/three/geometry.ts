import * as THREE from "three";

export type Pt = [r: number, y: number];

export const lathe = (pts: Pt[], seg = 96) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);

// A smooth curve through the points: straight segments showed as kinks in the glass's reflections.
export const spline = (pts: Pt[], n: number): Pt[] =>
  new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(n).map((v) => [v.x, v.y]);

// Regular polygon frame (hexagon, square) as a flat shape with a hole.
export function frameShape(n: number, R: number, w: number, rot: number) {
  const ri = R - w / Math.cos(Math.PI / n);
  const s = new THREE.Shape();
  const hole = new THREE.Path();
  for (let i = 0; i <= n; i++) {
    const a = rot + (i / n) * Math.PI * 2;
    if (i) {
      s.lineTo(Math.cos(a) * R, Math.sin(a) * R);
      hole.lineTo(Math.cos(a) * ri, Math.sin(a) * ri);
    } else {
      s.moveTo(Math.cos(a) * R, Math.sin(a) * R);
      hole.moveTo(Math.cos(a) * ri, Math.sin(a) * ri);
    }
  }
  s.holes.push(hole);
  return s;
}

export function pointLight(dist: number, x: number, y: number, z: number) {
  const l = new THREE.PointLight(0xffffff, 0, dist, 2);
  l.position.set(x, y, z);
  return l;
}
