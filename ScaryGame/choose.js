// ===========================
// 🎭 PLAY AS: six ways to choose who you are
// ===========================
// Owner: "make it differnt the button were you can click on a character and you play as them any ideas for that",
// then "all ideas": 🚶 party room, 🚪 mirror, 🎪 stage, 🃏 cards, 🎡 wheel, 🖼️ haunted gallery. The button on the
// title screen shows YOUR character, who waves. Who there is and when they are open: PLAY_AS in skins.js (this file
// replaces its openSkins and skinButton). Store 'chooseView' = the way you used last. One row in CHOOSE per way:
// [icon, name, build(S)]; build draws with S.put / S.text / S.btn and may return a function for every frame.
// Pictures are made one per frame (S.later), painting 40 at once would take long.

// What they say when you choose them (all the others say their line `a` from MASKS)
const HELLO = {
    [PLAYER_NAME]: 'Hello, it is me, Suzy! Shall we go and find some clues?', [CAT_NAME]: 'You have chosen the cat. Of course you have.', [OWL_NAME]: 'Good evening. I knew that you would pick me.', [FOX_NAME]: 'What a pleasure. Please, after you.',
    [NORA_NAME]: 'Hello! Can we go and jump into some puddles?', [REEL_NAME]: 'Lights, camera, and action! You are the star!', [TILDA_NAME]: 'Hello, my love. Shall I hold something for you?'
};
const helloOf = n => { const M = skinMask(n)[0]; return HELLO[n] || (M && M.a) || 'Hello! I am so glad that you picked me!'; };
const helloVoice = n => n === PLAYER_NAME ? MY_VOICE : (([v, rate]) => ({ v, rate }))(skinMask(n)[0].v);

const CHOOSE = [
    ['🚶', 'Party', S => {
        const g = S.put(S.scene.add.graphics(), 1), who = [], crown = S.text(0, 0, '👇 YOU', '18px', '#ffd76a', 90), tag = S.text(0, 0, '', '16px', '#ffd76a', 90); let t = 0;
        for (let y = 0; y < 8; y++) for (let x = 0; x < 15; x++) g.fillStyle((x + y) % 2 ? 0x3a2c52 : 0x2c2142, 1).fillRect(25 + x * 50, 140 + y * 44, 50, 44); g.fillStyle(0x4a2a4a, 1).fillRect(25, 84, 750, 56); for (let i = 0; i < 25; i++) g.fillStyle([0xff6b8a, 0xffd76a, 0x6ad0ff, 0x8be07a, 0xc08aff][i % 5], 1).fillTriangle(30 + i * 30, 88, 54 + i * 30, 88, 42 + i * 30, 108);
        const closed = PLAY_AS.length - S.open.length; if (closed) S.text(400, 124, `🔒 ${closed} are not here yet. Look at 🃏 to see how you get them!`, '15px', '#c8b8e0');
        S.open.forEach(n => S.later(() => { const o = S.pic(n, S.rnd(60, 740), S.rnd(215, 480), 62); Object.assign(o, { n, tx: o.x, ty: o.y, wait: S.rnd(10, 200), z0: o.scaleX }); o.setInteractive({ useHandCursor: true }); o.on('pointerdown', () => { S.choose(n); o.wait = 160; o.tx = o.x; o.ty = o.y; o.hop = 60; }); o.on('pointerover', () => { S.over = o; }); o.on('pointerout', () => { if (S.over === o) S.over = null; }); who.push(o); }));
        return () => { t++; const me = skinNow(); for (const o of who) { const dx = o.tx - o.x, dy = o.ty - o.y, d = Math.hypot(dx, dy); if (d > 2) { o.x += dx / d * 0.9; o.y += dy / d * 0.7; o.setFlipX(dx < 0).setFrame(1 + Math.floor(t / 9) % 2); } else { o.setFrame(o.wait % 60 > 40 ? 3 : 0); if (--o.wait <= 0) { o.wait = S.rnd(60, 320); o.tx = S.rnd(50, 750); o.ty = S.rnd(210, 485); } } if (o.hop > 0) { o.hop--; o.setFrame(3); } o.setOrigin(0.5, 1 + (o.hop > 0 ? Math.abs(Math.sin(o.hop / 6)) * 0.25 : 0)).setDepth(S.D + 5 + o.y / 10); if (o.n === me) crown.setPosition(o.x, o.y - o.displayHeight - 14); } const v = S.over; tag.setText(v ? v.n : ''); if (v) tag.setPosition(Math.max(60, Math.min(740, v.x)), v.y + 10); };
    }],
    ['🚪', 'Mirror', S => {
        const g = S.put(S.scene.add.graphics(), 1), n = () => PLAY_AS[S.at][0]; let big = null, small = null, t = 0, fog = 0; g.fillStyle(0x3a2a34, 1).fillRect(40, 84, 720, 330).fillStyle(0x4a3424, 1).fillRect(40, 414, 720, 82); for (let i = 0; i < 9; i++) g.fillStyle(0x000000, 0.12).fillRect(40 + i * 80, 84, 40, 330); g.fillStyle(0xb8862a, 1).fillRoundedRect(290, 92, 220, 376, 100).fillStyle(0x8a9ab8, 1).fillRoundedRect(304, 106, 192, 348, 88); for (let i = 0; i < 8; i++) for (const k of [-1, 1]) g.fillStyle(0xfff0b0, 1).fillCircle(400 + k * 124, 150 + i * 38, 7);
        const mist = S.put(S.scene.add.graphics(), 8), name = S.text(400, 482, '', '24px'), show = () => { if (big) big.destroy(); big = S.pic(n(), 400, 440, 250); name.setText(S.open.includes(n()) ? n() : '???'); S.tell(n()); fog = 30; }; small = S.pic(skinNow(), 180, 480, 150); show(); S.arrows(d => { S.at = (S.at + d + PLAY_AS.length) % PLAY_AS.length; Sounds.pop(); show(); }, () => { if (S.choose(n())) { small.destroy(); small = S.pic(n(), 180, 480, 150); fog = 30; } });
        return () => { t++; if (fog) fog--; mist.clear().fillStyle(0xe8f0ff, fog / 30).fillRoundedRect(304, 106, 192, 348, 88).fillStyle(0xffffff, 0.12).fillTriangle(330, 420, 350, 130, 400, 130); const f = t % 160 > 120 ? 3 : 0; big.setFrame(f).setFlipX(true); small.setFrame(f); };
    }],
    ['🎪', 'Stage', S => {
        const g = S.put(S.scene.add.graphics(), 1), cur = S.put(S.scene.add.graphics(), 20), n = () => PLAY_AS[S.at][0], name = S.text(400, 474, '', '24px', '#ffd76a', 22), says = S.text(400, 118, '', '17px', '#ffffff', 22).setWordWrapWidth(520); let o = null, t = 0, wide = 0, next = true, spoke = true;
        g.fillStyle(0x140c18, 1).fillRect(60, 84, 680, 320).fillStyle(0x7a5030, 1).fillRect(60, 404, 680, 56); for (let i = 0; i < 9; i++) g.fillStyle(0x000000, 0.18).fillRect(60 + i * 76, 404, 3, 56); g.fillStyle(0xfff2c0, 0.12).fillTriangle(400, 84, 250, 440, 550, 440).fillStyle(0xfff2c0, 0.2).fillEllipse(400, 440, 300, 34);
        S.arrows(d => { S.at = (S.at + d + PLAY_AS.length) % PLAY_AS.length; next = true; Sounds.pop(); }, () => { if (!next) S.choose(n(), false); });
        return () => { t++; if (next) { wide = Math.max(0, wide - 0.06); if (!wide) { if (o) o.destroy(); o = S.pic(n(), 130, 440, 200); name.setText(S.open.includes(n()) ? n() : '???'); says.setText(''); S.tell(n()); next = spoke = false; } } else wide = Math.min(1, wide + 0.035);
            if (o && !next) { if (o.x < 398) { o.x += 3.4; o.setFrame(1 + Math.floor(t / 8) % 2); } else { o.setFrame(t % 90 < 50 ? 3 : 0); if (!spoke) { spoke = true; if (S.open.includes(n())) { says.setText(`"${helloOf(n())}"`); S.hello(n()); } else says.setText('Shh! It is still a secret who this is.'); } } }
            cur.clear(); for (const k of [-1, 1]) { const w = 340 - wide * 262; for (let i = 0; i < 8; i++) cur.fillStyle(i % 2 ? 0x8a1a2a : 0xa82436, 1).fillRect(k < 0 ? 60 + i * w / 8 : 740 - (i + 1) * w / 8, 84, w / 8 + 1, 362); } cur.fillStyle(0xc83a4a, 1).fillRect(50, 72, 700, 24); for (let i = 0; i < 14; i++) cur.fillStyle(0xd8a83a, 1).fillCircle(75 + i * 50, 96, 8); };
    }],
    ['🃏', 'Cards', S => {
        const g = S.put(S.scene.add.graphics(), 1), X = i => 40 + (i % 11) * 72, Y = i => 132 + Math.floor(i / 11) * 102, big = []; let on = -1, t = 0, side = 0, front = null, back = null, face = null; const box = (i, me) => g.fillStyle(me ? 0x2a5a3a : S.open.includes(PLAY_AS[i][0]) ? 0x2a2236 : 0x131017, 1).fillRoundedRect(X(i) - 34, Y(i) - 47, 68, 96, 9).lineStyle(me ? 4 : 2, me ? 0x8af0a8 : 0x8a6ab0, 1).strokeRoundedRect(X(i) - 34, Y(i) - 47, 68, 96, 9), boxes = () => { g.clear(); PLAY_AS.forEach(([n], i) => box(i, n === skinNow())); }; boxes();
        PLAY_AS.forEach(([n], i) => { const ok = S.open.includes(n); S.later(() => S.pic(n, X(i), Y(i) + 26, 66, 60)); S.text(X(i), Y(i) + 39, ok ? n : '???', n.length > 8 ? '9px' : '12px', ok ? '#eae4d8' : '#6a6474'); if (S.fresh.includes(n)) S.text(X(i) + 18, Y(i) - 40, 'NEW', '12px', '#ffd76a', 6); S.zone(X(i), Y(i), 70, 98, () => { if (on < 0) turn(i); }); });
        const shut = () => { big.forEach(b => b.destroy()); big.length = 0; on = -1; }, keep = (o, d) => { S.put(o, d); big.push(o); return o; };
        const turn = i => {
            const [n] = PLAY_AS[i], ok = S.open.includes(n); on = i; side = 0; t = 0; Sounds.pop(); S.tell(n); keep(S.scene.add.rectangle(400, 300, 800, 600, 0x050308, 0.8).setInteractive(), 30).on('pointerdown', () => { if (t > 20) shut(); });
            front = keep(S.scene.add.container(400, 270), 32); back = keep(S.scene.add.container(400, 270), 32); for (const [c, q] of [[front, 0x3a2a56], [back, 0x7a2432]]) { const b = S.scene.add.graphics(); b.fillStyle(q, 1).fillRoundedRect(-140, -180, 280, 360, 20).lineStyle(6, 0xffd76a, 1).strokeRoundedRect(-140, -180, 280, 360, 20); c.add(b); } const T = (c, y, s, size, col = '#fff') => { const x = S.scene.add.text(0, y, s, { fontSize: size, color: col, fontStyle: 'bold', align: 'center', wordWrap: { width: 244 } }).setOrigin(0.5); c.add(x); return x; };
            face = S.pic(n, 0, 0, 220, 230); big.push(face); T(front, 148, ok ? n : '???', '26px', '#ffd76a'); T(back, -148, ok ? n : '???', '24px', '#ffd76a'); T(back, -62, `⚡ ${POWERS[n].what}`, '17px'); T(back, 28, `🌟 ${WONDERS[n].what}`, '17px'); T(back, 104, `🐾 ${thirdWhat(n)}`, '15px'); T(back, 136, ok ? '' : `🔒 ${PLAY_AS[i][2]}`, '16px', '#ffc8a0');
            back.setSize(280, 360).setInteractive(); back.on('pointerdown', () => {}); keep(bigButton(S.scene, 400, 490, ok ? '✔ Be them!' : '⬅ Close', () => { if (ok) { S.choose(n); boxes(); } shut(); }, { w: 260, h: 52 }), 34);
        };
        return () => { if (on < 0) return; t++; const q = Math.min(1, Math.max(0, (t - 45) / 30)), a = Math.cos(q * Math.PI); front.setVisible(a > 0).setScale(Math.max(0.01, a), 1); back.setVisible(a <= 0).setScale(Math.max(0.01, -a), 1); face.setVisible(a > 0).setPosition(400, 390).setDepth(S.D + 33); const z = face.scaleY; face.setScale(Math.max(0.01, z * a), z).setFrame(t % 40 < 20 ? 3 : 0); if (t === 60) Sounds.click(); };
    }],
    ['🎡', 'Wheel', S => {
        const L = S.open, N = L.length, g = S.put(S.scene.add.graphics(), 1), o = [], CX = 400, CY = 300, R = 172, name = S.text(CX, CY - 34, '', '22px'); let a = 0, v = 0, was = -1, grab = null, spun = false; const top = () => ((Math.round(-a / (Math.PI * 2 / N)) % N) + N) % N;
        L.forEach((n, i) => S.later(() => { o[i] = S.pic(n, CX, CY, N > 24 ? 40 : 54, N > 24 ? 34 : 50).setOrigin(0.5); })); const z = S.zone(CX, CY, 420, 420, p => { grab = Math.atan2(p.y - CY, p.x - CX); v = 0; spun = false; }); z.setDepth(S.D + 3);
        S.btn('🎲 Surprise!', 114, 470, () => { v = 0.16 + Math.random() * 0.12; spun = true; Sounds.pop(); }, 180, 64, 0x8a5a1e); S.btn('✔ Be them!', CX, CY + 24, () => { if (Math.abs(v) < 0.002) S.choose(L[top()]); }, 170, 56, 0x3a9a5a);
        return () => { const P = S.scene.input.activePointer; if (grab !== null) { if (P.isDown) { const b = Math.atan2(P.y - CY, P.x - CX), d = Phaser.Math.Angle.Wrap(b - grab); a += d; v = d; grab = b; } else grab = null; } else { a += v; v *= 0.985; if (Math.abs(v) < 0.002) { v = 0; const w = -top() * Math.PI * 2 / N, d = Phaser.Math.Angle.Wrap(w - a); a += d * 0.15; if (spun) { spun = false; S.choose(L[top()]); } } }
            const k = top(); if (k !== was) { if (was >= 0) Sounds.click(); was = k; name.setText(L[k]); if (!v) S.tell(L[k]); } g.clear().fillStyle(0x2a1a3a, 1).fillCircle(CX, CY, 206).lineStyle(8, 0xd8a83a, 1).strokeCircle(CX, CY, 206); for (let i = 0; i < N; i++) { const b = a - Math.PI / 2 + (i + 0.5) * Math.PI * 2 / N; g.lineStyle(2, 0x6a4a8a, 1).lineBetween(CX + Math.cos(b) * 112, CY + Math.sin(b) * 112, CX + Math.cos(b) * 204, CY + Math.sin(b) * 204); } g.fillStyle(0x4a2a5a, 1).fillCircle(CX, CY, 112).fillStyle(0xffd76a, 1).fillTriangle(CX - 16, 78, CX + 16, 78, CX, 106);
            o.forEach((q, i) => { if (!q) return; const b = a - Math.PI / 2 + i * Math.PI * 2 / N; q.setPosition(CX + Math.cos(b) * R, CY + Math.sin(b) * R).setFrame(i === k ? 3 : 0).setTint(i === k ? 0xffffff : 0xb8a8c8); }); };
    }],
    ['🖼️', 'Gallery', S => {
        const g = S.put(S.scene.add.graphics(), 1), eyes = S.put(S.scene.add.graphics(), 12), X = i => 160 + (i % 4) * 160, Y = i => 176 + Math.floor(i / 4) * 192, PAGES = Math.ceil(PLAY_AS.length / 8); let page = Math.floor(S.at / 8), mine = [], out = null, t = 0;
        const hang = () => { mine.forEach(m => { m.o.destroy(); m.z.destroy(); m.w.destroy(); }); if (out) { out.destroy(); out = null; } mine = []; g.clear().fillStyle(0x2a1c22, 1).fillRect(30, 72, 740, 424); for (let i = 0; i < 19; i++) g.fillStyle(0x000000, 0.14).fillRect(30 + i * 40, 72, 20, 424);
            PLAY_AS.slice(page * 8, page * 8 + 8).forEach(([n], i) => { g.fillStyle(0x9a702a, 1).fillRect(X(i) - 62, Y(i) - 84, 124, 158).fillStyle(0x5a3f16, 1).fillRect(X(i) - 54, Y(i) - 76, 108, 142).fillStyle(0x15121e, 1).fillRect(X(i) - 50, Y(i) - 72, 100, 134); const ok = S.open.includes(n), o = S.pic(n, X(i), Y(i) + 58, 112, 92); if (!ok) o.setAlpha(0.5); const z = S.zone(X(i), Y(i), 124, 158, () => climb(n, o, i)), w = S.text(X(i), Y(i) + 84, ok ? n : '???', '14px', '#eae4d8', 6); mine.push({ n, o, ok, z, w, i }); }); };
        const climb = (n, o, i) => { if (!S.choose(n)) return; if (out) out.destroy(); out = S.pic(n, X(i), Y(i) + 58, 112, 92); out.t = 0; out.from = [X(i), Y(i) + 58, out.scaleX]; mine.forEach(m => m.o.setVisible(m.n !== n)); };
        hang(); const go = d => { page = (page + d + PAGES) % PAGES; Sounds.pop(); hang(); }; S.btn('⬅', 48, 284, () => go(-1), 62, 90, 0x5a3a6a); S.btn('➡', 752, 284, () => go(1), 62, 90, 0x5a3a6a);
        return () => { t++; const P = S.scene.input.activePointer; eyes.clear(); for (const m of mine) { const hx = X(m.i), hy = Y(m.i) - 14, b = Math.atan2(P.y - hy, P.x - hx), d = Math.min(1, Math.hypot(P.x - hx, P.y - hy) / 90); if (m.ok) { m.o.setFlipX(P.x < hx).setX(hx + Math.cos(b) * 7 * d); continue; } if ((t + m.i * 47) % 230 < 8) continue; for (const k of [-1, 1]) eyes.fillStyle(0xf4ecd8, 1).fillCircle(hx + k * 13, hy, 8).fillStyle(0x140a10, 1).fillCircle(hx + k * 13 + Math.cos(b) * 4 * d, hy + Math.sin(b) * 4 * d, 3.6); }
            if (out) { out.t++; const q = Math.min(1, out.t / 50), e = q * q * (3 - 2 * q), [x, y, z] = out.from; out.setPosition(x + (400 - x) * e, y + (486 - y) * e - Math.sin(q * Math.PI) * 30).setScale(z * (1 + e * 1.1)).setDepth(S.D + 14).setFrame(q < 1 ? 1 + Math.floor(t / 7) % 2 : t % 50 < 28 ? 3 : 0); } };
    }]
];

openSkins = (scene, closed = () => {}) => {
    const D = 5300, open = skinsOpen(), fresh = skinsNew(), all = [dimScreen(scene, D, 0.98)]; store.set('skinsSeen', open.concat(PLAYER_NAME)); let bits = [], jobs = [], tick = null, view = Math.min(CHOOSE.length - 1, store.get('chooseView', 0)), dead = false;
    const fix = (o, d) => o.setScrollFactor(0).setDepth(D + d), label = (x, y, s, size, col = '#ffd76a') => scene.add.text(x, y, s, { fontSize: size, color: col, fontStyle: 'bold', align: 'center', stroke: '#0a080c', strokeThickness: 4, padding: { x: 3, y: 4 } }).setOrigin(0.5), note = fix(label(310, 550, '', '15px', '#eae4d8'), 40).setWordWrapWidth(580); all.push(note);
    const S = {
        scene, D, open, fresh, over: null, at: Math.max(0, PLAY_AS.findIndex(p => p[0] === skinNow())), rnd: (a, b) => Phaser.Math.Between(a, b), put: (o, d = 2) => { bits.push(fix(o, d)); return o; }, text: (x, y, s, size, col, d = 4) => S.put(label(x, y, s, size, col), d), later: f => jobs.push(f),
        btn: (s, x, y, f, w, h, color) => S.put(bigButton(scene, x, y, s, f, { w, h, color }), 24), zone: (x, y, w, h, f) => { const z = S.put(scene.add.rectangle(x, y, w, h, 0xffffff, 0.001).setInteractive({ useHandCursor: true }), 7); z.on('pointerdown', f); return z; },
        // The picture of somebody, h high (and not wider than w), feet at x, y. Who is not open yet is black
        pic: (n, x, y, h, w = h * 1.2) => { const o = S.put(scene.add.sprite(x, y, skinTex(scene, n)[0], 0).setOrigin(0.5, 1), 5); o.setScale(Math.min(h / o.height, w / o.width)); if (!open.includes(n)) o.setTintFill(0x050308); return o; },
        tell: n => { const [, , how] = PLAY_AS.find(p => p[0] === n); note.setText(`${open.includes(n) ? n === skinNow() ? `You are ${n} now!` : n : `🔒 ${how}`}\n⚡ ${POWERS[n].what}\n🌟 ${WONDERS[n].what}\n🐾 ${thirdWhat(n)}`); }, hello: n => { stopSpeech(); speak({ name: n, voice: helloVoice(n) }, helloOf(n)); },
        choose: (n, loud = true) => { if (!open.includes(n)) { Sounds.pop(); S.tell(n); return false; } Sounds.coin(); store.set('skin', n); S.tell(n); if (loud) S.hello(n); return true; },
        arrows: (go, ok) => { S.btn('⬅', 90, 300, () => go(-1), 90, 110, 0x5a3a6a); S.btn('➡', 710, 300, () => go(1), 90, 110, 0x5a3a6a); S.btn('✔ Be them!', 660, 474, ok, 180, 52, 0x3a9a5a); }
    };
    const tabs = CHOOSE.map(([icon, name], i) => { const b = bigButton(scene, 72 + i * 131, 34, `${icon} ${name}`, () => { view = i; store.set('chooseView', i); Sounds.pop(); show(); }, { w: 124, h: 48, fontSize: '16px', color: 0x3a3a5a }); all.push(fix(b, 40)); return b; }), show = () => { bits.forEach(b => b.destroy()); bits = []; jobs = []; S.over = null; note.setText('Tap somebody!'); tabs.forEach((b, i) => b.setAlpha(i === view ? 1 : 0.5)); tick = CHOOSE[view][2](S) || null; };
    const run = () => { if (dead) return; for (let i = 0; i < 2 && jobs.length; i++) jobs.shift()(); if (tick) tick(); }; scene.events.on('postupdate', run);
    all.push(fix(bigButton(scene, 706, 552, '⬅ Back', () => { dead = true; scene.events.off('postupdate', run); stopSpeech(); [...bits, ...all].forEach(b => b.destroy()); closed(); }, { w: 160, h: 60, color: 0x6a6a78 }), 41)); show();
};

// ---- The button: your character waves at you ----
skinButton = scene => {
    const text = () => { const k = skinsNew().length; return `🎭 Play as\n${skinNow()}${k ? `\n🎁 ${k} new!` : ''}`; }, b = bigButton(scene, 668, 325, '', () => openSkins(scene, () => { if (b.active) show(); }), { depth: 5001, w: 200, h: 116, fontSize: '17px', color: 0x8a5a1e }); let me = null, t = 0;
    const show = () => { b.label.setText(text()).setAlign('center').setPosition(-30, 0); if (me) me.destroy(); me = scene.add.sprite(68, 50, skinTex(scene, skinNow())[0], 0).setOrigin(0.5, 1); me.setScale(Math.min(88 / me.height, 66 / me.width)); b.add(me); }; show();
    const wave = scene.time.addEvent({ delay: 300, loop: true, callback: () => { if (!b.active) { wave.remove(); return; } me.setFrame(++t % 10 < 6 ? (t % 2 ? 3 : 0) : 0); } }); return b;
};
