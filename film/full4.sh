rm -f out4/a_* out4/b_* out4/done
for r in "0 500" "500 1010" "1010 1510" "1510 2016"; do XI=1 node render4.js seq $r & done; wait
(cd out4; for i in $(seq 0 270); do f=$(printf %04d $i); ln b_$f.jpg a_$f.jpg; done; for i in $(seq 294 1551); do ln b_$(printf %04d $((i+144))).jpg a_$(printf %04d $i).jpg; done)
for r in "271 294" "1552 1660" "1660 1766" "1766 1872"; do XI=0 node render4.js seq $r & done; wait
for x in "a 谁影响了世界_A版_9位" "b 谁影响了世界_B版_10位含习近平"; do set -- $x
ffmpeg -v error -y -framerate 30 -i out4/$1_%04d.jpg -i score4$1.wav -c:v libx264 -preset medium -crf 23 -maxrate 14M -bufsize 28M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf "scale=out_color_matrix=bt709:out_range=tv" -c:a aac -b:a 256k -movflags +faststart -shortest ../dist/$2.mp4
ffmpeg -v error -y -i ../dist/$2.mp4 -vf "fps=1.25,scale=380:-1,tile=8x11" -frames:v 1 out4/q$1.jpg; done; touch out4/done
