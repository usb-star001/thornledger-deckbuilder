# gloamledger

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/usb-star001/thornledger-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/usb-star001/thornledger-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**▶ [Play Gloamledger in your browser](https://usb-star001.github.io/thornledger-deckbuilder/)**

[![Gloamledger combat — a dense mid-fight against three foes](screenshots/1-combat.jpg)](https://usb-star001.github.io/thornledger-deckbuilder/)

Gloamledger is a roguelike deckbuilder set in a drowned abbey of bells. You are the Tollkeeper: draft cards, read enemy intents before they land, stack Poison, Burn, Block and Strength — and climb three flooded acts to silence The Gloamledger Itself.

## What's inside

- **72 cards** — attacks, skills and powers across starter, common, uncommon and rare rarities, every one upgradeable
- **27 foes** — 24 across 3 acts (6 elites) plus 3 bosses, each with a readable intent cycle
- **18 relics** with real combat hooks, **6 potions**, **10 choice-driven events**
- **8 status effects** — Poison, Burn, Weak, Vulnerable, Frail, Strength, Dexterity, Thorns, Regeneration
- **Branching map** per act: fights, elites, shops, rest sites (heal or upgrade), events, treasure, and a boss that ends the act
- Full run loop: card drafting, gold economy, shops with card removal, victory and defeat screens with run stats
- A **Codex** listing every card, foe and relic; tutorial overlay; keyboard shortcuts (1–9, E, D); synthesized WebAudio sound effects; localStorage save/continue and lifetime meta stats
- All art is inline SVG drawn by the game's own code — no image files, no network requests, runs offline

## How to play

1. Click **New Run** — you drop straight into your first fight.
2. Play cards with your 3 Energy (keys 1–9 or click). Click an Attack, then click a foe to strike it.
3. Watch the **intent badge** above each foe: it shows exactly what it will do next turn. Block, kill, or brace accordingly.
4. Win fights to draft 1 of 3 cards, earn gold, and pick relics after elites and bosses.
5. Choose your road on the map. Clear all **3 acts** and silence the final boss to win the run. Death ends the run — the bells ring on.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` in any desktop browser — it plays from static files with no build step.

Hand the entry in (writes `out/dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
