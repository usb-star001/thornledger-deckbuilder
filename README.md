# THORNLEDGER — Descent of the Pale Vault

![competition](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)
![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/usb-star001/thornledger-deckbuilder/rank.svg)
![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/usb-star001/thornledger-deckbuilder/reward.svg)
[**▶ Play Thornledger in your browser**](https://usb-star001.github.io/thornledger-deckbuilder/)

[![Thornledger combat](screenshots/01-combat.jpg)](https://usb-star001.github.io/thornledger-deckbuilder/)

Entered in [Make the best roguelike deckbuilder game](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600) on make.fun.

A roguelike deckbuilder. You play a debt-collector knight who descends a thorn-choked vault to collect the Pale King's unpaid tithe. Build a deck room by room, read enemy intents before they act, and beat the boss at the top of each act.

## What is in the game

- 48 distinct cards: 20 Attacks, 20 Skills, and 8 Powers. Rarities: 9 common, 18 uncommon, 12 rare, 6 epic, 3 legendary. Every card has an upgraded version. Energy costs run from 0 to 3.
- 14 normal enemies, 4 elites, and 3 bosses, one boss per act. Bosses switch to a second move set below half HP.
- 18 relics with effects on combat start, card play, kills, gold, shop prices, energy, draw, and healing.
- 6 events with choices that trade gold, HP, cards, upgrades, and relics.
- 6 status effects: Poison, Weak, Vulnerable, Strength, Frail, and Regen.
- 3 acts. Each act is a branching map of 12 rows: fights, elites, shops, rest sites, events, treasure, and a boss at the end.
- A starting deck of 10 cards, draw, discard, and exhaust piles, a hand limit of 10, and a reshuffle when the draw pile empties.
- Combat with 3 Energy per turn, 5 cards drawn, Block that fades at the start of your turn, and enemy intents shown before enemies act.
- Card rewards of 1 card picked from 3, or skipped. Shops sell cards and one relic and remove cards at a rising price. Rest sites heal 30% of max HP or upgrade one card.
- A title screen, map, combat, reward, shop, rest, event, and treasure screens, plus victory and defeat screens with run stats: floor reached, cards played, damage dealt, enemies slain, and gold earned.
- The run saves in the browser after every action, so a refresh resumes it. A seed can be typed on the title screen, or passed in the page address, for a repeatable run.
- Procedural sound effects and a quiet music loop, made with WebAudio. No audio files.
- Mouse and touch play, plus keys: 1-9 select cards, Space or Enter ends the turn, Esc closes panels, M mutes.

## How to play

Start a run and pick a gold-ringed room on the map. In combat, click a card to play it. Cards that target one enemy ask you to click the enemy next. Watch the intent chips and the incoming attack total, and spend Block before the hits land. End the turn when your Energy is spent or your hand is done. After a fight, take a card or skip it. Thin the deck at shops, upgrade at rest sites, and take elites when your HP can pay for their relics. Beat the Act III boss, the Pale King, Unpaid, to win.

## How balance was tested

The combat and run engines run without a browser, so balance was tested by scripted simulation in Node. Two policies played 200 seeded full runs each. A greedy policy (lethal first, then damage, Block when the incoming intent is high, Powers early, best-value rewards, heal below half HP at rest sites, upgrade otherwise) won 65 of 200 runs, a 32.5% win rate. A random policy won 0 of 200 runs. No run soft-locked: ending the turn is always legal, Energy never went negative, and every combat ended. The greedy policy is a simple script, not a strong human player, so treat 32.5% as a floor for careful play rather than a promise.

## How to run

Play it in a browser from the game folder:

```text
node serve.ts
```

Then open the local address it prints. To build the entry output and dossier:

```text
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

The game is plain files under `game/` with no build step and no network requests. Card, enemy, and relic data tables drive one combat engine. The source is split by job: data tables, combat engine, run engine, rendering, map, audio, save, and the game shell.

## Limits

Enemy art is drawn with inline SVG shapes, so foes share a family look with different colors and marks. Balance numbers come from the simulation described above, not from human playtesting. The music is a short oscillator loop.
