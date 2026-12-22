import * as THREE from 'three';

// ---------- constants ----------
const ROUND = 60, FINALE = 15, ACT2 = 20;   // a round in three acts: 0-20 s calm, 20-45 s chaos, the last 15 s a showdown with no new leaves
const COMBO_A = 40, COMBO_B = 120, COMBO_GAP = 1.8;   // leaves in a row for ×1.5 and ×2, and the longest pause that keeps a combo going
const N = 1500, N_START = 850;
// ---------- locations: every location is its own little world with three challenges ----------
const LOCS_ALL = [
  { name: 'City Park', pa: 16.5, pb: 11.5, n: 3, wob: 1, around: 'city', lawn: 'grass', border: 'hedge', centre: 'fountain', trees: 7, pathCol: ['#d2bb92', '#c0a87e', '#dfcaa4', '#b79e74'],
    pile: [8.5, -6.5], alt: [-9.5, 6.2], beds: [[-9, -5.5], [9.5, 6]], binPref: [-12, -5], start: [-3, 6],
    paths: [[[-19.6, -1], [-15, -1.8], [-8, 2.2], [0, 0], [7, -2.6], [14, -0.8], [19.6, 0]], [[4.5, 14.4], [3.6, 9.5], [1.2, 4.5], [0, 0], [-2.4, -5], [-5, -9], [-6, -14.4]]],
    icon: 'park', intro: 'Autumn in a park in the middle of the big city. You have one minute and a leaf blower. Blow as many leaves as you can onto the tarp inside the yellow ring.' },
  { name: 'Market Square', pa: 14.5, pb: 12.5, n: 8, wob: 0, around: 'city', lawn: 'cobbles', pathStyle: 'none', border: 'bollards', centre: 'statue', trees: 6, pathCol: ['#a39482', '#8f8170', '#b3a592', '#978a78'],
    pile: [-7.5, -6.5], alt: [8, 6], beds: [], binPref: [10, -4], start: [-3, 5],
    stalls: [[-11, 4.6], [-8, 4.6], [-5, 4.6], [-11, 9], [-8, 9], [-5, 9], [5, -4.6], [8, -4.6], [11, -4.6], [5, -9], [8, -9], [11, -9]],
    paths: [[[-17.6, -0.5], [-9, 0.4], [0, 0], [9, -0.4], [17.6, 0.3]], [[0.3, 15.4], [-0.3, 8], [0, 0], [0.4, -8], [-0.2, -15.4]]],
    icon: 'market', intro: 'A cobbled square between tall buildings, full of market stalls. The wind blows hard here, and you will notice.' },
  { name: 'Suburbs', pa: 19, pb: 8.5, n: 4, wob: 0.5, around: 'houses', lawn: 'grass', border: 'fence', centre: 'playground', trees: 6, pathCol: ['#cfc6b6', '#bdb4a4', '#dcd4c6', '#c4bbab'],
    pile: [11, 4], alt: [-11, 4], beds: [[-6, -5.5], [6.5, -6]], binPref: [-15, -4], start: [-4, 4],
    hedges: [[5.5, 2.2, 5.5, 9], [-5.5, 2.2, -5.5, 9], [13.5, -5, 13.5, -9], [-13.5, -5, -13.5, -9], [-1, -6.5, -3.5, -6.5]],
    paths: [[[-22.1, -1.5], [-14, -2.5], [-6, -1.5], [0, 0], [6, -1.5], [14, -3], [22.1, -2]], [[-1, 11.4], [-0.5, 6], [0, 0], [0.5, -6], [1, -11.4]]],
    icon: 'house', intro: 'A narrow strip of green between the houses, with little gardens and a playground. It looks quiet here… but the neighbours are watching.' },
  { name: 'Old Estate', pa: 14, pb: 13, n: 2, wob: 1.8, around: 'forest', ring: 'none', lawn: 'grass', border: 'wall', centre: 'pond', trees: 8, pathCol: ['#a88a62', '#957752', '#b89a70', '#8c6f4c'],
    pile: [8, 5], alt: [-8.5, 4.5], beds: [], binPref: [-10, -5], start: [-3, -7],
    logs: [[4.5, -9, 0.25, 4.2], [-8.5, -8, -0.6, 3.6], [-1.5, 9.5, 0.15, 3.8], [11.5, -1, 1.4, 3.2], [-10, -3, 1.2, 3], [-6, -10.5, 0.1, 3.5], [10.5, -6, 0.8, 3], [-11, 7, 1.5, 3], [6, -10, -0.2, 3.5], [5.5, -6.8, 0.4, 2.8], [-9.5, -6.5, 0.9, 2.6]],
    rocks: [[9.5, -6.5], [-11.5, 0], [6, 10], [-12, -5], [11, 1], [-7, 10], [5, -7.5], [-7.5, -9.5], [12, -3]], ruins: [[2.6, 3.8, 2.6, 8.8], [2.6, 8.8, -0.5, 8.8]],
    paths: [[[-17.1, -3], [-9, -4], [-3, -5.5], [3, -5], [9, -2.5], [17.1, -2]], [[-5, 15.9], [-3.8, 8], [-3.9, 2.5], [-3.9, -5.4], [-1, -10], [1, -15.9]]],
    icon: 'ruin', intro: 'An old estate deep in the woods, with a pond and a crumbling wall. Nowhere do more leaves fall than here.' },
  { name: 'Golf Club', pa: 19.5, pb: 10.5, n: 2.4, wob: 2.2, around: 'links', lawn: 'fairway', border: 'rough', centre: 'green', trees: 7, pathCol: ['#d8d2c2', '#c6bfae', '#e4dfd2', '#bdb6a4'],
    pile: [10.5, -3], alt: [-10.5, 2.5], beds: [], binPref: [-14, -3], start: [-3, 5.5],
    bunkers: [[-6, -4.8, 2.3, 1.3, 0.3], [5.2, 6.4, 1.9, 1.1, -0.4], [-7.5, 7.6, 1.5, 0.9, 0.8], [12.5, 6, 1.4, 0.9, 1.2]],
    ponds: [[2.2, -6.6, 2]],
    paths: [[[-22.6, 1.5], [-15, 3.2], [-7, 2.6], [0, 5.4], [7, 3.4], [15, 0.8], [22.6, 1.2]]],
    icon: 'golf', intro: 'A posh golf club with wide fairways, sand bunkers and a water hazard. The members want it spotless.' },
  { name: 'Schoolyard', pa: 18, pb: 10, n: 6, wob: 0.3, around: 'houses', school: 1, lawn: 'court', slide: 1, border: 'fence', centre: 'none', trees: 4, pathCol: ['#bfb8ab', '#ada698', '#cdc6ba', '#b4ad9f'],
    pile: [10.5, 3], alt: [-10.5, 3], beds: [], binPref: [-3, -7], start: [-3, 5], goals: [[-16.2, -1.5, 1], [16.2, -1.5, -1]], ballHome: 1,
    paths: [], doors: [[0, -10.3], [-6, -10.3]],
    tip: 'Asphalt is slippery: blow in short bursts.',
    icon: 'school', intro: 'The yard of the local school. Asphalt and a football pitch, and when the bell rings the whole class comes out.' },
  { name: 'Petting Farm', pa: 17, pb: 11, n: 3, wob: 0.6, around: 'farm', ring: 'none', lawn: 'grass', border: 'rustic', furn: 'bales', noLamps: 1, centre: 'pond', trees: 6, pathCol: ['#b89a6a', '#a68858', '#c8aa7a', '#9c7e50'],
    pile: [10.5, -3], alt: [-10.5, -3], beds: [], binPref: [-13, 4], start: [-3, 2.5], pen: [0, -7.8], penGate: [0, -5.2],
    fences: [[-3, -9.8, 3, -9.8], [-3, -9.8, -3, -6], [3, -9.8, 3, -6], [-3, -6, -1.1, -6], [1.1, -6, 3, -6]],
    bales: [[-12.5, -7.5], [13, -7.5], [7, 6.2]],
    water: { w: 1.7, pts: [[-17.5, 8.1], [-11, 8.6], [-4, 8.0], [3, 8.7], [10, 7.9], [17.5, 8.4]] },
    paths: [[[-20, 3.5], [-12, 3], [-6, -1], [0, -4.6], [6, -1], [12, 3], [20, 3.5]]],
    tip: 'Leaves in the ditch float away. Watch the goats.',
    look: { sky: ['#6fa6d6', '#b8d8ee', '#eef3e6'], fog: 0xd6e2da, hemi: [0xf4f0e0, 0x5a6a3a, 1.2], sun: [0xfff0d0, 2.3] },
    icon: 'farm', intro: 'A petting farm at the edge of town: a red barn, a duck pond, a ditch full of water… and goats that think your leaf pile is a buffet.' },
  { name: 'Zoo', pa: 17, pb: 11.5, n: 5, wob: 0.4, around: 'zoo', lawn: 'grass', border: 'lowrail', furn: 'picnic', centre: 'pond', flamingos: 1, train: 1, forklift: 1, trees: 6, pathCol: ['#d8c8a8', '#c8b898', '#e6d8bc', '#bfae8c'],
    pile: [10.5, 4], alt: [-10.5, 4], beds: [], binPref: [0, -8.5], start: [-3, 6],
    stalls: [[-12.5, -2.5], [12.5, -2.5]],
    paths: [[[-20.6, -5], [-12, -6], [-4, -4.6], [4, -4.6], [12, -6], [20.6, -5]], [[-4.5, 15], [-4.6, 8], [-4, -4.6]]],
    tip: 'Honk to stop the train. Monkeys go for both tarps.',
    look: { sky: ['#5f9fd6', '#b4d6ee', '#f0f0e0'], fog: 0xd8e4dc, hemi: [0xfff6e4, 0x5a6a3a, 1.2], sun: [0xfff2d8, 2.4] },
    icon: 'zoo', intro: 'The town zoo on a busy autumn day. Giraffes look over the hedge, the zoo train toots past… and somebody left the monkey house open.' },
  { name: 'Campsite', pa: 16, pb: 12, n: 2, wob: 1.4, around: 'forest', ring: 'none', lawn: 'grass', border: 'shrub', centre: 'none', trees: 5, furn: 'picnic', noLamps: 1, camp: { tents: 4, vans: 0 }, pathCol: ['#9a7a52', '#886a44', '#aa8a60', '#7c5e3a'],
    pile: [9, -5.5], alt: [-9, 5.5], beds: [], binPref: [-11, -6], start: [3, -8],
    water: { w: 1.5, pts: [[-17, -12], [-11, -7.5], [-5, -3.2], [0, -0.2], [5, 2.6], [11, 6.8], [17, 11.5]] }, bridge: [0, -0.2],
    logs: [[-5, -10, 0.3, 3.6], [12.5, 0, 1.3, 3.2], [-12.5, 1, 1.2, 3], [5.5, 9.5, 0.2, 3.4]],
    rocks: [[-13, -3], [13.5, -6], [-6, 9.5], [7, -10.5]],
    mush: [[-9, -10], [6, -8], [-13, 6], [11, 3], [-3, 6.5], [3, -4.5], [14, -2], [-7, -2]],
    paths: [[[1.5, 16], [1, 8], [0, -0.2], [-1, -8], [-1.5, -16]]],
    tip: 'Leaves in the creek float away. Watch for squirrels.',
    look: { sky: ['#5f8a6a', '#a8c8a0', '#dfe8d0'], fog: 0x9ab494, hemi: [0xe8f2d8, 0x2f3a22, 1.0], sun: [0xffe8c0, 1.8] },
    icon: 'tree', intro: 'A campsite in the woods, with a creek winding across the field. The first campers are arriving, and they want a field without leaves.' },
  { name: 'Cemetery', pa: 16, pb: 12, n: 3, wob: 0.8, around: 'forest', church: 1, night: 1, ring: 'none', lawn: 'grass', border: 'iron', furn: 'none', centre: 'statue', trees: 6, pathCol: ['#8a8478', '#787266', '#9a9488', '#7e786c'],
    pile: [9, -3], alt: [-9, 3], beds: [], binPref: [-9, -6], start: [-3, 6],
    tip: 'Gravestones block blown leaves: suck between the graves.',
    graves: [[-12, -6], [-9.5, -6.5], [-7, -6], [-12, -9], [-9.5, -9.2], [4, -6.5], [6.5, -6], [12.5, -7], [5, -9.3], [7.5, -9], [-5, 6.5], [-7.5, 7], [-13, 4], [-12.5, 7.5], [5, 7], [7.5, 6.5], [10, 7.5], [12.5, 4.5], [2.5, 9.5], [-2.5, 9.5]],
    pumpkins: [[6.2, -1], [11.8, -1.2], [-6.2, 1], [-11.8, 4.8], [2.2, 2.6], [-2.5, -2.6], [13, 1.5]],
    paths: [[[-19.1, -0.5], [-9, 0.4], [0, 0], [9, -0.4], [19.1, 0.3]], [[0.3, 15.1], [-0.3, 8], [0, 0], [0.4, -8], [-0.2, -15.1]]],
    look: { sky: ['#070b1c', '#151b3a', '#2a2546'], fog: 0x161a32, hemi: [0x6f7cc0, 0x141420, 0.6], sun: [0xa8bcff, 0.85] },
    icon: 'pumpkin', intro: 'The old cemetery on Halloween night. Pumpkins glow between the graves, your head torch is on… and you are not alone.' },
];
// six places, each with its own point: City Park, Market Square, Suburbs, Old Estate, Schoolyard, Cemetery
const KEEP = [0, 1, 2, 3, 5, 9];
const LOCS = KEEP.map(i => LOCS_ALL[i]);
// which location to build: set by the menu before it reloads the page
const LOC_KEY = 'leafstorm-go';
let LOCI = 0, BOOT_LVL = null, BOOT_PROG = null;
try {
  const h = new URLSearchParams(location.hash.slice(1));
  let go = null; try { go = JSON.parse(localStorage.getItem(LOC_KEY) || 'null'); } catch (e) { }
  if (h.has('loc')) go = { loc: +h.get('loc'), lvl: h.has('lvl') ? +h.get('lvl') : null };
  if (h.has('p')) try { BOOT_PROG = JSON.parse(atob(decodeURIComponent(h.get('p')))); } catch (e) { }
  if (go && LOCS[go.loc]) { LOCI = go.loc; BOOT_LVL = go.lvl; }
} catch (e) { }
const LOC = LOCS[LOCI];
// every location has its own shape: half-axes, how square it is (2 = oval, 8 = almost a rectangle) and how wobbly the edge is
const PA = LOC.pa, PB = LOC.pb, SHAPE_N = LOC.n, WOB = LOC.wob;
const PILE = { x: LOC.pile[0], z: LOC.pile[1], r: 2.8 };
let BLOW_R = 6.8, BLOW_COS = Math.cos(THREE.MathUtils.degToRad(31)), BLOW_F = 44;
let TURBO_R = 7.5, TURBO_COS = Math.cos(THREE.MathUtils.degToRad(36)), TURBO_F = 56;
let SUCK_R = 4.6, SUCK_COS = Math.cos(THREE.MathUtils.degToRad(46)), BAG_MAX = 40, SUCK_RATE = 15, HORN_CD = 1, HORN_MAX = 3, HORN_R = 10, TAP = 0.18, DAZE = 10, BIN_MULT = 1;
// upgrades bought with coins: base values, scaled by applyUpgrades()
const BASE = { BLOW_R, BLOW_F, TURBO_R, TURBO_F, SUCK_R };
let RIDE_CAP = 25, RIDE_RATE = 22, RIDE_SPEED = 8.5;   // the cart: much faster than walking (5), but a small tank
let SPEED_K = 1;
let suckBudget = 0, stealBudget = 0, suckTick = 0, buzzT = 0, pressT = -1, wasPress = false;
const buzz = ms => { if (isTouch && navigator.vibrate && performance.now() - buzzT > 70) { buzzT = performance.now(); try { navigator.vibrate(ms); } catch (e) {} } };
const bag = [];
const GROUND_Y = 0.12;
const INNER = { hx: PA + 2.8, hz: PB + 2.6, r: SHAPE_N <= 2 ? PB + 2.1 : Math.min(9, PB + 1) };   // inner sidewalk around the park
const ROAD_W = 9;                            // road ring width
const OUTER_W = 3;                         // outer sidewalk width
const isTouch = matchMedia('(pointer: coarse)').matches;
const PILE_HOME = { x: PILE.x, z: PILE.z }, PILE_ALT = { x: LOC.alt[0], z: LOC.alt[1] };
const BIN = { x: 0, z: 0, lid: null, marker: null, arrow: null }, BIN_R = 2.4;
const SEASONS = {
  autumn: { gravity: 2.6, drag: 1.6, flutter: 1.4, lift: 1, pileK: 0.0042, sky: ['#8fb3d1', '#f4cf98', '#f7e0b8'], fog: 0xf1d2a2, hemi: [0xffe8c8, 0x4b5a35, 1.15], sun: [0xffc68a, 2.3] },
};
let season = 'autumn', SEAS = SEASONS.autumn;
const seasonHooks = [];   // functions(season) that dress the scene when the season is applied
// weather per level of a world: level 1 calm sunshine, level 2 a breeze with gusts, the finale a storm under a grey sky (City Park, the tutorial world, stays calm)
const MOODS = { grey: { sky: ['#5f6e80', '#909ca8', '#bcc4c8'], fog: 0xaab2b6, hemi: [0xd8e0e8, 0x3a4038, 1.1], sun: [0xe8ecf0, 1.25] } };
let moodNow = null;
function applySeason(sn) { season = sn; const lv = typeof levelIdx === 'number' ? levelIdx : 0, m = LOC.night ? null : (lv >= 3 && lv % 3 === 2 ? 'grey' : null); moodNow = m; SEAS = Object.assign({}, SEASONS[sn], LOC.look || {}, m ? MOODS[m] : {}); for (const h of seasonHooks) h(sn); }
const applyMood = () => { const m = LOC.night ? null : (levelIdx >= 3 && levelIdx % 3 === 2 ? 'grey' : null); if (m !== moodNow) applySeason(season); };
// every level adds one new twist on top of the previous ones
const LEVELS0 = [
  { target: 70, start: 650, drop: 1, dog: 0, dogs: 1, gust: 0, joggers: 0, kids: 0, gold: 0, move: 0, horn: 0, suck: 0,
    a: ['First leaves', 'Blow the leaves onto your tarp: {blow}. Keep them coming for a combo: ×1.5, then ×2.'] },
  { target: 90, start: 700, drop: 1, dog: 0, dogs: 1, gust: 0, joggers: 0, kids: 0, gold: 0, move: 0, horn: 0, suck: 1, spread: 1,
    a: ['The suck bag', 'New: suck leaves into your bag ({suck}) and shoot them home ({aim}): over beds and from far away.'] },
  { target: 115, start: 750, drop: 1.1, dog: 0, dogs: 1, gust: 0, joggers: 0, kids: 0, gold: 0, move: 0, horn: 0, suck: 1, spread: 1, rival: 1,
    a: ['Hank next door', 'New: neighbour Hank. Get more leaves onto your tarp than he does to go on.'] },
  { target: 135, start: 800, drop: 1.2, dog: 0, dogs: 1, gust: 1, joggers: 0, kids: 0, gold: 0, move: 0, horn: 1, suck: 1, rival: 1,
    a: ['Head to head', 'Hank means it now. Beat him by 25% for ★★, by 50% for ★★★.'] },
  { target: 150, start: 800, drop: 1.2, dog: 1, dogs: 1, gust: 1, joggers: 1, kids: 0, gold: 0, move: 0, horn: 1, suck: 1, rival: 1,
    a: ['Bobby and the horn', 'New: Bobby digs in your pile, joggers kick it, and gusts tug at both piles. Honk ({horn}) to freeze them: 3 honks per round.'] },
  { target: 165, start: 850, drop: 1.2, dog: 1, dogs: 2, gust: 1, joggers: 1, kids: 1, gold: 0, move: 0, horn: 1, suck: 1, rival: 1, steal: 1,
    a: ['Kids at play', 'New: kids jump into piles. Blow or honk them away.'] },
  { target: 195, start: 850, drop: 1.6, dog: 2, dogs: 2, gust: 2, joggers: 2, kids: 1, gold: 1, move: 0, horn: 1, suck: 1, rival: 1, steal: 1,
    a: ['Golden leaves', 'New: a second dog and golden leaves worth 5.'] },
  { target: 225, start: 900, drop: 1.8, dog: 2, dogs: 3, gust: 2, joggers: 2, kids: 2, gold: 1, move: 1, horn: 1, suck: 1, rival: 1, steal: 1,
    a: ['Full house', 'Three dogs and two kids at once.'] },
  { target: 140, start: 850, drop: 1.2, dog: 1, dogs: 2, gust: 1, joggers: 0, kids: 0, gold: 0, move: 0, horn: 1, suck: 1, rival: 1,
    a: ['Dog walkers', 'Two dogs at once. Honk to freeze them.'] },
  { target: 120, start: 900, drop: 1.3, dog: 1, dogs: 2, gust: 0, joggers: 0, kids: 0, gold: 0, move: 0, horn: 1, suck: 1, rival: 1, steal: 1,
    a: ['The vacuum cart', 'New: a vacuum cart ({ride}). Much faster than walking, but the tank is small: tip it on your tarp often.'] },
  { target: 220, start: 850, drop: 2.4, dog: 2, dogs: 2, gust: 2, joggers: 1, kids: 1, gold: 1, move: 0, horn: 1, suck: 1, rival: 1, steal: 1, trash: 4,
    a: ['Leaf fall', 'A rain of leaves, a breeze, two dogs and a kid.'] },
  { target: 170, start: 950, drop: 1.5, dog: 2, dogs: 2, gust: 1, joggers: 1, kids: 2, gold: 1, move: 0, horn: 1, suck: 1, trash: 6, rival: 1, steal: 1,
    a: ['Big clean-up', 'Everything at once: Hank, dogs and kids.'] },
  { target: 185, start: 900, drop: 1.7, dog: 1, dogs: 2, gust: 2, joggers: 1, kids: 0, gold: 1, move: 0, horn: 1, suck: 1, trash: 5, rival: 1, steal: 1,
    a: ['Fairway', 'New: golden leaves, worth 5 each. Long open grass and water.'] },
  { target: 195, start: 950, drop: 1.6, dog: 2, dogs: 2, gust: 1, joggers: 1, kids: 1, gold: 1, move: 0, horn: 1, suck: 1, rival: 1, steal: 1,
    a: ['Club championship', 'Two dogs, a kid, and Hank wants the trophy.'] },
  { target: 245, start: 950, drop: 2.3, dog: 2, dogs: 3, gust: 2, joggers: 2, kids: 2, gold: 1, move: 1, horn: 1, suck: 1, trash: 6, rival: 1, steal: 1,
    a: ['The last hole', 'Everything at once, in a storm.'] },
  // schoolyard
  { target: 170, start: 850, drop: 1.3, dog: 1, dogs: 2, gust: 1, joggers: 0, kids: 4, recess: 1, gold: 0, move: 0, horn: 1, suck: 1, rival: 1,
    a: ['Recess', 'New: at the bell the class storms the yard and jumps in piles. Blow or honk them away.'] },
  { target: 180, start: 850, drop: 1.3, dog: 1, dogs: 2, gust: 1, joggers: 0, kids: 2, ball: 1, gold: 0, move: 0, horn: 1, suck: 1, rival: 1, steal: 1,
    a: ['Football match', 'New: a football. When it flies through a tarp, the leaves go everywhere.'] },
  { target: 205, start: 900, drop: 1.6, dog: 2, dogs: 2, gust: 1, joggers: 0, kids: 4, recess: 1, ball: 1.5, gold: 1, move: 0, horn: 1, suck: 1, trash: 5, rival: 1, steal: 1,
    a: ['Last bell', 'The last break: the whole class, the ball and Hank.'] },
  // petting farm
  { target: 170, start: 850, drop: 1.3, dog: 0, dogs: 1, gust: 1, joggers: 0, kids: 1, goats: 1, gold: 0, move: 0, horn: 1, suck: 1, rival: 1, steal: 1,
    a: ['Goats!', 'New: goats eat leaves off tarps. Blow or honk them away (+5).'] },
  { target: 185, start: 900, drop: 1.5, dog: 1, dogs: 1, gust: 1, joggers: 0, kids: 3, goats: 2, gold: 1, move: 0, horn: 1, suck: 1, trash: 5, rival: 1, steal: 1,
    a: ['Open day', 'Kids, a farm dog and two goats.'] },
  { target: 205, start: 950, drop: 1.8, dog: 2, dogs: 2, gust: 2, joggers: 0, kids: 2, goats: 3, gold: 1, move: 1, horn: 1, suck: 1, rival: 1, steal: 1,
    a: ['Goats on the loose', 'Three goats, two dogs and a storm.'] },
  // zoo
  { target: 170, start: 850, drop: 1.3, dog: 0, dogs: 0, gust: 1, joggers: 1, kids: 1, monkeys: 1, gold: 0, move: 0, horn: 1, suck: 1, rival: 1, steal: 1,
    a: ['Monkey business', 'New: monkeys throw piles around. Blow or honk them away (+5).'] },
  { target: 185, start: 900, drop: 1.5, dog: 0, dogs: 0, gust: 1, joggers: 1, kids: 3, monkeys: 2, gold: 1, move: 0, horn: 1, suck: 1, trash: 6, rival: 1, steal: 1,
    a: ['Feeding time', 'Kids everywhere and two monkeys on the loose.'] },
  { target: 205, start: 950, drop: 1.8, dog: 0, dogs: 0, gust: 2, joggers: 2, kids: 2, monkeys: 3, goats: 1, gold: 1, move: 1, horn: 1, suck: 1, rival: 1, steal: 1,
    a: ['The great escape', 'Three monkeys, two trains and a goat from the petting zoo.'] },
  // forest
  { target: 175, start: 900, drop: 1.6, dog: 1, dogs: 1, gust: 1, joggers: 0, kids: 0, squirrels: 2, gold: 0, move: 0, horn: 1, suck: 1, rival: 1, steal: 1,
    a: ['The creek', 'New: squirrels steal leaves. Blow or honk them away (+5).'] },
  { target: 195, start: 950, drop: 2.0, dog: 1, dogs: 1, gust: 1, joggers: 1, kids: 0, squirrels: 4, gold: 1, move: 0, horn: 1, suck: 1, rival: 1, steal: 1,
    a: ['Squirrel season', 'Four squirrels, a jogger and a rain of leaves.'] },
  { target: 215, start: 950, drop: 2.4, dog: 2, dogs: 2, gust: 2, joggers: 0, kids: 0, squirrels: 3, gold: 1, move: 1, horn: 1, suck: 1, rival: 1, steal: 1,
    a: ['Storm at the camp', 'Storm: gusts, a rain of leaves, squirrels and dogs.'] },
  // cemetery
  { target: 170, start: 850, drop: 1.3, dog: 1, dogs: 2, gust: 1, joggers: 0, kids: 0, ghosts: 1, gold: 0, move: 0, horn: 1, suck: 1, rival: 1, steal: 1,
    a: ['Midnight', 'New: ghosts scatter piles. Blow or honk them away (+5).'] },
  { target: 185, start: 900, drop: 1.4, dog: 1, dogs: 2, gust: 1, joggers: 0, kids: 3, ghosts: 2, gold: 1, move: 0, horn: 1, suck: 1, rival: 1, steal: 1,
    a: ['Trick or treat', 'Kids in costumes, two ghosts and golden leaves.'] },
  { target: 205, start: 900, drop: 1.6, dog: 2, dogs: 2, gust: 2, joggers: 0, kids: 2, ghosts: 3, gold: 1, move: 1, horn: 1, suck: 1, trash: 4, rival: 1, steal: 1,
    a: ['Witching hour', 'Three ghosts, dogs and kids. Win this and the whole town is clean.'] },
];
// three challenges per location (indices into LEVELS0)
const ORDER = [0, 1, 2, 3, 4, 8, 9, 5, 7, 6, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29];
const LEVELS_ALL = ORDER.map(i => LEVELS0[i]);
const LEVELS = KEEP.flatMap(l => [0, 1, 2].map(k => Object.assign(LEVELS_ALL[l * 3 + k], { oi: l * 3 + k })));   // oi: its place in the old 30-level run, so Hank keeps the same strength
// fewer, bigger leaves: about half of what it was, never more than about 850 in a round. No litter: one thing less to think about
LEVELS.forEach((L, i) => { if (i >= 3) L.gust = i % 3; L.move = 0; L.trash = 0; const k = Math.min(0.55, 850 / (L.start + 390 * L.drop)); L.start = Math.round(L.start * k); L.drop *= k; });   // swapping tarps mid-round confused everyone: gone   // calm, breeze, storm

const locOf = i => Math.floor(i / 3);
const KEY_HORN = () => isTouch ? 'quick tap, right thumb' : 'quick click or tap space', KEY_SUCK = () => isTouch ? 'the suck button' : 'E', KEY_BLOW = () => isTouch ? 'drag your right thumb' : 'hold the left mouse button';
const hasCart = () => levelIdx >= 6;   // the cart arrives in the Suburbs, where the lawns are long
const levelText = t => t.replace('{horn}', KEY_HORN()).replace('{suck}', KEY_SUCK()).replace('{blow}', KEY_BLOW()).replace('{ride}', isTouch ? 'tap "Hop in"' : 'F').replace('{bagmax}', BAG_MAX).replace('{aim}', isTouch ? 'drag from the suck button, let go' : 'right mouse, let go');
let levelIdx = 0, LV = LEVELS[0];
const r5 = v => Math.round(v / 5) * 5;
const vsHank = (L = LV) => !!L.rival;
// targets come from the leaves on offer: what lies there at the start plus what falls during the round.
// a strong round clears most of it with combos running. The first levels go easier while you learn.
const r10 = v => Math.round(v / 10) * 10;
const leavesOf = L => L.start + 390 * L.drop;
const easeOf = L => [0.6, 0.75, 0.9][LEVELS.indexOf(L)] || 1;
// how well Hank copes with each place (measured): water, roof edges and litter cost him leaves too
const HANK_LOC = [1, 1.12, 0.74, 1.19, 0.8, 0.7, 0.75, 0.8, 0.7, 0.8].filter((_, i) => KEEP.includes(i));
const hankGoal = (L = LV) => { const i = Math.max(0, LEVELS.indexOf(L)); return r10(leavesOf(L) * easeOf(L) * (0.51 + 0.005 * (L.oi ?? i)) * HANK_LOC[locOf(i)]); };   // Hank gets a little better every level   // Hank gets a little better every level
// how far Hank can push himself: a little more in every world, and more in a world's second level and finale
const hankPow = () => 1 + 0.035 * Math.max(0, locOf(LEVELS[levelIdx].oi) - 1) + [0, 0.06, 0.12][levelIdx % 3];
const goalOf = (L = LV) => starGoals(L)[L.rival ? 1 : 0];
// against Hank: one star for beating him, two and three for a big score on top
const starGoals = (L = LV) => { const a = leavesOf(L) * easeOf(L); return [vsHank(L) ? 0 : r10(a * 0.4), r10(a * 0.6), r10(a * 0.85)]; };   // without Hank: points (only the first level)
const MARGIN = [1, 1.25, 1.5];   // against Hank: ★ beat him, ★★ by 25%, ★★★ by 50%
function starsOf(sc, rv, L = LV) { if (vsHank(L)) { rv = Math.max(1, rv); return sc <= rv ? 0 : sc >= rv * MARGIN[2] ? 3 : sc >= rv * MARGIN[1] ? 2 : 1; } const sg = starGoals(L); return sc >= sg[2] ? 3 : sc >= sg[1] ? 2 : sc >= sg[0] ? 1 : 0; }
const goalLine = L => { const sg = starGoals(L); return vsHank(L) ? `<span class="need"><em>★</em>beat Hank</span><span class="need"><em>★★</em>+25%</span><span class="need"><em>★★★</em>+50%</span>` : `Goal ${fmt(sg[0])} · ★★ ${fmt(sg[1])} · ★★★ ${fmt(sg[2])}`; };
const fmt = v => String(v);

function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const srand = mulberry32(20261204);
const pick = arr => arr[(srand() * arr.length) | 0];
const damp = (k, dt) => 1 - Math.exp(-k * dt);
const wrapAng = a => Math.atan2(Math.sin(a), Math.cos(a));

