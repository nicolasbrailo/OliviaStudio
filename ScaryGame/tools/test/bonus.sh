# Helpers for playing story and bonus chapters with a robot (source me after setting
# T_NAME, T_PORT, T_GD; different ones run side by side). `s` = the scene inside j.
#   j 'code'   until_ 'cond' [tries]   go(room,x,y) and use(name|kind) inside j
#   $free      no talk, no fright      song = play the simon game   pick 'label' = press that answer
cd "$(dirname "${BASH_SOURCE[0]}")/../.."; . tools/test/lib.sh; trap down EXIT; up
j() { q "(()=>{const s=game.scene.scenes[0];$1;return 1})()" >/dev/null; }
until_() { local i; for i in $(seq ${2:-40}); do q "!!($1)" | grep -q true && return; sleep .25; done; echo "TIMEOUT $1 $(q '[phase,player.room,talking.on,monster.state,fright&&fright.kind]')"; }
free='!talking.on&&!fright&&!talkQueue.length'
tap 400 225; sleep .8
# talks go fast: every line lasts 12 frames and has no voice
q '(()=>{const o=nextLine;nextLine=()=>{o();talking.t=12;talking.voice="none";talking.id++};return 1})()' >/dev/null
j "window.go=(r,x,y)=>appearIn(s,r,x,y,50);window.use=n=>{const S=spots.find(x=>x.room===player.room&&(x.name===n||x.kind===n));if(S)playerUse(S);else __errs.push('no spot '+n)}"
song() { until_ "fright&&fright.kind==='bonusSimon'" 80; j "const iv=setInterval(()=>{if(!fright||fright.kind!=='bonusSimon'){clearInterval(iv);return}if(bonusBits[bonusBits.length-5].text.startsWith('Now')){clearInterval(iv);const pads=bonusBits.slice(-4);simon.seq.forEach(i=>pads[i].emit('pointerdown',{},0,0,null))}},100)"; until_ "!fright||fright.kind!=='bonusSimon'" 60; }
pick() { until_ "fright&&fright.kind==='bonusChoice'" 80; j "bonusBits.find(b=>b.label&&b.label.text.includes('$1')).emit('pointerdown',{},0,0,null)"; sleep .3; }
