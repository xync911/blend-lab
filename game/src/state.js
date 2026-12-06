// Blend Lab game state: one plain object plus the transitions that move it.
// Nothing in here touches the DOM; render.js reads this state, input.js
// calls these transitions.
import { evaluateGuess, feedbackLine, HINT_COST, pointsFor } from './blend.js';

export const MAX_ATTEMPTS = 6;
export const ROUNDS_PER_GAME = 8;
export const MAX_HINTS_PER_ROUND = 2;

export function createGame(blends) {
  return {
    blends,
    roundIndex: 0,
    score: 0,
    solvedCount: 0,
    screen: 'howto', // 'howto' | 'play' | 'end'
    returnTo: 'play', // where the How to Play button returns to
    round: null,
    message: '',
    results: [], // one entry per finished round: { blend, a, b, solved, points, attempts }
  };
}

// Opens the current round: the first letter of the blend is given and locked,
// the rest of the tiles start empty.
export function startRound(game) {
  const blend = game.blends[game.roundIndex];
  const slots = new Array(blend.blend.length).fill(null);
  const locked = new Array(blend.blend.length).fill(false);
  slots[0] = blend.blend[0];
  locked[0] = true;
  game.round = {
    blend,
    guesses: [], // { word, marks }
    slots,
    locked,
    hintsUsed: 0,
    done: false,
    solved: false,
    points: 0,
  };
  game.screen = 'play';
  game.message = `Blend ${game.roundIndex + 1} of ${game.blends.length}: combine the two words into one.`;
}

// Types one letter into the leftmost empty, unlocked tile.
export function typeLetter(game, ch) {
  const round = game.round;
  if (!round || round.done) return false;
  const i = round.slots.findIndex((s, idx) => s === null && !round.locked[idx]);
  if (i === -1) return false;
  round.slots[i] = ch;
  return true;
}

// Clears the rightmost filled, unlocked tile.
export function eraseLetter(game) {
  const round = game.round;
  if (!round || round.done) return false;
  for (let i = round.slots.length - 1; i >= 0; i--) {
    if (round.slots[i] !== null && !round.locked[i]) {
      round.slots[i] = null;
      return true;
    }
  }
  return false;
}

// Submits the tiles as a guess. Returns a small report, or null when the
// round is already over.
export function submitGuess(game) {
  const round = game.round;
  if (!round || round.done) return null;
  if (round.slots.some((s) => s === null)) {
    game.message = 'Fill every tile first.';
    return { ok: false, message: game.message };
  }
  const word = round.slots.join('');
  if (round.guesses.some((g) => g.word === word)) {
    game.message = `You already tried ${word.toUpperCase()} — try a different blend.`;
    // Clear the unlocked tiles so a fresh guess can be typed right away.
    round.slots = round.slots.map((s, i) => (round.locked[i] ? s : null));
    return { ok: false, message: game.message };
  }
  const marks = evaluateGuess(round.blend.blend, word);
  round.guesses.push({ word, marks });
  const correct = marks.filter((m) => m === 'correct').length;
  const present = marks.filter((m) => m === 'present').length;

  if (correct === round.blend.blend.length) {
    round.done = true;
    round.solved = true;
    const attempt = round.guesses.length;
    // Hints were already paid when they were used, so the solve pays the
    // plain per-attempt points.
    round.points = pointsFor(attempt, 0);
    game.score += round.points;
    game.solvedCount++;
    game.results.push({
      blend: round.blend.blend,
      a: round.blend.a,
      b: round.blend.b,
      solved: true,
      points: round.points,
      hints: round.hintsUsed,
      attempts: attempt,
    });
    game.message = `Solved in ${attempt} ${attempt === 1 ? 'try' : 'tries'} — +${round.points} points.`;
    return { ok: true, solved: true, marks, points: round.points };
  }
  if (round.guesses.length >= MAX_ATTEMPTS) {
    round.done = true;
    round.solved = false;
    round.points = 0;
    game.results.push({
      blend: round.blend.blend,
      a: round.blend.a,
      b: round.blend.b,
      solved: false,
      points: 0,
      hints: round.hintsUsed,
      attempts: round.guesses.length,
    });
    game.message = `Out of tries — the blend was ${round.blend.blend.toUpperCase()}.`;
    return { ok: true, solved: false, marks };
  }
  // Next attempt: keep the locked (given or hinted) letters, clear the rest.
  round.slots = round.slots.map((s, i) => (round.locked[i] ? s : null));
  game.message = feedbackLine(correct, present, MAX_ATTEMPTS - round.guesses.length);
  return { ok: true, solved: false, marks };
}

// Reveals the next unrevealed letter of the blend. Each hint costs
// HINT_COST points, taken from the score the moment the hint is used, so the
// player sees the cost immediately; up to two hints a round.
export function useHint(game) {
  const round = game.round;
  if (!round || round.done) return { ok: false, message: 'No round is running.' };
  if (round.hintsUsed >= MAX_HINTS_PER_ROUND) {
    return { ok: false, message: 'No hints left this round.' };
  }
  const i = round.slots.findIndex((s, idx) => s === null && !round.locked[idx]);
  if (i === -1) return { ok: false, message: 'Nothing left to reveal.' };
  round.slots[i] = round.blend.blend[i];
  round.locked[i] = true;
  round.hintsUsed++;
  game.score -= HINT_COST;
  game.message = `Hint: position ${i + 1} is "${round.blend.blend[i].toUpperCase()}". −${HINT_COST} points — score is now ${game.score}.`;
  return { ok: true, letter: round.blend.blend[i], position: i };
}

// Moves on after a finished round. Returns false when the game is over.
export function advance(game) {
  if (game.roundIndex + 1 >= game.blends.length) {
    game.screen = 'end';
    return false;
  }
  game.roundIndex++;
  startRound(game);
  return true;
}

// Best mark each letter has earned across all guesses, for key colouring:
// correct beats present beats absent.
export function keyStatuses(game) {
  const best = {};
  const rank = { absent: 1, present: 2, correct: 3 };
  const round = game.round;
  if (round) {
    for (const guess of round.guesses) {
      guess.word.split('').forEach((ch, i) => {
        const mark = guess.marks[i];
        if (!best[ch] || rank[mark] > rank[best[ch]]) best[ch] = mark;
      });
    }
  }
  return best;
}
