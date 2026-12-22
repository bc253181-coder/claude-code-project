rm -f out5/a_* out5/done
for r in "0 480" "480 965" "965 1440" "1440 1926"; do node render5.js seq $r & done; wait
f=../dist/AI有多快.mp4
ffmpeg -v error -y -framerate 30 -i out5/a_%04d.jpg -i s5.wav -c:v libx264 -preset fast -crf 23 -maxrate 11M -bufsize 22M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf "scale=out_color_matrix=bt709:out_range=tv" -c:a aac -b:a 256k -movflags +faststart -shortest $f
ffmpeg -v error -y -i $f -vf "fps=1.4,scale=380:-1,tile=6x15" -frames:v 1 out5/q.jpg; touch out5/done
