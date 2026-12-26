// ===========================
// LIFELIKE PEOPLE
// ===========================
// Owner asked: "make everyone look like a real live person". Every person
// (keeper, partner, staff, Elly, Priya, Dot, adopters, passers-by, locals
// abroad) is drawn by drawKeeperLife instead of the pixel blocks: smooth
// anti-aliased shapes in the same 32×72 frame (so sprites, bubbles and
// scales are unchanged): real proportions (head about 1/7 of the height), an
// oval face with a chin, eyes with whites/iris/pupil/catchlight and lids,
// brows, a shaded nose, lips, ears, a neck; shaped hair (back + fringe,
// highlights and strands); tapered arms and legs with elbows and knees,
// hands; clothes with necklines, cuffs, pockets, belts, folds; sneakers.
// A soft dark outline keeps them readable on the pixel-art rooms, and
// depth3d.js adds rounded shading on top. REAL_PEOPLE = false brings the
// Anime / Realistic looks from the designer back.

const REAL_PEOPLE = false;   // owner asked to go back to the old look (2026-12-22)

function drawKeeperLife(g, ox, oy, s, d, frame) {
    const O = KEEPER_OPTIONS, F = KEEPER_FRAMES;
    const skin = O.skin[d.skin], hairC = O.hairColour[d.hairColour], shirt = O.shirt[d.shirt], bottoms = O.bottoms[d.bottoms];
    const outfit = O.outfit[d.outfit] || 'Trousers', hair = O.hair[d.hair] || 'Short', female = d.sex === 'Female';
    const top = d.top != null ? O.top[d.top] : 'T-shirt', hat = O.hat[d.hat || 0], glasses = O.glasses[d.glasses || 0], beard = female ? 'None' : O.beard[d.beard || 0];
    const eyeC = (typeof KEEPER_EYES !== 'undefined' && KEEPER_EYES[d.hairColour]) || 0x6a4428;
    const OUT = 0x2e2b27, sh = (c, k) => keeperShade(c, k);
    const X = x => ox + x * s, Y = y => oy + y * s;
    const crouch = frame === F.crouch, dy = crouch ? 10 : 0, sleep = frame === F.sleep, p = d.personality;

    // ---- drawing helpers: shapes are collected, then drawn twice (outline, fill)
    const shapes = [];
    const ell = (x, y, w, h, c, a = 1) => shapes.push({ t: 'e', x, y, w, h, c, a });
    const poly = (pts, c, a = 1) => shapes.push({ t: 'p', pts, c, a });
    const limb = (pts, w0, w1, c) => shapes.push({ t: 'l', pts, w0, w1, c });
    const render = (list, outline) => {
        for (const o of list) {
            if (o.t === 'e') {
                if (outline) { g.fillStyle(OUT, 0.9); g.fillEllipse(X(o.x), Y(o.y), (o.w + 1.2) * s, (o.h + 1.2) * s); }
                else { g.fillStyle(o.c, o.a); g.fillEllipse(X(o.x), Y(o.y), o.w * s, o.h * s); }
            } else if (o.t === 'p') {
                const pts = o.pts.map(([x, y]) => ({ x: X(x), y: Y(y) }));
                if (outline) { g.lineStyle(1.2 * s, OUT, 0.9); g.strokePoints(pts, true); }
                else { g.fillStyle(o.c, o.a); g.fillPoints(pts, true); }
            } else {
                const n = o.pts.length - 1;
                for (let i = 0; i < n; i++) {
                    const w = o.w0 + (o.w1 - o.w0) * (i / Math.max(1, n - 1)), [x1, y1] = o.pts[i], [x2, y2] = o.pts[i + 1];
                    const ww = outline ? w + 1.2 : w;
                    g.lineStyle(ww * s, outline ? OUT : o.c, outline ? 0.9 : 1); g.lineBetween(X(x1), Y(y1), X(x2), Y(y2));
                    g.fillStyle(outline ? OUT : o.c, outline ? 0.9 : 1); g.fillCircle(X(x1), Y(y1), ww * s / 2); g.fillCircle(X(x2), Y(y2), ww * s / 2);
                }
            }
        }
    };
    const flush = () => { render(shapes, true); render(shapes, false); shapes.length = 0; };
    // details (no outline)
    const dE = (x, y, w, h, c, a = 1) => { g.fillStyle(c, a); g.fillEllipse(X(x), Y(y), w * s, h * s); };
    const dL = (x1, y1, x2, y2, w, c, a = 1) => { g.lineStyle(w * s, c, a); g.lineBetween(X(x1), Y(y1), X(x2), Y(y2)); };
    const dC = (x, y, r, c, a = 1) => { g.fillStyle(c, a); g.fillCircle(X(x), Y(y), r * s); };
    const dP = (pts, c, a = 1) => { g.fillStyle(c, a); g.fillPoints(pts.map(([x, y]) => ({ x: X(x), y: Y(y) })), true); };
    const arc = (x, y, r, a0, a1, w, c) => { g.lineStyle(w * s, c, 1); g.beginPath(); g.arc(X(x), Y(y), r * s, a0, a1, false); g.strokePath(); };

    // ---- the pose
    const shL = female ? 10.9 : 9.9, shR = 32 - shL;
    const hipY = 35 + dy;
    let legs;
    if (crouch) legs = [[[13.6, 45], [11.6, 51.5], [12.8, 67.6]], [[18.4, 45], [20.4, 51.5], [19.2, 67.6]]];
    else if (frame === F.walkA) legs = [[[13.8, 36], [12.6, 52], [11.6, 67.6]], [[18.2, 36], [19.2, 52], [20.6, 67.2]]];
    else if (frame === F.walkB) legs = [[[13.8, 36], [13.2, 52], [13.8, 67.2]], [[18.2, 36], [18.6, 52], [18.8, 67.6]]];
    else legs = [[[13.9, 36], [13.7, 52], [13.9, 67.6]], [[18.1, 36], [18.3, 52], [18.1, 67.6]]];
    const sY = 17.2 + dy, aL = [shL + 1.3, sY], aR = [shR - 1.3, sY];
    let armL, armR;
    const sw = frame === F.walkA ? 1 : frame === F.walkB ? -1 : 0;
    armL = [aL, [shL + 0.1 - sw * 0.6, 27 + dy], [shL + 0.5 - sw * 1.4, 36 + dy]];
    armR = [aR, [shR - 0.1 + sw * 0.6, 27 + dy], [shR - 0.5 + sw * 1.4, 36 + dy]];
    if (frame === F.wave) armR = [aR, [shR + 3.2, 11 + dy], [shR + 2.4, 3.5 + dy]];
    if (frame === F.eat) armR = [aR, [shR + 0.6, 26 + dy], [17.8, 14.2 + dy]];
    if (frame === F.cross) { armL = [aL, [shL - 0.2, 25.5 + dy], [shR - 3, 24.6 + dy]]; armR = [aR, [shR + 0.2, 26 + dy], [shL + 3, 25.8 + dy]]; }
    if (crouch) { armL = [aL, [shL - 0.6, 26 + dy], [shL + 1.2, 33 + dy]]; armR = [aR, [shR + 0.6, 26 + dy], [shR - 1.2, 33 + dy]]; }

    const longSleeve = top !== 'T-shirt' && outfit !== 'Dress';
    const bareLegs = outfit !== 'Trousers';
    const shoeC = 0xf2f2f0;

    // ---- back layer: long / curly hair and ponytail behind the head, hood
    if (hair === 'Long') { ell(16, 9 + (crouch ? dy : 0), 11, 12, sh(hairC, 0.85)); poly([[10.4, 9 + dy], [21.6, 9 + dy], [22.4, 24 + dy], [16, 25.5 + dy], [9.6, 24 + dy]], sh(hairC, 0.85)); }
    if (hair === 'Curly') ell(16, 8 + dy, 13, 13.5, sh(hairC, 0.85));
    if (hair === 'Ponytail') poly([[19.4, 4.5 + dy], [22.2, 5.5 + dy], [23, 13 + dy], [22.2, 20.5 + dy], [20.6, 21.5 + dy], [20.2, 13 + dy]], sh(hairC, 0.85));
    if (top === 'Hoodie' && outfit !== 'Dress') ell(16, 15.6 + dy, 11.5, 4.4, sh(shirt, 0.8));
    flush();

    // ---- legs and shoes
    const legC = bareLegs ? skin : bottoms;
    for (const L of legs) limb(L, crouch ? 5.6 : 5.1, 3.6, legC);
    if (outfit === 'Shorts') for (const L of legs) limb([L[0], [(L[0][0] + L[1][0]) / 2, (L[0][1] + L[1][1]) / 2 + 1.5]], 5, 4.8, bottoms);
    for (const L of legs) { const [x, y] = L[2]; ell(x + 0.9, 69.3, 5.8, 3.2, shoeC); }
    flush();
    for (const L of legs) {                                    // soles, laces, an accent stripe
        const [x] = L[2];
        dL(x - 1.8, 70.6, x + 3.6, 70.6, 0.8, 0x8a8a8a); dE(x + 0.6, 68.4, 2.2, 0.9, sh(shirt, 0.9)); dL(x + 0.2, 68.8, x + 1.4, 68.3, 0.4, 0x9a9a9a);
        if (!bareLegs && !crouch) dL(L[1][0] - 0.8, L[1][1], L[1][0] + 0.8, L[1][1] + 0.4, 0.4, sh(bottoms, 0.7));   // knee crease
        if (bareLegs && !crouch) dE(L[1][0], L[1][1], 2.2, 1.2, sh(skin, 0.9), 0.6);
    }

    // ---- hips / bottoms
    if (outfit === 'Trousers' || outfit === 'Shorts') poly([[10.6, 32.6 + dy], [21.4, 32.6 + dy], [22, 38.5 + dy], [16.4, 39 + dy], [16, 37 + dy], [15.6, 39 + dy], [10, 38.5 + dy]], bottoms);
    if (outfit === 'Skirt') poly([[10.8, 32.6 + dy], [21.2, 32.6 + dy], [24, crouch ? 44 + dy : 47], [8, crouch ? 44 + dy : 47]], bottoms);
    if (outfit === 'Dress') poly([[10.8, 30 + dy], [21.2, 30 + dy], [24.5, crouch ? 45 + dy : 49], [7.5, crouch ? 45 + dy : 49]], shirt);
    flush();
    if (outfit === 'Trousers' || outfit === 'Shorts') { dL(10.7, 33.6 + dy, 21.3, 33.6 + dy, 1, sh(bottoms, 0.55)); dE(16, 33.6 + dy, 1.2, 0.9, 0xc8a84a); }
    if (outfit === 'Skirt') for (const x of [12, 16, 20]) dL(x, 34 + dy, x + (x - 16) * 0.35, (crouch ? 43 : 46) + (crouch ? dy : 0), 0.4, sh(bottoms, 0.75));
    if (outfit === 'Dress') { dL(8, (crouch ? 44.4 + dy : 48.4), 24, (crouch ? 44.4 + dy : 48.4), 0.6, sh(shirt, 0.7)); for (const x of [12, 16, 20]) dL(x, 36 + dy, x + (x - 16) * 0.4, (crouch ? 44 + dy : 48), 0.4, sh(shirt, 0.8)); }

    // ---- torso
    const torso = female
        ? [[shL, 16 + dy], [shR, 16 + dy], [shR - 0.2, 21 + dy], [21, 28 + dy], [21.6, 34.6 + dy], [10.4, 34.6 + dy], [11, 28 + dy], [shL + 0.2, 21 + dy]]
        : [[shL, 16 + dy], [shR, 16 + dy], [shR - 0.6, 25 + dy], [21, 34.6 + dy], [11, 34.6 + dy], [shL + 0.6, 25 + dy]];
    poly(torso, shirt);
    ell(shL + 1.2, 17.6 + dy, 4, 4, shirt); ell(shR - 1.2, 17.6 + dy, 4, 4, shirt);    // round shoulders
    flush();
    // clothing details
    if (top === 'Jacket' && outfit !== 'Dress') {
        dP([[14.6, 16 + dy], [17.4, 16 + dy], [17.8, 34.4 + dy], [14.2, 34.4 + dy]], 0xf4f1ea);
        dL(14.6, 16.4 + dy, 13.4, 22 + dy, 0.8, sh(shirt, 0.65)); dL(17.4, 16.4 + dy, 18.6, 22 + dy, 0.8, sh(shirt, 0.65));
        dL(13.2, 29 + dy, 11.8, 29 + dy, 0.6, sh(shirt, 0.6)); dL(18.8, 29 + dy, 20.2, 29 + dy, 0.6, sh(shirt, 0.6));
    } else if (top === 'Hoodie' && outfit !== 'Dress') {
        dE(16, 16.6 + dy, 4.6, 2.4, sh(shirt, 0.75)); dL(15, 17 + dy, 14.8, 21.5 + dy, 0.4, 0xffffff); dL(17, 17 + dy, 17.2, 21.5 + dy, 0.4, 0xffffff);
        dP([[12.4, 28 + dy], [19.6, 28 + dy], [20.4, 33 + dy], [11.6, 33 + dy]], sh(shirt, 0.88)); dL(12.4, 28 + dy, 19.6, 28 + dy, 0.4, sh(shirt, 0.6));
        dL(11, 34 + dy, 21, 34 + dy, 1, sh(shirt, 0.8));
    } else if (top === 'Jumper' && outfit !== 'Dress') {
        dE(16, 16.4 + dy, 4.4, 2, skin); arc(16, 15.6 + dy, 2.4, 0.15, Math.PI - 0.15, 0.6, sh(shirt, 0.75));
        dL(11, 34 + dy, 21, 34 + dy, 1.1, sh(shirt, 0.8)); for (let x = 11.6; x < 21; x += 1.2) dL(x, 33.4 + dy, x, 34.6 + dy, 0.25, sh(shirt, 0.65));
    } else {
        dE(16, 16.3 + dy, 4.4, 2.6, skin); arc(16, 15.4 + dy, 2.4, 0.2, Math.PI - 0.2, 0.5, sh(shirt, 0.7));
    }
    if (female) arc(16, 20.5 + dy, 4.2, 0.55, Math.PI - 0.55, 0.4, sh(outfit === 'Dress' ? shirt : shirt, 0.75));
    dL(shL + 2.6, 22 + dy, shL + 3.4, 31 + dy, 0.4, sh(shirt, 0.82)); dL(shR - 2.6, 22 + dy, shR - 3.4, 31 + dy, 0.4, sh(shirt, 0.82));   // folds
    if (frame !== F.cross) { dP([[18.8, 20.2 + dy], [21.2, 20.2 + dy], [21.2, 22 + dy], [18.8, 22 + dy]], 0xffffff); dC(20, 21.1 + dy, 0.45, 0xd8443a); }   // name badge

    // ---- arms (sleeve, then skin, then the hand)
    const arm = (A) => {
        const [sh0, el, wr] = A;
        if (longSleeve) limb([sh0, el, wr], 3.6, 3.1, shirt);
        else { limb([sh0, [(sh0[0] + el[0]) / 2, (sh0[1] + el[1]) / 2 + 1]], 4, 3.8, shirt); limb([[(sh0[0] + el[0]) / 2, (sh0[1] + el[1]) / 2 + 1], el, wr], 2.9, 2.5, skin); }
        const hx = wr[0] + (wr[0] - el[0]) * 0.18, hy = wr[1] + (wr[1] - el[1]) * 0.18;
        ell(hx, hy, 2.6, 3, skin);
    };
    if (frame === F.cross) { arm(armL); flush(); arm(armR); flush(); }
    else { arm(armL); arm(armR); flush(); }
    if (longSleeve) for (const A of [armL, armR]) { const [, el, wr] = A; dL(wr[0] - 1.4, wr[1] - 0.4, wr[0] + 1.4, wr[1] - 0.4, 0.6, sh(shirt, 0.7)); }

    // ---- neck, ears, head
    const hy = dy;
    poly([[14.5, 11 + hy], [17.5, 11 + hy], [17.7, 16.6 + hy], [14.3, 16.6 + hy]], sh(skin, 0.9));
    ell(11.8, 8.4 + hy, 1.7, 2.8, skin); ell(20.2, 8.4 + hy, 1.7, 2.8, skin);
    ell(16, 7.4 + hy, 8.4, 10.4, skin);
    poly([[12.1, 8.6 + hy], [19.9, 8.6 + hy], [19.2, 11.6 + hy], [17.4, 13.1 + hy], [16, 13.5 + hy], [14.6, 13.1 + hy], [12.8, 11.6 + hy]], skin);
    flush();
    // undo the outline across the face/jaw join (re-fill), then soft shading
    dE(16, 7.4 + hy, 8.4, 10.4, skin); dP([[12.1, 8.6 + hy], [19.9, 8.6 + hy], [19.2, 11.6 + hy], [17.4, 13.1 + hy], [16, 13.5 + hy], [14.6, 13.1 + hy], [12.8, 11.6 + hy]], skin);
    dP([[17.6, 9 + hy], [19.9, 8.6 + hy], [19.2, 11.6 + hy], [17.4, 13.1 + hy], [16.6, 13.2 + hy]], sh(skin, 0.9), 0.7);   // shade on the right cheek/jaw
    dE(16, 14.1 + hy, 3.4, 1.2, sh(skin, 0.75), 0.6);                                                                     // under the chin
    dE(11.8, 8.4 + hy, 0.8, 1.5, sh(skin, 0.8)); dE(20.2, 8.4 + hy, 0.8, 1.5, sh(skin, 0.8));

    // ---- face
    const brow = sh(hairC === 0xf2f2f2 || hairC === 0xb8b8b8 ? 0x8a8a8a : hairC, 0.7), dark = 0x241c18;
    if (sleep) {
        arc(14.3, 7.4 + hy, 1.1, 0.3, Math.PI - 0.3, 0.55, dark); arc(17.7, 7.4 + hy, 1.1, 0.3, Math.PI - 0.3, 0.55, dark);
    } else {
        for (const ex of [14.25, 17.75]) {
            dE(ex, 8.1 + hy, 2.3, 1.35, 0xffffff);
            dC(ex + 0.1, 8.15 + hy, 0.62, eyeC); dC(ex + 0.1, 8.15 + hy, 0.3, dark); dC(ex + 0.3, 7.9 + hy, 0.16, 0xffffff);
            dL(ex - 1.2, 7.45 + hy, ex + 1.2, 7.45 + hy, female ? 0.7 : 0.5, dark);
            if (female) dL(ex + (ex < 16 ? -1.2 : 1.2), 7.45 + hy, ex + (ex < 16 ? -1.7 : 1.7), 7.0 + hy, 0.4, dark);
        }
    }
    if (p === 'Grumpy') { dL(13.1, 5.8 + hy, 15.3, 6.5 + hy, 0.7, brow); dL(18.9, 5.8 + hy, 16.7, 6.5 + hy, 0.7, brow); }
    else if (p === 'Shy') { dL(13.1, 6.4 + hy, 15.3, 6.0 + hy, 0.55, brow); dL(16.7, 6.0 + hy, 18.9, 6.4 + hy, 0.55, brow); }
    else { dL(13.1, 6.2 + hy, 15.3, 5.9 + hy, 0.65, brow); dL(16.7, 5.9 + hy, 18.9, 6.2 + hy, 0.65, brow); }
    dL(16.1, 8.6 + hy, 16.5, 10.1 + hy, 0.5, sh(skin, 0.75)); dC(16.4, 10.35 + hy, 0.35, sh(skin, 0.68)); dC(15.6, 10.35 + hy, 0.3, sh(skin, 0.78));
    const lip = female ? 0xc8545a : sh(skin, 0.62);
    if (p === 'Grumpy') arc(16, 12.8 + hy, 1.4, Math.PI + 0.5, -0.5, 0.6, lip);
    else if (p === 'Shy' || p === 'Calm' || sleep) dL(15.3, 11.7 + hy, 16.8, 11.7 + hy, 0.6, lip);
    else { arc(16, 10.6 + hy, 1.5, 0.45, Math.PI - 0.45, 0.65, lip); if (p === 'Cheerful' || p === 'Funny') dE(16, 11.7 + hy, 1.6, 0.6, 0xffffff, 0.9); }
    if (female && !sleep) dE(16, 12.15 + hy, 1.4, 0.55, sh(lip, 1.1), 0.8);
    if (female || p === 'Shy' || p === 'Cheerful') { dE(13.3, 10.1 + hy, 1.9, 0.9, 0xf08a8a, 0.4); dE(18.7, 10.1 + hy, 1.9, 0.9, 0xf08a8a, 0.4); }
    const hairD = sh(hairC, 0.7), hairL = sh(hairC, 1.35);
    if (beard === 'Stubble') dP([[12.4, 9.6 + hy], [19.6, 9.6 + hy], [19, 11.8 + hy], [16, 13.4 + hy], [13, 11.8 + hy]], hairD, 0.28);
    if (beard === 'Moustache') dE(16, 11 + hy, 3.6, 0.9, hairC);
    if (beard === 'Beard') { dP([[12.2, 9.4 + hy], [19.8, 9.4 + hy], [19.3, 12.2 + hy], [16, 14.2 + hy], [12.7, 12.2 + hy]], hairC); dE(16, 11.6 + hy, 2, 0.7, sh(skin, 0.6)); dE(16, 10.8 + hy, 3.4, 0.9, hairC); }

    // ---- hair on top
    const cap = (fringe) => {
        const pts = [];
        for (let i = 0; i <= 12; i++) { const a = Math.PI + (i / 12) * Math.PI; pts.push([16 + Math.cos(a) * 4.7, 7 + hy + Math.sin(a) * 5.7]); }
        return pts.concat(fringe.map(([x, y]) => [x, y + hy]));
    };
    if (hair === 'Short') poly(cap([[20.4, 8.4], [19.8, 5.4], [17.8, 4.4], [15.2, 5.2], [13.2, 6], [11.9, 8.8]]), hairC);
    if (hair === 'Long' || hair === 'Curly') poly(cap([[20.6, 9], [19.8, 5.8], [16.8, 4.6], [14.6, 5.4], [12.2, 7], [11.4, 9.6]]), hairC);
    if (hair === 'Ponytail') poly(cap([[20.4, 7.6], [18.6, 4.4], [15.4, 4], [12.8, 5.2], [11.8, 7.8]]), hairC);
    if (hair === 'Bun') { poly(cap([[20.4, 7.6], [18.6, 4.4], [15.4, 4], [12.8, 5.2], [11.8, 7.8]]), hairC); ell(16, 0.9 + hy, 5, 4, hairC); }
    if (hair === 'Spiky') { poly(cap([[20.4, 7.6], [19.4, 5], [16, 4.6], [12.6, 5], [11.8, 7.8]]), hairC); for (const [x, h] of [[12.4, 3], [14.6, 4], [16.8, 4.2], [19, 3.2]]) poly([[x - 1.4, 3 + hy], [x + 0.2, 3 + hy - h], [x + 1.4, 3 + hy]], hairC); }
    if (hair === 'Buzz') ell(16, 4.6 + hy, 8.6, 5.2, hairC, 0.55);
    if (hair === 'Long') { poly([[11.2, 6.5 + hy], [12.8, 7 + hy], [12.6, 15 + hy], [11.2, 19 + hy], [10.6, 12 + hy]], hairC); poly([[20.8, 6.5 + hy], [19.2, 7 + hy], [19.4, 15 + hy], [20.8, 19 + hy], [21.4, 12 + hy]], hairC); }
    if (hair === 'Curly') for (const [x, y] of [[11.4, 6], [13, 3.2], [15.6, 2.2], [18.4, 2.6], [20.6, 5], [11, 9.4], [21, 9.4]]) ell(x, y + hy, 3.4, 3.4, hairC);
    if (hat === 'Cap') { ell(16, 3.4 + hy, 9.8, 5.4, sh(shirt, 0.85)); ell(18.6, 5.6 + hy, 7.6, 1.8, sh(shirt, 0.7)); }
    if (hat === 'Beret') ell(15.4, 2.4 + hy, 10.4, 3.8, sh(bottoms, 1.1));
    flush();
    if (hair !== 'Bald' && hair !== 'Buzz' && hat === 'None') {
        arc(15.6, 7 + hy, 4.1, Math.PI + 0.5, Math.PI + 1.3, 0.6, hairL);
        dL(15, 2.2 + hy, 14.2, 5.4 + hy, 0.3, hairD); dL(17.4, 2.2 + hy, 18.2, 5 + hy, 0.3, hairD);
        if (hair === 'Long') { dL(11.6, 10 + hy, 11.4, 17 + hy, 0.3, hairD); dL(20.4, 10 + hy, 20.6, 17 + hy, 0.3, hairD); }
        if (hair === 'Ponytail') dE(21.4, 6.4 + hy, 1.6, 1.2, 0xd8443a);
    }
    if (hair === 'Bald') dE(14.6, 3.6 + hy, 2.6, 1.2, sh(skin, 1.25), 0.8);
    if (hat === 'Cap') dC(16, 1 + hy, 0.5, sh(shirt, 0.6));

    // ---- glasses
    if (glasses === 'Round' || glasses === 'Square') {
        g.lineStyle(0.45 * s, 0x3a3a3a, 1);
        if (glasses === 'Round') { g.strokeCircle(X(14.3), Y(8.1 + hy), 1.6 * s); g.strokeCircle(X(17.7), Y(8.1 + hy), 1.6 * s); }
        else { g.strokeRect(X(12.6), Y(7 + hy), 3.4 * s, 2.4 * s); g.strokeRect(X(16), Y(7 + hy), 3.4 * s, 2.4 * s); }
        dL(15.9, 8 + hy, 16.1, 8 + hy, 0.45, 0x3a3a3a);
    }
    if (glasses === 'Sunglasses') { dE(14.3, 8.1 + hy, 3.2, 2.2, 0x1a1a22); dE(17.7, 8.1 + hy, 3.2, 2.2, 0x1a1a22); dL(15.6, 7.6 + hy, 16.4, 7.6 + hy, 0.5, 0x1a1a22); dE(13.8, 7.6 + hy, 0.9, 0.5, 0x8a8aa8); dE(17.2, 7.6 + hy, 0.9, 0.5, 0x8a8aa8); }
}
