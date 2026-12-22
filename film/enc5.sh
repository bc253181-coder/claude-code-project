for x in "a 谁影响了世界_A版_9位_授权照片" "b 谁影响了世界_B版_10位含习近平_授权照片"; do set -- $x
( f=../dist/$2.mp4; ffmpeg -v error -y -framerate 30 -i out4/$1_%04d.jpg -i score4$1.wav -c:v libx264 -preset fast -crf 25 -maxrate 11M -bufsize 22M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf "scale=out_color_matrix=bt709:out_range=tv" -c:a aac -b:a 256k -movflags +faststart -shortest $f
ffmpeg -v error -y -i $f -vf "fps=1.25,scale=300:-1,tile=8x11" -frames:v 1 out4/q$1.jpg ) & done; wait; touch out4/done
