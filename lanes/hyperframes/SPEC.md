# SPEC — Cognitive debt (HyperFrames lane)

Every adjective replaced by a number. Nothing here is a feeling.

## Film

| Field | Value |
| --- | --- |
| Duration | 45.0 s (1350 frames) ± 0.3 s |
| Frame | 1920 × 1080, 30 fps, H.264 / AAC |
| Safe area | 192 px sides, 108 px top/bottom (80 % inset); decoration may reach 96/54 px |
| Caption band | glyph box y 949–1004; baseline ≈ 990 → 90 px from bottom |
| Subject | AI raises produced output while lowering unassisted capability |

## Palette (six values)

| Token | Hex | Role | Area budget |
| --- | --- | --- | --- |
| ground | `#16191D` | flat plate, whole film | 94 % of frame |
| grid | `#31373D` | 1.5 px rules every 160 px both axes, inset −4000 px so a 2.6× push never exposes an edge | 1.9 % |
| ink | `#F2EEE7` | all type, the 100 baseline, the control datum slab, the 148 bar's value | ≤ 6 % |
| bar | `#333B44` | the 148 and 83 bar fills, until 21.85 when the 83 bar becomes accent | ≤ 9 % |
| dim | `#9AA1A8` | axis labels, source line | ≤ 1 % |
| accent | `#E8543F` | the fall only: numeral 83, bar 83, −17 %, closing mark | 0 % before 18 s and after 30 s except the 260×6 px closing mark; ≤ 22 % at the end of shot 3 |

Accent is introduced at 21.90 s and never appears before it.

## Type

| Role | Face | Weight | Size | Tracking |
| --- | --- | --- | --- | --- |
| Claim (shot 1) | Helvetica Neue / Arial | 700 | 92 px | −0.035 em |
| Statement (shot 4) | Helvetica Neue / Arial | 700 | 112 px | −0.03 em |
| Big numeral (shot 3) | Helvetica Neue / Arial | 700 | 240 px, tabular | −0.04 em |
| −17 % (shot 3) | Helvetica Neue / Arial | 700 | 96 px, tabular | −0.02 em |
| Bar value labels | Helvetica Neue / Arial | 700 | 64 px, tabular | −0.02 em |
| Axis labels | SF Mono / Menlo | 400 | 32 px | 0.02 em |
| Source line | SF Mono / Menlo | 400 | 40 px | 0.01 em |
| Closing figures | SF Mono / Menlo | 400 | 56 px | 0.01 em |
| Captions | Helvetica Neue / Arial | 600 | 46 px, line-height 1.2 | 0 |

Reading floor for anything meant to be read: 28 px. Smallest type on screen is 32 px (axis labels).

## Chart geometry (px, from frame top-left)

| Quantity | Number |
| --- | --- |
| 100 baseline (control row) | y = 540, x 192 → 1728, 3 px ink |
| Vertical scale | 7 px per index point (100 = control) |
| Control datum slab | x 320, w 220, y 535, h 10, ink |
| With AI bar (148) | x 740, w 220, top 204, h 336 → 48 × 7 above the line |
| Afterwards bar (83) | x 1160, w 220, top 540, h 119 → 17 × 7 below the line |
| Axis label row | y 740, one label centred per column |
| Shot 3 push | scale 1 → 4.2, origin (1330, 610), 18.0 → 27.0 s |
| Big numeral | x 192, top 560 (bottom third), 240 px — starts *below* the line, which never travels below y 540 |
| −17 % | x 192, top 810, 88 px |

## Motion vocabulary (four verbs, no others)

1. `wipeUp` — inner line `clip-path: inset(0 0 100% 0)` → `inset(0 0 0% 0)` at power4.out, 0.45 s (0.50 s for shot 1).
2. `grow` — scaleY 0 → 1 (bars), power3.out 0.8–2.0 s; scaleX 0 → 1 (datum slab).
3. `push` — one camera scale per shot, power1.inOut.
4. `set` — instant appearance, used for numeric annotation only.

No opacity fades anywhere in the picture (the caption track cuts; only the closing figures pop, as
numeric annotation). Nothing slides. No element that has landed moves again.

## Caption rules applied

2–4 words per group; 0.42 s per word, floor 0.75 s; one group on screen at a time; groups abut
with a 20 ms gap; no group starts at frame 0 (first at 0.22 s); band never empty for 6 s.

## Sound

Synthesised bed, `assets/bed.mp3`: six sine partials (55, 82.41, 110, 164.81, 220, 329.63 Hz)
with 5.5–16 s amplitude LFOs, lowpass 2 kHz, highpass 32 Hz, 1.4 s fade in, 2.2 s fade out,
loudnorm to −15 LUFS / −2 dBTP. Measured on the bed: **−15.5 LUFS integrated, −6.2 dBFS true
peak**. No external music was sourced.
