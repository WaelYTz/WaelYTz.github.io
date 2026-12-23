// Stable deep links. Several project IDs differ from the dream names.
export const DREAM_FOR: Record<string, string> = {
  oasis: 'monster', haick: 'monster', exai: 'exam', ooredoo: 'socks', gpt: 'slide',
  tfb: 'traffic', chowk: 'crossing', road: 'road', umud: 'sea', swarm: 'robots', filament: 'sun',
};
export const dreamLink = (id:string) => '/play/?dream=' + (DREAM_FOR[id] ?? id);

export const NIGHT = ['monster', 'exam', 'socks', 'slide', 'traffic', 'crossing', 'road', 'sea', 'robots', 'sun', 'hill'];
export const SAVE_KEY = 'dont-wake-wael.1';
export const hasGarland = (done:string[]) => NIGHT.every(id=>done.includes(id));
export const hasSunrise = (done:string[]) => hasGarland(done) && done.includes('morning');
