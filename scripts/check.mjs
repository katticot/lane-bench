#!/usr/bin/env node
/**
 * craft gate — measure a finished render and fail it when the file would embarrass you.
 *
 *   node scripts/check.mjs --video out/film.mp4 [--sheets] [--expect-captions]
 *                          [--cuts 8.7,17.3] [--json]
 *
 * Pixel checks read the encoded video itself at 1 fps — no DOM, no browser, no assumptions about
 * whether type is dark-on-light or light-on-dark:
 *   empty first frame · dead stretches · caption band present / absent / piled
 *   ink in the title-safe margin · caption contrast against the pixels behind it
 * Audio check reads the mix with ffmpeg's EBU R128 meter (peak=true — verified, it is off by default).
 *
 * Exits 1 on any FAIL. Warnings never fail the build.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const args = process.argv.slice(2);
const flag = (name, def = null) => {
  const i = args.indexOf(`--${name}`);
  if (i === -1) return def;
  const next = args[i + 1];
  return next && !next.startsWith("--") ? next : true;
};

const video = flag("video");
if (!video) {
  console.error("usage: node scripts/check.mjs --video out/film.mp4 [--sheets] [--expect-captions] [--cuts 1.5,4.2] [--json]");
  process.exit(2);
}

const W = 960;
const asJson = Boolean(flag("json", false));
const wantSheets = Boolean(flag("sheets", false));
const expectCaptions = Boolean(flag("expect-captions", false));
const cuts = String(flag("cuts", "") || "")
  .split(",")
  .map(Number)
  .filter((n) => Number.isFinite(n) && n > 0);

const failures = [];
const warnings = [];
const fail = (m) => failures.push(m);
const warn = (m) => warnings.push(m);

// ---------- probe ----------
const probe = JSON.parse(
  execFileSync("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", video], { encoding: "utf8" }),
);
const v = probe.streams.find((s) => s.codec_type === "video");
const a = probe.streams.find((s) => s.codec_type === "audio");
const duration = Number(probe.format.duration);
const fps = eval(v.r_frame_rate);
const H = Math.round((W * v.height) / v.width);

// ---------- sample 1 fps as raw luma ----------
const raw = execFileSync(
  "ffmpeg",
  ["-v", "error", "-i", video, "-vf", `fps=1,scale=${W}:${H}`, "-f", "rawvideo", "-pix_fmt", "gray", "-"],
  { maxBuffer: 1 << 30 },
);
const frameSize = W * H;
const frames = Math.floor(raw.length / frameSize);

// frame 0 on its own: the fps filter samples the frame nearest t=0, which is not always frame 0
const firstRaw = execFileSync(
  "ffmpeg",
  ["-v", "error", "-i", video, "-frames:v", "1", "-vf", `scale=${W}:${H}`, "-f", "rawvideo", "-pix_fmt", "gray", "-"],
  { maxBuffer: 1 << 26 },
);
const firstFrame = { mass: 0 };
{
  const hist = new Uint32Array(256);
  for (const g of firstRaw) hist[g]++;
  let mode = 0;
  for (let g = 0; g < 256; g++) if (hist[g] > hist[mode]) mode = g;
  let mass = 0;
  for (const g of firstRaw) if (Math.abs(g - mode) > 20) mass++;
  firstFrame.mass = mass / firstRaw.length;
}

const lum = (g) => {
  const c = g / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const ratio = (l1, l2) => {
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
};

const bandTop = Math.floor(H * 0.86);
const marginX = Math.floor(W * 0.05);
const marginY = Math.floor(H * 0.05);
const TONE_GAP = 20; // how far from the frame's dominant tone a pixel must be to count as content

const series = [];
for (let i = 0; i < frames; i++) {
  const hist = new Uint32Array(256);
  const bandHist = new Uint32Array(256);
  const base = i * frameSize;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const g = raw[base + y * W + x];
      hist[g]++;
      if (y >= bandTop) bandHist[g]++;
    }
  }
  let mode = 0;
  for (let g = 0; g < 256; g++) if (hist[g] > hist[mode]) mode = g;
  let bandMode = 0;
  for (let g = 0; g < 256; g++) if (bandHist[g] > bandHist[bandMode]) bandMode = g;

  // content = pixels that are not the dominant tone; works for light type on dark and the reverse
  let mass = 0;
  let bandMass = 0;
  let marginMass = 0;
  let marginPx = 0;
  let bandPx = 0;
  const textHist = new Uint32Array(256);
  let textN = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const g = raw[base + y * W + x];
      const inBand = y >= bandTop;
      const inMargin = x < marginX || x >= W - marginX || y < marginY || y >= H - marginY;
      if (Math.abs(g - mode) > TONE_GAP) mass++;
      if (inBand) {
        bandPx++;
        if (Math.abs(g - bandMode) > TONE_GAP) {
          bandMass++;
          textHist[g]++;
          textN++;
        }
      }
      if (inMargin) {
        marginPx++;
        if (Math.abs(g - mode) > TONE_GAP) marginMass++;
      }
    }
  }

  let changed = 1;
  if (i > 0) {
    let count = 0;
    for (let p = 0; p < frameSize; p++) {
      if (Math.abs(raw[base + p] - raw[(i - 1) * frameSize + p]) > 10) count++;
    }
    changed = count / frameSize;
  }

  const bandShare = bandPx ? bandMass / bandPx : 0;
  // type is the far side of the plate: darker than a light plate, lighter than a dark one
  let textTone = null;
  if (textN) {
    const edge = Math.max(1, Math.round(textN * (bandMode >= 128 ? 0.05 : 0.95)));
    let seen = 0;
    for (let g = 0; g < 256; g++) {
      seen += textHist[g];
      if (seen >= edge) {
        textTone = g;
        break;
      }
    }
  }
  const textLum = textTone === null ? null : lum(textTone);
  series.push({
    t: i,
    mass: mass / frameSize,
    bandShare,
    marginShare: marginPx ? marginMass / marginPx : 0,
    changed,
    contrast: textN && bandShare > 0.015 ? ratio(lum(bandMode), textLum) : null,
  });
}

// ---------- pixel checks ----------
if (series.length > 1) {
  const sorted = series.map((s) => s.mass).sort((x, y) => x - y);
  const median = sorted[Math.floor(sorted.length / 2)];
  if (firstFrame.mass < Math.max(0.0004, median * 0.25)) {
    fail(
      `frame 0 is near-empty (${(firstFrame.mass * 100).toFixed(3)} % content vs ${(median * 100).toFixed(2)} % typical) — it is the thumbnail on every social player`,
    );
  }
}

const dead = [];
let run = null;
for (const s of series) {
  if (s.t > 0 && s.changed < 0.001) run = run ?? s.t - 1;
  else if (run !== null) {
    dead.push([run, s.t]);
    run = null;
  }
}
if (run !== null) dead.push([run, series.at(-1).t]);
for (const [from, to] of dead) {
  const len = to - from;
  if (len >= 8) fail(`nothing changes for ${len}s (${from}s–${to}s) — dead stretch`);
  else if (len >= 3) warn(`nothing changes for ${len}s (${from}s–${to}s) — long hold (fine on a narrated slide, dead in a montage)`);
}

const emptyBand = [];
let bandRun = null;
for (const s of series) {
  if (s.bandShare < 0.002) bandRun = bandRun ?? s.t;
  else if (bandRun !== null) {
    if (s.t - bandRun >= 6) emptyBand.push([bandRun, s.t]);
    bandRun = null;
  }
}
if (bandRun !== null && series.at(-1).t - bandRun >= 6) emptyBand.push([bandRun, series.at(-1).t]);
if (expectCaptions) for (const [f, t] of emptyBand) fail(`no caption in the band for ${t - f}s (${f}s–${t}s)`);

const piled = series.filter((s) => s.bandShare > 0.14);
if (piled.length > Math.max(2, series.length * 0.05)) {
  warn(`${piled.length} frames have >14 % content in the caption band (piled or oversized captions), first at ${piled[0].t}s`);
}

const marginBad = series.filter((s) => s.marginShare > 0.05);
if (marginBad.length) warn(`content inside the title-safe margin in ${marginBad.length} frames, first at ${marginBad[0].t}s`);

const measured = series.filter((s) => s.contrast !== null);
const lowContrast = measured.filter((s) => s.contrast < 3).sort((p, q) => p.contrast - q.contrast);
const softContrast = measured.filter((s) => s.contrast >= 3 && s.contrast < 4.5).sort((p, q) => p.contrast - q.contrast);
if (lowContrast.length && expectCaptions) {
  fail(`caption contrast under 3:1 in ${lowContrast.length} of ${measured.length} frames with type in the band (worst ${lowContrast[0].contrast.toFixed(1)}:1 at ${lowContrast[0].t}s)`);
} else if (lowContrast.length) {
  warn(`caption band contrast (heuristic) under 3:1 in ${lowContrast.length} frames (worst ${lowContrast[0].contrast.toFixed(1)}:1 at ${lowContrast[0].t}s) — pass --expect-captions to gate on it`);
} else if (softContrast.length) {
  warn(`caption band contrast (heuristic) 3–4.5:1 in ${softContrast.length} frames (worst ${softContrast[0].contrast.toFixed(1)}:1 at ${softContrast[0].t}s)`);
}

// ---------- blank spans between cuts (0.5 s or more of nothing) ----------
{
  const SW = 320;
  const SH = Math.round((SW * v.height) / v.width);
  const small = execFileSync(
    "ffmpeg",
    ["-v", "error", "-i", video, "-vf", `fps=4,scale=${SW}:${SH}`, "-f", "rawvideo", "-pix_fmt", "gray", "-"],
    { maxBuffer: 1 << 30 },
  );
  const size = SW * SH;
  const n = Math.floor(small.length / size);
  const blank = [];
  for (let i = 0; i < n; i++) {
    const hist = new Uint32Array(256);
    for (let p = 0; p < size; p++) hist[small[i * size + p]]++;
    let mode = 0;
    for (let g = 0; g < 256; g++) if (hist[g] > hist[mode]) mode = g;
    let mass = 0;
    for (let p = 0; p < size; p++) if (Math.abs(small[i * size + p] - mode) > 20) mass++;
    blank.push(mass / size < 0.0015 ? i / 4 : null);
  }
  let run = null;
  const spans = [];
  blank.forEach((v2, i) => {
    if (v2 !== null) run = run ?? v2;
    else if (run !== null) {
      spans.push([run, i / 4]);
      run = null;
    }
  });
  if (run !== null) spans.push([run, n / 4]);
  for (const [from, to] of spans) {
    if (to - from >= 0.5) warn(`blank frame(s) for ${(to - from).toFixed(2)}s at ${from.toFixed(1)}s — a cut into nothing`);
  }
}

// ---------- audio ----------
let loudness = null;
let peak = null;
if (!a) {
  warn("no audio stream — a film over 15 s that tells something is expected to have sound");
} else {
  const { stderr } = spawnSync(
    "ffmpeg",
    ["-v", "info", "-i", video, "-map", "0:a", "-af", "ebur128=peak=true", "-f", "null", "-"],
    { encoding: "utf8", maxBuffer: 1 << 28 },
  );
  const out = stderr || "";
  const i = [...out.matchAll(/I:\s*(-?\d+\.?\d*)\s*LUFS/g)];
  const p = [...out.matchAll(/Peak:\s*(-?\d+\.?\d*)\s*dBFS/g)];
  loudness = i.length ? Number(i.at(-1)[1]) : null;
  peak = p.length ? Number(p.at(-1)[1]) : null;
  if (loudness === null) warn("could not read integrated loudness from ffmpeg");
  else if (loudness < -18 || loudness > -13) fail(`${loudness} LUFS is outside the −16…−14 LUFS social target (±2 dB tolerance)`);
  if (peak !== null && peak > -1) fail(`true peak ${peak} dBFS exceeds −1 dBTP`);
}

// ---------- sheets ----------
let sheetDir = null;
if (wantSheets) {
  sheetDir = join(".craft", "sheets");
  mkdirSync(sheetDir, { recursive: true });
  const tmp = join(tmpdir(), `craft-${Date.now()}`);
  mkdirSync(tmp, { recursive: true });
  const still = (t, out) => execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", String(t), "-i", video, "-frames:v", "1", out]);

  const seams = cuts.length ? cuts : Array.from({ length: 8 }, (_, i) => Math.round(((i + 1) * duration) / 9));
  seams.forEach((t, n) => {
    const parts = [-0.2, -0.1, 0, 0.1, 0.2].map((d, k) => {
      const p = join(tmp, `s${n}-${k}.png`);
      still(Math.max(0, t + d), p);
      return p;
    });
    execFileSync("ffmpeg", [
      "-v", "error", "-y",
      ...parts.flatMap((p) => ["-i", p]),
      "-filter_complex", `${parts.map((_, k) => `[${k}:v]`).join("")}hstack=inputs=${parts.length}`,
      join(sheetDir, `seam-${String(n + 1).padStart(2, "0")}-at-${t}s.jpg`),
    ]);
    still(t, join(sheetDir, `beat-${String(n + 1).padStart(2, "0")}-at-${t}s.jpg`));
    still(t, join(tmp, `phone-${n}.png`));
    execFileSync("ffmpeg", ["-v", "error", "-y", "-i", join(tmp, `phone-${n}.png`), "-vf", "scale=360:-1", join(sheetDir, `phone-${String(n + 1).padStart(2, "0")}-at-${t}s.jpg`)]);
  });

  execFileSync("ffmpeg", [
    "-v", "error", "-y", "-i", video,
    "-vf", "fps=1,crop=iw:ih*0.14:0:ih*0.86,scale=480:-1,tile=1x24",
    "-frames:v", "8",
    join(sheetDir, "band-strip-%d.jpg"),
  ]);
  rmSync(tmp, { recursive: true, force: true });
}

// ---------- report ----------
const summary = {
  video,
  duration: Number(duration.toFixed(2)),
  fps,
  resolution: `${v.width}x${v.height}`,
  sampled: frames,
  loudness,
  peak,
  deadStretches: dead,
  emptyCaptionBand: emptyBand,
  failures,
  warnings,
  sheets: sheetDir,
};

if (asJson) console.log(JSON.stringify(summary, null, 2));
else {
  console.log(`\n${video}  ${summary.duration}s  ${summary.resolution}  ${fps} fps  ${frames} frames sampled`);
  console.log(`  loudness ${loudness ?? "?"} LUFS · true peak ${peak ?? "?"} dBTP`);
  if (dead.length) console.log(`  still stretches: ${dead.map(([f, t]) => `${f}–${t}s`).join(", ")}`);
  const quiet = series.filter((s) => s.t > 0).sort((p, q) => p.changed - q.changed)[0];
  if (quiet) console.log(`  quietest second: ${(quiet.changed * 100).toFixed(3)} % of pixels changed at ${quiet.t}s`);
  console.log(`\n  ${failures.length} failure(s), ${warnings.length} warning(s)`);
  for (const f of failures) console.log(`  ✗ ${f}`);
  for (const w of warnings) console.log(`  ⚠ ${w}`);
  if (sheetDir) console.log(`\n  sheets: ${sheetDir}/`);
}
process.exit(failures.length ? 1 : 0);
