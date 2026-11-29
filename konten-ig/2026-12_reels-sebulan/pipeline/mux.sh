#!/bin/bash
# mux video + audio, loudness -14 LUFS
id=$1; out=$2
ffmpeg -loglevel error -y -i video/${id}_v.mp4 -i video/${id}_a.wav -filter_complex "[1:a]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -ac 2 -shortest -movflags +faststart "$out"
