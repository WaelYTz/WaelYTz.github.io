// Wael's loopback preview opts into the whole animation. A published copy
// defaults to the visitor's OS setting until they choose a site preference.
export function localPreview() {
  return ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
}

export function prefersStill() {
  return !localPreview() && matchMedia('(prefers-reduced-motion: reduce)').matches;
}
