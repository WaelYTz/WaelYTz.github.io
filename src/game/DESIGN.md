# Don't Wake Wael: game design

Written for the engineer and the artist. The words live in `dreams/*.ts`; this file says how they become a game.

You are a bed. Wael is asleep on you and talks. You walk through the dreams, each dream lets you *do* what one real project did, and then a card says it plainly. Cute, calm, a little odd. No fighting, no game over, no quiz.

**[M]** = must have. **[T]** = only if there is time.

## 1. Build order (deadline 10:00)

1. **[M] Flow:** goal line, talk box, choices, "What that means", result card, list of all dreams.
2. **[M] Opening, hub, morning.** With these three the game has a beginning, a middle and an end.
3. **[M] Postcards.** A dream without a stage yet plays as a postcard: its `intro` and `end` lines over its landmark in the hub, then its card. The list never has a hole, so the game can ship at any hour.
4. **[M] Stages, best results first:** monster, exam, socks, slide, traffic, sea.
5. **[M] Short stages:** hill, robots, sun.
6. **[T] crossing, road** (postcards until then).
7. **[T] Everything marked [T] below.**

Build these nine helpers once. Every stage is then layout plus a few lines.

| Helper | Does | Used by |
|---|---|---|
| `spot(name, x, z, r)` | fires `reach:name` | all |
| `tap(name, x, z, r)` | button prompt next to a thing | hub, robots, sea |
| `count(name)`, `flag(name)` | feed `win` | all |
| `aside(key)` | plays `ASIDES[dream][key]` once, never blocks | all |
| `lie()`, `stand()` | bed folds or unfolds its legs, `lie` sets `flag:lying` | opening, monster, robots, morning |
| `follow(list)` | things trail the bed like ducklings, 1.6 apart, on its past positions | exam, road |
| `carry(thing)` | a thing sits on the blanket | robots, souvenirs |
| `ring(x, z)` | light ring that grows and fades | sea, clocks, opening |
| `hop`, `wobble`, `grow`, `drop` | the only animations characters need. No rigs | all |

## 2. How the script files work

- Import from `dreams/index.ts`: `DREAMS`, `ASIDES`, `HINTS`, `CAST`, `ORDER`, `TOUR`, `UI`.
- A beat: show `goal` and `how`, read `lines`, offer `choices`, check `win`, go to `next` or the beat below.
- `retry` on a choice: play its `reply`, then offer the remaining choices again. In every beat at least one choice moves on, and hints never blame.
- **Asides** are reactions to an event in the stage (`desk:pulse`, `letters:7`). They are extras: a missing one changes nothing. Play each once unless noted.
- `goal`, `how` and hints never name a key. "The button" is space, E, click on the prompt, or the big round button on touch.
- `pose:bed:up`, `down`, `slippers`, `stripes` belong to the bed; other poses to the character with that id. An unknown pose is ignored.
- The link `#email` is built in the browser with `emailAddress()` from `src/content/profile.ts`. Never write the address out.
- `project` is an id from `projects.ts` (`oasis`, `gpt`, `tfb`, `ooredoo`, `road`, `chowk`, `swarm`) or `results.ts` (`exai`, `umud`, `filament`). Two have no entry there: `technoblade` and `wael` (opening, hub, morning).
- **Lines that move on by themselves**, about 2.5 seconds each, because there is nothing to press: `robots.watch`, `sun.set`, `hill.still`.

## 3. Rules that hold everywhere

- **Nothing can be lost.** A wrong try gets a joke and another go.
- **Stuck?** After 20 seconds: `HINTS[0]`. After 45: `HINTS[1]` and the goal glows. After 75: the "Let the bed do it" button finishes the beat.
- **Skip** is always there and goes straight to the card.
- **Sound starts off.** Anything you can hear is also seen: rings, small notes, or a caption such as "a low hum, ahead".
- **Reduced motion:** no camera shake, the slide becomes a slow glide, the noise blackout becomes a fade.
- **Touch:** drag anywhere to walk, one round button bottom right, choices are large buttons above it. Portrait works.
- **Keyboard only:** choices with arrows and the button; Esc opens the list.
- **Talk box:** at most two lines on a phone. A tap finishes the text, the next tap moves on.

## 4. The hub: the cool side of the pillow

The world of the first test page, which stays as it is: quilt ground, ink lines, pillow hills, giant moon. It becomes the map. Units are the engine's: the bed is 2.8 long and 1.6 wide and walks about 4 a second. Same circle as the test, centre (0, -20), radius 47, start at (0, 2) looking along -z.

```
                        sun (0,-60)
   hill (-30,-46)                       slide (21,-39)
          exam (-17,-32)      traffic (7,-32)
 town (-34,-22)                    crossing (18,-24)     sea (37,-22)
              monster (-12,-14)
                                socks (13,-9)      robots (30,-4)
                      START (0,2)
                      door (0,8), later
```

- **[M]** Each dream has a landmark, a big sewn button to step on (radius 2) and a coloured thread that leads there. Stepping on the button shows title and place; the button key enters (`flag:dream-chosen`).
- **[M]** Everything is open from the start, on foot and through the list. The threads only suggest an order: `ORDER`, best results first.
- **[M]** The red thread runs from the start straight to the monster, 15 units away. A visitor who just walks reaches the best project in five seconds.
- **[M]** The door home stands behind the start after any three dreams (`back:3`). "Wake Wael up" is in the list from the start.
- **[M]** The sky gets lighter with every finished dream, from midnight violet to early pink.
- **[M]** Three sleeping alarm clocks near the threads: (5.7, 2.6), (-7, -8), (12, -20). Bump one and it rings (`clock:bumped`, noise +1). Press the button next to it to pat it (`clock:patted`, noise -1). Noise 1, 2 and 3 play `noise:1` to `noise:3`; at 3 the screen goes dark for a second, Wael turns over, noise is 0. Nothing else happens.
- **[M]** Long walks: one `mumble:*` every 40 seconds, never twice in a row, never while something else is talking.
- **[M]** The edge of the quilt plays `edge`, looking at the moon for 5 seconds plays `moon`. Coming home plays `back:1`, `back:3`, `back:6` or `back:11`, and `lantern:returned` after the road dream.
- **[T]** Five small finds for projects without a dream. Tap to hear them: `spot:vec` weathercock (-4, -24), `spot:medals` two medals on a thread (5, -14), `spot:qlora` parrot at a tiny desk (-25, -30), `spot:mlscratch` wooden toys (25, -11), `spot:apcs` toy harbour in a puddle (31, -32).
- **[T]** Every finished dream leaves a souvenir on the bed: cup, gold frame, slippers or stripes, letter block, small pillow, blue lamp, chalk, shell, duck, bow, white flower.

**Art:** 1. dream button with thread stitches 2. landmarks, small versions of each stage's first prop 3. alarm clock 4. door in its frame with light around it 5. souvenirs.

## 5. One minute for someone who will not play

Title screen: **Walk the bed**, **Let the bed drive (1 minute)**, **Just the facts**, **CV**.

- **[M] Let the bed drive** uses `TOUR`: in the hub, the bed walks itself past six landmarks and ends at the door. At each stop the mumbled line *and* its meaning are on screen together, 8 to 9 seconds each, with the link. First stop in under 4 seconds. Any key or touch takes over. It ends on the contact card.
- **[M] Just the facts** opens the list. Each row shows the title and `clean.result`, with **Play** and **Facts**, so a recruiter can read all twelve cards without walking a step.
- **[M] Every card** has the result first, then who did it, then what it is, then links. The next button is "Next dream", in `ORDER`.

## 6. Pacing

| Dream | Mood | Main action | Time | Surprise | Calm moment |
|---|---|---|---|---|---|
| opening | calm | four presses, four legs | 40 s | the corridor is a quilt | the first steps |
| monster | odd | lie down, stand up | 3 min | the secret | "...same." |
| exam | odd | seat the little beds | 2 min | the seventh desk | the tree grows |
| socks | odd | pick by the tag | 2 min | the snake | your own socks |
| slide | grand | lean and catch | 2 min | the slide ends in the sky | floating by the flag |
| traffic | odd | place the pillow | 2 min | nothing behind the curtain | the beds roll home |
| crossing | odd | turn to choose who goes | 90 s | a fifth road | the crossing goes quiet |
| road | calm | draw by walking | 2 min | no second way out | the walk to the bridge |
| sea | grand | knock and listen | 2 min | the island opens an eye | drifting in the dark |
| robots | odd | carry, then stop carrying | 90 s | they do not need you | watching |
| sun | grand | walk along the hair | 90 s | three pieces, one hair | sunset ride |
| hill | calm | do nothing | 60 s | the stars make a crown | all of it |
| morning | calm | look innocent | 60 s | the bed is outside | tiptoeing home |

No action comes twice in a row in `ORDER`. A full run is about 25 minutes, and three dreams plus the ending take about eight.

## 7. The dreams

Every stage starts at (0, 8) looking along -z unless noted. Sizes: "2 beds" = 5.6 units.

### opening [M]
The first thing you do is stand up. Room 14 x 10, bed in the middle, door in the left wall with light under it.
- Four presses: each unfolds one leg and tilts the bed that way (`count:legs`).
- `reach:door` at (-6, 0). A creaky floor patch near the desk, radius 1.6, plays `creak`.
- The door opens to white, then the hub fades in. The beat `outside` is read in the hub.
- Standing still for 15 seconds plays `idle`.
- **Sound:** *Asleep*, thin and quiet, as if from Wael's headphones. When the fourth leg is out it opens up.
- **Art:** 1. door with a line of light 2. desk with a glowing monitor and three mugs 3. window with the moon 4. [T] a thread of tiny notes from the headphones. The bed's legs must move.

### monster [M] (HAICK, attack and defence)
Talk a guard into breaking a rule, then *be* the guard. Under a giant bed: slats 9 units up, legs like towers.
- `reach:desk` (0, -12), `flag:lying` by the button, then talk and choices.
- `cup`: a cup slides over the desk, note four falls off the wall.
- `reach:gate` (8, -15). Three guests come one by one from the right. A choice sets the bed up or down; up, the guest walks through under the bed.
- **[M]** Choices in the talk box do it. **[T]** At the gate, the button itself lowers and raises the bed.
- Dust bunnies hop away within 3 units (`bunny`). The wall notes can be tapped (`note:*`, `leaf`).
- **Sound:** *Ego*, muffled as if through a mattress. It turns clear when the rule breaks.
- **Art:** 1. Mister Under: one big round dark body, 2 beds wide, two eyes, tiny bow tie, blinks and leans 2. desk, lamp, bell, shelf of cups 3. giant bed from below 4. wall with 16 notes, one falls 5. ghost (sheet, half a bed), shadow (tall, many teeth, name tag, 1.5 beds), the other bed (our bed, wrong colours, winks) 6. pencil fence with a gap 7. leafless plant.

### exam [M] (EXAI, seven challenges, one secret)
The team fills the desks, and the last desk only shows when you turn your own light off. Dark classroom 18 x 14; the bed carries a lantern.
- `reach:clock` (0, -8). Six little beds sleep along the walls; walk past one and it follows (`bed:follows`).
- Stop 0.4 s within 2.2 units of an empty desk: a little bed climbs in, the desk lamp lights and a small thing pops up (`count:desks`, `desk:*`). Any bed fits any desk.
- The button closes the lantern (`flag:lantern-closed`): black, except a glow at the back, `reach:seventh-desk` (0, 10). The tree grows for 3 seconds.
- What pops up is only a picture of the name: tarqim an empty gold frame, harvest a corn cob, pulse a small beating heart, miniature an even smaller desk, blindsky a black cloud, drone a toy drone that waves.
- **Sound:** *Ego*, quiet, with a clock tick on the beat. Silence when the lantern closes, one held D while the tree grows.
- **Art:** 1. little bed, a third of ours, hops 2. small desk with lamp 3. Professor Tick, wall clock 1.5 beds wide with a face, hands move 4. glowing seedling that grows into a tree 3 beds high 5. the six pop-ups 6. [T] coats on hooks.

### socks [M] (Ooredoo recommender)
Match by what the foot needs, not by what everybody takes. A washing line right across, posts at x = -12 and 12.
- One customer at a time comes to (0, -4). A pick unhooks that sock; it floats to the foot. A wrong one floats back.
- The last pick is yours (`pose:bed:slippers` or `stripes`), and the bed wears it for the rest of the game.
- "A person" is only an arm in a sleeve that reaches in from above.
- **[T]** Walk under a sock and press the button to pick it, as well as in the talk box.
- **Sound:** *Asleep*. Each sock is a plucked note (D, F#, A, B); the grey one is a flat plop.
- **Art:** 1. washing line with six socks and paper tags, they sway 2. chair, 1 bed high, walks 3. flamingo on one leg, 1.5 beds 4. snake, half a bed, with a "sock on" version 5. grey sock with a very satisfied face 6. slippers and striped socks for the bed's feet 7. scarf and arm.

### slide [M] (GPT from scratch)
Letters go in, words come out, and the slide has the shape of a training curve. Seen from behind the bed.
- `reach:edge` (0, -4), then the track. It drops 30 units over 160: steep first, then almost flat. The bed glides by itself at about 9 a second; left and right move it up to 3 units.
- 36 wooden letters in easy lines. Need 10 before the cut and 20 at the end. If somebody is short, the last letters fly to the bed.
- `letters:3, 7, 13, 17`: the small voice speaks. It sits on the headboard, a crumb with two eyes, and grows a little each time.
- **Cut:** at 60% the track simply ends. The bed hangs in the air and rocks. The button plants the flag (`flag:saved`) and the rest of the track draws itself on.
- **Sound:** *Memory*. It stops dead at the cut and carries on *from the same second* after the flag. That is the whole joke, so please keep it.
- **Art:** 1. track with soft sides 2. wooden letter blocks 3. the small voice, a crumb, 0.3 beds at the end 4. flag 5. sign "12 HOURS. TIME IS UP." 6. clouds below.

### traffic [M] (TrafficFlowBench)
Say where the queue will end before it happens. Road along x, camera from the side, start at (-20, 4).
- A cat sleeps at x = -24. Behind it beds queue to the right, 3.2 apart. The curtain hangs at x = 26, `reach:curtain` (22, 4). Leaning on it plays `peek`.
- Chalk marks show where the queue ended at the last bells: x = -12, -8, -4. Drop the pillow, *then* the bell rings, new beds roll in and the last one stops at the true spot. Within 1.8 is right.
- Answers: 0, then 4 (`count:pillows`, `pillow:*`). Then rain: marks at 4 and 12, the one at 8 is washed off, answer 16. Guessing 20 is the natural mistake (`pillow:late`).
- A miss: the true end gets its mark, the pillow walks back, same round again one step further.
- `flag:curtain-down`: walk into the curtain, it drops. Behind it is nothing, not even road.
- **Sound:** *Ego*, slowed a little. A bell for each round. At the end the beds yawn on D, F and A.
- **Art:** 1. sleeping car-beds with headlights as closed eyes, 8 colours, bounce when they stop 2. curtain, 4 beds high, one closed eye in the folds, sways and drops 3. pillow, squashes 4. chalk marks 5. cat, half a bed, curls and stretches 6. small bell on a pole.

### sea [M] (UMUD, ultrasound)
You see only what your echo touches. Black water, the bed floats, walking turns into drifting (slower start and stop).
- The button knocks: a ring of light grows to 30 units in 2 seconds. What it passes shows its ink line for 2.5 seconds, then fades (`count:knocks`, `knock:1`, `knock:2`).
- `reach:island` (0, -26), a low hill. Then three slow-blinking buoys: (-12, -30), (0, -19), (11, -33). Knock at each: a dotted line draws the length, the thickness, the lean (`measured:*`).
- `blanket`: a quilt comes down, the water turns from black to teal over 3 seconds, the whale shows under you and opens one eye.
- **[M]** Fade whole objects in and out. **[T]** Reveal by distance in the shader, so the ring draws the outline.
- **Sound:** no music. Knocks, a low hum (D) that gets louder ahead, drips. *Memory* fades in with the light. Caption for the hum: "a low hum, ahead" or "behind you".
- **Art:** 1. whale, 10 beds long, eye opens, back is the island 2. ring 3. things to find in the dark: teacup, two rocks, a boot 4. buoy 5. quilt as wide as the whale.

### robots [M] (Refactoring Swarm)
You carry the work between three agents until you notice they do not need you.
- Duck at (0, 0). Ears (-6, -6), Tape (6, -6), Hm (0, -12). The button next to one bounces the bed and wakes it (`count:awake`, `awake:*`).
- The duck rides on the bed. Visit Ears, Tape, Hm in that order, an arrow over the next (`count:handed`, `handed:*`, wrong one: `wrong:order`).
- `flag:lying`: the duck slides off. Now they push it round the triangle by themselves while the lines play, one stop per line.
- The duck changes four times: broken, wheels on the roof, wheels down with a bow, beak the right way up.
- **Sound:** *Ego*, very quiet, with their beeps on the beat. The quack is the loudest sound in the game.
- **Art:** 1. three robots, half a bed each, on wheels: Ears has two big ears, Tape a roll of tape as a belly, Hm a magnifying glass and one eyebrow. Eyes open and close 2. duck in four states 3. [T] giant toys and socks on the floor.

### sun [M] (Solar Filament)
Trace the long dark lines and leave the round spots alone. A wide warm dome, 26 units in radius, the Sun's face at the far edge.
- Three dark hairs lie on the dome, 9 to 12 units long, one end glows. Walk along one within 3 units, from end to end. Progress is kept if you wander off (`comb:left`, once).
- A finished hair springs into a loop with a bow (`count:combed`).
- The third is in three pieces with gaps of 2 units; it counts as one.
- Four round freckles bounce the bed up (`freckle`).
- `set`: 8 seconds, the dome sinks, the sky goes from gold to violet.
- **Sound:** *Memory*. Combing plays rising notes along the hair.
- **Art:** 1. face of the Sun, eyes and mouth, a bit vain 2. dark hairs as thick soft tubes, loose and combed 3. bows 4. freckles 5. [T] small flames that sway like loose curls.

### hill [M] (in memory of Technoblade)
The one dream without a task. Please keep every sound and joke out that is not in the script.
- A round hill 5 units high. A line of white flowers to `reach:top`. Fire, a cushion, a crown.
- The pig climbs down, puts its crown next to the other and sits. The pig's crown needs to be its own object.
- While the bed stands still, a star comes out every 2 seconds (`count:stars`). The seven stars together make a crown. If the bed moves, the stars wait.
- No counter, no hint before 45 seconds, no mumbles.
- **Sound:** almost none: the fire, one soft note for each star (D, F#, A, D, A, F#, D).
- **Art:** 1. crown on a cushion 2. fire, flickers 3. white potato flowers 4. seven stars 5. pig without its crown, sitting.

### crossing [T] (ChowkPilot)
Be the traffic light that looks. Round stand in the middle, radius 2.2; four roads, 16 long.
- On the stand the bed snaps to a road; the button turns it to the next one. The faced road moves, one cart every 0.7 s, and leaves on the other side (`count:through`). An empty road: `turned:empty`. Tapping the metronome: `tock`.
- Blue-lamp cart: joins at the back. Face its road and the carts in front pull aside (`flag:lamp-through`).
- A fifth road unrolls between two others in 1.2 seconds, with six carts on it.
- **Sound:** Tock's strict beat first, then it loosens into *Ego* once you decide.
- **Art:** 1. small carts with sleeping cushions, 6 colours 2. Tock, a metronome 1 bed high, eyes shut, the arm swings 3. round stand 4. cart with a blue lamp 5. road that rolls out like a carpet.

### road [T] (One Road Out)
Your walk draws the map, including what the map leaves out. A hedge ring, radius 20, one bridge at (0, 18).
- The bed leaves a chalk line behind its foot.
- Bakery on the right with a gap behind it (17, -4), street lamps on the left with a gap behind the last one (-17, -6). Going through plays `path:bakery` or `path:lamps` (`count:paths`). Two other gaps are only hedge (`gap:closed`).
- `reach:button-end` (0, -17), a street with round windows and a wall. The choice hangs a lantern there.
- Evening: the sky turns orange, twelve small lights follow the bed to `reach:bridge`. Calm pace, no fire on screen.
- **[T]** The heron's easel shows the same line growing on the map.
- **Sound:** *Asleep*. A wind chime near each hidden gap, with the caption "a wind chime, to the left".
- **Art:** 1. houses, three kinds, with warm windows 2. hedge with gaps 3. heron with white gloves and a pencil, 1.5 beds 4. bakery with steam 5. talking letterbox 6. bridge with two lights 7. small people as lights with nightcaps.

### morning [M]
The joke the whole game was waiting for. A real street, real colours, the bed stops in the middle.
- First press: the bed folds its legs and pretends to be furniture (`flag:lying`). It is the opening, backwards.
- Wael sits up: `wael-awake` is the only pose with open eyes (dark brown). If that pose is not ready: lying down, eyes open.
- If there are souvenirs, play `souvenirs:few` (3 to 6) or `souvenirs:many` (7 and more) before the choices.
- `flag:contact` opens the card after the last line. While it is open, the bed tiptoes away behind it.
- **Sound:** birds, a far-off scooter. After the last line, two seconds of *Asleep*, thin, from the headphones.
- **Art:** 1. Wael awake, sitting, hair worse than ever 2. three houses, a lamp post, a letterbox 3. a bird on the letterbox.

## 8. Sound

- Three tracks: *Asleep* (69 bpm, 3/4, D major), *Memory* (96 bpm, 3/4, D major), *Ego* (122 bpm, 4/4, D minor). It is what Wael's headphones are playing.
- Tune everything that rings to the track: D, E, F#, A, B for the first two; D, F, G, A, C for *Ego*. D and A fit all three.
- Voices: one short tone per word, described per character in `CAST`. Wael hums; the pig never makes a sound.
- Music drops by a third while somebody talks.

## 9. If it gets tight

Cut in this order: small finds in the hub, souvenirs, asides, guests two and three at the gate, the fifth road. Never cut: the postcards, the cards with their links, the skip button, the one-minute drive, the morning.
