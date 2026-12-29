// ===========================
// LETTER BUTTONS ON THE SCREEN (phones, tablets, Portal)
// ===========================
// Owner: "on the portal [mini device] the keyboard to write didnt show up so my dad couldnt do
// anything which means it wont work on a phone either". Every place where you type (your
// keeper's name, 💬 talk, phone texts, kittens, baby, friend codes) listens to a real keyboard,
// so a touch screen never opened one, and a new game got stuck at "Type a name first!".
// This draws big letters under the game when something wants typing AND the device has a touch
// screen. Each button sends a normal 'keydown' to the window, so those places need no changes.
// A new place to type: add it to typingNow(). A real key press hides the letters again.

const touchKeys = { box: null, view: null, keys: [], shift: false, open: true, was: null, touch: false };
touchKeys.touch = navigator.maxTouchPoints > 0 || 'ontouchstart' in window || !!(window.matchMedia && matchMedia('(any-pointer: coarse)').matches);
window.addEventListener('touchstart', () => { touchKeys.touch = true; }, { capture: true, passive: true });
window.addEventListener('keydown', e => { if (e.isTrusted && e.key && e.key.length === 1) touchKeys.touch = false; }, true);

// What is being typed into: { id, text (what is typed so far, if we can know), label, keep }
function typingNow() {
    if (keeperEditor) return { id: keeperEditor, text: keeperEditor.d.name, label: 'Name', keep: true };       // keep: ✓ only closes the letters, there is more to choose
    if (typeBox) return { id: typeBox, text: typeBox.text, label: '💬' };
    if (kittenNaming) return { id: kittenNaming, label: '🐱 Name' };
    if (babyNaming) return { id: babyNaming, label: '👶 Name' };
    if (codeEntry && codeEntry.text.active) return { id: codeEntry, text: codeEntry.value, label: '🌐 Code' };
    return null;
}
function sendKey(key) {
    window.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    window.dispatchEvent(new KeyboardEvent('keyup', { key, bubbles: true, cancelable: true }));
}
function pressTouchKey(k) {
    const T = typingNow();
    if (!T) return;
    if (k === '⇧') touchKeys.shift = !touchKeys.shift;
    else if (k === '▼') touchKeys.open = false;
    else if (k === '✓') { if (T.keep) touchKeys.open = false; else sendKey('Enter'); }
    else if (k === '✕') sendKey('Escape');
    else if (k === '⌫') sendKey('Backspace');
    else if (k === 'space') sendKey(' ');
    else { sendKey(touchKeys.shift ? k.toUpperCase() : k); touchKeys.shift = false; }
    updateTouchKeys();
}

function buildTouchKeys() {
    const css = document.createElement('style');
    css.textContent = `
#touch-keys { position: fixed; left: 0; right: 0; bottom: 0; z-index: 50; background: #2c3e50f2; padding: 6px 4px 8px; display: none; touch-action: none; user-select: none; -webkit-user-select: none; font-family: sans-serif; }
#touch-keys .row { display: flex; justify-content: center; gap: 1%; margin-top: 5px; }
#touch-keys .key { flex: 1 1 0; max-width: 9vw; height: min(7vh, 52px); min-height: 34px; border: 0; border-radius: 8px; background: #faf6ee; color: #2e2b27; font-size: min(5vh, 24px); font-weight: bold; padding: 0; touch-action: none; }
#touch-keys .key.wide { max-width: 40vw; flex-grow: 4; } #touch-keys .key.mid { max-width: 18vw; flex-grow: 2; }
#touch-keys .key.go { background: #3a9a5a; color: #fff; } #touch-keys .key.on { background: #ffd76a; }
#touch-keys .view { text-align: center; color: #fff; font-size: min(5vh, 22px); min-height: 1.2em; overflow: hidden; white-space: nowrap; }
#touch-keys-open { position: fixed; right: 10px; top: 45%; z-index: 50; display: none; border: 3px solid #fff; border-radius: 14px; background: #3a7ad8; color: #fff; font: bold 18px sans-serif; padding: 12px 14px; }`;
    document.head.appendChild(css);
    const box = touchKeys.box = document.createElement('div'), opener = touchKeys.opener = document.createElement('button');
    box.id = 'touch-keys'; opener.id = 'touch-keys-open'; opener.textContent = '⌨️ Type';
    // No event of these buttons may reach the game underneath
    const tapOn = (el, f) => { for (const ev of ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'click']) el.addEventListener(ev, e => { e.stopPropagation(); if (e.cancelable) e.preventDefault(); if (ev === 'pointerdown') f(e); }); };
    touchKeys.view = document.createElement('div'); touchKeys.view.className = 'view'; box.appendChild(touchKeys.view);
    for (const row of [[...'1234567890'], [...'qwertyuiop'], [...'asdfghjkl', "'"], ['⇧', ...'zxcvbnm', '-', '⌫'], ['▼', 'space', '✕', '✓']]) {
        const r = document.createElement('div'); r.className = 'row';
        for (const k of row) {
            const b = document.createElement('button'); b.className = 'key' + (k === 'space' ? ' wide' : ['▼', '✕', '✓'].includes(k) ? ' mid' : '') + (k === '✓' ? ' go' : ''); b.textContent = k; b.dataset.key = k;
            tapOn(b, () => pressTouchKey(k)); r.appendChild(b); touchKeys.keys.push(b);
        }
        box.appendChild(r);
    }
    tapOn(box, () => {}); tapOn(opener, () => { touchKeys.open = true; updateTouchKeys(); });
    document.body.append(box, opener);
}

function updateTouchKeys() {
    const T = touchKeys.touch ? typingNow() : null;
    if (T && T.id !== touchKeys.was) { touchKeys.open = true; touchKeys.shift = !T.text; }      // a new thing to type: letters up, first one big
    touchKeys.was = T && T.id;
    touchKeys.box.style.display = T && touchKeys.open ? 'block' : 'none';
    touchKeys.opener.style.display = T && !touchKeys.open ? 'block' : 'none';
    if (!T) return;
    touchKeys.view.textContent = T.text === undefined ? T.label : `${T.label}: ${T.text}|`;
    for (const b of touchKeys.keys) { const k = b.dataset.key; if (/^[a-z]$/.test(k)) b.textContent = touchKeys.shift ? k.toUpperCase() : k; else if (k === '⇧') b.classList.toggle('on', touchKeys.shift); }
}
buildTouchKeys();
setInterval(updateTouchKeys, 200);
