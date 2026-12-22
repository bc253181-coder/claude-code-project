rm -f out8/a_* out8/done
( python3 audio8.py && ffmpeg -v error -y -i score8.wav -af "aresample=192000,alimiter=limit=0.84:level=false:attack=3:release=60,aresample=48000" s8.wav ) &
for r in 0 1 2 3; do ( for s in $(seq $((r*103)) 412 2471); do e=$((s+103)); node render8.js seq $s $((e>2472?2472:e)); done ) & done; wait
f=../dist/水位.mp4
ffmpeg -v error -y -framerate 24 -i out8/a_%04d.jpg -i s8.wav -c:v libx264 -preset fast -crf 20 -maxrate 14M -bufsize 28M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf "scale=out_color_matrix=bt709:out_range=tv" -c:a aac -b:a 256k -movflags +faststart -shortest $f
ffmpeg -v error -y -i $f -vf "fps=1/2.4,scale=400:-1,tile=6x8" -frames:v 1 out8/q.jpg; touch out8/done
