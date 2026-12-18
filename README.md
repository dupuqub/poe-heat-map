# PoE Skill Tree Heat Map

A clickable Path of Exile 2 passive skill tree for communicating allocation,
targets, distances, and potential synergy — between a player and an AI, or
between friends. It is a planning/communication surface only: it does not
affect the game, read your account, or sync with anything automatically.

Open `index.html` in any browser. It is a single self-contained HTML/CSS/JS
file with no backend and no build step. You can also hand the file itself to
an AI and ask it to continue the project — the in-file **"Para a próxima IA"**
(for the next AI) section documents the data schema, build format, and
heat-map logic.

## What it does

- **Real tree, clickable nodes** with pan/zoom, thin rings, and connections
  drawn the way the game draws them (no mastery spokes; long travel edges
  curve like orbit arcs).
- **Allocate / target / inspect modes.** Mark where you are and where you are
  going; distances are shortest paths in points, and multi-point allocation
  shows an explicit preview of every node that would enter before confirming.
  Nothing is allocated silently.
- **Builds dropdown.** Intentions are builds you supply, combinable and
  switchable off. Shield Wall ships as the first preset. Target notables are
  numbered in taking order, with the next one highlighted and distances shown.
- **Synergy heat map.** Rings show direct affinity, blue for negative scores
  and warm for positive scores. Connections show nearby warm influence
  minus cold influence, discounted by distance. Targets carry no score bonus. The panel
  explains signed effects, conditions and uncertain matches.
- **Point planner.** Compare top shortest paths by signed affinity per new
  passive point, inspect detours and count shared target paths once. Set a
  budget and optional character totals in Próximos pontos. Estimates depend
  on English stat patterns and do not simulate DPS.
- **Verification.** Run `node verify.cjs` without dependencies. See the
  [Muse handoff](HANDOFF-MUSE.md) for the scoring rules, limitations,
  geometry diagnostics and regression cases. Mastery membership is inferred.
- **Attribute choices.** Each allocated Attribute node records Strength,
  Dexterity, or Intelligence as a colored inner dot (red/green/blue). An
  allocated Attribute with no stat chosen *breathes* — a slow expanding and
  contracting halo — until you choose. Clicking it opens an X-shaped radial
  picker (no button on top, so no stat looks superior); the stat your active
  build suggests breathes in the same rhythm, with a small "build" badge.
  A fourth grey ✕ button disables the node, and right-clicking a marked node
  disables it too.
- **State/build JSON import and export.** Copy or download your state, give it
  to your AI, and import the builds/state it returns.
- **Autosave.** State saves itself to your browser's localStorage on every
  change and is restored when you reopen the page, so you do not refill it
  each visit. It is per browser and per origin — it does not sync between
  devices. "Apagar estado salvo e resetar" (erase saved state) clears it.

## Data and limitations

- Tree data comes from Grinding Gear Games' official passive-tree export
  (1.0.0-preview snapshot embedded in the file).
- Ascendancy sub-trees are excluded in this standalone version, and
  class-start override hashes are not applied. Node identity is base ID + name.
- The loose file does not sync with any AI or account. State moves only when
  you export and paste/import the JSON.

## License

Source-available under the **PolyForm Noncommercial License 1.0.0**
(SPDX: `PolyForm-Noncommercial-1.0.0`). In short: use it, change it, and pass
it on for any **noncommercial** purpose, keeping the license terms and the
`Required Notice:` attribution line with every copy. Commercial use needs a
separate license from the copyright holder. See [`LICENSE`](LICENSE) for the
full terms.

Note on terminology: a noncommercial restriction means this is deliberately
**not an OSI-approved open-source license** — the source is published and may
be read, run, modified, and shared noncommercially ("source-available").

Path of Exile and its passive tree data are the property of Grinding Gear
Games. This is an unofficial fan-made planning tool, not affiliated with or
endorsed by GGG; the license above covers this project's own code, not GGG's
game data or assets.
