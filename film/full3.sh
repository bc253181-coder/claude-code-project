rm -f out3/a_* out3/b_*
(python3 audio3.py 0; python3 audio3.py 1) &
for r in "0 732" "732 1464"; do TW=0 node render3.js seq $r & done
for r in "0 744" "744 1488"; do TW=1 node render3.js seq $r & done
wait
for x in "a 亚洲国旗_A版_48面" "b 亚洲国旗_B版_49面含台湾"; do set -- $x
ffmpeg -v error -y -framerate 30 -i out3/$1_%04d.jpg -i score3$1.wav -c:v libx264 -preset medium -crf 21 -maxrate 22M -bufsize 40M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf "scale=out_color_matrix=bt709:out_range=tv" -c:a aac -b:a 256k -movflags +faststart -shortest ../dist/$2.mp4 &
done; wait; touch out3/done
