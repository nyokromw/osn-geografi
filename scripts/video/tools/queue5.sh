#!/bin/bash
# detached sequential render + pack queue; progress lines in out/queue.log
V=/tmp/claude-0/-home-user-osn-geografi/94d8461e-73a7-5f3c-8634-0bdceec582c0/scratchpad/video; cd $V
for p in "b05n25 B05-25" "b05n26 B05-26"; do
  set -- $p; f=$1; c=$2
  if ls FINAL | grep -q "OSNGEO_${c}_.*FINAL.mp4"; then echo "SKIP $c" >> out/queue.log; continue; fi
  while [ ! -f $f/READY ]; do sleep 60; done
  mkdir -p out/$f; echo "START $c $(date +%H:%M)" >> out/queue.log
  bash tools/finish2.sh $f > out/$f/render.log 2>&1; echo "EXIT $?" >> out/$f/render.log
  bash tools/pack.sh $f $c > out/$f/pack.log 2>&1
  if ls FINAL | grep -q "OSNGEO_${c}_.*FINAL.mp4"; then echo "PACKED $c $(date +%H:%M)" >> out/queue.log; else echo "FAILED $c $(date +%H:%M)" >> out/queue.log; fi
done
echo "QUEUE5 DONE" >> out/queue.log
