rm -f out12/s_*.jpg; node render12.js still "$@" | grep -v 'GL Dr'; cd out12; a=();f='';l='';n=0;p='';for s in "$@";do a+=(-i s_$s.jpg);f+="[$n]scale=960:-1[v$n];";l+="[v$n]";p+="$((n%2*960))_$((n/2*540))|";n=$((n+1));done
ffmpeg -v error -y "${a[@]}" -filter_complex "$f${l}xstack=inputs=$n:layout=${p%|}" sheet.jpg
