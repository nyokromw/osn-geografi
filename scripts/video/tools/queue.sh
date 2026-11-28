#!/bin/bash
# usage: queue.sh prevfilm film -> wait for prev EXIT then finish film
V=/tmp/claude-0/-home-user-osn-geografi/94d8461e-73a7-5f3c-8634-0bdceec582c0/scratchpad/video
until grep -q "^EXIT" $V/out/$1/render.log 2>/dev/null; do sleep 15; done
bash $V/tools/finish.sh $2
