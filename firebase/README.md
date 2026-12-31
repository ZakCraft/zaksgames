# Player accounts for Zak's Games

All the games share one Firebase project, `zaks-games`, and one player login.

| What | Where |
| --- | --- |
| Project settings (public on purpose) | `/account/config.js` |
| Logging in, secret codes, deleting an account | `/account/account.js` |
| The login window for small games | `/account/panel.js` and `/account/panel.css` |
| Saving best scores and badges for small games | `/account/save.js` |
| Who can read and write what | `/firebase/firestore.rules` |
| Cubeworks' worlds, badges and screens | `/cubeworks/js/` |

## Changing the rules

The live rules are **not** updated by pushing to GitHub. After changing `firestore.rules`, copy the whole file into
Firebase console > Firestore Database > Rules, and press **Publish**.

## What is saved

- `players/{uid}`: explorer name (three numbers that pick words from a list) and the day the account was made
- `recovery/{player name}`: a locked box that only the player's secret code can open
- `games/lavasurvival/players/{uid}` and `games/stormchaser/players/{uid}`: one small save with best scores and badges
- `games/cubeworks/players/{uid}`: badges, quests and stars, with up to five `worlds` inside
- `games/cubeworks/board/{uid}`: Top Explorers, only for players who join
- `games/cubeworks/shares/{code}`: copies of worlds that players chose to share

No emails, real names, ages or photos. A player's name becomes `name@players.zaksgames.com` because Firebase wants an email,
but no mail is ever sent. If a player loses both their password and their secret code, nobody can open the account.

## Adding another game

For a small game with scores and badges, copy how Lava Survival uses `ZaksSave` and `ZaksPanel`:

1. Load `config.js`, `account.js`, `save.js`, `panel.js` and `panel.css` from `/account/`. The top of `save.js` and `panel.js` explain the options.
2. Add the game's name to `small()` in `firestore.rules`, and to `SMALL` in `account.js` so deleting an account deletes it too.
3. Publish the new rules **before** the game goes live.

A game with bigger saves can use `ZaksAccount` directly, like Cubeworks. It needs its own rules under `games/{your game}/...`,
and its own clean-up in `cleaners` in `account.js`.

Games on `zaksgames.com/...` share the login automatically. Games on their own address (like `blockminer.zaksgames.com`)
use the same name and password, but players log in there separately.

## Testing

Needs Node and Java 21. `npm install`, then `npm test` checks the rules. To play against a pretend Firebase, run
`npx firebase emulators:start --project demo-zaksgames` here, serve the site on `localhost`, and open `/cubeworks/?emulator`.
