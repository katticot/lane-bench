#!/bin/bash
# One racer lane: install (if it is a node project), let the agent build the film, render if the agent
# did not, then gate. Works for either framework — the brief says how to build.
# Usage: bash run-lane.sh <lane-slug> <model> <brief-file>
set -u

slug="${1:?lane}"
model="${2:?model}"
brief="${3:?brief path}"
ROOT="$HOME/gauntlet"
LANE="$ROOT/lanes/$slug"
SKILLS="$HOME/.agents/skills"

cd "$LANE" || { echo "no lane dir $LANE"; exit 1; }
: > lane.log
log() { printf '%s %s\n' "$(date -u +%H:%M:%S)" "$*" >> lane.log; }
mkdir -p out

log "lane=$slug model=$model brief=$(basename "$brief") host=$(hostname) start"

if [ -f package.json ]; then
  bun install >> lane.log 2>&1
  log "install_exit=$?"
fi

# the agent works here; stdin MUST be redirected or pi hangs forever
pi -p "$(cat "$brief")" --model "$model" --mode text --thinking high < /dev/null > agent.log 2>&1
log "pi_exit=$?"

# fall back to rendering ourselves if the agent left a buildable project but no film
if [ ! -f out/film.mp4 ]; then
  if [ -f package.json ] && [ -x node_modules/.bin/remotion ]; then
    ./node_modules/.bin/remotion render Film out/film.mp4 > render.log 2>&1
    log "render_exit=$? (fallback: remotion)"
  else
    log "render_exit=skip (no buildable project found)"
  fi
fi

if [ -f package.json ] && [ -x node_modules/.bin/tsc ]; then
  ./node_modules/.bin/tsc --noEmit > typecheck.log 2>&1
  log "typecheck_exit=$?"
fi

if [ -f out/film.mp4 ]; then
  node "$SKILLS/remotion-craft/scripts/check.mjs" --video out/film.mp4 --expect-captions --json > check.json 2> check.err
  log "check_exit=$?"
  ffprobe -v error -show_entries format=duration -of csv=p=0 out/film.mp4 > duration.txt 2>&1
else
  log "check_exit=skip (no render)"
fi

log "spec=$([ -f SPEC.md ] && echo y || echo n) storyboard=$([ -f STORYBOARD.md ] && echo y || echo n) review=$([ -f REVIEW.md ] && echo y || echo n) renders=$(ls out 2>/dev/null | tr '\n' ',') duration=$(cat duration.txt 2>/dev/null)"
log "end"
echo done > DONE
