# BRIEF — Racer A: Remotion

You are building the film described in `../../shared/FILM.md` (read it and `../../shared/SOURCE.md`
first). Everything below is about *how*, in this project.

## Tools

- The Remotion project is already here and renders a stub: `src/Root.tsx` registers `Film` at
  45 s / 30 fps. `bun install` has been run.
- `~/.agents/skills/remotion-craft/SKILL.md` — read first, then the references the work needs
  (`motion`, `look`, `sound`, `captions`, `review`). Its numbers are the standard you are graded on.
- `~/.agents/skills/remotion-best-practices/SKILL.md` — the Remotion API (interpolate, Easing,
  Audio, `@remotion/layout-utils`). Use `fitText({ text, withinWidth, … })`.

## Build

1. `SPEC.md` and `STORYBOARD.md` first.
2. Write the composition in `src/` (`Film.tsx`, components as needed). Frame-based animation only —
   `useCurrentFrame` + `interpolate` + `Easing`. No CSS transitions or animations.
3. `./node_modules/.bin/tsc --noEmit` must be clean.
4. `./node_modules/.bin/remotion render Film out/film.mp4`.
5. Run the gate from `FILM.md`. Fix every failure. Then write `REVIEW.md`.

## Notes

- If you need a music bed and have none, generate a simple tonal pad with `ffmpeg` (sine/noise, a slow
  filter sweep) to `public/music.wav`, or omit it and say so in `REVIEW.md`. Do not download audio.
- Anything that fails for lack of a package: check `node_modules` first; do not add a paid service.
