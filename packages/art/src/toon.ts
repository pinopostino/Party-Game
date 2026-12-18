import * as THREE from 'three';
import { INK, OUTLINE_SCALE } from './tokens';

let gradientMap: THREE.DataTexture | null = null;

/** Shared 3-step toon ramp. */
export function toonGradient(): THREE.DataTexture {
  if (gradientMap) return gradientMap;
  const data = new Uint8Array([90, 170, 255]);
  const tex = new THREE.DataTexture(data, data.length, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  gradientMap = tex;
  return tex;
}

/** A factory that caches one material per colour, so a rig can dispose all of them at once. */
export class MaterialKit {
  private readonly toon = new Map<string, THREE.MeshToonMaterial>();
  private readonly basic = new Map<string, THREE.MeshBasicMaterial>();
  private outlineMat: THREE.MeshBasicMaterial | null = null;

  /** Toon-shaded material for a colour. */
  mat(color: THREE.ColorRepresentation): THREE.MeshToonMaterial {
    const key = new THREE.Color(color).getHexString();
    let m = this.toon.get(key);
    if (!m) {
      m = new THREE.MeshToonMaterial({ color, gradientMap: toonGradient() });
      this.toon.set(key, m);
    }
    return m;
  }

  /** Unlit material (eyes, highlights, glowing bits). */
  flat(color: THREE.ColorRepresentation): THREE.MeshBasicMaterial {
    const key = new THREE.Color(color).getHexString();
    let m = this.basic.get(key);
    if (!m) {
      m = new THREE.MeshBasicMaterial({ color });
      this.basic.set(key, m);
    }
    return m;
  }

  outline(): THREE.MeshBasicMaterial {
    if (!this.outlineMat) this.outlineMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
    return this.outlineMat;
  }

  dispose(): void {
    for (const m of this.toon.values()) m.dispose();
    for (const m of this.basic.values()) m.dispose();
    this.outlineMat?.dispose();
    this.toon.clear();
    this.basic.clear();
    this.outlineMat = null;
  }
}

/**
 * Adds an inverted-hull outline as a child of `mesh`. Works best on roundish meshes centred on their origin.
 * Returns the outline mesh (shares the geometry, so it costs no extra memory).
 */
export function addOutline(mesh: THREE.Mesh, kit: MaterialKit, scale = OUTLINE_SCALE): THREE.Mesh {
  const hull = new THREE.Mesh(mesh.geometry, kit.outline());
  hull.scale.setScalar(1 + scale);
  hull.name = `${mesh.name || 'mesh'}.outline`;
  hull.userData.isOutline = true;
  mesh.add(hull);
  return hull;
}
