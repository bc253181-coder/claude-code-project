rm -f out4/a_* out4/b_* out4/done
for r in "0 500" "500 1010" "1010 1510" "1510 2016"; do XI=1 node render4.js seq $r & done; wait
(cd out4; for i in $(seq 0 270); do f=$(printf %04d $i); ln b_$f.jpg a_$f.jpg; done; for i in $(seq 294 1551); do ln b_$(printf %04d $((i+144))).jpg a_$(printf %04d $i).jpg; done)
for r in "271 294" "1552 1660" "1660 1766" "1766 1872"; do XI=0 node render4.js seq $r & done; wait
bash enc5.sh
