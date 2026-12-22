rm -f out6/a_* out6/done
# 交错分段，四路负载均衡
for r in "0 300;700 860" "300 504;504 700;860 960" "960 1212;1500 1752" "1212 1500"; do ( IFS=';'; for s in $r; do IFS=' '; AA=2 node render6.js seq $s; done ) & done; wait
f=../dist/巨碑.mp4
ffmpeg -v error -y -framerate 24 -i out6/a_%04d.jpg -i s6.wav -c:v libx264 -preset medium -crf 19 -maxrate 14M -bufsize 28M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf "scale=out_color_matrix=bt709:out_range=tv" -c:a aac -b:a 256k -movflags +faststart -shortest $f
ffmpeg -v error -y -i $f -vf "fps=1,scale=380:-1,tile=6x13" -frames:v 1 out6/q.jpg; touch out6/done
