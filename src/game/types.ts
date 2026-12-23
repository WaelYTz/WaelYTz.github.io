// The shape of a dream. The dream writer fills these in (src/game/dreams/*.ts, default export), the engine plays them.
// Fields may be added later, but only optional ones.
//
// WHO   'wael' (asleep, mumbles), 'pig', 'narrator', or the id of someone in the dream, such as 'monster'.
//
// WIN   what ends a beat. The engine understands:
//         'talk'            when its lines have been read
//         'choice'          when a choice was picked (its `goto` decides where it goes)
//         'reach:<spot>'    when the bed walks into the place called <spot>
//         'count:<thing>=3' when the dream has counted 3 of something (socks sorted, robots woken ...)
//         'flag:<name>'     when something happened once
//         '<meter>>=3'      when a meter that choices push up has reached 3
//       Lines are read first, then choices are offered, then the win is checked. Plain English is allowed too:
//       the engine treats it as 'choice' when there are choices and 'talk' when there are none, and the stage can override it.
//
// EFFECT what a choice does. Any of these, separated by spaces: 'trust+1' 'trust-1' 'trust=0' 'flag:laughed'
//        'pose:monster:happy' 'sound:pop' 'retry' (offer the same choices again without this one)

/** one spoken line */
export interface Line {
  who: string;
  text: string;
  /** the clean version, shown behind the "what he means" button */
  means?: string;
  /** Keep the path ahead visible when speech takes up most of a phone screen. */
  belowOnPhone?: boolean;
}

export interface Choice {
  text: string;
  /** id of the beat to jump to; leave out to carry on */
  goto?: string;
  effect?: string;
  /** what is said right after picking it (handy together with 'retry') */
  reply?: Line[];
}

export interface Beat {
  id: string;
  /** what the player should do now, one short line */
  goal: string;
  /** how the player does it (walk, talk, push, sort ...), one short line */
  how: string;
  lines: Line[];
  choices?: Choice[];
  win: string;
  /** Read the lines at caption speed, even when the story waits for all of them. */
  auto?: boolean;
  /** beat to go to when this one is over; the one below it when left out, 'end' to finish the dream */
  next?: string;
}

/** the clean version of the project, for the result card */
export interface Clean {
  result: string;
  part: string;
  what: string[];
  links: { label: string; url: string }[];
}

export interface Dream {
  id: string;
  /** id of the project in src/content/projects.ts, or of the competition in src/content/lore.ts */
  project: string;
  title: string;
  place: string;
  mood: 'calm' | 'odd' | 'grand';
  intro: Line[];
  beats: Beat[];
  end: Line[];
  clean: Clean;
}
