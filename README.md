# Blend Lab — the portmanteau word game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/xync911/blend-lab/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/xync911/blend-lab/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Two words walk into a lab. One word walks out.

Blend Lab is a small, complete browser word game about **portmanteaus**:
words made by fusing two words together, like *smoke* + *fog* = **smog**.
Each round shows two parent words and asks you to work out their blend.

## How to play

- One game is **8 blends**, with **6 tries** for each blend.
- Type your guess (keyboard, or tap the on-screen keys) and press **Enter**.
  Every letter is marked after each guess:
  - **Green** — right letter, right place.
  - **Amber** — the letter is in the blend, but in another place.
  - **Grey** — the letter is not in the blend.
- The **first letter is given**, and the tiles show how long the blend is.
- Stuck? **Hint** reveals another letter for 10 points, up to twice a round.
- Solving fast pays more: 100 points on the first try, 85 on the second,
  then 70, 55, 40, 25. A solved round never pays less than 5 points.
- The end screen shows your total score out of 800 and how many of the
  eight blends you solved.

## Controls

- **Type letters** on your keyboard, **Enter** to guess, **Backspace** to erase.
- Or use the mouse: on-screen letter keys, **Enter** and **Back** buttons,
  plus **Hint**, **How to play**, and **New game** buttons.
- The game runs entirely offline from static files — no install, no network.

## Running it

Serve the `game/` folder with any static server and open `index.html`:

```sh
cd game && python3 -m http.server 8080
```

Then open http://localhost:8080 in a desktop browser.

## Layout

- `game/index.html` — the page shell.
- `game/src/words.js` — the word list: 70 real portmanteaus and the picker.
- `game/src/blend.js` — guess feedback, scoring, and end-screen titles.
- `game/src/state.js` — the game state and its transitions.
- `game/src/render.js` — the how-to, play, and end screens.
- `game/src/input.js` — keyboard and button handling.
- `game/src/main.js` — bootstrap.
- `game/src/style.css` — all styling.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json`.
- `screenshots/` — three real renders of the game: the how-to screen, a
  round in progress, and the end screen.

MIT licensed. Built for the make.fun bounty "Build a Word Game People Want
to Play".
