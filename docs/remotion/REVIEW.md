# REVIEW — cognitive debt (Remotion lane)

Render: `out/film.mp4` · 1920×1080 · 30 fps · 45.01 s · H.264 + AAC 48 kHz stereo · 4.1 MB
Preview: `npx remotion studio` → `Film`

## Creative calls

**The look.** One sheet of warm grey paper (`#E9E7E0`, 16 % grey-noise grain, 5.5 % corner vignette,
a soft key from upper left) and a single burnt red accent (`#C63F22`). No photographs, no cards, no
icons: the whole film is one evidence sheet that is drawn on, then turned over. Helvetica Neue 500 at
−0.025em tracking for language, DIN Alternate 700 tabular for every number, so the numerals read as
instrument readings and never as text. The accent is allowed on exactly four things: the 83, its bar,
the 17-point deficit under the control line, and three underlines (under "alone.", under "is not
independent competence.", under the citation) plus the closing square.

**The structure.** Three storylines were written first (evidence sheet / two-students split screen /
a debt ledger — see `STORYBOARD.md`). B needed cast; C pulled in unsourced entries and read as fintech.
A won because everything on screen is a sourced figure on one page, and the page itself can develop:
grey bars → one accent bar → the numbers leave the bars → the paper turns to ink. The chart is
reinterpreted three times rather than three slides of one chart.

**Deliberate withholdings.** Shot 2 grows the third bar to 83 px-height but gives it no value and no
name, so it stops *below* the 100 line as a question; shot 3 answers it (accent flood, count to 83, the
name "without AI" lands). The brief's shot 3 asks for a count and a landing label — withholding both in
shot 2 is what makes shot 3 a payoff instead of a re-read.

**The turn.** The ground floods paper → ink at 31.6 s (`inOut(quad)`, 13 frames) while the meaning
lines shrink to a header and "cognitive debt" is set at 150 px. The last third is on ink with the
citation in paper type: the film's closing statement is the only part that is not a worksheet.

**Sound.** No track was sourced, so the bed was generated: a 4-segment tonal pad (A minor → F major at
the crossing → A minor with a fifth above at the turn → A alone at the end), two detuned voices per
note panned apart, a one-pole low-pass sweeping 700 → 2200 Hz and closing again, slow swell at
0.11 Hz, and a −55 dB noise bed for air (`gen-music.mjs`, then `volume=2.0dB`). The chord change lands
on 17.2 s, exactly where the third bar crosses the line. No voice-over, no effects: nothing on screen
is an action that needs a click, and inventing one would be furniture.

## What was measured, and what was only looked at

`node ~/.agents/skills/remotion-craft/scripts/check.mjs --video out/film.mp4 --expect-captions --sheets`
→ **0 failures, 0 warnings**.

```
out/film.mp4  45.01s  1920x1080  30 fps  45 frames sampled
  loudness -15 LUFS · true peak -4 dBTP
  quietest second: 0.000 % of pixels changed at 13s
  0 failure(s), 0 warning(s)
```

- loudness **−15 LUFS** integrated, true peak **−4.0 dBTP** (measured from the encoded file with
  `ebur128=peak=true`); the bed alone measures −15.0 LUFS / −4.0 dBFS before muxing, and the AAC pass
  moved neither. Band energy above 300 Hz sits ~12 dB under the total, so the bed is audible on a phone
  speaker rather than only on headphones.
- frame 0 passes the near-empty test: two flush-fit lines (1322 px and 1600 px measures) of ink and
  42 % ink, so the thumbnail carries the claim before anything moves.
- caption band: 19 groups, 61 words, max 5 words a group, first group at 0.30 s, longest silent gap in
  the band 2.75 s (deliberate, at the "cognitive debt" reveal). Contrast is measured, not assumed:
  0 frames under 4.5:1 in the band.
- `.craft/sheets/`: 8 beat frames, 8 seam strips (±0.2 s around each cut), 8 phone-width copies, and
  the band strip. All opened. The film has exactly **one hard cut** (26.4 s, chart → meaning); every
  other seam is a cause: type exits and the baseline draws under it (5.0 s), ground floods (31.6 s),
  blocks move out and the citation arrives (40.5 s).

**What nobody checked: the sound was measured, not heard.** No one listened to this mix on speakers.
The numbers are inside the target, the segments are where the beats are, and the pad's filter sweep is
monotonic by construction — but "does it sound like music" is unverified.

## The weakest shot

**Shot 2, 12.0–16.5 s.** The chart is complete by 14.7 s and everything after that is thin marks: the
+48 % caliper (a 2 px line, ~0.02 % of the frame) and the dashed continuation of the control line. The
gate calls 12–14 s and 14–16 s "still"; it is the one stretch where the picture is carried only by
captions. With more time I would move the −17 % caliper forward into shot 2 (it currently lands in shot
3) so shot 2 ends with both deltas measured, and start shot 3's accent flood 40 frames earlier — the
withheld third bar does not need 8 s of silence to raise its question.

## Kept on purpose

- **No warnings remain** — the vignette was cut from 10 % to 5.5 % to stay inside the gate's
  title-safe margin measure, which is the only place the numbers and the eye disagreed.
- **Ten 2 s holds** (10–12, 12–14, 20–22, 24–26, 29–31, 32–34, 39–41, 41–43, 43–44 s). Data film: the
  gate only reports them above 3 s and I am keeping them under that, but they are real holds — the frame
  is doing its job and the caption track is the thing that changes.
- **The 83 is 250 px of DIN above its own bar**, larger than the frame's other type, because the value
  is the hero of shot 3 and the brief asks for the fall to be the hero. It is the only element in the
  film bigger than 150 px.
- **The ghosted "100"/"148" during shot 3** (20 % opacity) are below phone-legible size on purpose:
  they have been read, and the accent is now the only thing that matters. The one label that must stay
  legible in that shot, "without AI", is accent and 30 px.
- **Three underlines and one square** are the only decorations in the film; everything else is a data
  mark or a rule.

## Next

1. Shot 2's tail: pull the −17 % caliper forward and shorten the withheld bar's silence (see weakest
   shot).
2. Have someone listen to the bed on a phone speaker and set the level by ear against the paper-on-ink
   turn; the measurement says −15 LUFS but the pad's energy is very even, so it may read as too static.
3. If a second source is ever admitted, the plan's weakest factual edge is that one study carries the
   whole claim — a second bar from Shen & Tamkin (−17 % quiz performance) would make shot 2 an argument
   rather than a single experiment.
