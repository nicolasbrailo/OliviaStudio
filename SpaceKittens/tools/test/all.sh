#!/bin/bash
# make test: all parts of the story, each its own browser and ports, AT_ONCE side by side
# (more at once makes every browser slow, and then the checks time out). Longest first.
cd "$(dirname "$0")/../.." || exit 1
mkdir -p test-shots
PARTS="planets1 blend live same blend2 care friends newcity king planets2 extras shop start city fun games rounds wish wyr bigger bday earth"
AT_ONCE=7
one() {
    T_ID="-$1" T_PORT=$((8807 + $2)) T_GD=$((4499 + $2)) timeout 120 bash tools/test/smoke.sh "$1" > "test-shots/$1.log" 2>&1 || echo "$1" >> test-shots/failed
}
export -f one
rm -f test-shots/failed
n=0; for part in $PARTS; do echo "$part $n"; n=$((n + 1)); done | xargs -P $AT_ONCE -L 1 bash -c 'one $0 $1'
for part in $PARTS; do echo "== $part"; grep -v '\.png$' "test-shots/$part.log"; done
[ ! -f test-shots/failed ] && echo "ALL PASS" || { echo "FAIL: $(tr '\n' ' ' < test-shots/failed)"; exit 1; }
