mkdir -p out9; rm -f out9/done; python3 audio9.py
ffmpeg -v error -y -i score9.wav -af "volume=-1dB,aresample=192000,alimiter=limit=0.84:level=false:attack=3:release=60,aresample=48000" s9.wav
for r in 0 1 2 3; do ( for s in $(seq $((r*66)) 264 2639); do e=$((s+66)); node render9.js seq $s $((e>2640?2640:e)); done ) & done; wait
f=../dist/烟雨江南.mp4
ffmpeg -v error -y -framerate 24 -i out9/a_%04d.jpg -i s9.wav -c:v libx264 -preset medium -crf 20 -maxrate 5500k -bufsize 14M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf "scale=out_color_matrix=bt709:out_range=tv" -c:a aac -b:a 256k -movflags +faststart -shortest $f
ffmpeg -v error -y -i $f -vf "fps=1/2.3,scale=400:-1,tile=6x8" -frames:v 1 out9/q.jpg; touch out9/done
