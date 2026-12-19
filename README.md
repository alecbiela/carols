# Carols

A sing-along Christmas carol viewer for phones and tablets. It's plain HTML, CSS and JavaScript with no build step: what's in `public/` is exactly what gets deployed.

| File | What it is |
| --- | --- |
| `public/songs.json` | The carols |
| `public/index.html`, `public/style.css`, `public/app.js` | The app |
| `public/sw.js` | Saves the app on each device so it works without a signal |
| `public/vendor/` | Bootstrap CSS, Bootstrap Icons and the fonts |

## Editing the lyrics

Edit `public/songs.json`.

- **The lyrics must match the printed copies word for word**, even where they differ from versions found online. Don't correct anything without checking the print.
- Songs must be in order, with `id` counting up from 1 and no gaps. The app uses it to find each song.
- Lyrics are HTML: `<p>` for each verse, `<br/>` for a line break.

## Running and deploying

Needs Node 22.19 or newer. Run `npm install` once, then:

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the app locally |
| `npm run preview` | Deploys to a preview URL |
| `npm run deploy` | Deploys the branch you're on to Cloudflare Pages (`main` is the live site) |

## Offline support

After one visit with a good signal, the app works offline. Changes to the app or lyrics reach devices the next time they load it with a decent connection.

If you change anything in `public/vendor/`, also bump the version in `CACHE` in `public/sw.js` (`carols-v1` to `carols-v2`), or devices will keep the old files. If you add or rename a file, update the lists at the top of `sw.js` too.

## License

Apache 2.0 License. See LICENSE at project root for more information.

The files in `public/vendor/` have their own licenses: MIT for Bootstrap and Bootstrap Icons, and the SIL Open Font License for EB Garamond and Mate SC.
