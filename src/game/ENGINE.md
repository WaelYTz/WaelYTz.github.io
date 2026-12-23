# How to build a dream

One dream = one folder: `src/game/stages/<id>/index.ts`, same id as in `src/game/dreams/<id>.ts`. It is found by itself, nothing to register.
Words, goals, choices and win rules are already in the dream file; DESIGN.md section 7 says what must be in the place. **You only build the place and set the counters and flags.**
Copy from `stages/hill/index.ts` (short, complete) or `stages/hub/index.ts` (big). Touch only your own folder and, for shared props, your own `gfx/props-<name>.ts`.

## Start, look, test
```
GAME_PORT=5181 npx vite -c src/game/vite.dev.config.ts        # your own port: 5181, 5183, 5187 ... (5175 and 5185 are taken)
http://127.0.0.1:5181/play/?dream=socks&beat=snake            # opens one dream, at one beat. Also &bot &speed=3 &stats &calm &igpu &dpr=1 &title
npx tsc -p src/game/tsconfig.json                             # must print nothing
node src/game/tools/try.mjs --port 5181 --dream socks --bot --speed 2 --at 2,8,15,end --cols 2 --out C:/your/folder/sheet.png
```
`try.mjs` plays in a hidden Edge, prints every beat with its time and every error, and puts all pictures on one sheet. More: `--beat <id>`, `--size 390x844` (phone), `--do "js"` (runs in the page, `game` is the game: `game.bed.put(0,-9,Math.PI,game.kit.world)`, `game.ui.pick(1)`, `game.story.flag('x')`), `--igpu` (Intel chip, frame time). Take few pictures, big steps.
**Done means:** `--bot` reaches the result card without errors, it also works by hand and at 390x844, under 300k triangles and 120 calls in `&stats`.

## A complete small stage
```ts
import { Geo, PAT, V } from '../../gfx/geo';
import * as W from '../../gfx/things';
import { stage } from '../kit';
export default stage({
  id: 'demo', palette: 'odd', tune: 'odd',                                  // both may be left out: they follow the mood of the dream
  build(k) {
    k.ground({ edge: { x: 0, z: 0, r: 22 }, paths: [[[0, 8], [2, 0], [0, -9]]], darks: [{ x: 3, z: -4, r: 1 }] });   // always first
    k.spot('desk', 0, -9, 2.5);                                             // win: 'reach:desk'
    const g = new Geo(); g.ink('#ffc93c', PAT.wood).box(2, 1, 1, 0.1); g.ink('#ff5d7e').push().mv(0, 1, 0).ball(0.5).pop();
    k.add(g, { x: 3, z: -4, y: 0.5, solid: 1.1 });
    const guard = k.actor('monster', { look: g, head: 1.6, x: 0, z: -12, solid: 1, shade: 1 });    // id = `who` of the lines
    k.tap('Knock', 3, -4, 2.6, () => { k.story.count('knocks'); void k.wobble(guard); k.ring(3, -4); });   // win: 'count:knocks=2'
    return {
      start: [0, 8, Math.PI],                                               // x, z, direction: PI looks along -z
      beat(id) { if (id === 'talk') guard.face(k.bed.x, k.bed.z); },
      async pick(beat, i) { if (beat === 'talk' && i === 0) await guard.go(4, -12); },      // the story waits for it
      update(dt, t) { guard.body.rotation.z = 0.05 * Math.sin(t) + guard.talk * 0.05; },
      async bot(beat) { if (beat === 'knock') { await k.walk(3, -1.6); k.story.count('knocks', 2); } },
    };
  },
});
```

## What a stage returns
`start` · `update(dt, t)` each frame · `beat(id)` a beat begins · `line(line, i, beat)` a line begins (beat is `'intro'` or `'end'` outside the beats) · `before(beat)` async, the story waits for it before the lines of that beat (`await k.story.tell('aside-key')` works in it) · `pick(beat, i, choice)` after a choice, may be async · `pose(who, pose)` from `pose:monster:happy` (actors also get `actor.pose`) · `action()` own `{label, sub?, act}` for the game button, or null (then `k.tap` decides) · `bot(beat)` plays beats that are not talk, choice or reach · `dispose()`.

## The kit (`stages/kit.ts`), k = kit. Every promise runs in game time; `await` it
- **World:** `k.ground({H?, size=128, cx?, cz?, edge:{x,z,r}, paths?, width=1.55, darks?:[{x,z,r,rz?,a?}], floor?:'grass'|'planks'|'quilt'|'tiles', unit?, seed?})`; then `k.world`: `.H(x,z)`, `.on(x,z,up)`, `.toPath(x,z)`, `.inside(spot,x,z)`, `.onBump=(body,speed)=>{}`.
- **Rooms:** `k.ground({ floor:'planks', w:18, d:14, size:20 })` makes the floor (and the edge) a rectangle; `const r = k.room({ w:18, d:14, h:5, col, pat, trim, holes:{ back:[{x,y,w,h}] } })` gives four walls `r.back r.front r.left r.right`. A wall hides itself while the camera is behind it. Each is a group (x along the wall, y up, +z into the room): `r.back.add(geo.mesh(INK.solid))` for windows, boards, clocks.
- **Things:** `k.add(geo|object, {x,z,y,yaw,s, solid,h, shade})` → mesh · `k.many(geo, [{x,z,s,r,col}], {far?, ducks?})` copies, white parts take `col` · `k.solid({x,z,r,h?})` set `.off=true` to open it · `k.shade({x,z,rx,rz,a})` moving shadow, 11 at most · `k.lamp(x,z,y=1.5,r=4.6,[r,g,b])` set `.on` 0..1 · `k.push(id, geo, {x,z,r,m,rolls,drag})` the bed can push it.
- **Triggers:** `k.spot(name,x,z,r=2.2)` → `reach:name` · `k.tap(label,x,z,r,act)` button prompt, `.off=true` hides it · `k.story.count(name,by=1)` · `k.story.flag(name,on=true)` · `k.story.get(name)` · `k.story.aside(key)` once, never blocks · `k.notice(key,x,z,y,r,near?)` aside when tapped or near · `k.story.say([{who,text}])`.
- **Bed:** `k.bed` (`x z yaw v`, `fx fz` = forward, `walk`=4.3 speed, `who`='asleep'|'awake'|'gone', `pig.g`, `pig.crown`, `wear('slippers'|'stripes')`, `lamp.on`) · `await k.lie()` sets `flag:lying` · `await k.stand(tall?)` tall: others walk under it · `k.carry(thing,[across,up,towards headboard])`, `k.putDown(thing,x,z)` · `k.hold(true)` nobody can steer, do not forget `false` · `k.walk(x,z,near,run)` walks there by itself.
- **Actors:** `k.actor(id,{look,head,x,z,yaw,s,solid,h,shade,hop})` → `.go(x,z,speed)`, `.face(x,z)`, `.leap(v)`, `.pose`, `.talk` 0..1 while speaking (open the mouth with it), `.body` (move this), `.x .z .yaw` · `k.follow(actor, gap=1.6)`, `k.unfollow(actor)`, `k.followers`.
- **Movement, for things and actors:** `k.hop(o,h,sec)`, `k.wobble(o,much,sec)`, `k.grow(o,sec,from,to)`, `k.drop(o,from,sec)`, `k.ring(x,z,{r,sec,col,w,each})`, `k.puff(x,z,n,y,colours)`, `k.wait(sec)`, `k.tween(sec, k01 => {})`.
- **Camera:** `k.shot({at: V(x,y,z), yaw, pitch, dist, speed})`; yaw 0 stands on the +z side and looks along -z; `k.shot(null)` gives it back; the last shot stays while the result card is open (the card stands at the right on wide screens, the picture moves left), so end on a nice view. Without a shot the game shows the bed and whoever speaks. `k.cam.roof` = height of a ceiling.
- **Sound:** `k.fx(name)` step pop bump bell paper cup creak yes no win open hop whoosh thud · `k.note('D4',{len,loud,at})`.
- **Signs:** `k.signs.board(geo,'TWO\nLINES',width)`, `.post(geo,text,width,height)`, `.letters(geo,text,width,z)`; 20 a stage. English only.

## Drawing (`gfx/geo.ts`, `gfx/things.ts`)
`g.ink(colour, pattern)` starts a new part; a line is drawn where two parts meet. `g.set(colour, id, pattern)` with your own id (1..255; neighbours need different ids). Pen: `push pop mv(x,y,z) rot(x,y,z) sc(s)`. Shapes: `ball(rx,ry,rz,segments)` `box(w,h,d,round,3,puff)` `limb(a,b,r0,r1)` `tube(points,r|v=>r,sides)` `lathe([[r,y],...],sides)` `leaf` `slab(HEART(w)|ROUND(w,h)|ARCH(w,h),depth)` `star(R)` `line(points,r)` `grid(nu,nv,(u,v)=>[x,y,z])`. Patterns `PAT.*`: wood stars stripes check dots ruled socks ermine skin, `glow` = flat colour for lamps, eyes and drawn lines.
Ready things: tree tuft flower lamp sleepyFace clock pillow cloud hangingStar island pencil schoolDesk trafficLight door mug spool button curtain; place them with `W.put(g,x,y,z,(q)=>W.mug(q),scale,yaw)`.
**The look:** ink lines, pencil shade, round and a bit crooked, violet nights with warm lights; plain colours `#rrggbb`. No soft toy shading, no red cheeks on Wael, no text in other languages. Eyes: closed arcs (`W.sleepyFace`) or two flat ovals with `PAT.glow`.
Sizes: the bed is 2.8 long, 1.6 wide, Wael's head is about 1.9 up; it walks 4.3 a second, so 10 units are 2.5 seconds.
Performance: one Geo for everything that stands still, `k.many` for repeats, no new objects in `update`.
Known: a promise from `k.wait` or `actor.go` never ends when the player leaves the dream (that is fine, nothing leaks). `reach:` counts as soon as the bed's middle is inside.
