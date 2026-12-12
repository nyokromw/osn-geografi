cd /tmp/claude-0/-home-user-osn-geografi/94d8461e-73a7-5f3c-8634-0bdceec582c0/scratchpad/video
done_="${DONE:-}"
while true; do
  for f in $(cat out/q912.list); do case " $done_ " in *" $f "*) continue;; esac; bash tools/finish2.sh $f > out/fin_$f.log 2>&1; echo "RENDERED $f $(grep ^EXIT out/$f/render.log)" >> out/q912.log; done_="$done_ $f"; done
  [ "$(wc -w < out/q912.list)" -ge 4 ] && [ "$(echo $done_ | wc -w)" -ge 4 ] && break; sleep 30
done
