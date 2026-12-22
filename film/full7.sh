rm -f out7/a_* out7/done
( python3 audio7.py && ffmpeg -v error -y -i score7.wav -af "aresample=192000,alimiter=limit=0.84:level=false:attack=3:release=60,aresample=48000" s7.wav ) &
for r in "0 270;1750 1960" "270 700;1960 2060" "700 1450;2060 2130" "1450 1750;2130 2490"; do ( IFS=';'; for s in $r; do IFS=' '; node render7.js seq $s; done ) & done; wait
f=../dist/影子没有国籍.mp4
ffmpeg -v error -y -framerate 30 -i out7/a_%04d.jpg -i s7.wav -c:v libx264 -preset fast -crf 21 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf "scale=out_color_matrix=bt709:out_range=tv" -c:a aac -b:a 256k -movflags +faststart -shortest $f
ffmpeg -v error -y -i $f -vf "fps=1/2,scale=400:-1,tile=6x7" -frames:v 1 out7/q.jpg; touch out7/done
