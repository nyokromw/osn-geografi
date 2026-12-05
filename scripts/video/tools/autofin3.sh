#!/bin/bash
# usage: autofin3.sh film... -> for each film wait render EXIT, render plate stills, thumbs3 + shoot + post
V=/tmp/claude-0/-home-user-osn-geografi/94d8461e-73a7-5f3c-8634-0bdceec582c0/scratchpad/video
S=/root/.claude/plugins/synced/5c6bea52-a78a-42c6-b441-08b1fdd4d4a0_7324d7bd-5b25-425a-96ab-a100ca9297cc/d92346f7-5140-4ddb-b284-a3b42995e5b0/skills/motion-reel/scripts
cd $V
for f in "$@"; do
  until grep -q "^EXIT" out/$f/render.log 2>/dev/null; do sleep 20; done
  D=$(python3 -c "import json;d=json.load(open('$f/film.json'))['duration'];print(','.join('%.3f'%(d+100+i+0.5) for i in range(3)))")
  timeout 900 node $S/render.mjs --film $f --at $D > out/$f.plates.log 2>&1
  python3 tools/thumbs3.py $f; pgrep -f "http.server 8765" >/dev/null || (nohup python3 -m http.server 8765 >/dev/null 2>&1 &); sleep 2
  NODE_PATH=$(npm root -g) node tools/shoot2.cjs $f; python3 tools/post.py $f
  echo "FIN $f $(tail -1 out/$f/render.log)"
done
