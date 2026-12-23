import { sound } from '../core/audio';
import { keep, SAVE } from '../core/save';
import { midnightScene, pendants, pixelScene } from './tea-art';
import './teatime.css';

type Charm = keyof typeof pendants;
type Choice = [label: string, act: () => void];
const found = (id: Charm) => SAVE.seen.includes('tea:' + id);
const pair = () => found('clock') && found('heart');
const chime = (...notes: string[]) =>
  notes.forEach((n, i) => sound.note(n, { at: .105 * i, len: .4, loud: .75 }));

/** The only entry points are the ornaments on the bedroom menu. */
export function hangCharms(open: (scene: HTMLElement, label: string) => void, close: () => void) {
  const rail = document.createElement('div');
  rail.className = 'tea-charms';
  for (const id of ['clock', 'heart'] as const) {
    const pin = document.createElement('button');
    pin.type = 'button';
    pin.className = 'tea-pin tea-' + id;
    pin.innerHTML = pendants[id];
    pin.setAttribute('aria-haspopup','dialog');
    const paint = () => {
      const label = id === 'clock' ? 'A clock ticking backwards' : 'A pixel heart';
      pin.title = label + (found(id) ? ' · Play again' : '');
      pin.setAttribute('aria-label', pin.title);
      pin.classList.toggle('found', found(id));
    };
    paint();
    pin.addEventListener('click', () => {
      const remember = () => {
        if (!found(id)) { SAVE.seen.push('tea:' + id); keep(); paint(); }
      };
      const scene = teaScene(id, remember, close);
      open(scene, id === 'clock' ? 'Return by Bed' : 'Teacup encounter');
      scene.querySelector('button')!.focus({preventScroll:true});
    });
    rail.append(pin);
  }
  document.getElementById('title')!.append(rail);
}

/** The two scenes use the regular modal, pause and audio settings. Only a
 * finished scene adds a keepsake. No dream, checkpoint or choice is changed. */
function teaScene(id: Charm, remember: () => void, close: () => void) {
  const room = document.createElement('section');
  room.className = 'tea-scene';
  const heading = document.createElement('h2');
  const time = document.createElement('small');
  const title = document.createElement('span');
  heading.append(time, title);
  const art = document.createElement('div');
  art.className = 'tea-art';
  const line = document.createElement('p');
  line.setAttribute('role','status');
  line.setAttribute('aria-atomic','true');
  const choices = document.createElement('div');
  choices.className = 'tea-choices';
  room.append(heading, art, line, choices);
  choices.addEventListener('keydown', event => {
    const step = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
    if (!step) return;
    event.preventDefault();
    const buttons = [...choices.querySelectorAll('button')];
    const index = buttons.findIndex(b => b === document.activeElement);
    buttons[(index + step + buttons.length) % buttons.length].focus();
  });

  function show(when: string, name: string, text: string, actions: Choice[], scene: string) {
    const pixel = id === 'heart' && scene !== 'together';
    const happy = scene === 'peace' || scene === 'spared';
    room.classList.toggle('pixel', pixel);
    room.dataset.scene = scene;
    time.textContent = when;
    title.textContent = name;
    art.innerHTML = pixel ? pixelScene(happy) : midnightScene(scene);
    line.textContent = text;
    const buttons = actions.map(([label, run]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      if (label === 'Spare' && happy) b.className = 'spare';
      b.addEventListener('click', () => {
        if (pixel) sound.voice('twin', 9);
        run();
      });
      return b;
    });
    choices.replaceChildren(...buttons);
    // Keep keyboard play inside the new choices after the old button disappears.
    const first = choices.querySelector<HTMLButtonElement>('.spare') ?? buttons[0];
    if (room.isConnected) first.focus({preventScroll:true});
  }

  const together = () => {
    chime('B4','F#4','A4','D5','E5');
    show('03:13 AM  ·  Both charms found', 'Tea for two',
      'The little cup pours a second cup. Wael opens one eye. “that one’s for you. yeah, you behind the screen.”',
      [['Keep it warm', close]], 'together');
  };
  function goodbye(): Choice[] {
    remember();
    return pair() ? [['Tea for two', together], ['Back', close]] : [['Back to bed', close]];
  }

  // Re:Zero. The player remembers the spill after the clock has forgotten it.
  function saveTea() {
    chime('D4','B4','A4','E5');
    show('03:13 AM  ·  Time moves on', 'One minute later',
      'You move the cup before the bed kicks. Wael mumbles, “first try.” The cup knows better.',
      goodbye(), 'safe');
  }
  function warn() {
    sound.fx('thud', .7);
    show('03:12 AM  ·  The witch’s tea party', '“I can return by—”',
      'A shadow grips your heart. The words disappear. Wael keeps snoring. Your hands still work.',
      [['Move the cup', saveTea]], 'taboo');
  }
  let loop = 0;
  function rewind() {
    sound.fx('whoosh', .75);
    chime('E5','B4','F#4','D4');
    loop++;
    const line = loop === 1
      ? 'Crash. Then the tea flies back into the cup. The pig yawns the very same yawn. Only you remember.'
      : 'You catch it. The bed kicks again. Crash. At this point you can yawn in sync with the pig.';
    const options: Choice[] = [['Warn Wael', warn], ['Move the cup', saveTea]];
    if (loop === 1) options.push(['Try again', rewind]);
    show('03:12 AM  ·  Loop 0' + loop, 'Back to zero', line, options, 'rewind');
  }

  // Undertale. The little cup only wants a quiet way down.
  let soothed = false;
  function spare() {
    if (!soothed) return encounter('Teacup wants to leave, but its saucer rattles. Maybe you can soothe it?');
    chime('E4','B4','D5','A4','F#5');
    show('Pacifist  ·  0 EXP', 'You spared Teacup',
      'The tea has gone cold. Your determination to keep Wael asleep is still piping hot.',
      goodbye(), 'spared');
  }
  function hum() {
    soothed = true;
    chime('F#4','A4','E4','D4');
    encounter('You hum a lullaby. Teacup stops shaking and hums the last note for you.');
  }
  function act() {
    show('Night shift  ·  ACT', 'Teacup',
      'Teacup tries to whisper. It comes out as a very small clink.',
      [['Hum', hum], ['Joke', () => encounter('“What’s brewing?” Teacup snorts a bubble.')],
       ['Back', () => encounter()]], soothed ? 'peace' : 'act');
  }
  function encounter(text = soothed ? 'Teacup is humming very quietly. It looks ready to go home.'
                                  : 'Teacup blocks the way. Its saucer is rattling loud enough to wake Wael.') {
    show('Night shift  ·  LV 1', 'Teacup', text,
      [['Check', () => encounter('ATK 0   DEF 1. Afraid of heights. Lives on the edge of a nightstand.')],
       ['Act', act], ['Spare', spare]], soothed ? 'peace' : 'rattle');
  }

  if (id === 'clock') {
    show('03:12 AM  ·  Loop 00', 'Return by Bed',
      'The bed kicks in its sleep. Wael’s cup of tea tips over the edge of the nightstand.',
      [['Catch it', rewind]], 'tip');
  } else encounter();
  return room;
}
