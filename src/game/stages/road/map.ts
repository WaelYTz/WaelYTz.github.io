import { type BufferAttribute, DynamicDrawUsage, type Mesh, type Object3D } from 'three';
import { Geo, PAT } from '../../gfx/geo';
import type { Kit } from '../kit';
import { exits } from './town';

// The chalk on the floor and the chalk on the easel share a single ribbon.
// Duplicate only the drawing, so even a detour has the same shape on both.
export function drawMap(k: Kit, board: Object3D) {
  const scale = 0.059, max = 1800;
  const ribbon = new Geo().set('#fffde5', 240, PAT.glow).grid(1, max, () => [0, 0, 0, [0, 1, 0]]);
  const trail = k.add<Mesh>(ribbon);
  trail.frustumCulled = false;
  const copy = trail.clone();
  copy.position.set(0, 1.95, 0.17);
  copy.rotation.x = Math.PI / 2;
  copy.scale.setScalar(scale);
  board.add(copy);
  const geometry = trail.geometry, points = geometry.attributes.position as BufferAttribute;
  points.setUsage(DynamicDrawUsage);
  geometry.setDrawRange(0, 0);

  const nib = k.add(new Geo().set('#ff745d', 239, PAT.glow).ball(0.082, 0.082, 0.038, 9));
  board.add(nib);
  const stamps = exits.map(e => {
    const pin = k.add(new Geo().set('#ffdf6e', 234, PAT.glow).star(0.144));
    board.add(pin);
    pin.position.set(e.x * scale, 1.95 - e.z * scale, 0.21);
    pin.visible = false;
    return pin;
  });
  const marker = k.add(new Geo().set('#ffb665', 232, PAT.glow).ball(0.118, 0.127, 0.033, 9));
  board.add(marker);
  marker.position.set(0, 2.95, 0.22);
  marker.visible = false;
  let count = 0, prevX = 0, prevZ = 0;
  const write = (i: number, x: number, z: number, nx: number, nz: number) => {
    points.setXYZ(i * 2, x - nx, 0.092, z - nz);
    points.setXYZ(i * 2 + 1, x + nx, 0.092, z + nz);
  };
  return {
    stamps, marker,
    trace() {
      const { x, z } = k.bed;
      nib.position.set(x * scale, 1.95 - z * scale, 0.256);
      if (!count) { prevX = x; prevZ = z; count = 1; return; }
      const dx = x - prevX, dz = z - prevZ, d = Math.hypot(dx, dz);
      if (d < 0.22) return;
      // Long walks keep their beginning. Thin the old samples, then keep drawing.
      if (count === max + 1) {
        for (let i = 1; i <= max / 2; i++) {
          points.copyAt(2 * i, points, 4 * i);
          points.copyAt(2 * i + 1, points, 4 * i + 1);
        }
        count = max / 2 + 1;
      }
      const w = 0.171 / d;
      if (count === 1) write(0, prevX, prevZ, -dz * w, dx * w);
      write(count, x, z, -dz * w, dx * w);
      geometry.setDrawRange(0, count * 6);
      count++;
      points.needsUpdate = true;
      prevX = x; prevZ = z;
    },
  };
}
