# SPEC — Cognitive debt (Remotion lane)

```
GOAL:     The viewer leaves able to say the sentence "a +48 is not the same as knowing it" and
          knows the gap has a name (cognitive debt) and one source behind it (Bastani et al., PNAS 2025).
OUTPUT:   Remotion, 1920×1080, 30 fps, 1350 frames (45.000 s), H.264 + AAC stereo 48 kHz.
TIME:     45 s × 30 fps = 1350 frames. Music bed 60 BPM → 30 frames per beat; bar = 4 beats = 2 s.
          Every landing sits on a beat or a half-beat.

LOOK
  ground A  #E9E7E0 paper (flat fill, 8 % grey-noise grain via SVG feTurbulence seed 7 at opacity
            0.10, 0.9 baseFrequency), radial vignette 7 % black at the corners, no linear gradient.
  ground B  #14161A ink — the same grain at the same opacity, used only from frame 948 (31.6 s).
  ink       #17191C on paper / #E9E7E0 on ink. Secondary type is ink at 55–70 % alpha.
  accent    #C63F22 only. Allowed on: the 83 bar, the 83 numeral, its label, the −17 % mark,
            one underline under "alone.", one underline under "independent competence.", one
            underline under the citation, the closing square. Never on a full frame.
  display   "Helvetica Neue" 500, tracking −0.025em, leading 1.12; claim 92/84 px (flush-fit to a
            1440 px measure), meaning lines 86 px, "cognitive debt" 150 px.
  numbers   "DIN Alternate" 700, tabular-nums: bar values 88 px, hero 83 = 250 px, +48%/−17% 40 px,
            citation 60 px.
  body      "Helvetica Neue" 400/500 at 28–30 px, tracking 0.01em (running head + qualifiers).
  light     no drop shadows on type; one 2 px 20 % ink rule per chart top (the level guides).

OBJECTS
  the chart   floor rule y=872 (1.5 px, ink 12 %); baseline at 100 = y=452 (3 px, ink, x 240→1680);
              three bars, 200 px wide, columns x 460/860/1260, 4.2 px per performance point;
              100 → top 452, 148 → top 250.4, 83 → top 523.4 (71.4 px BELOW the baseline).
              values knocked out in paper inside the bar, 88 px, 32 px in from the bar's left edge.
  the callout 83 numeral at x=300, 250 px, accent; a 2 px accent leader from (1240,512) to (700,430);
              label "without AI" 52 px accent at x=306, y=470.
  the deficit a flat rgba(198,63,34,0.22) rectangle over the 83 column from y=452 to y=523.

MOTION
  arrive (type, marks)  Easing.bezier(0.16, 1, 0.3, 1), 8–12 frames, staggered 3 frames per word.
  camera / two-way      Easing.inOut(Easing.quad), 13–20 frames.
  exit                  Easing.in(Easing.cubic), 8–10 frames (40–50 % shorter than the arrival).
  bar grow              Easing.bezier(0.16,1,0.3,1) over 24 frames; the value counts on the same curve.
  spring                Easing.spring({damping:200}) for the closing square only (no overshoot).
  count-up              Math.round of the interpolated value, tabular-nums, lands exactly on the value.
  holds                 a read line holds ≥ 0.5 s + 0.3 s/word; the last line ≥ 2 s.
  one hero move per shot; a landed element never moves again unless the whole stage moves.

SHOTS
  1     0–180   claim          words grey→ink        reads: the two-clause claim
  2   180–516   chart build    bars grow + count      reads: 100 / 148 / 83 below the line
  3   516–792   the fall       accent flood + count   reads: 83, 17 % below the control
  4   792–1218  the meaning    lines land, ground floods to ink, the gap is named
  5  1218–1350  the source     citation lands + closing square

BANNED   dark void with small type, glow, neon, cards-in-a-row, "01 / 02", mono-caps chips,
         everything fading and sliding up, purple/blue gradients, glass, icons in circles,
         corner brackets, letter-spaced all-caps labels, creeping scale on landed type.
QA       f0 not empty (claim reads at 360 px); f430 the 83 bar visibly below the baseline;
         f650 the 250 px 83 legible at 360 px; f962 ground fully inverted; f1349 citation held ≥ 2 s;
         gate 0 failures.
```
