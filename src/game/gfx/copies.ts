// Many copies of one thing, in squares, so that squares far away or out of view are skipped.
import * as T from 'three';
import { Geo, hex } from './geo';
import { INK } from './ink';

export interface Copy { x: number; y: number; z: number; s: number; r: number; tilt?: number; col: string }
/** draw geo once per copy; white parts of geo take the colour of the copy. ducks: makes room when it hides the bed */
export class Copies {
  readonly group = new T.Group();
  private cells: { m: T.InstancedMesh; x: number; z: number }[] = [];
  constructor(geo: Geo, list: Copy[], private far = 200, ducks = false) {
    const src = geo.build(), S = 16, by = new Map<string, Copy[]>(), d = new T.Object3D(), mat = ducks ? INK.trees : INK.many;
    for (const p of list) { const k = `${Math.floor(p.x / S)},${Math.floor(p.z / S)}`; let L = by.get(k); if (!L) by.set(k, (L = [])); L.push(p); }
    for (const L of by.values()) {
      const g = new T.BufferGeometry(); for (const n in src.attributes) g.setAttribute(n, src.attributes[n]); g.setIndex(src.index);
      const m = new T.InstancedMesh(g, mat, L.length), t = new Float32Array(L.length * 4); let x = 0, z = 0;
      L.forEach((p, i) => { d.position.set(p.x, p.y, p.z); d.rotation.set(0, p.r, p.tilt ?? 0); d.scale.setScalar(p.s); d.updateMatrix(); m.setMatrixAt(i, d.matrix); t.set([...hex(p.col), 1], i * 4); x += p.x / L.length; z += p.z / L.length; });
      g.setAttribute('iTint', new T.InstancedBufferAttribute(t, 4)); m.computeBoundingSphere(); this.cells.push({ m, x, z }); this.group.add(m);
    }
  }
  cull(c: T.Vector3) { for (const k of this.cells) k.m.visible = Math.hypot(k.x - c.x, k.z - c.z) < this.far; }
}
