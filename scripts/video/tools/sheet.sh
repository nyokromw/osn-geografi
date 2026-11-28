#!/bin/bash
# usage: sheet.sh film t1,t2,... -> render stills and 3x3 contact sheets out/<film>/sheetN.png
V=/tmp/claude-0/-home-user-osn-geografi/94d8461e-73a7-5f3c-8634-0bdceec582c0/scratchpad/video
S=/root/.claude/plugins/synced/5c6bea52-a78a-42c6-b441-08b1fdd4d4a0_7324d7bd-5b25-425a-96ab-a100ca9297cc/d92346f7-5140-4ddb-b284-a3b42995e5b0/skills/motion-reel/scripts
cd $V && timeout 900 node $S/render.mjs --film $1 --at $2 > out/$1.stills.log 2>&1 || { tail -20 out/$1.stills.log; exit 1; }
cd out/$1/stills; IFS=, read -ra T <<< "$2"; n=0
for ((i=0;i<${#T[@]};i+=9)); do args=""; fl=""; c=0
  for ((j=i;j<i+9 && j<${#T[@]};j++)); do args="$args -i t${T[j]}.000.png"; fl="$fl[$c]scale=640:360,drawtext=text='${T[j]}':x=10:y=10:fontsize=32:fontcolor=red[v$c];"; c=$((c+1)); done
  while ((c<9)); do args="$args -f lavfi -i color=black:s=640x360:d=1"; fl="$fl[$c]null[v$c];"; c=$((c+1)); done
  ffmpeg -loglevel error -y $args -frames:v 1 -filter_complex "${fl}[v0][v1][v2][v3][v4][v5][v6][v7][v8]xstack=inputs=9:layout=0_0|w0_0|w0+w1_0|0_h0|w0_h0|w0+w1_h0|0_h0+h1|w0_h0+h1|w0+w1_h0+h1" ../sheet$n.png; n=$((n+1)); done
echo done $n
