#!/bin/sh
# Real-person voices for Stella and Leo (devserver.py /tts, voice.js):
# Piper, an offline neural speech program, and one voice each, put in
# ~/.local/share/gahr-voices. Without them the game uses espeak-ng (robotic).
set -e
D="$HOME/.local/share/gahr-voices"
mkdir -p "$D" && cd "$D"
curl -sL -o piper.tar.gz https://github.com/rhasspy/piper/releases/download/2023.11.14-2/piper_linux_x86_64.tar.gz
echo "a50cb45f355b7af1f6d758c1b360717877ba0a398cc8cbe6d2a7a3a26e225992  piper.tar.gz" | sha256sum -c -
tar xzf piper.tar.gz
B=https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/en
# The two game voices, plus every other free English voice for voices.html
for v in en_GB/jenny_dioco/medium/en_GB-jenny_dioco-medium en_US/joe/medium/en_US-joe-medium \
    en_GB/alan/medium/en_GB-alan-medium en_GB/alba/medium/en_GB-alba-medium en_GB/cori/medium/en_GB-cori-medium \
    en_GB/northern_english_male/medium/en_GB-northern_english_male-medium en_GB/southern_english_female/low/en_GB-southern_english_female-low \
    en_US/amy/medium/en_US-amy-medium en_US/bryce/medium/en_US-bryce-medium en_US/danny/low/en_US-danny-low \
    en_US/hfc_female/medium/en_US-hfc_female-medium en_US/hfc_male/medium/en_US-hfc_male-medium en_US/john/medium/en_US-john-medium \
    en_US/kathleen/low/en_US-kathleen-low en_US/kristin/medium/en_US-kristin-medium en_US/kusal/medium/en_US-kusal-medium \
    en_US/lessac/medium/en_US-lessac-medium en_US/ljspeech/medium/en_US-ljspeech-medium en_US/norman/medium/en_US-norman-medium \
    en_US/reza_ibrahim/medium/en_US-reza_ibrahim-medium en_US/ryan/medium/en_US-ryan-medium en_US/sam/medium/en_US-sam-medium; do
    n=$(basename "$v")
    curl -sL -o "$n.onnx" "$B/$v.onnx"
    curl -sL -o "$n.onnx.json" "$B/$v.onnx.json"
done
echo "Voices ready in $D. Restart make localserve."
