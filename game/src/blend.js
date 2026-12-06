// Blend Lab scoring and guess feedback: pure functions, no DOM here.

// Points for solving on the 1st through 6th attempt.
export const POINTS_BY_ATTEMPT = [100, 85, 70, 55, 40, 25];
export const HINT_COST = 10;

// Marks every letter of a guess against the answer, Wordle-style, with a
// two-pass count so repeated letters are never double-counted:
// 'correct' = right letter in the right place, 'present' = letter is in the
// answer but in another place, 'absent' = letter is not in the answer.
export function evaluateGuess(answer, guess) {
  const marks = new Array(answer.length).fill('absent');
  const left = {};
  for (let i = 0; i < answer.length; i++) {
    if (guess[i] === answer[i]) marks[i] = 'correct';
    else left[answer[i]] = (left[answer[i]] || 0) + 1;
  }
  for (let i = 0; i < answer.length; i++) {
    if (marks[i] === 'correct') continue;
    const ch = guess[i];
    if (left[ch] > 0) {
      marks[i] = 'present';
      left[ch]--;
    }
  }
  return marks;
}

// Points for a solved round: fewer attempts pay more, each hint used costs
// HINT_COST points, and a solve always pays at least 5.
export function pointsFor(attempt, hintsUsed) {
  const base = POINTS_BY_ATTEMPT[attempt - 1] ?? 0;
  return Math.max(5, base - HINT_COST * hintsUsed);
}

// One readable line of feedback after a wrong guess: what the colours told
// the player, how many tries are left, and what to do next.
export function feedbackLine(correct, present, triesLeft) {
  const left = `${triesLeft} ${triesLeft === 1 ? 'try' : 'tries'} left`;
  if (correct === 0 && present === 0) {
    return `No letters match — try a fresh angle. ${left}.`;
  }
  const parts = [];
  if (correct > 0) parts.push(`${correct} in the right place`);
  if (present > 0) parts.push(`${present} in the blend, wrong place`);
  return `${parts.join(' · ')}. ${left} — keep the green letters, move the amber ones.`;
}

// Title for the end screen, by final score out of 800.
export function ratingFor(score) {
  if (score >= 800) return 'Flawless Fuser — a perfect lab!';
  if (score >= 650) return 'Blend Master';
  if (score >= 450) return 'Word Wizard';
  if (score >= 250) return 'Apprentice Alchemist';
  return 'Curious Chemist — the lab is still open.';
}
