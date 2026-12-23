import { V, lerp, ease, ss } from '../../gfx/geo';
import { PALETTES } from '../../gfx/ink';
import { stage } from '../kit';
import * as Shop from './shop';
import type { Item } from './shop';

const rounds: Record<string, Item[]> = {
  chair: ['grey', 'felt', 'long'],
  flamingo: ['pair', 'long', 'grey'],
  snake: ['long', 'help'],
  bed: ['slippers', 'stripes'],
};
const pluck = { felt: 'D4', long: 'F#4', pair: 'A4', help: 'B4', slippers: 'D5', stripes: 'A4' };
const guests = ['chair', 'flamingo', 'snake'];
const X = -2.72, Z = -2.74;
const sparkle = ['#ffcd51', '#ffaccf', '#fff8e4', '#74efcf'];

export default stage({
  id: 'socks',
  tune: 'calm',
  palette: {
    ...PALETTES.calm,
    sky: ['#ffd2b4', '#f089c4', '#7d4fc6', '#272068'],
    ground: ['#877ce4', '#69accc', '#ac85e5', '#d1abe8', '#5d4597'],
    mist: [14, .037, .96], moon: [.318, .145, -.94, .08],
  },
  build(k) {
    const { bed, story } = k;
    k.ground({
      size: 54, edge: { x: -1.5, z: 1.97, r: 10, w: 15, d: 13 }, floor: 'grass',
      paths: [[[X, Z], [-2.86, .72], [-1.95, 3.21], [-2.67, 6.1], [-2.36, 11]]], width: 1.28,
    });
    Shop.shop(k);
    const pad = k.add(Shop.bellPad(), { x: X, z: Z });
    const guide = k.add(Shop.paperStar(), { x: X, z: Z, y: 1.36 });
    const light = k.lamp(X, Z, .84, 4.85);
    const arm = k.add(Shop.hand(), { x: -.15, z: -3.78, y: 7 });
    arm.visible = false;
    const chair = Shop.chair(), bird = Shop.flamingo(), snake = Shop.snake();
    snake.cover(false);
    const queue = [chair, bird, snake].map((look, i) => {
      const a = k.actor(guests[i], { look: look.root, x: 7.7 + i * 1.9, z: -4, yaw: -1.3, head: [2.1, 3.67, 1.74][i], hop: [.067, .245, .008][i] });
      look.fit(false);
      const shade = k.shade({ x: a.x, z: a.z, rx: 1, rz: .71, a: 0 });
      return { a, look, shade };
    });
    const rack = (Object.keys(Shop.labels) as Item[]).map((id, i) => {
      const x = (i - 2.5) * 2.68, p = Shop.linePoint(x);
      const clip = k.add(Shop.peg(k, id)), cloth = k.add(Shop.garment(id));
      clip.position.copy(p); cloth.position.copy(p);
      clip.visible = cloth.visible = id !== 'help';
      return { id, clip, cloth, target: x, size: 1, loose: false };
    });
    const garment = (id: Item) => rack.find(s => s.id === id)!;
    const star = k.add(Shop.paperStar());
    star.visible = false;
    let beat = '', open = false, pulling = false, walking = false, human = false, hover = -1;
    let options: Item[] = [], retry: Item | undefined;
    const narrow = () => innerWidth / innerHeight < .89;
    const onPad = () => Math.hypot(bed.x - X, bed.z - Z) < 2.9;
    const view = (x: number, y: number, z: number, dist: number, pitch = .139, yaw = 0, speed = 3) =>
      k.shot({ at: V(x, y, z), yaw, pitch, dist, speed });
    const showLine = () => view(-2.38, 2.714, -4.32, narrow() ? 16.49 : 13.65, .207, -.028);
    const showFeet = () => view(bed.x, 1.19, bed.z, 7.55, .255, .445);

    // Keep the three tags in the same order as the keyboard choices. After a
    // retry, both the unsuitable tag and the choice leave together.
    function sort() {
      let left = -6.112, right = 3.4;
      for (const s of rack) {
        const i = options.indexOf(s.id);
        if (i >= 0) s.loose = false; // a fresh long sock for the snake
        s.target = i < 0 ? (left > -9 ? left -= 1.56 : right += 1.6) : -3.535 + 1.885 * (i - (options.length - 1) / 2);
        s.size = i < 0 ? .684 : 1;
        if (!s.loose) s.cloth.visible = s.clip.visible = s.id !== 'help' || i >= 0;
      }
    }

    // On touch, both the wool and its paper tag are generous tap targets.
    const sample = V(), opening = V(X, 1.79, 1.47);
    const hitGuide = (x: number, y: number) => {
      if (beat !== 'open' || pulling || walking || !guide.visible) return false;
      sample.copy(guide.position).project(k.gfx.cam);
      return sample.z < 1 && Math.hypot((1 + sample.x) * innerWidth / 2 - x, (1 - sample.y) * innerHeight / 2 - y) < 39;
    };
    function hit(x: number, y: number) {
      let winner = -1, nearest = Number.POSITIVE_INFINITY;
      for (let i = 0; i < options.length; i++) {
        const s = garment(options[i]);
        if (s.loose) continue;
        for (const dy of [.423, -.31, -1, -1.369]) {
          sample.set(.077, dy, 0).applyMatrix4(s.cloth.matrixWorld);
          const size = Math.max(29, .993 * innerHeight / k.gfx.cam.position.distanceTo(sample));
          sample.project(k.gfx.cam);
          const d = Math.hypot((1 + sample.x) * .5 * innerWidth - x, (1 - sample.y) * .5 * innerHeight - y);
          if (sample.z < 1 && d < size && d < nearest) { winner = i; nearest = d; }
        }
      }
      return winner;
    }
    const cv = k.gfx.canvas;
    function point(e: PointerEvent) {
      hover = story.choosing ? hit(e.clientX, e.clientY) : -1;
      cv.style.cursor = hover >= 0 || hitGuide(e.clientX, e.clientY) ? 'pointer' : '';
    }
    cv.addEventListener('pointermove', point);

    async function tug() {
      if (open || pulling || !onPad()) return;
      pulling = true;
      k.hold(true); k.fx('bell'); guide.visible = false;
      k.ring(X, Z, { r: 4.28, sec: .81, col: '#ffe78a' });
      if (!k.calm) bed.bump(-3.3);
      await Promise.all([k.walk(X, Z, .39), k.tween(.417, u => {
        pad.scale.y = 1 - .83 * ss(0, 1, u);
        light.on = 1 - u;
      })]);
      open = true; story.flag('open');
    }

    async function approach() {
      if (walking || pulling || beat !== 'open') return;
      walking = true;
      cv.style.cursor = '';
      if (!onPad()) await k.walk(X, Z, .62);
      await tug();
      walking = false;
    }

    function ready(id: string) {
      const n = id === 'bed' ? 3 : guests.indexOf(id);
      if (!open) {
        // Direct link to a round or resuming a saved game.
        bed.put(X, Z, 1.957, k.world);
        pad.scale.y = .17; guide.visible = false; light.on = 0;
        open = true;
        for (let i = 0; i < n; i++) {
          queue[i].look.fit(true);
          queue[i].a.x = 3.2 + 2.31 * i;
          queue[i].a.z = -.64;
        }
      }
      k.hold(true);
      if (n < queue.length) {
        const a = queue[n].a;
        // A new customer enters from the right as their request appears.
        a.x = k.calm ? 0 : 3.56; a.z = -4; a.yaw = -.415;
        if (!k.calm) void a.go(0, -4, 5.25).then(() => a.face(-2, 1));
      }
      options = [...rounds[id]]; sort(); showLine();
    }

    // Failed tries stay in view for the customer's reaction. Hang the item up
    // only once the next set of options appears.
    const returnSock = (id: Item) => {
      const s = garment(id), pos = s.cloth.position.clone(), size = s.cloth.scale.x;
      s.cloth.visible = true;
      snake.cover(false);
      k.fx('whoosh', .43);
      void k.tween(.526, u => {
        const t = ss(0, 1, u);
        s.cloth.position.lerpVectors(pos, s.clip.position, t);
        s.cloth.position.y += k.calm ? 0 : 1.143 * Math.sin(u * Math.PI);
        s.cloth.scale.setScalar(lerp(size, s.size, t));
        s.cloth.rotation.z *= 1 - t;
        if (u === 1) s.loose = false;
      });
    };

    async function fit(id: string, item: Item, wrong: boolean) {
      const s = garment(item), guest = queue[guests.indexOf(id)], own = id === 'bed';
      s.loose = true; hover = -1; cv.style.cursor = '';
      if (item === 'grey') k.fx('thud', .761);
      else k.note(pluck[item], { len: .6 });
      const p = s.cloth.position.clone(), target = own ? V(bed.x + .39, .51, bed.z + .79) : V(-.27, .824, -3.461);
      if (item === 'help') { k.fx('bell'); await k.wobble(s.cloth, .375, .37); }
      if (wrong) { target.x = -1.281; target.y = id === 'snake' ? 2.726 : 2.21; }
      if (own) showFeet();
      else view(-.609, id === 'flamingo' ? 2.042 : 1.58, -3.85, id === 'flamingo' ? 9.67 : 8.343, .151, -.267);
      await k.tween(k.calm ? .26 : .735, u => {
        const t = ss(0, 1, u);
        s.cloth.position.lerpVectors(p, target, t);
        s.cloth.position.y += k.calm ? 0 : .63 * Math.sin(u * Math.PI);
        s.cloth.rotation.z = k.calm ? 0 : .288 * Math.sin(u * 6.28);
        s.cloth.scale.setScalar(lerp(1, wrong ? 1 : .243, t));
      });
      if (wrong) {
        options = options.filter(x => x !== item);
        if (id === 'snake') { snake.cover(true); s.cloth.visible = false; }
        if (item === 'grey') void k.wobble(s.cloth, .22);
        void k.wobble(guest.a, .097);
        retry = item;
        return;
      }
      s.cloth.visible = false; s.clip.visible = false;
      if (item === 'help') {
        human = true; arm.visible = true;
        await k.tween(.55, u => { arm.position.y = lerp(7.042, .997, ss(0, 1, u)); });
        k.fx('paper');
        void k.tween(.67, u => {
          arm.position.y = lerp(.997, 8, ss(.14, 1, u));
          if (u === 1) { arm.visible = false; human = false; }
        });
      }
      if (!own) {
        guest.look.fit(true);
        if (!k.calm) guest.a.leap(3);
      } else if (!k.calm) bed.bump(-3.4);
      k.puff(target.x, target.z, 10, .47, sparkle);
      k.note('D5', { at: .11, len: .72, loud: .71 });
      if (id === 'chair') {
        await guest.a.go(1.07, -3.19, 2.686);
        await guest.a.go(0, -4, 2.953);
        guest.a.face(-2, 1);
      }
      await k.wait(.193);
    }

    return {
      start: [X, 5.9, Math.PI],
      beat(id) {
        beat = id;
        if (id === 'open') {
          // Looking over the crown keeps the gold pad and its star visible.
          k.shot({ at: opening, yaw: .064, pitch: .577, dist: 19.55, speed: 3.4 });
          k.cam.cut();
          return;
        }
        showLine();
      },
      line(_, i, id) {
        if (id === 'intro') {
          if (!i) { view(-1.9, 2.746, -3, 17, .102, .162); k.cam.cut(); }
          else view(bed.x, 1.618, bed.z, 8.47, .233, .94);
        } else if (id === 'end') {
          view(-.605, 1.946, -2.261, 12.947, .247, .134);
          for (const [j, guest] of queue.entries()) {
            const a = guest.a;
            void a.go(-.752 + j * 1.657, -1.222 - j % 2 * 1.264, 4.621).then(() => a.face(-1.08, 3));
          }
        }
      },
      action() {
        return beat === 'open' && !pulling && !walking && onPad() ? { label: 'Tug the line', act: () => void tug() } : null;
      },
      async bot(id) {
        if (id === 'open') await approach();
      },
      tap(x, y) {
        if (hitGuide(x, y)) { void approach(); return true; }
        if (!story.choosing) return false;
        const i = hit(x, y);
        if (i >= 0) story.pick(i);
        return true;
      },
      groundTap(x, z) {
        if (beat !== 'open' || pulling || Math.hypot(x - X, z - Z) > 1.7) return false;
        void approach();
        return true;
      },
      async pick(id, i, c) {
        const wrong = !!c.effect?.includes('retry');
        await fit(id, rounds[id][i], wrong);
      },
      async before(id) {
        if (id === 'open') return;
        const n = guests.indexOf(beat);
        if (n >= 0) {
          const a = queue[n].a;
          void a.go(3.2 + n * 2.31, -.64, 4.16).then(() => a.face(-1, 1));
          showLine();
          await k.wait(.45);
          if (id === 'bed' && human) await k.wait(.267);
        }
        ready(id);
        if (id === 'bed') showFeet();
        else view(-.63, id === 'flamingo' ? 2.458 : 1.814, -3.716, id === 'flamingo' ? 10.66 : 8.747, .216, -.232);
        // Let customers finish talking before the options appear so all the
        // wool stays visible and tappable, even in portrait.
        await story.tell(id);
      },
      update(dt, t) {
        const wave = k.calm ? 0 : 1;
        if (guide.visible) {
          opening.x = X + (bed.x - X) * .615;
          opening.z = Z + (bed.z - Z) * .524;
          guide.position.y = 1.49 + wave * .157 * Math.sin(t * 2.74);
          guide.rotation.y = wave * .464 * Math.cos(t * 3);
        }
        if (story.choosing && retry) {
          returnSock(retry); retry = undefined; showLine(); sort();
        }
        star.visible = false;
        for (const [i, s] of rack.entries()) {
          const clip = s.clip, cloth = s.cloth;
          const x = lerp(clip.position.x, s.target, ease(6, dt));
          clip.position.set(x, Shop.height(x), Shop.lineZ);
          clip.scale.setScalar(lerp(clip.scale.x, s.size, ease(7, dt)));
          if (s.loose) continue;
          cloth.position.copy(clip.position);
          const active = story.choosing && options[hover] === s.id;
          cloth.scale.setScalar(clip.scale.x * (active ? 1.113 : 1));
          cloth.rotation.z = wave * .092 * Math.sin(t * 1.888 + i);
          cloth.rotation.x = wave * .097 * Math.sin(t * 2.163 + i);
          if (active) {
            star.visible = true;
            star.position.set(x + .668, clip.position.y - .542, Shop.lineZ + .312);
            star.rotation.z = Math.sin(t * 3) * .162;
          }
        }
        for (const [i, guest] of queue.entries()) {
          const { a, shade } = guest;
          a.body.scale.y = 1 + wave * .02 * Math.sin(t * 2.7 + i) + .037 * a.talk;
          a.body.rotation.z = wave * (a.busy ? .067 : .022) * Math.sin(t * (a.busy ? 12 : 1.32) + 2 * i);
          shade.x = a.x; shade.z = a.z;
        }
        chair.tick(t, queue[0].a.busy);
        snake.tick(t);
      },
      dispose() {
        cv.removeEventListener('pointermove', point);
        cv.style.cursor = '';
      },
    };
  },
});
