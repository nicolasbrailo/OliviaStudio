#!/bin/bash
# make test: all parts of the story, tested side by side (each its own browser and ports)
cd "$(dirname "$0")/../.." || exit 1
mkdir -p test-shots
n=0; pids=()
for part in start earth shop city king extras fun games; do
    T_ID="-$part" T_PORT=$((8807 + n)) T_GD=$((4499 + n)) timeout 100 bash tools/test/smoke.sh $part > "test-shots/$part.log" 2>&1 & pids+=($!)
    n=$((n + 1))
done
BAD=0
for p in "${pids[@]}"; do wait "$p" || BAD=1; done
for part in start earth shop city king extras fun games; do echo "== $part"; grep -v '\.png$' "test-shots/$part.log"; done
[ $BAD = 0 ] && echo "ALL PASS" || { echo "FAIL"; exit 1; }
