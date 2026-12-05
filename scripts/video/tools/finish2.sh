#!/bin/bash
# usage: finish2.sh film -> resumable segmented render (30 s pieces), concat, sfx + mix. Log out/<film>/render.log ends "EXIT n".
V=/tmp/claude-0/-home-user-osn-geografi/94d8461e-73a7-5f3c-8634-0bdceec582c0/scratchpad/video
S=/root/.claude/plugins/synced/5c6bea52-a78a-42c6-b441-08b1fdd4d4a0_7324d7bd-5b25-425a-96ab-a100ca9297cc/d92346f7-5140-4ddb-b284-a3b42995e5b0/skills/motion-reel/scripts
f=$1; cd $V && mkdir -p out/$f/seg && L=out/$f/render.log; : > $L
DUR=$(python3 -c "import json;print(json.load(open('$f/film.json'))['duration'])")
SEGS=$(python3 -c "
d=$DUR; a=0
while a < d - 1e-6: b=min(a+30, d); print('%g:%g' % (a, b)); a=b")
rc=0; : > out/$f/seg/list.txt
for r in $SEGS; do a=${r%:*}; b=${r#*:}; o=out/$f/seg/$a.mp4
  if [ ! -s $o ]; then echo "seg $r" >> $L
    timeout 3400 node $S/render.mjs --film $f --range $r --video-only --fps 30 --workers 3 >> $L 2>&1 || { rc=1; break; }
    mv out/$f/range_$a-$b.mp4 $o || { rc=1; break; }
  fi
  echo "file 'seg/$a.mp4'" >> out/$f/seg/list.txt
done
if [ $rc = 0 ]; then
  (cd out/$f && ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i seg/list.txt -c copy -movflags +faststart video_16x9.mp4) >> $L 2>&1 \
   && node $S/sfx.mjs $f >> $L 2>&1 && node $S/mix.mjs $f --music-db -10 --sfx-db -4 --vo-db 3 >> $L 2>&1; rc=$?
fi
echo "EXIT $rc" >> $L
