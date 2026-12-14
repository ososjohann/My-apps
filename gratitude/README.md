# Gratitude Journal

A cozy, single-user PWA for a nightly gratitude entry, made for a bedside phone:
one prompt, one longer entry on a torn slip of kraft paper, then a "Saved. Sleep well." screen.
Syncs between phones (e.g. iPhone + Android) with end-to-end encryption.

Design: "paper goods". Torn-edged paper slips with ruled lines, a gift-tag save button,
a book-index theme list with dotted leaders, stitched dashed dividers, and one set of
line drawings for theme icons. No tab bar: Tonight is the home screen, with "Look back"
and a gear in the corner.

## How it works

- **15 themes in a shuffled cycle.** Each day shows the next theme. After all 15, they're
  reshuffled; the theme that ended a round never opens the next one, so you never get the
  same theme two days running. The theme only moves on when you save a themed entry.
- **8–10 prompts per theme** (138 in `prompts.js`), not repeated until all of a theme's
  prompts have been used. Each theme mixes **specific** prompts (a concrete hook: a moment,
  a sense, an object) and **broad** ones (open reflection), at least 4 of each. In `prompts.js`
  each prompt is written `S('home-03', '…')` or `B('home-07', '…')`; tests check the balance
  and that no opener ("Which…", "Describe…") or filler word ("lately") takes over.
- **Permanent prompt ids** (`home-03`): marks, "already used" records and once-only rests point
  to the id, so prompts can be reworded, reordered or deleted safely. Never reuse an id for a
  different question; a new prompt gets the next free number.
- **Once-only prompts**: prompts whose answer rarely changes ("Who saw something in you…")
  carry `ONCE`. After you answer one, it rests for a year.
- **Prompt notes**: two checkboxes at the foot of each slip, **Good prompt** and
  **Don't show again** (retires it). Both sync between phones. Settings → Prompts lists them;
  retired prompts can be brought back. The text export ends with both lists.
- **Write about anything instead**: a free write; tonight's theme waits for next time.
- **Date rule**: before 5am counts as the previous day (like the mood app).
- **Look back**: a gratitude jar ("draw one" random past entry) and browse by theme.
  Tap any entry to read, edit or delete it.
- **Export**: readable Markdown, and a JSON backup that can be imported back (merged, never overwritten).
  On phones the files open the share sheet (save to Files / Drive / email).
- Drafts are saved as you type, so closing the app doesn't lose anything.
- **Saving**: the slip folds in half and drops into the jar; the candle lights. **Drawing**: the
  jar wobbles and a note unfolds. Both respect the phone's "reduce motion" setting.
- **Paper sounds** (Settings → Sound, on by default, per phone): a rustle, a crease and a soft
  landing when saving; notes shuffling against glass and an unfolding when drawing. Made live
  with the Web Audio API, no audio files. On iPhone they follow the silent switch.

## Sync between phones

1. Phone 1 → gear → **Start syncing** → it shows a 20-character sync code.
2. Phone 2 → gear → **Enter a code from your other phone** → type it in.

The code never leaves the phones. From it each phone derives:
- a storage id (SHA-256 hash), the only thing the server sees, and
- an AES-GCM encryption key (PBKDF2), so the server stores only encrypted text.

Each phone keeps a full local copy and works offline. If sync has been failing for more than
a day, a small dot appears on the gear; otherwise nothing is shown. On open, on return to the app,
when coming back online, and after each change, it downloads the encrypted copy, merges it
(newest edit wins per entry; deletions sync too), and uploads the result. Uploads are
conditional on the version last read (ETag), so two phones saving at once can't overwrite
each other: the second one re-reads, merges, and retries.

Lose the code = lose access to the cloud copy (each phone still has its entries, and
"Show code" in Settings shows it again on a synced phone). Keep a JSON export now and then.

## Deploy to Netlify

This needs to be its **own Netlify site** (separate from the mood app), because it has a function.

1. In Netlify: **Add new site → Import an existing project →** this repo.
2. Set **Base directory** to `gratitude`. Leave the build command empty; publish directory `.`
   (both already set in `gratitude/netlify.toml`).
3. Deploy. Netlify installs `@netlify/blobs` from `package.json` and bundles
   `netlify/functions/sync.mjs`, served at `/api/sync`. Netlify Blobs needs no extra setup.
4. On each phone, open the site and install it:
   - **iPhone**: Safari → Share → **Add to Home Screen**. Use it from the Home Screen icon:
     Safari can clear storage for sites not used in 7 days, but Home Screen web apps are exempt.
   - **Android**: Chrome → ⋮ → **Install app** (or "Add to Home screen").

The app opens instantly from the phone's saved copy and checks for a new version in the
background, so an update shows up the second time you open it. When you change app files,
bump `CACHE` in `sw.js`.

## Files

- `index.html`: UI, styles and app wiring
- `core.js`: logic with no DOM (cycle, prompts, merge, encryption, export), testable in Node
- `prompts.js`: the 15 themes and their prompts (only add prompts at the end of a list:
  prompt ids are positions)
- `netlify/functions/sync.mjs`: GET / PUT (conditional) / DELETE of the encrypted blob
- `sw.js`, `manifest.json`, icons: offline + install

## Tests

```
cd gratitude && npm install && npm test
```

Covers the theme cycle (each round visits every theme once; no theme twice in a row),
prompt non-repetition, free writes, the 5am rule, two-phone merges (edits, deletions,
order-independence), sync codes, encryption round-trip, and export/import.
The sync function and a two-phone flow (iPhone + Pixel emulation) were also checked
end-to-end against a local Netlify Blobs server.
