// Blend Lab rendering: turns the game state into the page. One function per
// screen; dynamic values are the game's own words and validated letters only.
import { MAX_ATTEMPTS, ROUNDS_PER_GAME, keyStatuses } from './state.js';
import { ratingFor } from './blend.js';

const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

function tileRow(word, marks, locked, isCurrent) {
  const tiles = word
    .split('')
    .map((ch, i) => {
      const cls = [
        'tile',
        marks ? `tile-${marks[i]}` : '',
        locked && locked[i] ? 'tile-locked' : '',
        isCurrent && !ch ? 'tile-empty' : '',
      ]
        .join(' ')
        .trim();
      return `<span class="${cls}">${ch ? ch.toUpperCase() : ''}</span>`;
    })
    .join('');
  return `<div class="tiles" role="row">${tiles}</div>`;
}

function keyboardHtml(statuses) {
  const rows = KEY_ROWS.map((row) => {
    const keys = row
      .split('')
      .map((ch) => {
        const status = statuses[ch] || '';
        return `<button type="button" class="key${status ? ` key-${status}` : ''}" data-action="key" data-letter="${ch}" aria-label="letter ${ch}">${ch.toUpperCase()}</button>`;
      })
      .join('');
    return `<div class="key-row">${keys}</div>`;
  }).join('');
  return `<div class="keyboard" role="group" aria-label="On-screen keyboard">${rows}
    <div class="key-row">
      <button type="button" class="key key-wide" data-action="enter">Enter</button>
      <button type="button" class="key key-wide" data-action="erase">⌫ Back</button>
    </div>
  </div>`;
}

function howtoHtml(game) {
  const inProgress = Boolean(game.round);
  return `
  <section class="panel howto">
    <p class="lab-mark" aria-hidden="true"><span class="flask"></span></p>
    <h1>Blend Lab</h1>
    <p class="tagline">Two words walk into a lab. One word walks out.</p>
    <p>A <strong>portmanteau</strong> is a word made by blending two words
    together — each parent gives up a piece of itself. <strong>Smoke</strong> +
    <strong>fog</strong> become <strong>smog</strong>. Your job: work out the
    blend before the lab runs out of tries.</p>
    <div class="example">
      <div class="example-words"><span>SMOKE</span><span class="plus">+</span><span>FOG</span><span class="plus">=</span><span class="answer">SMOG</span></div>
      <p class="example-note">The blend keeps the head of one word and the tail of the other.</p>
    </div>
    <h2>How to play</h2>
    <ul class="rules">
      <li><strong>8 blends</strong> per game, <strong>6 tries</strong> each.</li>
      <li>Type your guess and press <strong>Enter</strong>. Every letter is marked:
        <span class="swatch swatch-correct"></span> right letter, right place ·
        <span class="swatch swatch-present"></span> in the blend, wrong place ·
        <span class="swatch swatch-absent"></span> not in the blend.</li>
      <li>The <strong>first letter is given</strong>, and the tiles show the blend's length.</li>
      <li>Stuck? <strong>Hint</strong> reveals another letter for 10 points, twice a round.</li>
      <li>Solving fast pays more: 100 points on the first try, less with every try after.</li>
    </ul>
    <h2>Controls</h2>
    <p>Keyboard: type letters, <strong>Enter</strong> to guess, <strong>Backspace</strong> to erase.
    Or tap the on-screen keys and buttons with the mouse.</p>
    ${inProgress
      ? `<button type="button" class="btn btn-primary" data-action="back">Back to the game</button>
    <button type="button" class="btn" data-action="start">Restart from scratch</button>`
      : `<button type="button" class="btn btn-primary" data-action="start">Start blending</button>`}
  </section>`;
}

function playHtml(game) {
  const round = game.round;
  const blend = round.blend;
  const rows = round.guesses
    .map((g) => tileRow(g.word, g.marks, null, false))
    .join('');
  const current = round.done ? '' : tileRow(round.slots.map((s) => s ?? '').join(''), null, round.locked, true);
  const empties = Array.from({ length: MAX_ATTEMPTS - round.guesses.length - (round.done ? 0 : 1) }, () =>
    tileRow(' '.repeat(blend.blend.length), null, null, false),
  ).join('');
  const hintLabel = round.hintsUsed > 0 ? `Hint (${2 - round.hintsUsed} left)` : 'Hint (−10 pts)';
  const panel = round.done
    ? `<div class="round-panel">
        <h2>${round.solved ? 'Solved!' : 'Out of tries'}</h2>
        <p>${round.solved ? `The blend was <strong>${blend.blend.toUpperCase()}</strong> — +${round.points} points.` : `The blend was <strong>${blend.blend.toUpperCase()}</strong> — ${blend.a} + ${blend.b}.`}</p>
        <button type="button" class="btn btn-primary" data-action="next">${game.roundIndex + 1 >= ROUNDS_PER_GAME ? 'See my results' : 'Next blend'}</button>
      </div>`
    : '';
  return `
  <section class="panel play">
    <header class="topbar">
      <span class="brand">Blend Lab</span>
      <span class="stat">Blend ${game.roundIndex + 1}/${ROUNDS_PER_GAME}</span>
      <span class="stat">Score ${game.score}</span>
    </header>
    <div class="sources">
      <span class="source-word">${blend.a.toUpperCase()}</span>
      <span class="plus">+</span>
      <span class="source-word">${blend.b.toUpperCase()}</span>
      <span class="plus">=</span>
      <span class="question">?</span>
    </div>
    <p class="hint-line">The blend has ${blend.blend.length} letters and starts with “${blend.blend[0].toUpperCase()}”.</p>
    <div class="board" aria-label="Guesses">${rows}${current}${empties}</div>
    <p class="message" aria-live="polite">${game.message}</p>
    ${keyboardHtml(keyStatuses(game))}
    <div class="actions">
      <button type="button" class="btn" data-action="hint" ${round.done || round.hintsUsed >= 2 ? 'disabled' : ''}>${hintLabel}</button>
      <button type="button" class="btn" data-action="howto">How to play</button>
      <button type="button" class="btn" data-action="new">New game</button>
    </div>
    ${panel}
  </section>`;
}

function endHtml(game) {
  return `
  <section class="panel end">
    <p class="lab-mark" aria-hidden="true"><span class="flask"></span></p>
    <h1>Lab results</h1>
    <p class="tagline">${ratingFor(game.score)}</p>
    <div class="results">
      <div class="result"><span class="result-num">${game.score}</span><span class="result-label">points of 800</span></div>
      <div class="result"><span class="result-num">${game.solvedCount}/${ROUNDS_PER_GAME}</span><span class="result-label">blends solved</span></div>
    </div>
    <p>Every blend in this game was a real portmanteau — two words fused into
    one. Play again for a fresh set of eight.</p>
    <button type="button" class="btn btn-primary" data-action="again">Play again</button>
    <button type="button" class="btn" data-action="howto">How to play</button>
  </section>`;
}

export function render(game, root) {
  if (game.screen === 'howto') root.innerHTML = howtoHtml(game);
  else if (game.screen === 'play') root.innerHTML = playHtml(game);
  else root.innerHTML = endHtml(game);
}
