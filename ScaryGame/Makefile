# Play: make localserve, then open http://127.0.0.1:8000/
localserve:
	python3 devserver.py 8000

# Friends in OTHER HOUSES can join (a grown-up must agree; run localserve first)
tunnel:
	sh tools/tunnel.sh 8000

# Real-person voices (Piper, ~1.4 GB download; already there if Give A Home, Rehome has them)
voices:
	sh tools/get_voices.sh

# Remake the pixel-art pet sprite strips in assets/ (needs python3-pil)
sprites:
	python3 tools/make_dog_sprites.py
	python3 tools/make_bunny_sprites.py

# Headless Firefox check: loads the game, reports JS errors, saves a screenshot
test:
	bash tools/test/smoke.sh
