# one brief, two frameworks

The same 45-second explainer, built twice by the same AI model — once in **Remotion**, once in
**HyperFrames** — then graded by the same pixel-level gate and the same frame review.

The question this repo answers: *can an AI agent turn a written brief into a designed film, and does
the framework change the answer?*

| | [Remotion](films/remotion.mp4) | [HyperFrames](films/hyperframes.mp4) |
| --- | --- | --- |
| Model | `mistral/deepseek-v4-1-flash-1017` | same |
| Brief / source | `shared/BRIEF-remotion.md` · `shared/SOURCE.md` | `shared/BRIEF-hyperframes.md` · same source |
| Duration · size | 45.01 s · 4.25 MB | 45.0 s · 1.9 MB |
| Agent exit code | 1 (after it had already rendered) | 0 |
| Gate (pixels) | **0 failures · 0 warnings** | **0 failures · 1 warning** |
| Mix | −15.0 LUFS / −4.0 dBTP | −15.5 LUFS / −6.2 dBTP |
| Frame review | **8 / 10** | **5 / 10** |
| What it got right | a consistent type system in every frame, one accent spent on meaning, a designed end card, a `REVIEW.md` that names its own weakest shot | a real medium — drafting sheet, grid, one ink, one accent — and a clean closing card |
| What it got wrong | source line duplicated at 36 s; the beat-4 line not held to the last frame | captions arrive as sentence fragments; the chart is missing at 8 s and two-thirds built at 33 s |

Both films: 1920×1080, 30 fps, H.264 + AAC, burned-in captions, one accent colour, a source line
naming Bastani et al., PNAS 2025, and the same five beats.

## The film

Cognitive debt: *AI can raise what you produce while lowering what you can do alone.* Every number in
both films comes from `shared/SOURCE.md` — +48 % practice performance with AI, −17 % afterwards,
control normalised to 100.

## How it was run

Each lane is a directory with a project the agent may edit and one brief it must follow:

1. `pi -p "$(cat shared/BRIEF-<lane>.md)" --model mistral/deepseek-v4-1-flash-1017 --thinking high`
2. the agent writes `SPEC.md` and `STORYBOARD.md` **before** the composition, builds, renders, and runs
   the gate itself;
3. `scripts/run-lane.sh` renders if the agent left a buildable project without an MP4, then gates
   whatever came out;
4. grading is mechanical (`check.json`, `lane.log`) plus a frame review of the cut frames, the frames
   at 36 s and 44 s, the caption band, and the phone-width copies.

The gate (`scripts/check.mjs`) is pixel-only and framework-agnostic, so it scores both films the same
way: empty first frame, dead stretches, caption band present/absent/piled, content in the title-safe
margin, caption contrast, integrated loudness and true peak.

## Caveats, stated plainly

- **One run per lane.** These are samples, not a ranking. A different sampling temperature or a
  longer budget would move both scores.
- **The HyperFrames film here is run 2.** An earlier pair of films existed and was deleted before
  publication; this repo re-ran the HyperFrames lane under the same brief and model so the comparison
  could be published at all. The Remotion film is the original.
- **The HyperFrames racer worked without its skill pack**, which had been removed from the machine
  before run 2: it used the CLI's own `hyperframes docs` contract and the scaffold's `AGENTS.md`
  instead. The Remotion racer had a full craft pack. That asymmetry favours Remotion and is disclosed
  rather than hidden.
- **Nobody listened to either film.** Loudness and true peak were measured from the encoded files;
  music was synthesised in both lanes, not sourced.
- **Frame review is not a substitute for watching.** It reads six cut frames plus two closing frames
  per film — enough to catch a missing chart or a stray word, not enough to judge pacing.

## Layout

```
shared/     the brief per lane, and the source facts both films draw on
lanes/      the two projects the agents built in (source only, no dependencies)
films/      the two renders
docs/       SPEC / STORYBOARD / REVIEW, as written by each agent
scripts/    run-lane.sh (drive + render + gate), collect.sh, check.mjs (the gate)
```

## Re-running a lane

```bash
cd lanes/remotion && bun install
cd ../hyperframes && npx --yes hyperframes@0.10.46 init film --skip-skills --non-interactive
cd ../.. && bash scripts/run-lane.sh remotion mistral/deepseek-v4-1-flash-1017 shared/BRIEF-remotion.md
node scripts/check.mjs --video films/remotion.mp4 --expect-captions --sheets
```

## Licence

MIT for the harness, the briefs and the Remotion lane — see `LICENSE`.
The gate and the craft discipline it encodes are adapted from HeyGen's HyperFrames skill pack
(Apache 2.0); see `NOTICE`.
