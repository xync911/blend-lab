// Blend Lab input: keyboard typing plus every clickable button. Clicks are
// handled by delegation on data-action attributes; keys are handled on the
// document. After each action the page is re-rendered.
import {
  advance,
  createGame,
  eraseLetter,
  startRound,
  submitGuess,
  typeLetter,
  useHint,
  ROUNDS_PER_GAME,
} from './state.js';
import { pickBlends } from './words.js';

function freshGame(seed) {
  return createGame(pickBlends(ROUNDS_PER_GAME, seed));
}

function handleAction(action, target, game, rerender, seed) {
  switch (action) {
    case 'start':
      game.roundIndex = 0;
      game.score = 0;
      game.solvedCount = 0;
      game.results = [];
      startRound(game);
      break;
    case 'again':
    case 'new': {
      const next = freshGame(seed);
      game.blends = next.blends;
      game.roundIndex = 0;
      game.score = 0;
      game.solvedCount = 0;
      game.results = [];
      startRound(game);
      break;
    }
    case 'howto':
      game.returnTo = game.screen;
      game.screen = 'howto';
      break;
    case 'back':
      game.screen = game.returnTo;
      break;
    case 'hint':
      useHint(game);
      break;
    case 'next':
      advance(game);
      break;
    case 'key':
      typeLetter(game, target.dataset.letter);
      break;
    case 'enter':
      submitGuess(game);
      break;
    case 'erase':
      eraseLetter(game);
      break;
    default:
      break;
  }
  rerender();
}

function handleKey(rawKey, game, rerender, seed) {
  const key = rawKey.toLowerCase();
  if (game.screen === 'howto') {
    // Enter resumes a game in progress, or starts one when there is none.
    if (key === 'enter' || key === ' ') {
      handleAction(game.round ? 'back' : 'start', {}, game, rerender, seed);
    }
    return;
  }
  if (game.screen === 'end') {
    if (key === 'enter') handleAction('again', {}, game, rerender, seed);
    return;
  }
  const round = game.round;
  if (!round) return;
  if (round.done) {
    if (key === 'enter') handleAction('next', {}, game, rerender, seed);
    return;
  }
  if (key === 'enter') submitGuess(game);
  else if (key === 'backspace') eraseLetter(game);
  else if (/^[a-z]$/.test(key)) typeLetter(game, key);
  else return;
  rerender();
}

export function attachInput(root, game, rerender, seed) {
  root.addEventListener('click', (event) => {
    const target = event.target.closest('[data-action]');
    if (!target) return;
    handleAction(target.dataset.action, target, game, rerender, seed);
  });
  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    handleKey(event.key, game, rerender, seed);
  });
}
