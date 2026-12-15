#!/bin/sh
# Run with sh scripts/media-fixtures.sh. Test source includes a moving stripe,
# frame-time digits and a white perimeter. Short 440 Hz cue each second.
set -eu
umask 077
dir=$(mktemp -d /tmp/concert.XXXXXX)
echo "$dir"
cd "$dir"
generate() { ffmpeg -nostdin -loglevel error "$@"; }
generate -f lavfi -i 'sine=frequency=440:duration=420' -af "volume='if(lt(mod(t,1),0.12),0.25,0)':eval=frame" -c:a aac cue.m4a
generate -i cue.m4a -t 5 short.mp3
generate -i cue.m4a -t 5 short.wav
printf invalid > invalid.mp4
video() {
  generate -f lavfi -i "testsrc=size=$1:rate=30:decimals=3" -i cue.m4a -t "$2" -vf 'format=yuv420p,drawbox=color=white:t=12' -c:v libx264 -preset ultrafast -g 30 -crf 19 -c:a copy "$3.mp4"
}
video 360x640 8 portrait
video 1920x1080 420 show
