#!/bin/bash
# Yerel çiziciyi derler. ISPC yoksa resmi sürümü indirir.
set -e; cd "$(dirname "$0")"; I=${ISPC:-$(ls ispc-*/bin/ispc 2>/dev/null | head -1 || true)}
if [ -z "$I" ]; then curl -sL https://github.com/ispc/ispc/releases/download/v1.25.0/ispc-v1.25.0-linux.tar.gz | tar xz; I=$(ls ispc-*/bin/ispc); fi
$I ciz.ispc -o ciz.o -h ciz_ispc.h --target=${HEDEF:-avx512skx-x16} -O3 --math-lib=fast --opt=fast-math --pic --woff
N=$(dirname "$(dirname "$(readlink -f "$(which node)")")"); g++ -O3 -march=native -std=c++17 -shared -fPIC -I"$N/include/node" ciz.cpp ciz.o -o ciz.node && echo "derlendi: yerel/ciz.node"
