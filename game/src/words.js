// Blend Lab word list: real English portmanteaus, each a blend of two words.
// Every entry is a genuine portmanteau: the blend keeps a piece of each parent
// word (a head, a tail, or an overlap), never a plain compound. All lowercase;
// the renderer uppercases them for display.
export const BLENDS = [
  { a: 'smoke', b: 'fog', blend: 'smog' },
  { a: 'breakfast', b: 'lunch', blend: 'brunch' },
  { a: 'spoon', b: 'fork', blend: 'spork' },
  { a: 'motor', b: 'hotel', blend: 'motel' },
  { a: 'web', b: 'log', blend: 'blog' },
  { a: 'camera', b: 'recorder', blend: 'camcorder' },
  { a: 'friend', b: 'enemy', blend: 'frenemy' },
  { a: 'chill', b: 'relax', blend: 'chillax' },
  { a: 'guess', b: 'estimate', blend: 'guesstimate' },
  { a: 'mock', b: 'documentary', blend: 'mockumentary' },
  { a: 'stay', b: 'vacation', blend: 'staycation' },
  { a: 'information', b: 'commercial', blend: 'infomercial' },
  { a: 'emotion', b: 'icon', blend: 'emoticon' },
  { a: 'internet', b: 'etiquette', blend: 'netiquette' },
  { a: 'malicious', b: 'software', blend: 'malware' },
  { a: 'modulator', b: 'demodulator', blend: 'modem' },
  { a: 'picture', b: 'element', blend: 'pixel' },
  { a: 'binary', b: 'digit', blend: 'bit' },
  { a: 'work', b: 'alcoholic', blend: 'workaholic' },
  { a: 'shop', b: 'alcoholic', blend: 'shopaholic' },
  { a: 'chocolate', b: 'alcoholic', blend: 'chocoholic' },
  { a: 'gigantic', b: 'enormous', blend: 'ginormous' },
  { a: 'brother', b: 'romance', blend: 'bromance' },
  { a: 'romantic', b: 'comedy', blend: 'romcom' },
  { a: 'situation', b: 'comedy', blend: 'sitcom' },
  { a: 'drama', b: 'comedy', blend: 'dramedy' },
  { a: 'documentary', b: 'drama', blend: 'docudrama' },
  { a: 'biographical', b: 'picture', blend: 'biopic' },
  { a: 'bombay', b: 'hollywood', blend: 'bollywood' },
  { a: 'education', b: 'entertainment', blend: 'edutainment' },
  { a: 'information', b: 'entertainment', blend: 'infotainment' },
  { a: 'advertisement', b: 'editorial', blend: 'advertorial' },
  { a: 'web', b: 'seminar', blend: 'webinar' },
  { a: 'web', b: 'broadcast', blend: 'webcast' },
  { a: 'video', b: 'log', blend: 'vlog' },
  { a: 'hungry', b: 'angry', blend: 'hangry' },
  { a: 'glamorous', b: 'camping', blend: 'glamping' },
  { a: 'frozen', b: 'yogurt', blend: 'froyo' },
  { a: 'croissant', b: 'donut', blend: 'cronut' },
  { a: 'jeans', b: 'leggings', blend: 'jeggings' },
  { a: 'shirt', b: 'jacket', blend: 'shacket' },
  { a: 'athletic', b: 'leisure', blend: 'athleisure' },
  { a: 'work', b: 'vacation', blend: 'workation' },
  { a: 'business', b: 'leisure', blend: 'bleisure' },
  { a: 'phone', b: 'tablet', blend: 'phablet' },
  { a: 'internet', b: 'citizen', blend: 'netizen' },
  { a: 'cybernetic', b: 'organism', blend: 'cyborg' },
  { a: 'electric', b: 'execute', blend: 'electrocute' },
  { a: 'slang', b: 'language', blend: 'slanguage' },
  { a: 'spanish', b: 'english', blend: 'spanglish' },
  { a: 'hindi', b: 'english', blend: 'hinglish' },
  { a: 'chinese', b: 'english', blend: 'chinglish' },
  { a: 'rock', b: 'documentary', blend: 'rockumentary' },
  { a: 'screen', b: 'teenager', blend: 'screenager' },
  { a: 'kid', b: 'adult', blend: 'kidult' },
  { a: 'man', b: 'animal', blend: 'manimal' },
  { a: 'lion', b: 'tiger', blend: 'liger' },
  { a: 'tiger', b: 'lion', blend: 'tigon' },
  { a: 'zebra', b: 'horse', blend: 'zorse' },
  { a: 'zebra', b: 'donkey', blend: 'zonkey' },
  { a: 'polar', b: 'grizzly', blend: 'pizzly' },
  { a: 'labrador', b: 'poodle', blend: 'labradoodle' },
  { a: 'golden', b: 'poodle', blend: 'goldendoodle' },
  { a: 'schnauzer', b: 'poodle', blend: 'schnoodle' },
  { a: 'pug', b: 'beagle', blend: 'puggle' },
  { a: 'chihuahua', b: 'pug', blend: 'chug' },
  { a: 'dachshund', b: 'corgi', blend: 'dorgi' },
  { a: 'pomeranian', b: 'husky', blend: 'pomsky' },
  { a: 'maltese', b: 'yorkie', blend: 'morkie' },
  { a: 'chihuahua', b: 'dachshund', blend: 'chiweenie' },
];

// Small deterministic generator so a seeded run deals the same blends every
// time (handy for screenshots); with no seed it uses Math.random.
function mulberry32(seed) {
  let t = seed >>> 0;
  return function next() {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// Shuffles a copy of the list and deals the first `count` blends.
export function pickBlends(count, seed = null) {
  const list = [...BLENDS];
  const rand = seed === null ? Math.random : mulberry32(seed);
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list.slice(0, count);
}
