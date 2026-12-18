/** Small geometry helpers for species parts. Keep segment counts low (triangle budget). */
import * as THREE from 'three';

/** A rounded blob: low-poly sphere scaled by (sx, sy, sz). */
export function blob(radius: number, sx = 1, sy = 1, sz = 1, segs = 12): THREE.SphereGeometry {
  const g = new THREE.SphereGeometry(radius, segs, Math.max(6, Math.round(segs * 0.66)));
  g.scale(sx, sy, sz);
  return g;
}

/**
 * A tube along a smooth curve whose radius goes from r0 (start) to r1 (end). Used for trunks, tails, necks.
 * Points are in the parent's local space; the tube starts at points[0].
 */
export function taperedTube(
  points: Array<[number, number, number]>,
  r0: number,
  r1: number,
  tubular = 10,
  radial = 7,
): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  const g = new THREE.TubeGeometry(curve, tubular, 1, radial, false);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const centre = new THREE.Vector3();
  const v = new THREE.Vector3();
  for (let i = 0; i <= tubular; i++) {
    const u = i / tubular;
    curve.getPointAt(u, centre);
    const r = r0 + (r1 - r0) * u;
    for (let j = 0; j <= radial; j++) {
      const idx = i * (radial + 1) + j;
      v.fromBufferAttribute(pos, idx).sub(centre).multiplyScalar(r).add(centre);
      pos.setXYZ(idx, v.x, v.y, v.z);
    }
  }
  pos.needsUpdate = true;
  g.computeVertexNormals();
  return g;
}

/** Cone pointing along +Y with its base at y=0. */
export function cone(radius: number, height: number, segs = 8): THREE.ConeGeometry {
  const g = new THREE.ConeGeometry(radius, height, segs, 1);
  g.translate(0, height / 2, 0);
  return g;
}

/** Thin coin (Gettone) lying flat, facing +Z. */
export function coin(radius: number, thickness: number, segs = 14): THREE.CylinderGeometry {
  const g = new THREE.CylinderGeometry(radius, radius, thickness, segs, 1);
  g.rotateX(Math.PI / 2);
  return g;
}

/** Counts triangles of every mesh under `root`, ignoring outline hulls (they share geometry). */
export function countTriangles(root: THREE.Object3D): number {
  let total = 0;
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || mesh.userData.isOutline) return;
    const g = mesh.geometry;
    total += g.index ? g.index.count / 3 : (g.attributes.position as THREE.BufferAttribute).count / 3;
  });
  return Math.round(total);
}
