# 并行出样张: sheet.sh t1 t2 ...
rm -f out2/s_*; for t in "$@"; do echo $t; done | xargs -P4 -n $(( ($#+3)/4 )) node render2.js still 2>&1 | grep -v -E 'GL Dr|pts'
cd out2; a=(); f=""; i=0; for t in "$@"; do a+=(-i s_$t.jpg); f+="[$i:v]crop=1920:804:0:138,scale=960:-1[v$i];"; i=$((i+1)); done
l=""; for((k=0;k<i;k++)); do l+="[v$k]"; done; p=""; for((k=0;k<i;k++)); do p+="$((k%2*960))_$((k/2*402))|"; done
ffmpeg -v error -y "${a[@]}" -filter_complex "$f${l}xstack=inputs=$i:layout=${p%|}" sheet.jpg
