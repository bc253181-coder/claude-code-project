mkdir -p out10; rm -f out10/done; python3 audio10.py
ffmpeg -v error -y -i score10.wav -af "volume=3.5dB,aresample=192000,alimiter=limit=0.84:level=false:attack=3:release=60,aresample=48000" s10.wav
for r in 0 1 2 3; do ( for s in $(seq $((r*58)) 232 2313); do e=$((s+58)); node render10.js seq $s $((e>2314?2314:e)); done ) & done; wait
f=../dist/座次.mp4
ffmpeg -v error -y -framerate 24 -i out10/a_%04d.jpg -i s10.wav -c:v libx264 -preset medium -crf 18 -maxrate 9M -bufsize 18M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf "scale=out_color_matrix=bt709:out_range=tv" -c:a aac -b:a 256k -movflags +faststart -shortest $f
ffmpeg -v error -y -i $f -vf "fps=1/2.05,scale=400:-1,tile=6x8" -frames:v 1 out10/q.jpg; touch out10/done
