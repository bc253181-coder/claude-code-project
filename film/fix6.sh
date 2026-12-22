rm -f out6/done
for i in $(seq 0 503) $(seq 864 1055) $(seq 1212 1751);do rm -f out6/a_$(printf %04d $i).jpg;done
for r in "0 170;1212 1360" "170 330;1360 1500" "330 504;1500 1640" "864 1056;1640 1752"; do ( IFS=';'; for s in $r; do IFS=' '; AA=2 node render6.js seq $s; done ) & done; wait
f=../dist/巨碑.mp4
ffmpeg -v error -y -framerate 24 -i out6/a_%04d.jpg -i s6.wav -c:v libx264 -preset fast -crf 22 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf "scale=out_color_matrix=bt709:out_range=tv" -c:a aac -b:a 256k -movflags +faststart -shortest $f
ffmpeg -v error -y -i $f -vf "fps=1/3,scale=480:-1,tile=5x5" -frames:v 1 out6/q.jpg; touch out6/done
