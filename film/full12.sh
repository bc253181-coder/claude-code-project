rm -f out12/done; NF=4009
ffmpeg -v error -y -i score12.wav -af "volume=${VOL:-2.5}dB,aresample=192000,alimiter=limit=0.84:level=false:attack=3:release=60,aresample=48000" s12.wav
for r in 0 1 2 3; do ( for s in $(seq $((r*90)) 360 $((NF-1))); do e=$((s+90)); SCORE=1 node render12.js seq $s $((e>NF?NF:e)); done ) & done; wait
f=/home/user/film/你们的生命不会呐喊吗.mp4
ffmpeg -v error -y -framerate 24 -i out12/a_%04d.jpg -i s12.wav -c:v libx264 -preset medium -crf 19 -maxrate 12M -bufsize 24M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf "scale=out_color_matrix=bt709:out_range=tv" -c:a aac -b:a 256k -movflags +faststart -shortest $f
ffmpeg -v error -y -i $f -vf "fps=1/3.05,scale=400:-1,tile=6x8" -frames:v 1 out12/q.jpg; touch out12/done
