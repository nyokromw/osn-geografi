#!/bin/bash
# usage: autofin.sh film... -> for each film wait render EXIT then thumbs + shoot + post
V=/tmp/claude-0/-home-user-osn-geografi/94d8461e-73a7-5f3c-8634-0bdceec582c0/scratchpad/video
cd $V
for f in "$@"; do
  until grep -q "^EXIT" out/$f/render.log 2>/dev/null; do sleep 20; done
  python3 tools/thumbs2.py $f; pgrep -f "http.server 8765" >/dev/null || (nohup python3 -m http.server 8765 >/dev/null 2>&1 &); sleep 2
  NODE_PATH=$(npm root -g) node tools/shoot2.cjs $f; python3 tools/post.py $f
  echo "FIN $f $(tail -1 out/$f/render.log)"
done
