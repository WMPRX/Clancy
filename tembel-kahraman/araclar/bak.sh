#!/bin/bash
# bak.sh <ad> <kucult> <en> <sutun> <n> <zamanlar...>: her zaman listesi ayrı süreçte
ad=$1; ku=$2; en=$3; su=$4; n=$5; shift 5; i=0
for z in "$@"; do i=$((i+1)); node araclar/render.mjs uzayli-kargo kare "$z" --kucult $ku --n $n --en $en --sutun $su --ad $ad$i 2>&1 | grep -v "UYARI\|GPU" & done; wait
