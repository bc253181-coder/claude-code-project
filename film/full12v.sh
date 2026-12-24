# 纯原声版：没有配乐和音效，只有三句现场原声。先渲染好 out12/a_*.jpg（见 full12.sh），再跑这个
python3 voiceonly12.py && ffmpeg -v error -y -i score12v.wav -af "volume=-2dB" -ar 48000 s12v.wav
ffmpeg -v error -y -framerate 24 -i out12/a_%04d.jpg -i s12v.wav -c:v libx264 -preset medium -crf 23 -maxrate 9M -bufsize 18M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf "scale=out_color_matrix=bt709:out_range=tv" -c:a aac -b:a 256k -movflags +faststart -shortest "${1:-out12/film.mp4}"
