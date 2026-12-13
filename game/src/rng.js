// rng.js — seeded randomness so every run and screenshot is reproducible.

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return {
    next() {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    },
    int(min, max) {
      return min + Math.floor(this.next() * (max - min + 1));
    },
    pick(arr) {
      return arr[Math.floor(this.next() * arr.length)];
    },
    shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(this.next() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    chance(p) {
      return this.next() < p;
    },
  };
}

export function seedFromUrl() {
  const q = new URLSearchParams(location.search);
  const raw = parseInt(q.get('seed') || '', 10);
  return Number.isFinite(raw) ? raw : (Date.now() % 2147483647);
}
