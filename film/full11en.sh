mkdir -p out11; rm -f out11/doneb; export XI=1; python3 audio11.py
ffmpeg -v error -y -i score11.wav -af "volume=${VOL:-3.5}dB,aresample=192000,alimiter=limit=0.84:level=false:attack=3:release=60,aresample=48000" s11.wav
for r in 0 1 2 3; do ( for s in $(seq $((r*90)) 360 2519); do e=$((s+90)); node render11.js seq $s $((e>2520?2520:e)); done ) & done; wait
f=../dist/来源不明_中英双语.mp4
ffmpeg -v error -y -framerate 24 -i out11/b_%04d.jpg -i s11.wav -c:v libx264 -preset medium -crf 18 -maxrate 6M -bufsize 14M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf "scale=out_color_matrix=bt709:out_range=tv" -c:a aac -b:a 256k -movflags +faststart -shortest $f
ffmpeg -v error -y -i $f -vf "fps=1/2.19,scale=400:-1,tile=6x8" -frames:v 1 out11/qb.jpg; touch out11/doneb
