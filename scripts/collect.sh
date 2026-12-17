#!/bin/bash
# Pull a lane's artefacts back and print the mechanical summary.
# Usage: bash collect.sh <lane> [more lanes...]
set -u
ROOT="$(cd "$(dirname "$0")" && pwd)"
MINI="mac-mini-server"

for lane in "$@"; do
  dst="$ROOT/results/$lane"
  mkdir -p "$dst"
  rsync -az --delete-excluded \
    --exclude node_modules --exclude out --exclude 'src' \
    "$MINI:~/gauntlet/lanes/$lane/" "$dst/" 2>/dev/null
  rsync -az "$MINI:~/gauntlet/lanes/$lane/out/*.mp4" "$dst/" 2>/dev/null
  mkdir -p "$dst/sheets"
  ssh "$MINI" "bash -lc 'cd ~/gauntlet/lanes/$lane && if [ -f out/film.mp4 ]; then node ~/.agents/skills/remotion-craft/scripts/check.mjs --video out/film.mp4 --expect-captions --sheets >/dev/null 2>&1; fi'" 2>/dev/null
  rsync -az "$MINI:~/gauntlet/lanes/$lane/.craft/sheets/" "$dst/sheets/" 2>/dev/null

  echo "== $lane"
  grep -E 'install_exit|pi_exit|render_exit|typecheck_exit|check_exit|spec=|end' "$dst/lane.log" 2>/dev/null | sed 's/^[0-9:]* //'
  if [ -f "$dst/check.json" ]; then
    node -e '
      const c = require(process.argv[1]);
      console.log(`   gate: ${c.failures.length} failures, ${c.warnings.length} warnings · ${c.duration}s · ${c.resolution} · ${c.loudness} LUFS / ${c.peak} dBTP`);
      for (const f of c.failures.slice(0, 4)) console.log(`   ✗ ${f}`);
      for (const w of c.warnings.slice(0, 3)) console.log(`   ⚠ ${w}`);
    ' "$dst/check.json"
  fi
  ls "$dst/sheets" 2>/dev/null | head -3 | sed 's/^/   sheet: /'
done
