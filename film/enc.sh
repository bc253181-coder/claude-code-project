ffmpeg -v error -y -framerate 24 -i out2/f_%04d.jpg -i score2.wav -c:v libx264 -preset medium -crf 20 -maxrate 18M -bufsize 30M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf "scale=out_color_matrix=bt709:out_range=tv" -c:a aac -b:a 256k -movflags +faststart -shortest ../dist/四城.mp4
ffprobe -v error -show_entries format=duration,size -of csv ../dist/四城.mp4
