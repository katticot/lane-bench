# BRIEF — Racer B: HyperFrames

You are building the film described below. Same brief, same source, same model as Racer A (the
Remotion lane); only the framework differs.

## The film

45.0 s ± 0.3 s, 1920×1080, 30 fps, H.264 with audio. Subject: cognitive debt — AI can raise what you
produce while lowering what you can do alone. Every fact and number comes from `../shared/SOURCE.md`;
nothing else goes on screen. The two figures that must appear exactly: **+48 %** and **−17 %**, against
a control normalised to **100**.

| # | Time | What happens |
| --- | --- | --- |
| 1 | 0–6 s | The claim on screen, no chart yet. Frame 0 already carries type — it is the thumbnail. |
| 2 | 6–18 s | Three bars grow from a 100 baseline: control 100, with AI 148, afterwards 83. The 83 bar crosses below the baseline. |
| 3 | 18–30 s | The fall is the hero: the value counts to 83, its label lands, one accent colour only. |
| 4 | 30–42 s | What it means in two lines — assisted performance is not independent competence — held 0.5 s + 0.3 s a word. |
| 5 | 42–45 s | Source line: Bastani et al., PNAS 2025. Closing mark. |

## Tools

`~/.agents/skills/hyperframes/SKILL.md` — read first; it holds the render contract and points at the
craft references. Scaffold here:

```sh
npx --yes hyperframes@0.10.46 init film --skip-skills --non-interactive
cd film
```

Node 22+, ffmpeg and Chrome are available; the first render downloads a headless browser.

## Deliverables

1. `film/SPEC.md` and `film/STORYBOARD.md` **before** the composition: every adjective replaced by a
   number, one line per shot.
2. The composition as HTML + a paused, seekable timeline (GSAP), per the pack's `references/format.md`.
   Every timed element needs `class="clip"`, `data-start`, `data-duration`.
3. `npx hyperframes check` until no error remains that matters.
4. `npx hyperframes render -o ../out/film.mp4`
5. Gate: `node ~/.agents/skills/remotion-craft/scripts/check.mjs --video out/film.mp4 --expect-captions`
   → **0 failures**. It reads pixels only; fix what it reports.
6. `film/REVIEW.md`: creative calls, what you measured, the weakest shot, warnings kept on purpose.
   Copy SPEC/STORYBOARD/REVIEW to the lane root as well.

## Rules

- Frame-accurate animation only: everything visible is a function of time.
- Captions 2–5 words a group, one at a time, inside the title-safe box, contrast deliberate.
- Music bed −16…−14 LUFS, true peak ≤ −1 dBTP; if you cannot source music, say so in REVIEW.md rather
  than shipping silence silently.
- One hero move per shot; anything that has landed holds dead still.
- Nothing from the banned list: dark void with floating type, glow, three cards in a row, "01/02"
  labels, mono-caps chips, everything fading and sliding up.

Budget ~25 minutes.
