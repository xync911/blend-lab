// Blend Lab bootstrap: deals eight blends, shows the how-to screen first,
// and wires keyboard plus buttons. A `?seed=` query value deals the same
// blends every time, which keeps screenshots reproducible.
import { createGame } from './state.js';
import { ROUNDS_PER_GAME } from './state.js';
import { pickBlends } from './words.js';
import { render } from './render.js';
import { attachInput } from './input.js';

const params = new URLSearchParams(location.search);
const seedText = params.get('seed');
const seed = seedText === null || seedText === '' ? null : Number(seedText);

const root = document.getElementById('app');
const game = createGame(pickBlends(ROUNDS_PER_GAME, Number.isFinite(seed) ? seed : null));
render(game, root);
attachInput(root, game, () => render(game, root), Number.isFinite(seed) ? seed : null);

// A read-only handle for automated checks to observe the game state.
window.blendLab = { game };
