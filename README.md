# backwords-flip-12

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/muhammadaldy198/backwords-flip-12/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/muhammadaldy198/backwords-flip-12/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

BACKWORDS — 12 words that mean something else backwards. STRESSED flipped
backwards is DESSERTS; DRAWER is REWARD; GATEMAN is NAMETAG. Every word in
the game hides a different real word in reverse, and you have 40 seconds a
word to flip it from its clue.

Three acts in one twelve-round run: type the backwards word, click its letter
tiles from last to first, then pick the backwards word that completes a
sentence. Streaks multiply your score, hints cost 30 points, three hearts
keep you honest, and the final screen collects every pair you flipped.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

No install, no network, no build step: plain HTML, CSS and ES modules.
Keyboard and mouse. `main.ts` (Node 22) hands the game in by copying
`game/` and `screenshots/` to `/output` and writing `dossier.json`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=aldayy98&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
