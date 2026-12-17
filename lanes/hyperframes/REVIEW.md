# REVIEW — cognitive debt, HyperFrames lane

Render: `out/film.mp4` · 45.000 s · 1920×1080 · 30 fps · H.264 + AAC · 1.9 MB.
Gates: `npx hyperframes check` → **0 errors, 8 warnings** (all structural nags, listed below).
`remotion-craft/scripts/check.mjs --expect-captions --sheets` → **0 failures, 1 warning**.

```
loudness -15.5 LUFS · true peak -6.2 dBTP
still stretches: 4–6s, 13–15s, 34–36s, 39–41s, 43–44s   (all under 3 s)
quietest second: 0.000 % of pixels changed at 14s
0 failure(s), 1 warning(s)
⚠ content inside the title-safe margin in 3 frames, first at 21s
```

## Creative calls

1. **The chart is a deviation chart, not a bar chart.** Control sits as a 10 px slab *on* the 100
   line; 148 rises 48 points above it; 83 hangs 17 points below. That is the only geometry in which
   "the 83 bar crosses below the baseline" is literally true, and it keeps one control value (100)
   doing two jobs.
2. **The accent is the news, so it arrives at 21.85 s.** Nothing in the first eighteen seconds is
   accent-coloured — the three columns are `#333B44`, a bar grey. At 21.85 the 83 bar turns, 0.18 s,
   no flash. The film has one colour event.
3. **The camera, not the type, carries shot 3.** One push, scale 1 → 4.2 over 18–27 s, origin on the
   83 bar. The 83 numeral counts down inside that push, so the count and the move are one gesture
   rather than two animations stacked.
4. **Annotations drop at the shot boundary.** Axis labels and the 100/148 values end at exactly 18.0,
   the frame the camera starts moving. The unlabelled bar that stays is the subject.
5. **The numeral sits in the bottom third.** The baseline sweeps upward from y 540 and never comes
   back down, so a number placed above 540 gets sliced by the moving rule. Placing "83" at 560–800
   keeps it out of the line's path *and* puts the number on the losing side of the line, which is
   the point.
6. **Two lines opened cold.** Shot 1's first line and shot 4's first line are on screen at the cut,
   not animating in — a cut into a still image, then one line wipes up. Frame 0 is therefore a
   finished thumbnail (one 92 px line + the 160 px grid), not an empty stage.

## What I measured

| Thing | Number |
| --- | --- |
| Frame 0 content share | 1.82 % of pixels differ from the plate tone, against a gate floor of 1.45 % (25 % of the film's 5.79 % median). It passes by 0.37 points — a single 92 px line is not much ink, and this is the closest the render came to failing a gate |
| Longest still stretch | 2 s (4–6 s, and the shot-4 hold), under the 3 s warning line |
| Caption band | never empty for more than 0.02 s; no frame above the 14 % pile threshold |
| Caption contrast | 10/10 WCAG AA passes in `hyperframes check`; the band is ink `#F2EEE7` on `#16191D` ≈ 15:1 |
| Loudness / peak | −15.5 LUFS / −6.2 dBTP, measured on the render by `ebur128=peak=true` |
| Caption groups | 35, 2–4 words, 1.26–1.70 s, hard-cut, one at a time |

## The weakest shot

**Shot 2, 6–18 s.** The three columns are correct and the 1 000-student / +48 / −17 caption chain
lands, but for six of its twelve seconds nothing on the picture moves — only the caption track. A
stronger cut would have the after-bar's crossing happen later (near 16 s) so the shot's own motion
runs closer to its end. I left it: moving it would have collided with the caption that explains the
control line, and the 1 fps gate already reports that stretch as a still, not a dead one.

Second weakest: the 18.0 s frame. The axis labels drop, the numeral lands, and the camera has not yet
moved, so for about half a second the composition is a chart with no labels and a number that has
not started counting. It reads as a held breath; a stricter cut would start the count at 18.0.

## Warnings kept on purpose

- **"content inside the title-safe margin in 3 frames, first at 21s"** — during the push the 148 bar
  bleeds off the top edge. It is a fill bleeding, not type; bleeding the bar is what makes the push
  read as a camera rather than a zoom. Fixing it would mean shrinking the move.
- **`nested_structure_needs_subcomposition` (×7: plate, world, s1, s3, s4, s5, caps)** and
  **`timeline_track_too_dense` (44 timed elements)** — one flat composition is easier to keep
  frame-accurate than seven files that each need their own paused timeline. Studio friendliness
  lost, determinism kept.
- Cleared, for the record: `studio_missing_editable_id` (35 caption ids added),
  `panel_out_of_canvas` and `escaped_container` (the grid is 4000 px oversize by design so a 4.2×
  push never exposes its edge; marked `data-layout-allow-overflow`), `line_unread` ×4 (three caption
  groups lengthened, the closing line extended to 2.0 s), `text_box_overflow` ×1 (overflow masks
  replaced with `clip-path` wipes so nothing can overflow).

## Sound

There is music, and it is synthesised, not sourced. `assets/bed.mp3`: six sine partials (55, 82.41,
110, 164.81, 220, 329.63 Hz) each under its own 5.5–16 s amplitude LFO, lowpass 2 kHz, highpass
32 Hz, 1.4 s fade in, 2.2 s fade out, then loudnorm to −15 LUFS / −2 dBTP. Rendered with ffmpeg,
deterministic, no external licence. It is a drone: it does not hit the bar landings. A composer's
cut would put a soft transient at 7.30, 9.40 and 21.85; I chose not to fake hits I could not tune.

## Defaults this lane used anyway

The look is close to "dark plate + grotesque + accent", which is the house default I was trying to
avoid. What keeps it off the banned list: a 1.5 px / 160 px grid across every frame of the film, a
sub-96 px plate tone that is graphite (`#16191D`) rather than black navy, no glow, no gradient, no
cards, no "01 / 02", no mono-caps chips, and nothing on screen fades in at any point.
