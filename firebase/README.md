# Player accounts for Zak's Games

All the games share one Firebase project, `zaks-games`, and one player login.

| What | Where |
| --- | --- |
| Project settings (public on purpose) | `/account/config.js` |
| Logging in, secret codes, deleting an account | `/account/account.js` |
| Who can read and write what | `/firebase/firestore.rules` |
| Cubeworks' worlds, badges and screens | `/cubeworks/js/` |

## Changing the rules

The live rules are **not** updated by pushing to GitHub. After changing `firestore.rules`, copy the whole file into
Firebase console > Firestore Database > Rules, and press **Publish**.

## What is saved

- `players/{uid}`: explorer name (three numbers that pick words from a list) and the day the account was made
- `recovery/{player name}`: a locked box that only the player's secret code can open
- `games/cubeworks/players/{uid}`: badges, quests and stars, with up to five `worlds` inside
- `games/cubeworks/board/{uid}`: Top Explorers, only for players who join
- `games/cubeworks/shares/{code}`: copies of worlds that players chose to share

No emails, real names, ages or photos. A player's name becomes `name@players.zaksgames.com` because Firebase wants an email,
but no mail is ever sent. If a player loses both their password and their secret code, nobody can open the account.

## Adding another game

1. Load `/account/config.js` and `/account/account.js`, then use `ZaksAccount.logIn`, `signUp`, `user`, `db` and `F`.
   Games on `zaksgames.com/...` share the login automatically. Games on their own address (like `blockminer.zaksgames.com`)
   use the same name and password, but players log in there separately.
2. Save under `games/{your game}/...` and add rules for it.
3. Add the game's clean-up to `cleaners` in `account.js`, so deleting an account deletes everything.

## Testing

Needs Node and Java 21. `npm install`, then `npm test` checks the rules. To play against a pretend Firebase, run
`npx firebase emulators:start --project demo-zaksgames` here, serve the site on `localhost`, and open `/cubeworks/?emulator`.
