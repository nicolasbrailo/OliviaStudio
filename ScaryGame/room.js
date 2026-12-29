// ===========================
// THE HOUSE: rooms, furniture, finding a way round
// ===========================
// Grid x goes down-right, grid y goes down-left; tiles are 64x32 (iso.js).
// Each room has its own spot on one big grid (x0), 40 tiles apart, so
// neighbours never show. links[otherRoom] = { x, y } is a door-mat tile.
// furn: { name, kind: 'search'|'hide'|'decor', x, y, w, d, h, color, style }
// in room tiles. Long furniture must stand against the back or left wall
// (depth sorting relies on nobody being behind it).
// Keep mats, the tile inside each mat (arrivalSpot) and bed-side free.

const ROOMS = {
    bedroom: {
        name: 'Bedroom', x0: 0, y0: 0, w: 8, h: 7, floor: [0x6b5444, 0x614b3c], wall: 0x5a5570,
        links: { hall: { x: 7, y: 3 } }, candles: [{ x: 5.6, y: 0.5 }], windows: [['back', 6, 7]], pictures: [['back', 5.1, 5.8]],
        furn: [
            { name: 'bed', kind: 'hide', x: 0, y: 0, w: 2, d: 3, h: 20, color: 0x7a3b48, style: 'bed' },
            { name: 'drawers', kind: 'search', x: 3, y: 0, w: 2, d: 1, h: 42, color: 0x7a5a3c, style: 'drawers' },
            { name: 'old box', kind: 'search', x: 0, y: 5, w: 1, d: 1, h: 24, color: 0x8a6a44, style: 'box' }
        ]
    },
    hall: {
        name: 'Hall', x0: 40, y0: 0, w: 10, h: 9, floor: [0x5a4a4a, 0x4d3f40], wall: 0x5c3a3a, rug: [3, 3, 4, 4, 0x6b1f2a],
        links: { bedroom: { x: 0, y: 2 }, nursery: { x: 0, y: 6 }, library: { x: 3, y: 0 }, basement: { x: 9, y: 2 }, kitchen: { x: 9, y: 6 } },
        doors: [{ name: 'front door', kind: 'exit', x: 7, label: '🔒 FRONT DOOR' }], candles: [{ x: 5, y: 5, h: 30 }], windows: [], pictures: [['left', 3.1, 3.8], ['left', 7.5, 8.2]],
        furn: [
            { name: 'wardrobe', kind: 'hide', x: 1, y: 0, w: 1, d: 1, h: 84, color: 0x5d4030, style: 'doors' },
            { name: 'old clock', kind: 'search', x: 5, y: 0, w: 1, d: 1, h: 92, color: 0x6e4b2e, style: 'clock' },
            { name: 'little cupboard', kind: 'search', x: 0, y: 4, w: 1, d: 1, h: 38, color: 0x7a5a3c, style: 'drawers' },
            { name: 'table', kind: 'decor', x: 4, y: 4, w: 2, d: 2, h: 26, color: 0x4f3626 }
        ]
    },
    kitchen: {
        name: 'Kitchen', x0: 80, y0: 0, w: 9, h: 8, floor: [0x6f7672, 0x565d5a], wall: 0x56655c,
        links: { hall: { x: 0, y: 4 }, basement: { x: 4, y: 7 } }, candles: [{ x: 5, y: 4, h: 28 }], windows: [['left', 1.5, 2.8]], pictures: [['left', 3.1, 3.8]],
        furn: [
            { name: 'kitchen drawers', kind: 'search', x: 1, y: 0, w: 3, d: 1, h: 36, color: 0x7c8078, style: 'drawers' },
            { name: 'fridge', kind: 'search', x: 5, y: 0, w: 1, d: 1, h: 86, color: 0xa3aaa6, style: 'doors' },
            { name: 'tall cupboard', kind: 'hide', x: 7, y: 0, w: 2, d: 1, h: 86, color: 0x5f5140, style: 'doors' },
            { name: 'table', kind: 'decor', x: 4, y: 3, w: 2, d: 2, h: 28, color: 0x6a4c34 }
        ]
    },
    library: {
        name: 'Library', x0: 120, y0: 0, w: 9, h: 8, floor: [0x5b4030, 0x503729], wall: 0x3f5247, rug: [3, 3, 3, 2, 0x2f4a3c],
        links: { hall: { x: 4, y: 7 }, nursery: { x: 0, y: 3 } }, candles: [{ x: 6.5, y: 4.5, h: 34 }], windows: [], pictures: [['left', 4.1, 4.8]],
        furn: [
            { name: 'bookshelf', kind: 'search', x: 1, y: 0, w: 3, d: 1, h: 94, color: 0x5a3b26, style: 'books' },
            { name: 'dusty books', kind: 'search', x: 5, y: 0, w: 3, d: 1, h: 94, color: 0x5a3b26, style: 'books' },
            { name: 'desk', kind: 'search', x: 6, y: 4, w: 1, d: 1, h: 32, color: 0x6e4b2e, style: 'drawers' },
            { name: 'curtain', kind: 'hide', x: 0, y: 5, w: 1, d: 2, h: 88, color: 0x6b1f2a, style: 'curtain' }
        ]
    },
    nursery: {
        name: 'Nursery', x0: 160, y0: 0, w: 8, h: 8, floor: [0x6a5a66, 0x5e4f5a], wall: 0x6a5368, rug: [2, 5, 3, 2, 0x59637f],
        links: { hall: { x: 7, y: 4 }, library: { x: 4, y: 0 } }, candles: [{ x: 1.5, y: 0.5, h: 28 }], windows: [['left', 1, 2.2]], pictures: [['back', 5.1, 5.8]],
        furn: [
            { name: 'toy box', kind: 'search', x: 1, y: 0, w: 2, d: 1, h: 26, color: 0x87506a, style: 'box' },
            { name: 'cot', kind: 'search', x: 6, y: 0, w: 1, d: 1, h: 34, color: 0x9a93a0, style: 'cot' },
            { name: 'dollhouse', kind: 'search', x: 3, y: 4, w: 1, d: 1, h: 44, color: 0x8a6f88, style: 'drawers' },
            { name: 'wardrobe', kind: 'hide', x: 0, y: 5, w: 1, d: 2, h: 84, color: 0x5b4658, style: 'doors' }
        ]
    },
    basement: {
        name: 'Basement', x0: 200, y0: 0, w: 10, h: 9, floor: [0x4a4c50, 0x404246], wall: 0x44464c,
        links: { hall: { x: 0, y: 4 }, kitchen: { x: 4, y: 0 } }, candles: [{ x: 7.5, y: 0.5, h: 40 }], windows: [], pictures: [['back', 5.3, 6]],
        furn: [
            { name: 'barrel', kind: 'search', x: 2, y: 0, w: 1, d: 1, h: 40, color: 0x6b4a2b, style: 'box' },
            { name: 'crates', kind: 'search', x: 7, y: 0, w: 2, d: 1, h: 38, color: 0x7d6240, style: 'box' },
            { name: 'tool shelf', kind: 'search', x: 6, y: 4, w: 1, d: 1, h: 50, color: 0x56606a, style: 'drawers' },
            { name: 'big crate', kind: 'hide', x: 0, y: 6, w: 1, d: 2, h: 60, color: 0x6e5636, style: 'box' },
            { name: 'boiler', kind: 'decor', x: 7, y: 6, w: 2, d: 2, h: 70, color: 0x5a4038 }
        ]
    },
    // Behind the library shelf (secrets.js). No links: IT can never get in
    secret: {
        name: 'Secret room', x0: 520, y0: 0, w: 7, h: 6, floor: [0x4a3d4f, 0x413546], wall: 0x4a3a52, rug: [2, 2, 3, 3, 0x3a2f5a],
        links: {}, doors: [{ name: 'way back', kind: 'back', x: 5, label: '📚 Library' }], candles: [{ x: 1.5, y: 3.5, h: 24 }, { x: 3.7, y: 0.3 }], windows: [], pictures: [],
        furn: [
            { name: 'old toys', kind: 'decor', x: 0, y: 0, w: 1, d: 1, h: 26, color: 0x87506a, style: 'box' },
            { name: 'letter', kind: 'letter', x: 1, y: 3, w: 1, d: 1, h: 24, color: 0x6a4c34, style: 'letter' }
        ]
    },
    // ---- The abandoned city (dream.js): the dream, and later for real ----
    street: {
        name: 'Street', city: true, x0: 240, y0: 0, w: 12, h: 8, floor: [0x4a4b55, 0x45464f], wall: 0x55506a, road: 4,
        doors: [{ name: 'locked house', kind: 'house', x: 4, label: '🏚️ LOCKED HOUSE' }, { name: 'toy shop', kind: 'toyshop', x: 7, label: '🧸 OLD TOYS' }],
        links: { square: { x: 11, y: 4 }, alley: { x: 5, y: 7 } }, candles: [{ x: 8.5, y: 5.5, h: 78, lamp: true }], windows: [], pictures: [],
        furn: [
            { name: 'old car', kind: 'search', x: 1, y: 0, w: 3, d: 1, h: 22, color: 0x6d4a4a, style: 'car' },
            { name: 'phone box', kind: 'hide', x: 6, y: 0, w: 1, d: 1, h: 80, color: 0x7a2f35, style: 'doors' },
            { name: 'bin', kind: 'search', x: 9, y: 0, w: 1, d: 1, h: 32, color: 0x4f6257, style: 'box' },
            { name: 'lamp', kind: 'decor', x: 8, y: 5, w: 1, d: 1, h: 4, color: 0x50505c, style: 'lamp' }
        ]
    },
    square: {
        name: 'Square', city: true, x0: 280, y0: 0, w: 11, h: 10, floor: [0x5a5662, 0x504c58], wall: 0x4d5168,
        links: { street: { x: 0, y: 5 }, alley: { x: 5, y: 9 }, hospital: { x: 9, y: 0 } }, candles: [{ x: 7.5, y: 4.5, h: 124, tower: true }], windows: [], pictures: [],
        furn: [
            { name: 'news stand', kind: 'search', x: 2, y: 0, w: 2, d: 1, h: 46, color: 0x54685a, style: 'drawers' },
            { name: 'bus stop', kind: 'hide', x: 6, y: 0, w: 2, d: 1, h: 72, color: 0x4a5a74, style: 'doors' },
            { name: 'old suitcase', kind: 'search', x: 0, y: 2, w: 1, d: 1, h: 20, color: 0x7a5236, style: 'box' },
            { name: 'dry fountain', kind: 'decor', x: 3, y: 4, w: 2, d: 2, h: 18, color: 0x74727c },
            { name: 'light tower', kind: 'power', x: 7, y: 4, w: 1, d: 1, h: 108, color: 0x6a6672, style: 'tower' }
        ]
    },
    alley: {
        name: 'Alley', city: true, x0: 320, y0: 0, w: 9, h: 9, floor: [0x43434a, 0x3c3c43], wall: 0x5a4a50,
        links: { street: { x: 4, y: 0 }, square: { x: 8, y: 4 }, hospital: { x: 0, y: 3 } }, candles: [{ x: 5.5, y: 6.5, h: 78, lamp: true }], windows: [], pictures: [],
        furn: [
            { name: 'crates', kind: 'search', x: 1, y: 0, w: 2, d: 1, h: 38, color: 0x7d6240, style: 'box' },
            { name: 'broken van', kind: 'search', x: 6, y: 0, w: 3, d: 1, h: 26, color: 0x56657a, style: 'car' },
            { name: 'bin', kind: 'search', x: 0, y: 2, w: 1, d: 1, h: 32, color: 0x4f6257, style: 'box' },
            { name: 'big rubbish bin', kind: 'hide', x: 0, y: 5, w: 1, d: 2, h: 46, color: 0x41604e, style: 'doors' },
            { name: 'lamp', kind: 'decor', x: 5, y: 6, w: 1, d: 1, h: 4, color: 0x50505c, style: 'lamp' }
        ]
    },
    // The hospital: indoor rooms of the city; song: the doll sings here (song.js)
    hospital: {
        name: 'Hospital', icon: '🏥', city: true, indoor: true, song: true, x0: 360, y0: 0, w: 10, h: 9, floor: [0x8d9a98, 0x76837f], wall: 0x6f8a84,
        links: { square: { x: 4, y: 8 }, alley: { x: 9, y: 4 }, ward: { x: 5, y: 0 } }, candles: [{ x: 2.5, y: 0.5, h: 38 }], windows: [['left', 1.2, 2.6]], pictures: [['back', 8.6, 9.4]],
        furn: [
            { name: 'front desk', kind: 'search', x: 1, y: 0, w: 3, d: 1, h: 38, color: 0xa7a294, style: 'drawers' },
            { name: 'medicine cupboard', kind: 'search', x: 7, y: 0, w: 1, d: 1, h: 82, color: 0xb9c4c0, style: 'doors' },
            { name: 'hospital curtain', kind: 'hide', x: 0, y: 4, w: 1, d: 2, h: 86, color: 0x7fa8a0, style: 'curtain' },
            { name: 'trolley', kind: 'search', x: 6, y: 5, w: 1, d: 1, h: 34, color: 0x9aa3a8, style: 'cot' }
        ]
    },
    ward: {
        name: 'Ward', icon: '🛏️', city: true, indoor: true, song: true, x0: 400, y0: 0, w: 9, h: 8, floor: [0x84918f, 0x6e7a78], wall: 0x71808f,
        links: { hospital: { x: 4, y: 7 } }, candles: [{ x: 7.5, y: 0.5, h: 36 }], windows: [['left', 2, 3.4]], pictures: [],
        furn: [
            { name: 'hospital bed', kind: 'hide', x: 1, y: 0, w: 1, d: 2, h: 22, color: 0xb4bcc0, style: 'hbed', dz: 0.6 },
            { name: 'empty bed', kind: 'decor', x: 3, y: 0, w: 1, d: 2, h: 22, color: 0xb4bcc0, style: 'hbed', dz: 0.6 },
            { name: 'messy bed', kind: 'search', x: 5, y: 0, w: 1, d: 2, h: 22, color: 0xb4bcc0, style: 'hbed', dz: 0.6 },
            { name: 'bedside drawers', kind: 'search', x: 7, y: 0, w: 1, d: 1, h: 34, color: 0xa7a294, style: 'drawers' },
            { name: 'toy box', kind: 'search', x: 0, y: 5, w: 1, d: 1, h: 26, color: 0x87506a, style: 'box' }
        ]
    },
    // ---- Only in the bonus chapters (bonus2.js); extra: IT never goes there ----
    toyshop: {
        name: 'Toy shop', extra: true, x0: 560, y0: 0, w: 9, h: 7, floor: [0x6b5444, 0x5f4a3b], wall: 0x6a4a5a, rug: [3, 3, 3, 2, 0x7a3b48],
        links: {}, doors: [{ name: 'way out', kind: 'toyout', x: 7, label: '🚪 Street' }], candles: [{ x: 1.5, y: 0.5, h: 34 }, { x: 0.5, y: 4.5, h: 30 }], windows: [], pictures: [['left', 2.1, 2.8]],
        furn: [
            { name: 'workbench', kind: 'search', x: 1, y: 0, w: 2, d: 1, h: 34, color: 0x7a5a3c, style: 'drawers' },
            { name: 'toy shelf', kind: 'search', x: 4, y: 0, w: 2, d: 1, h: 92, color: 0x5a3b26, style: 'books' },
            { name: 'old till', kind: 'search', x: 0, y: 4, w: 1, d: 1, h: 30, color: 0x8a6a44, style: 'box' }
        ]
    },
    base: {
        name: 'Secret base', extra: true, x0: 600, y0: 0, w: 12, h: 10, floor: [0xd8d2c4, 0xc9c2b2], wall: 0xb9b2a4, rug: [8, 4, 3, 3, 0xb0323c],
        links: {}, candles: [{ x: 3.5, y: 4.5, h: 26 }, { x: 7.5, y: 7.5, h: 26 }], windows: [], pictures: [['back', 5.1, 5.9]],
        furn: [
            { name: 'paper pile', kind: 'decor', x: 3, y: 4, w: 1, d: 2, h: 26, color: 0xf3efe6, style: 'box' }, { name: 'paper pile', kind: 'decor', x: 7, y: 7, w: 1, d: 1, h: 26, color: 0xf3efe6, style: 'box' },
            { name: 'paper pile', kind: 'decor', x: 6, y: 2, w: 1, d: 2, h: 40, color: 0xf3efe6, style: 'box' }, { name: 'paper pile', kind: 'decor', x: 2, y: 7, w: 1, d: 1, h: 20, color: 0xf3efe6, style: 'box' }
        ]
    },
    under: {        // the same left as right, so the other you can always walk (mirror)
        name: 'Under the city', extra: true, x0: 640, y0: 0, w: 11, h: 9, floor: [0x3c4468, 0x343b5c], wall: 0x2b3050, links: {}, candles: [{ x: 5.5, y: 1.5, h: 40 }, { x: 5.5, y: 7.5, h: 40 }], windows: [], pictures: [],
        furn: [[5, 1, 40], [5, 7, 40], [3, 2, 24], [7, 6, 24], [3, 6, 24], [7, 2, 24]].map(([x, y, h]) => ({ name: 'block', kind: 'decor', x, y, w: 1, d: 1, h, color: 0x5a6390 }))
    },
    other: {
        name: 'Downstairs', extra: true, x0: 680, y0: 0, w: 10, h: 8, floor: [0x44525a, 0x3b484f], wall: 0x35505a, rug: [4, 3, 3, 3, 0x2a3f5f],
        links: { upstairs: { x: 0, y: 3 } }, doors: [{ name: 'front door', kind: 'otherout', x: 7, label: '🚪 FRONT DOOR' }], candles: [{ x: 5.5, y: 0.5, h: 34 }], windows: [], pictures: [['left', 5.1, 5.8]],
        furn: [
            { name: 'big wardrobe', kind: 'hide', x: 1, y: 0, w: 2, d: 1, h: 86, color: 0x3f4d5a, style: 'doors' }, { name: 'sideboard', kind: 'decor', x: 5, y: 0, w: 1, d: 1, h: 34, color: 0x4a5a5f, style: 'drawers' },
            { name: 'long curtain', kind: 'hide', x: 0, y: 5, w: 1, d: 2, h: 88, color: 0x2f4a6b, style: 'curtain' }
        ]
    },
    upstairs: {
        name: 'Upstairs', extra: true, x0: 720, y0: 0, w: 9, h: 8, floor: [0x55485a, 0x4b3f50], wall: 0x4a3f5a, rug: [3, 3, 3, 2, 0x5a2f4a],
        links: { other: { x: 8, y: 3 } }, candles: [{ x: 3.5, y: 0.5, h: 30 }], windows: [['left', 2, 3.2]], pictures: [['back', 6.1, 6.8]],
        furn: [
            { name: 'old bed', kind: 'hide', x: 0, y: 4, w: 2, d: 3, h: 20, color: 0x4f3b6a, style: 'bed' }, { name: 'little table', kind: 'decor', x: 3, y: 0, w: 1, d: 1, h: 30, color: 0x5a4a60, style: 'drawers' },
            { name: 'tall cupboard', kind: 'hide', x: 4, y: 0, w: 2, d: 1, h: 86, color: 0x54455f, style: 'doors' }
        ]
    },
    // Part 3 (bonus3.js)
    fair: {
        name: 'The fair', extra: true, city: true, x0: 760, y0: 0, w: 11, h: 9, floor: [0x4a5a4a, 0x435243], wall: 0x4d4668, links: {}, candles: [{ x: 1.5, y: 1.5, h: 60, lamp: true }, { x: 9.5, y: 1.5, h: 60, lamp: true }, { x: 5.5, y: 4.5, h: 60, lamp: true }], windows: [], pictures: [],
        furn: [{ name: 'carousel', kind: 'ride', x: 4, y: 3, w: 3, d: 3, h: 12, color: 0x8a3f5a }, { name: 'lamp', kind: 'decor', x: 1, y: 1, w: 1, d: 1, h: 4, color: 0x50505c, style: 'lamp' }, { name: 'lamp', kind: 'decor', x: 9, y: 1, w: 1, d: 1, h: 4, color: 0x50505c, style: 'lamp' },
            { name: 'ticket box', kind: 'decor', x: 1, y: 6, w: 1, d: 1, h: 56, color: 0xb0323c, style: 'doors' }]
    },
    school: {
        name: 'Classroom', extra: true, x0: 800, y0: 0, w: 10, h: 8, floor: [0x7a6a52, 0x6e5f4a], wall: 0x4f6a5a, links: {}, candles: [{ x: 5.5, y: 0.5, h: 34 }], windows: [['left', 2, 3.4], ['left', 4.6, 6]], pictures: [['back', 7.2, 7.9]],
        furn: [{ name: 'big desk', kind: 'decor', x: 5, y: 0, w: 2, d: 1, h: 34, color: 0x6a4a2c, style: 'drawers' }, ...[[2, 2], [5, 3], [2, 5], [6, 5]].map(([x, y]) => ({ name: 'school desk', kind: 'hide', x, y, w: 1, d: 1, h: 26, color: 0x9a7a4c, style: 'drawers' }))]
    },
    train: {
        name: 'Ghost train', extra: true, x0: 840, y0: 0, w: 12, h: 5, floor: [0x4a3f4f, 0x423846], wall: 0x5a3440, rug: [1, 2, 10, 1, 0x7a2432], links: {}, doors: [{ name: 'back door', kind: 'trainback', x: 0, label: '⬅️ BACK' }, { name: 'next door', kind: 'trainon', x: 11, label: '➡️ ON' }],
        candles: [{ x: 3.5, y: 4.5, h: 24 }, { x: 7.5, y: 4.5, h: 24 }], windows: [['back', 2, 3.6], ['back', 5.4, 7], ['back', 8.6, 10.2]], pictures: [],
        furn: [{ name: 'seat', kind: 'decor', x: 1, y: 4, w: 2, d: 1, h: 18, color: 0x7a2f45 }, { name: 'table', kind: 'decor', x: 3, y: 4, w: 1, d: 1, h: 24, color: 0x6a4a2c }, { name: 'seat', kind: 'decor', x: 5, y: 4, w: 2, d: 1, h: 18, color: 0x7a2f45 }, { name: 'table', kind: 'decor', x: 7, y: 4, w: 1, d: 1, h: 24, color: 0x6a4a2c }, { name: 'seat', kind: 'decor', x: 9, y: 4, w: 2, d: 1, h: 18, color: 0x7a2f45 }]
    },
    // The hotel (bonus4.js)
    lobby: {
        name: 'Hotel lobby', extra: true, x0: 880, y0: 0, w: 10, h: 8, floor: [0x8a6a5a, 0x7a5c4e], wall: 0x7a2f3a, rug: [3, 3, 5, 3, 0x9a2f3f], links: {}, doors: [{ name: 'lift', kind: 'lift', x: 8, label: '🛗 LIFT' }], candles: [{ x: 2.5, y: 0.5, h: 40 }, { x: 0.5, y: 5.5, h: 30 }], windows: [['left', 2, 3.4]], pictures: [['back', 6.2, 7]],
        furn: [{ name: 'hotel desk', kind: 'decor', x: 1, y: 0, w: 3, d: 1, h: 38, color: 0x6a3f24, style: 'drawers' }, { name: 'tall mirror', kind: 'hotelmirror', x: 5, y: 0, w: 1, d: 1, h: 84, color: 0x9ab8c8 }, { name: 'little table', kind: 'decor', x: 0, y: 5, w: 1, d: 1, h: 28, color: 0x6a3f24 }]
    },
    floor13: {
        name: 'Floor 13', extra: true, x0: 920, y0: 0, w: 12, h: 4, floor: [0x5a3f4a, 0x523843], wall: 0x4a2f44, rug: [0, 1, 12, 2, 0x7a2432], links: {}, doors: [{ name: 'upside down door', kind: 'upsidedoor', x: 2, label: '🙃 MISS TOPSY' }, { name: 'wet door', kind: 'raindoor', x: 5, label: '🌧️ MR RAIN' }, { name: 'my door', kind: 'mydoor', x: 8, label: '⭐ SUZY' }],
        candles: [{ x: 0.5, y: 3.5, h: 30 }, { x: 11.5, y: 0.5, h: 40 }], windows: [], pictures: [['back', 3.7, 4.4], ['back', 6.7, 7.4]],
        furn: [{ name: 'guest book', kind: 'hotelbook', x: 11, y: 0, w: 1, d: 1, h: 30, color: 0x7a4a2c, style: 'letter' }, { name: 'small table', kind: 'decor', x: 0, y: 3, w: 1, d: 1, h: 26, color: 0x6a3f24 }]
    },
    ceiling: {
        name: 'Topsy\'s room', extra: true, x0: 960, y0: 0, w: 9, h: 8, floor: [0xb8b0c8, 0xaaa2bc], wall: 0x5f6a9a, links: {}, doors: [{ name: 'way out', kind: 'backdoor', x: 7, label: '🚪 Floor 13' }], candles: [{ x: 4.5, y: 0.5, h: 10 }], windows: [], pictures: [['left', 3, 3.8]],
        furn: [['clock', 1, 2], ['teddy', 4, 2], ['chair', 7, 3], ['teapot', 2, 5], ['piano', 6, 6]].map(([name, x, y]) => ({ name, kind: 'hang', x, y, w: 1, d: 1, h: 4, color: 0x7a6a9a }))
    },
    rainroom: {
        name: 'Rain room', extra: true, x0: 1000, y0: 0, w: 9, h: 8, floor: [0x4a6a80, 0x426074], wall: 0x3f5a70, links: {}, doors: [{ name: 'way out', kind: 'backdoor', x: 7, label: '🚪 Floor 13' }], candles: [{ x: 5.5, y: 0.5, h: 40 }], windows: [['left', 5, 6.6]], pictures: [],
        furn: [['red tap', 1, 2], ['yellow tap', 4, 3], ['blue tap', 7, 5]].map(([name, x, y]) => ({ name, kind: 'tap', x, y, w: 1, d: 1, h: 34, color: 0x8a98a4 }))
    },
    myroom: {       // just like your flat
        name: 'Your room', extra: true, x0: 1040, y0: 0, w: 7, h: 6, floor: [0x8a6a4a, 0x7e6042], wall: 0x3f6a94, rug: [2, 2, 2, 2, 0x9a5a4a], links: {}, doors: [{ name: 'way out', kind: 'backdoor', x: 5, label: '🚪 Floor 13' }], candles: [{ x: 3.5, y: 0.5, h: 34 }], windows: [['left', 2, 3.4]], pictures: [['back', 4.1, 4.8]],
        furn: [{ name: 'bed', kind: 'decor', x: 0, y: 0, w: 3, d: 1, h: 20, color: 0x3a6aa8, style: 'bed' }, { name: 'night table', kind: 'decor', x: 3, y: 0, w: 1, d: 1, h: 34, color: 0xa9784c, style: 'drawers' }]
    },
    // Beyond (bonus5.js)
    beyond: {
        name: 'Beyond', extra: true, x0: 1080, y0: 0, w: 12, h: 9, floor: [0x2c3160, 0x262a54], wall: 0x1a1c3c, links: {}, candles: [{ x: 0.5, y: 0.5, h: 50 }, { x: 11.5, y: 0.5, h: 50 }], windows: [], pictures: [], furn: [],
        doors: [{ name: 'red door', kind: 'redback', x: 1, label: '🎵 KATE' }, { name: 'blue door', kind: 'blueback', x: 4, label: '🕷️ SKITTERBONE' }, { name: 'green door', kind: 'greenback', x: 7, label: '👦 MAX' }, { name: 'purple door', kind: 'purpleback', x: 10, label: '❓ HELP ME' }]
    },
    // The countdown doll (bonus6.js)
    longhall: {
        name: 'The long corridor', extra: true, x0: 1120, y0: 0, w: 13, h: 3, floor: [0x4a3a40, 0x413338], wall: 0x3f2a34, rug: [0, 1, 13, 1, 0x5a1f2a], links: {}, doors: [{ name: 'last door', kind: 'partydoor', x: 11, label: '🎈 ???' }],
        candles: [{ x: 2.5, y: 0.5, h: 44 }, { x: 6.5, y: 0.5, h: 44 }, { x: 10.5, y: 0.5, h: 44 }], windows: [], pictures: [['back', 1.1, 1.8], ['back', 4.1, 4.8], ['back', 7.6, 8.3]], furn: []
    },
    party: {
        name: 'The party', extra: true, x0: 1160, y0: 0, w: 9, h: 8, floor: [0x6a5460, 0x5e4a55], wall: 0x5a3f6a, rug: [2, 2, 5, 4, 0x7a2f4f], links: {}, doors: [{ name: 'locked door', kind: 'codedoor', x: 7, label: '🔢 LOCKED' }], candles: [{ x: 4.1, y: 3.6, h: 34 }, { x: 5, y: 4.4, h: 34 }], windows: [], pictures: [['left', 1.2, 2]],
        furn: [{ name: 'party table', kind: 'cake', x: 3, y: 3, w: 3, d: 2, h: 26, color: 0xe8dcd0 }, { name: 'cupboard', kind: 'photo', x: 1, y: 0, w: 2, d: 1, h: 84, color: 0x5a4660, style: 'doors' }, { name: 'tall clock', kind: 'photo', x: 5, y: 0, w: 1, d: 1, h: 92, color: 0x6e4b2e, style: 'clock' }, { name: 'curtain', kind: 'photo', x: 0, y: 3, w: 1, d: 2, h: 88, color: 0x6b1f2a, style: 'curtain' },
            ...[[2, 3], [2, 4], [4, 2], [6, 3], [6, 4], [4, 5]].map(([x, y]) => ({ name: 'chair', kind: 'decor', x, y, w: 1, d: 1, h: 14, color: 0x7a4a5a }))]
    },
    // The eleventh scarecrow (bonus7.js); open: no walls
    museum: {
        name: 'Museum of masks', extra: true, x0: 1200, y0: 0, w: 11, h: 8, floor: [0x7a7280, 0x6e6674], wall: 0x4a3a52, rug: [1, 3, 9, 2, 0x5a2438], links: {}, candles: [{ x: 5.5, y: 0.5, h: 44 }, { x: 0.5, y: 6.5, h: 40 }], windows: [], pictures: [['back', 2.1, 2.9], ['back', 8.1, 8.9], ['left', 3, 3.8]],
        furn: [[1, 1], [4, 1], [7, 1], [9, 1], [2, 5], [8, 5]].map(([x, y]) => ({ name: 'mask', kind: 'mask', x, y, w: 1, d: 1, h: 34, color: 0x9a92a2 }))
    },
    pier: {
        name: 'Lighthouse', extra: true, open: true, x0: 1250, y0: 0, w: 12, h: 6, floor: [0x6a5a4a, 0x5c4e40], wall: 0x20283a, links: {}, candles: [{ x: 11.5, y: 0.5, h: 112 }, { x: 4.5, y: 0.5, h: 44 }], windows: [], pictures: [],
        furn: [{ name: 'lighthouse', kind: 'decor', x: 11, y: 0, w: 1, d: 1, h: 96, color: 0xd8d0c8 }, { name: 'crate', kind: 'decor', x: 4, y: 2, w: 1, d: 1, h: 26, color: 0x7a5a3c, style: 'box' }, { name: 'crate', kind: 'decor', x: 8, y: 4, w: 1, d: 1, h: 26, color: 0x7a5a3c, style: 'box' }]
    },
    theatre: {
        name: 'Puppet theatre', extra: true, x0: 1290, y0: 0, w: 11, h: 8, floor: [0x5a4038, 0x503830], wall: 0x6a1f2c, links: {}, candles: [{ x: 1.5, y: 1.5, h: 36 }, { x: 8.5, y: 1.5, h: 36 }], windows: [], pictures: [],
        furn: [{ name: 'stage', kind: 'decor', x: 1, y: 0, w: 8, d: 2, h: 18, color: 0x8a5a3a }, ...[[2, 4], [5, 4], [8, 4]].map(([x, y]) => ({ name: 'red seat', kind: 'decor', x, y, w: 1, d: 1, h: 16, color: 0x8a2432 }))]
    },
    field: {
        name: 'The field', extra: true, open: true, x0: 1330, y0: 0, w: 13, h: 10, floor: [0x5a5a34, 0x4f502e], wall: 0x20283a, links: {}, candles: [{ x: 6.5, y: 2.5, h: 0 }, { x: 11.5, y: 8.5, h: 30 }, { x: 3.5, y: 6.5, h: 0 }], windows: [], pictures: [],
        furn: [...[[1, 1], [4, 1], [7, 1], [10, 1], [2, 4], [6, 4], [10, 4], [1, 7], [5, 7], [9, 7], [8, 5]].map(([x, y]) => ({ name: 'scarecrow', kind: 'crow', x, y, w: 1, d: 1, h: 3, color: 0x6a5a34 })), { name: 'old sign', kind: 'sign', x: 11, y: 8, w: 1, d: 1, h: 30, color: 0x7a5a3c, style: 'letter' }]
    },
    lake: {         // the frozen lake (bonus8.js)
        name: 'Frozen lake', extra: true, open: true, x0: 1370, y0: 0, w: 13, h: 9, floor: [0x8fb4cc, 0x86abc4], wall: 0x20283a, links: {}, candles: [{ x: 6.5, y: 4.5, h: 0 }, { x: 11.5, y: 7.5, h: 0 }, { x: 2.5, y: 1.5, h: 0 }], windows: [], pictures: [],
        furn: [[6, 0], [0, 7], [12, 5]].map(([x, y]) => ({ name: 'snow', kind: 'decor', x, y, w: 1, d: 1, h: 16, color: 0xe8f0f6 }))
    },
    forest: {       // bonus9.js
        name: 'Whispering forest', extra: true, open: true, x0: 1410, y0: 0, w: 13, h: 10, floor: [0x35503e, 0x2f4838], wall: 0x20283a, links: {}, candles: [{ x: 6.5, y: 5.5, h: 0 }, { x: 2.5, y: 3.5, h: 0 }, { x: 10.5, y: 4.5, h: 0 }], windows: [], pictures: [],
        furn: [[5, 3], [8, 6]].map(([x, y]) => ({ name: 'tree stump', kind: 'decor', x, y, w: 1, d: 1, h: 14, color: 0x5a4030 }))
    },
    camp: {
        name: 'Campfire', extra: true, open: true, x0: 1450, y0: 0, w: 10, h: 10, floor: [0x4a4a34, 0x42422e], wall: 0x20283a, links: {}, candles: [{ x: 5, y: 5, h: 30 }, { x: 4.2, y: 5.4, h: 10 }, { x: 5.8, y: 4.6, h: 10 }], windows: [], pictures: [],
        furn: [{ name: 'fire', kind: 'decor', x: 4.5, y: 4.5, w: 1, d: 1, h: 7, color: 0x4a3426 }]
    },
    market: {       // the night supermarket (bonus10.js)
        name: 'Night supermarket', extra: true, x0: 1490, y0: 0, w: 13, h: 10, floor: [0xb8c0c4, 0xa9b2b8], wall: 0x5a7a7a, links: {}, candles: [{ x: 3.5, y: 0.5, h: 80 }, { x: 9.5, y: 0.5, h: 80 }, { x: 6.5, y: 8.5, h: 0 }], windows: [], pictures: [],
        furn: [...[[2, 2], [2, 6], [7, 2], [7, 6]].map(([x, y]) => ({ name: 'shelf', kind: 'decor', x, y, w: 4, d: 1, h: 52, color: 0x7a8a94, style: 'books' })), { name: 'till', kind: 'decor', x: 0, y: 4, w: 1, d: 2, h: 32, color: 0x8a5a4a }]
    },
    pool: {         // the empty swimming pool (bonus11.js)
        name: 'Swimming pool', extra: true, x0: 1530, y0: 0, w: 13, h: 10, floor: [0x9ab4b8, 0x8ca6aa], wall: 0x5a8a9a, rug: [3, 3, 7, 4, 0x3a6a8a], links: {}, candles: [{ x: 2.5, y: 0.5, h: 80 }, { x: 10.5, y: 0.5, h: 80 }, { x: 6.5, y: 9.5, h: 0 }], windows: [['left', 2, 4], ['left', 6, 8]], pictures: [],
        furn: [{ name: 'bench', kind: 'decor', x: 5, y: 0, w: 3, d: 1, h: 16, color: 0xb0885a }, { name: 'lockers', kind: 'decor', x: 0, y: 4, w: 1, d: 2, h: 76, color: 0x4a7a8a, style: 'doors' }]
    },
    archive: {      // all the old cases (bonus12.js)
        name: 'The archive', extra: true, x0: 1570, y0: 0, w: 13, h: 10, floor: [0x6a6258, 0x5e574e], wall: 0x4a4a52, links: {}, candles: [{ x: 0.5, y: 8.5, h: 0 }], windows: [], pictures: [],
        furn: [[2, 2], [6, 2], [9, 2], [2, 6], [7, 6]].map(([x, y]) => ({ name: 'old cases', kind: 'decor', x, y, w: 2, d: 1, h: 62, color: 0x6a5a48, style: 'drawers' }))
    },
    yard: {         // the old schoolyard (bonus13.js)
        name: 'Schoolyard', extra: true, open: true, x0: 1610, y0: 0, w: 10, h: 12, floor: [0x4a4c4a, 0x424442], wall: 0x20283a, links: {}, candles: [{ x: 1.5, y: 1.2, h: 70 }, { x: 8.5, y: 1.2, h: 70 }, { x: 5, y: 7, h: 0 }], windows: [], pictures: [],
        furn: [{ name: 'old wall', kind: 'decor', x: 0, y: 0, w: 10, d: 1, h: 66, color: 0x5a4640 }]
    },
    bus: {          // the bus at midnight (bonus14.js)
        name: 'Midnight bus', extra: true, x0: 1650, y0: 0, w: 12, h: 5, floor: [0x3a4048, 0x343a42], wall: 0x2f4048, rug: [0, 2, 12, 1, 0x22262c], links: {}, candles: [{ x: 3.5, y: 0.5, h: 92 }, { x: 9.5, y: 0.5, h: 92 }], windows: [['back', 1.2, 3], ['back', 4.2, 6], ['back', 7.2, 9]], pictures: [],
        furn: [[1, 0], [4, 0], [7, 0], [3, 4], [6, 4], [9, 4]].map(([x, y]) => ({ name: 'seat', kind: 'decor', x, y, w: 2, d: 1, h: 18, color: 0x3a5a6a }))
    },
    eight: {        // room number eight (bonus14.js)
        name: 'Room 8', extra: true, x0: 1690, y0: 0, w: 12, h: 10, floor: [0x5a3a40, 0x4e3238], wall: 0x4a2430, rug: [3, 3, 6, 4, 0x3a1a26], links: {}, candles: [{ x: 5.2, y: 5.5, h: 34 }, { x: 6.6, y: 5.5, h: 34 }], windows: [], pictures: [['back', 3, 3.8], ['back', 8, 8.8], ['left', 4.6, 5.4]],
        furn: [{ name: 'birthday table', kind: 'decor', x: 5, y: 5, w: 2, d: 1, h: 26, color: 0xc8bcb0 }, { name: 'curtain', kind: 'decor', x: 0, y: 1, w: 1, d: 1, h: 88, color: 0x5a1c28, style: 'curtain' }, { name: 'curtain', kind: 'decor', x: 0, y: 8, w: 1, d: 1, h: 88, color: 0x5a1c28, style: 'curtain' }, { name: 'tall clock', kind: 'decor', x: 6, y: 0, w: 1, d: 1, h: 92, color: 0x4a3020, style: 'clock' }, { name: 'chair', kind: 'decor', x: 3, y: 5, w: 1, d: 1, h: 14, color: 0x5a3a42 }, { name: 'chair', kind: 'decor', x: 8, y: 5, w: 1, d: 1, h: 14, color: 0x5a3a42 }]
    },
    nine: {         // behind door number nine (bonus15.js)
        name: 'Number 9', extra: true, open: true, x0: 1730, y0: 0, w: 13, h: 11, floor: [0x24222c, 0x1f1d27], wall: 0x101018, links: {}, candles: [{ x: 3.5, y: 6.5, h: 30 }, { x: 9.5, y: 4.5, h: 30 }], windows: [], pictures: [],
        furn: [[3, 6], [9, 4], [3, 2], [9, 8], [6, 4]].map(([x, y]) => ({ name: 'black stone', kind: 'decor', x, y, w: 1, d: 1, h: 26, color: 0x2a2734 }))
    },
    corn: {         // the corn maze (bonus16.js draws the plants)
        name: 'Corn maze', extra: true, open: true, x0: 1770, y0: 0, w: 14, h: 11, floor: [0x4a4426, 0x433d22], wall: 0x20283a, links: {}, candles: [{ x: 0.5, y: 9.5, h: 0 }, { x: 6.5, y: 5.5, h: 0 }, { x: 12.5, y: 2.5, h: 0 }], windows: [], pictures: [],
        furn: Object.entries({ 2: [2, 7], 5: [4, 9], 8: [1, 6], 11: [3, 8] }).flatMap(([x, gaps]) => Array.from({ length: 11 }, (_, y) => y).filter(y => !gaps.includes(y)).map(y => ({ name: 'corn', kind: 'decor', x: +x, y, w: 1, d: 1, h: 3, color: 0x3a3a1c })))
    },
    ring: {         // the empty circus (bonus17.js)
        name: 'Circus', extra: true, x0: 1810, y0: 0, w: 12, h: 10, floor: [0x7a6040, 0x705838], wall: 0x6a2430, rug: [3, 3, 6, 5, 0x8a3038], links: {}, candles: [{ x: 1.5, y: 0.5, h: 60 }, { x: 10.5, y: 0.5, h: 60 }], windows: [], pictures: [],
        furn: [{ name: 'empty seats', kind: 'decor', x: 0, y: 0, w: 12, d: 1, h: 30, color: 0x5a2a30 }, { name: 'circus box', kind: 'decor', x: 3, y: 4, w: 1, d: 1, h: 26, color: 0xc8a04a }, { name: 'circus box', kind: 'decor', x: 8, y: 5, w: 1, d: 1, h: 26, color: 0x4a6a9a }, { name: 'circus box', kind: 'decor', x: 5, y: 8, w: 1, d: 1, h: 26, color: 0xc8a04a }]
    },
    roofs: {        // over the roofs, at night (bonus17.js)
        name: 'Roofs', extra: true, open: true, x0: 1850, y0: 0, w: 12, h: 10, floor: [0x5a5f72, 0x525768], wall: 0x20283a, links: {}, candles: [{ x: 1.5, y: 8.5, h: 0 }, { x: 10.5, y: 5.5, h: 0 }, { x: 5.5, y: 1.5, h: 0 }], windows: [], pictures: [],
        furn: [[3, 2], [8, 2], [5, 5], [2, 6], [9, 7]].map(([x, y]) => ({ name: 'chimney', kind: 'decor', x, y, w: 1, d: 1, h: 46, color: 0x6a3a34 }))
    },
    paper: {        // inside Aya's drawing (bonus19.js)
        name: 'The drawing', extra: true, open: true, x0: 1890, y0: 0, w: 14, h: 11, floor: [0xb8ab90, 0xb1a489], wall: 0x20283a, links: {}, candles: [{ x: 1.5, y: 9.5, h: 0 }, { x: 7.5, y: 5.5, h: 0 }, { x: 12.5, y: 1.5, h: 0 }, { x: 12.5, y: 9.5, h: 0 }], windows: [], pictures: [],
        furn: [[3, 2, 0x3a6ad8], [8, 2, 0xd84a5a], [5, 5, 0xe0a020], [2, 7, 0x3a8a3a], [8, 7, 0x3a6ad8], [11, 6, 0xd84a5a], [10, 3, 0x3a8a3a], [5, 8, 0xd84a5a]].map(([x, y, color]) => ({ name: 'drawn box', kind: 'decor', x, y, w: 1, d: 1, h: 34, color }))
    },
    fog: {          // the little town in the fog (bonus20.js)
        name: 'Foggy town', extra: true, open: true, x0: 1930, y0: 0, w: 14, h: 11, floor: [0x4c525a, 0x464c54], wall: 0x20283a, links: {}, candles: [{ x: 6.5, y: 5.5, h: 0 }, { x: 2.5, y: 3.6, h: 0 }, { x: 11.5, y: 3.6, h: 0 }, { x: 2.5, y: 9.5, h: 0 }, { x: 11.5, y: 9.5, h: 0 }], windows: [], pictures: [],
        furn: [...[[1, 1], [10, 1], [1, 7], [10, 7]].map(([x, y], i) => ({ name: 'house', kind: 'decor', x, y, w: 2, d: 2, h: 62, color: [0x6a4a44, 0x4a5a6a, 0x5a5a48, 0x5a4a62][i] })), { name: 'bell tower', kind: 'decor', x: 6, y: 1, w: 2, d: 2, h: 96, color: 0x5a5048 }]
    },
    theatre: {      // the floor that has no number (bonus22.js)
        name: 'The floor with no number', extra: true, open: true, x0: 1970, y0: 0, w: 12, h: 10, floor: [0x4a2a30, 0x42252b], wall: 0x3a1a26, links: {}, candles: [{ x: 1.5, y: 0.5, h: 0 }, { x: 10.5, y: 0.5, h: 0 }, { x: 5.5, y: 6.5, h: 0 }], windows: [], pictures: [],
        furn: [{ name: 'stage', kind: 'decor', x: 3, y: 0, w: 6, d: 2, h: 26, color: 0x6a4428 }, ...[[2, 6], [4, 6], [7, 6], [9, 6], [3, 8], [6, 8], [9, 9]].map(([x, y]) => ({ name: 'seat', kind: 'decor', x, y, w: 1, d: 1, h: 20, color: 0x7a2430 }))]
    },
    // The house that is hungry (bonus24.js): its garden, and Suzy's bedroom in it
    garden: {
        name: 'The garden', extra: true, open: true, x0: 2010, y0: 0, w: 10, h: 9, floor: [0x3c5238, 0x364a32], wall: 0x20283a, links: {}, candles: [{ x: 4.5, y: 3.5, h: 0 }, { x: 7.5, y: 6.5, h: 0 }, { x: 1.5, y: 6.5, h: 0 }], windows: [], pictures: [],
        furn: [{ name: 'the house', kind: 'decor', x: 2, y: 0, w: 5, d: 2, h: 96, color: 0x5a4652 }, { name: 'letter box', kind: 'decor', x: 8, y: 7, w: 1, d: 1, h: 30, color: 0x8a3a3a }, { name: 'bush', kind: 'decor', x: 0, y: 4, w: 1, d: 1, h: 20, color: 0x2f5a34 }]
    },
    hungry: {
        name: 'Your new bedroom', extra: true, x0: 2050, y0: 0, w: 9, h: 8, floor: [0x5e4238, 0x543a32], wall: 0x5a3644, rug: [3, 3, 3, 2, 0x7a2a34], links: {}, candles: [{ x: 3.5, y: 0.5, h: 34 }, { x: 7.5, y: 6.5, h: 0 }], windows: [['left', 5, 6.4]], pictures: [['back', 5.2, 6]],
        furn: [{ name: 'bed', kind: 'decor', x: 0, y: 0, w: 3, d: 1, h: 20, color: 0x6a3a5a, style: 'bed' }, { name: 'night table', kind: 'decor', x: 3, y: 0, w: 1, d: 1, h: 34, color: 0x6a4a34, style: 'drawers' }, { name: 'radio table', kind: 'decor', x: 7, y: 0, w: 1, d: 1, h: 30, color: 0x7a5a3c, style: 'box' }]
    },
    // The island with no birds (bonus25.js)
    island: {
        name: 'The beach', extra: true, open: true, x0: 2090, y0: 0, w: 13, h: 10, floor: [0x8a7c5a, 0x827452], wall: 0x20283a, links: {}, candles: [{ x: 3.5, y: 4.5, h: 0 }, { x: 9.5, y: 6.5, h: 0 }, { x: 6.5, y: 2.5, h: 0 }], windows: [], pictures: [],
        furn: [[1, 0, 40], [4, 0, 58], [7, 0, 74], [10, 0, 52], [12, 3, 34]].map(([x, y, h]) => ({ name: 'spiky rock', kind: 'decor', x, y, w: 1, d: 1, h, color: 0x4a4e58 }))
    },
    village: {
        name: 'The village', extra: true, open: true, x0: 2130, y0: 0, w: 12, h: 10, floor: [0x5e6048, 0x565842], wall: 0x20283a, links: {}, candles: [{ x: 2.5, y: 3.6, h: 0 }, { x: 8.5, y: 4.5, h: 0 }, { x: 5.5, y: 8.5, h: 0 }], windows: [], pictures: [],
        furn: [...[[1, 1], [5, 0], [9, 0]].map(([x, y], i) => ({ name: 'house', kind: 'decor', x, y, w: 2, d: 2, h: 60, color: [0x6a5a48, 0x5a4a52, 0x4a5a5a][i] })), { name: 'sign', kind: 'decor', x: 2, y: 7, w: 1, d: 1, h: 30, color: 0x7a5a3c, style: 'letter' }]
    },
    // The hospital that closed in 1962 (bonus26.js)
    oldhall: {
        name: 'The old hospital', extra: true, x0: 2170, y0: 0, w: 11, h: 7, floor: [0x59625a, 0x505a52], wall: 0x42554e, links: {}, candles: [{ x: 3.5, y: 0.5, h: 70 }, { x: 8.5, y: 0.5, h: 70 }], windows: [['left', 2, 3.4]], pictures: [['back', 5.2, 6]],
        furn: [{ name: 'desk', kind: 'decor', x: 6, y: 0, w: 3, d: 1, h: 34, color: 0x6a5a48, style: 'drawers' }, { name: 'bench', kind: 'decor', x: 0, y: 4, w: 1, d: 2, h: 18, color: 0x5a6a62 }]
    },
    oldward: {
        name: 'Ward 1962', extra: true, x0: 2210, y0: 0, w: 11, h: 8, floor: [0x68746a, 0x5e6a60], wall: 0x4a6058, links: {}, candles: [{ x: 2.5, y: 0.5, h: 70 }, { x: 8.5, y: 0.5, h: 70 }], windows: [['left', 3, 4.4], ['left', 5.4, 6.6]], pictures: [],
        furn: [0, 2, 4, 6, 8].map((x, i) => ({ name: 'hospital bed', kind: 'decor', x: x + 0.5, y: 0, w: 1, d: 3, h: 20, color: [0x7a9a92, 0x8a9a7a, 0x7a8a9a, 0x9a8a7a, 0x7a9a92][i], style: 'hbed' }))
    },
    // ---- Daytime: your own home and work (dream.js, phase 'morning') ----
    flat: {
        name: 'Your home', day: true, x0: 440, y0: 0, w: 8, h: 6, floor: [0xc79f74, 0xbb9267], wall: 0x8fb3c9, rug: [3, 3, 3, 2, 0xd98a6a],
        links: {}, doors: [{ name: 'door', kind: 'leave', x: 6, label: '🚪 To work' }], candles: [], windows: [['left', 3.6, 5]], pictures: [['back', 4.3, 5.1]],
        furn: [
            { name: 'your bed', kind: 'decor', x: 0, y: 0, w: 2, d: 3, h: 20, color: 0x4f86b5, style: 'bed' },
            { name: 'alarm clock', kind: 'alarm', x: 3, y: 0, w: 1, d: 1, h: 34, color: 0xa9784c, style: 'alarm' }
        ]
    },
    office: {
        name: 'Work', day: true, x0: 480, y0: 0, w: 10, h: 7, floor: [0xb9b4a6, 0xaea998], wall: 0xc2b48f, rug: [3, 3, 4, 2, 0x4f6f8f],
        links: {}, doors: [{ name: 'door', kind: 'leave', x: 8, label: '🚪 Go out' }], candles: [], windows: [['left', 1, 2.4], ['left', 4, 5.4]], pictures: [['back', 2.2, 2.9]],
        furn: [
            { name: 'chair', kind: 'decor', x: 4, y: 1, w: 2, d: 1, h: 8, color: 0x3d3a44 },
            { name: 'the boss', kind: 'boss', x: 4, y: 2, w: 2, d: 1, h: 26, color: 0x7a5236, style: 'drawers' },
            { name: 'shelf', kind: 'decor', x: 0, y: 0, w: 2, d: 1, h: 80, color: 0x7a5a3c, style: 'books' }
        ]
    }
};
const pictureEyes = [];              // portraits in the family's house: their eyes glow red (dream.js redEyes)
// Where each house room's wall breaks open to the city (dream.js, level 2)
for (const [k, c] of Object.entries({ bedroom: ['left', 3.3, 6.3], hall: ['back', 8.1, 9.9], kitchen: ['left', 5.2, 7.7], library: ['left', 0.3, 2.8], nursery: ['left', 0.4, 3], basement: ['left', 0.5, 3.4], secret: ['left', 3, 5.6] })) ROOMS[k].crack = c;
const WALL_H = 116;
const spots = [];                    // everything you can search, hide in or open (spots.js uses it)

// Grid (absolute) -> world pixels, and back (fractional)
const WORLD_OFFSET = { x: 2000, y: 200 };
function gridToWorld(gx, gy) {
    const s = ISO.toScreen(gx, gy);
    return { x: s.x + WORLD_OFFSET.x, y: s.y + WORLD_OFFSET.y };
}
function worldToGrid(wx, wy) {
    const sx = wx - WORLD_OFFSET.x, sy = wy - WORLD_OFFSET.y;
    return { x: (sx / 32 + sy / 16) / 2, y: (sy / 16 - sx / 32) / 2 };
}

function tilePoly(g, gx, gy) {
    g.fillPoints([gridToWorld(gx, gy), gridToWorld(gx + 1, gy), gridToWorld(gx + 1, gy + 1), gridToWorld(gx, gy + 1)], true);
}
function shade(color, by) {
    const C = Phaser.Display.Color.ValueToColor(color);
    return (by < 0 ? C.darken(-by) : C.lighten(by)).color;
}

// A flat shape on the 'back' (along x) or 'left' (along y) wall: from tile
// a to b along it, from height h0 to h1
function wallQuad(g, R, side, a, b, h0, h1, color, alpha = 1) {
    const at = (t, h) => { const p = side === 'back' ? gridToWorld(R.x0 + t, R.y0) : gridToWorld(R.x0, R.y0 + t); return { x: p.x, y: p.y - h }; };
    g.fillStyle(color, alpha).fillPoints([at(a, h0), at(b, h0), at(b, h1), at(a, h1)], true);
    return at((a + b) / 2, (h0 + h1) / 2);
}

function drawRoom(scene, key) {
    const R = ROOMS[key], g = scene.add.graphics().setDepth(0), w = scene.add.graphics().setDepth(10);
    for (let x = 0; x < R.w; x++) for (let y = 0; y < R.h; y++) {
        g.fillStyle(shade(R.floor[(x + y) % 2], -((x * 7 + y * 13) % 5)), 1);       // uneven old floor
        tilePoly(g, R.x0 + x, R.y0 + y);
    }
    if (R.rug) {
        const [x, y, rw, rd, col] = R.rug;
        g.fillStyle(col, 1);
        for (let i = 0; i < rw; i++) for (let j = 0; j < rd; j++) tilePoly(g, R.x0 + x + i, R.y0 + y + j);
    }
    if (R.city && !R.indoor) drawBuildings(g, w, R, key);
    else if (!R.open) for (const [side, len] of [['back', R.w], ['left', R.h]]) {
        const base = side === 'back' ? R.wall : shade(R.wall, -10);
        wallQuad(w, R, side, 0, len, 0, WALL_H, base);
        for (let i = 0; i < len; i++) wallQuad(w, R, side, i + 0.1, i + 0.5, 0, WALL_H, shade(base, -4));   // wallpaper stripes
        wallQuad(w, R, side, 0, len, 0, 10, shade(base, -16));
    }
    for (const [side, a, b] of R.windows) {
        wallQuad(w, R, side, a - 0.1, b + 0.1, 42, 100, 0x2a2024);
        wallQuad(w, R, side, a, b, 46, 96, R.day ? 0xa8dcf5 : 0x35507a);
        wallQuad(w, R, side, (a + b) / 2 - 0.04, (a + b) / 2 + 0.04, 46, 96, 0x2a2024);
        wallQuad(w, R, side, a, b, 69, 73, 0x2a2024);
    }
    for (const [side, a, b] of R.pictures) {        // smiling portraits
        wallQuad(w, R, side, a - 0.08, b + 0.08, 50, 98, 0x7a6030);
        const m = wallQuad(w, R, side, a, b, 54, 94, 0x1c1a20);
        if (zoneOf(key) === 'house') pictureEyes.push(m);
        w.fillStyle(0xa89c8c, 1).fillEllipse(m.x, m.y - 1, 13, 19);
        w.fillStyle(0x0a0a0a, 1).fillCircle(m.x - 3, m.y - 3, 2.2).fillCircle(m.x + 3, m.y - 3, 2.2).fillRect(m.x - 2, m.y + 5, 5, 1).fillRect(m.x - 3, m.y + 4, 1, 1).fillRect(m.x + 3, m.y + 4, 1, 1);
    }
    for (const [to, L] of Object.entries(R.links)) {
        g.fillStyle(0x2b1a1a, 1);
        tilePoly(g, R.x0 + L.x, R.y0 + L.y);
        const side = L.y === 0 ? 'back' : L.x === 0 ? 'left' : null, t = side === 'back' ? L.x : L.y;
        if (key === 'square' && to === 'hospital') {       // the hospital front, with a big H
            wallQuad(w, R, side, 8.2, 10.8, 0, 172, 0x8fa39d);
            for (const f of [102, 136]) for (const u of [8.35, 10.15]) wallQuad(w, R, side, u, u + 0.5, f, f + 22, 0x0b0912);
            wallQuad(w, R, side, 9, 10, 112, 160, 0xe6ece8);
            for (const [u0, u1, h0, h1] of [[9.2, 9.36, 119, 153], [9.64, 9.8, 119, 153], [9.3, 9.7, 132, 140]]) wallQuad(w, R, side, u0, u1, h0, h1, 0x2f7f6a);
        }
        if (side && R.city && !R.indoor && !ROOMS[to].indoor) wallQuad(w, R, side, t - 0.1, t + 1.1, 0, 190, 0x120f20);       // a gap between buildings
        else if (side) { wallQuad(w, R, side, t + 0.02, t + 0.98, 0, 90, 0x241712); wallQuad(w, R, side, t + 0.12, t + 0.88, 0, 84, 0x07060a); }
        const m = gridToWorld(R.x0 + L.x + 0.5, R.y0 + L.y + 0.5);
        const label = scene.add.text(m.x, m.y + (side ? -100 : 24), `${ROOMS[to].icon || (R.city ? '👣' : '🚪')} ${ROOMS[to].name}`, { fontSize: '13px', color: '#cfc8dd', backgroundColor: '#15121ecc', padding: { x: 5, y: 3 } })
            .setOrigin(0.5).setDepth(1400).setInteractive({ useHandCursor: true });
        label.on('pointerdown', (p, lx, ly, e) => { e.stopPropagation(); if (canPlay()) playerGoTo(L.x, L.y); });
    }
    for (const D of R.doors || []) {
        const x = D.x;
        if (D.kind === 'house') {        // the family's house, between the empty buildings
            wallQuad(w, R, 'back', 3.9, 6, 0, 150, 0x7d6a80);
            for (let i = 0; i < 8; i++) wallQuad(w, R, 'back', 3.9 + i * 0.13, 6 - i * 0.13, 150 + i * 7, 157 + i * 7, 0x4a3038);
            wallQuad(w, R, 'back', 5.2, 5.8, 38, 74, 0x0b0912);
            D.window = wallQuad(w, R, 'back', 4.6, 5.4, 108, 138, 0x0b0912);
        }
        wallQuad(w, R, 'back', x - 0.05, x + 1.05, 0, 98, 0x2a1810);
        wallQuad(w, R, 'back', x + 0.08, x + 0.92, 0, 90, 0x7c2f22);
        for (const h of [22, 46, 70]) { const m = wallQuad(w, R, 'back', x + 0.35, x + 0.65, h, h + 9, 0xb89a4a); w.fillStyle(0x111111, 1).fillCircle(m.x, m.y, 2); }
        addSpot(scene, key, { name: D.name, kind: D.kind, x, y: 0, w: 1, d: 0, h: 90 });
        const m = gridToWorld(R.x0 + x + 0.5, R.y0);
        scene.add.text(m.x, m.y - (D.kind === 'house' ? 172 : 108), D.label, { fontSize: '13px', color: '#ffd76a', backgroundColor: '#15121ecc', padding: { x: 5, y: 3 } }).setOrigin(0.5).setDepth(1400);
    }
    for (const F of R.furn) addSpot(scene, key, F);
    for (const c of R.candles) {
        if (c.lamp || c.tower) continue;             // drawn with their furniture
        const p = gridToWorld(R.x0 + c.x, R.y0 + c.y), h = c.h || 0;
        const cg = scene.add.graphics().setDepth(103 + c.x + c.y);
        cg.fillStyle(0xe8dfc4, 1).fillRect(p.x - 2, p.y - h - 12, 5, 12).fillStyle(0xffc04d, 1).fillEllipse(p.x + 0.5, p.y - h - 16, 5, 9);
    }
}

// Empty, broken buildings along the back and left, a cracked road, weeds
function drawBuildings(g, w, R, key) {
    const rnd = new Phaser.Math.RandomDataGenerator([key]);
    if (R.road) for (let x = 0; x < R.w; x++) {
        const q = (dx, dy) => gridToWorld(R.x0 + x + dx, R.y0 + R.road + dy);
        g.fillStyle(0xb8ad7a, 0.8).fillPoints([q(0.2, -0.06), q(0.75, -0.06), q(0.75, 0.06), q(0.2, 0.06)], true);
    }
    for (let x = 0; x < R.w; x++) for (let y = 1; y < R.h; y++) if (!blocked(key, x, y) && rnd.frac() < 0.16) drawWeed(g, R.x0 + x + 0.5, R.y0 + y + 0.5, x + y);
    for (const [side, len] of [['back', R.w], ['left', R.h]]) {
        for (let t = 0; t < len;) {
            const bw = Math.min(len - t, rnd.between(2, 3)), h = rnd.between(105, 180), col = shade(R.wall, -rnd.between(side === 'left' ? 10 : 2, 16));
            wallQuad(w, R, side, t, t + bw, 0, h, col);
            for (let i = 0; i < bw * 3; i++) wallQuad(w, R, side, t + i / 3, t + (i + 1) / 3, h - 1, h + rnd.between(0, 16), col);     // crumbled top
            for (let f = 0; f * 34 + 30 < h - 8; f++) for (let i = 0; i < bw; i++) {
                const lo = 14 + f * 34;
                wallQuad(w, R, side, t + i + 0.25, t + i + 0.75, lo, lo + 21, 0x0b0912);
                if (rnd.frac() < 0.4) wallQuad(w, R, side, t + i + 0.2, t + i + 0.8, lo + 8, lo + 12, 0x5a4634);        // boarded up
            }
            t += bw;
        }
    }
}

// Draw a piece of furniture and make it clickable
function addSpot(scene, room, F) {
    const R = ROOMS[room], gx = R.x0 + F.x, gy = R.y0 + F.y;
    const spot = { ...F, room, gx, gy, searched: false, hasKey: false };
    const g = F.d === 0 ? scene.add.graphics().setDepth(11) : isoBox(scene, gx, gy, F.w, F.d, F.h, F.color).setDepth(100 + F.x + F.y + Math.min(F.w, F.d) - 0.05 + (F.dz || 0));
    if (F.style) furnitureDetails(g, spot);
    if (F.kind === 'decor') return;
    const up = p => ({ x: p.x, y: p.y - F.h });
    const a = gridToWorld(gx, gy), b = gridToWorld(gx + F.w, gy), c = gridToWorld(gx + F.w, gy + F.d), e = gridToWorld(gx, gy + F.d);
    g.setInteractive(new Phaser.Geom.Polygon([up(e), up(a), up(b), b, c, e]), Phaser.Geom.Polygon.Contains);
    g.input.cursor = 'pointer';
    g.on('pointerdown', (p, lx, ly, ev) => { ev.stopPropagation(); if (canPlay()) playerUse(spot); });
    spots.push(spot);
}

// An isometric box at grid gx, gy of size w x d tiles, height h px
function isoBox(scene, gx, gy, w, d, h, color) {
    return drawBox(scene.add.graphics(), gx, gy, w, d, 0, h, color);
}
function drawBox(g, gx, gy, w, d, h0, h, color) {
    const lift = p => ({ x: p.x, y: p.y - h0 });
    const a = gridToWorld(gx, gy), b = gridToWorld(gx + w, gy), c = gridToWorld(gx + w, gy + d), e = gridToWorld(gx, gy + d);
    const up = p => ({ x: p.x, y: p.y - h });
    g.fillStyle(shade(color, -14), 1).fillPoints([lift(e), lift(c), up(c), up(e)], true);      // front-left face
    g.fillStyle(shade(color, -6), 1).fillPoints([lift(b), lift(c), up(c), up(b)], true);       // front-right face
    g.fillStyle(color, 1).fillPoints([up(a), up(b), up(c), up(e)], true);          // top
    return g;
}

// Doors, drawers, books... on the long front face. u goes 0..1 along it, v 0..1 up it
function furnitureDetails(g, F) {
    const alongX = F.w >= F.d;
    const n = Math.max(F.w, F.d);
    const at = (u, v) => {
        const p = alongX ? gridToWorld(F.gx + u * F.w, F.gy + F.d) : gridToWorld(F.gx + F.w, F.gy + u * F.d);
        return { x: p.x, y: p.y - v * F.h };
    };
    const quad = (u0, u1, v0, v1, col) => g.fillStyle(col, 1).fillPoints([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], true);
    const dark = shade(F.color, -24), knob = (u, v) => { const p = at(u, v); g.fillStyle(0xc9a94e, 1).fillCircle(p.x, p.y, 2); };
    if (F.style === 'drawers') {
        for (let i = 0; i < n; i++) for (const v of [0.12, 0.55]) { quad((i + 0.12) / n, (i + 0.88) / n, v, v + 0.34, dark); knob((i + 0.5) / n, v + 0.17); }
    } else if (F.style === 'doors') {
        quad(0.08, 0.48, 0.06, 0.94, dark); quad(0.52, 0.92, 0.06, 0.94, dark); knob(0.43, 0.5); knob(0.57, 0.5);
    } else if (F.style === 'box') {
        quad(0, 1, 0.3, 0.42, dark); quad(0, 1, 0.72, 0.82, dark);
    } else if (F.style === 'curtain') {
        for (let i = 0; i < 7; i++) quad(i / 7, (i + 0.45) / 7, 0, 1, dark);
    } else if (F.style === 'books') {
        const cols = [0x7a2f2f, 0x2f4f6a, 0x5f6a2f, 0x6a4f7a, 0x8a7038, 0x3a3a44];
        for (let r = 0; r < 4; r++) {
            quad(0.03, 0.97, 0.05 + r * 0.235, 0.24 + r * 0.235, 0x140d0a);
            for (let i = 0; i < 18; i++) if ((i * 5 + r * 7) % 9) quad(0.04 + i * 0.051, 0.08 + i * 0.051, 0.05 + r * 0.235, 0.17 + r * 0.235 + ((i * 3 + r) % 4) * 0.015, cols[(i * 5 + r) % 6]);
        }
    } else if (F.style === 'clock') {
        quad(0.25, 0.75, 0.08, 0.6, 0x120c0a);
        const p = at(0.5, 0.8); g.fillStyle(0xd8cfae, 1).fillCircle(p.x, p.y, 9).lineStyle(2, 0x111111, 1).lineBetween(p.x, p.y, p.x, p.y - 7).lineBetween(p.x, p.y, p.x + 2, p.y - 5);
    } else if (F.style === 'alarm') {
        quad(0.15, 0.85, 0.15, 0.75, dark); knob(0.5, 0.45);
        const p = gridToWorld(F.gx + 0.5, F.gy + 0.5), y = p.y - F.h - 9;
        g.fillStyle(0xd9453c, 1).fillCircle(p.x, y, 10).fillCircle(p.x - 7, y - 9, 4).fillCircle(p.x + 7, y - 9, 4).fillStyle(0xffffff, 1).fillCircle(p.x, y, 7);
        g.lineStyle(2, 0x222222, 1).lineBetween(p.x, y, p.x, y - 5).lineBetween(p.x, y, p.x + 3, y + 1);
    } else if (F.style === 'hbed') {     // metal hospital bed: gap below, pillow, crumpled blanket
        quad(0.05, 0.95, 0, 0.55, 0x07060a);
        const top = (x, y) => { const p = gridToWorld(F.gx + x, F.gy + y); return { x: p.x, y: p.y - F.h }; };
        g.fillStyle(0xdde2e2, 1).fillPoints([top(0.15, 0.12), top(0.85, 0.12), top(0.85, 0.5), top(0.15, 0.5)], true);
        g.fillStyle(0x6f9a94, 1).fillPoints([top(0, 0.75), top(1, 0.62), top(1, 2), top(0, 2)], true);
    } else if (F.style === 'car') {      // cabin on top, smashed windows, flat wheels
        drawBox(g, F.gx + 0.7, F.gy + 0.1, 1.5, 0.8, F.h, F.h + 17, F.color);
        const win = (x0, x1) => { const p = x => gridToWorld(F.gx + x, F.gy + 0.9), l = p(x0), r = p(x1); g.fillStyle(0x0d0f16, 1).fillPoints([{ x: l.x, y: l.y - F.h - 3 }, { x: r.x, y: r.y - F.h - 3 }, { x: r.x, y: r.y - F.h - 14 }, { x: l.x, y: l.y - F.h - 14 }], true); };
        win(0.8, 1.35); win(1.5, 2.1);
        for (const u of [0.18, 0.82]) { const p = at(u, 0.15); g.fillStyle(0x0c0c10, 1).fillEllipse(p.x, p.y, 17, 15); }
        quad(0, 0.06, 0.45, 0.75, 0xb9b08a); quad(0.5, 0.72, 0.4, 0.6, 0x7a4a2a);
    } else if (F.style === 'lamp') {
        const p = gridToWorld(F.gx + 0.5, F.gy + 0.5);
        g.fillStyle(0x23232c, 1).fillRect(p.x - 2, p.y - 84, 4, 84).fillStyle(0xe8c890, 1).fillEllipse(p.x, p.y - 86, 14, 10);
    } else if (F.style === 'tower') {
        for (const v of [0.15, 0.4, 0.65]) quad(0.2, 0.8, v, v + 0.14, dark);
        const p = gridToWorld(F.gx + 0.5, F.gy + 0.5);
        g.fillStyle(0x23232c, 1).fillRect(p.x - 3, p.y - F.h - 16, 6, 18).fillStyle(0xf4e6b0, 1).fillCircle(p.x, p.y - F.h - 20, 11).lineStyle(2, 0x23232c, 1).strokeCircle(p.x, p.y - F.h - 20, 11);
    } else if (F.style === 'letter') {
        const p = gridToWorld(F.gx + 0.7, F.gy + 0.7);
        g.fillStyle(0xf4ecd4, 1).fillPoints([{ x: p.x - 13, y: p.y - F.h }, { x: p.x, y: p.y - F.h - 6 }, { x: p.x + 13, y: p.y - F.h }, { x: p.x, y: p.y - F.h + 6 }], true).fillStyle(0xa8322a, 1).fillCircle(p.x, p.y - F.h, 2.5);
    } else if (F.style === 'cot') {
        for (let i = 0; i < 5; i++) quad(0.08 + i * 0.19, 0.17 + i * 0.19, 0.1, 0.9, dark);
    } else if (F.style === 'bed') {      // dark gap underneath, pillow and a sheet on top
        quad(0, 1, 0, 0.45, 0x07060a);
        const top = (x, y) => { const p = gridToWorld(F.gx + x, F.gy + y); return { x: p.x, y: p.y - F.h }; };
        g.fillStyle(0x07060a, 1);
        g.fillStyle(0xb9b2bd, 1).fillPoints([top(0.3, 0.2), top(1.7, 0.2), top(1.7, 0.9), top(0.3, 0.9)], true);
        g.fillStyle(0x8f8794, 1).fillPoints([top(0, 1.1), top(2, 1.1), top(2, 1.4), top(0, 1.4)], true);
    }
}

function lookAtRoom(scene, key) {
    const R = ROOMS[key], c = gridToWorld(R.x0 + R.w / 2, R.y0 + R.h / 2);
    scene.cameras.main.centerOn(c.x, c.y - 40);
}

// ---- Finding a way round ----
function blocked(key, x, y) {         // x, y in room tiles
    const R = ROOMS[key];
    x = Math.floor(x); y = Math.floor(y);
    if (x < 0 || y < 0 || x >= R.w || y >= R.h) return true;
    return R.furn.some(F => x >= F.x && y >= F.y && x < F.x + F.w && y < F.y + F.d);
}

// The same for one person: with Luna's power (powers.js) you float over the furniture
function blockedFor(who, key, x, y) { const R = ROOMS[key]; return who === player && floating() ? x < 0 || y < 0 || x >= R.w || y >= R.h : blocked(key, x, y); }

// Shortest tile path inside a room to any tile where isGoal(x, y); a list of
// absolute tile centres, or null. Door mats are only stepped on as the goal.
function findPath(who, isGoal) {
    const key = who.room, R = ROOMS[key], sx = Math.floor(who.gx - R.x0), sy = Math.floor(who.gy - R.y0);
    const id = (x, y) => y * R.w + x, from = { [id(sx, sy)]: -1 }, q = [[sx, sy]];
    const mat = (x, y) => Object.values(R.links).some(L => L.x === x && L.y === y);
    while (q.length) {
        const [x, y] = q.shift();
        if (isGoal(x, y)) {
            const out = [];
            for (let i = id(x, y); i !== -1; i = from[i]) out.unshift({ x: R.x0 + i % R.w + 0.5, y: R.y0 + Math.floor(i / R.w) + 0.5 });
            if (out.length > 1) out.shift();
            return out;
        }
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nx = x + dx, ny = y + dy;
            if (blockedFor(who, key, nx, ny) || id(nx, ny) in from || (mat(nx, ny) && !isGoal(nx, ny))) continue;
            from[id(nx, ny)] = id(x, y); q.push([nx, ny]);
        }
    }
    return null;
}

// Rooms to walk through from a to b (not counting a)
function roomRoute(a, b) {
    const from = { [a]: null }, q = [a];
    while (q.length) {
        const r = q.shift();
        if (r === b) { const out = []; for (let k = b; k !== a; k = from[k]) out.unshift(k); return out; }
        for (const n of Object.keys(ROOMS[r].links)) if (!(n in from)) { from[n] = r; q.push(n); }
    }
    return [];
}

// Where you come out: one step inside the mat
const arrivalSpot = (from, to) => arrivalSpot2(to, ROOMS[to].links[from]);
function arrivalSpot2(room, L) {
    const R = ROOMS[room];
    const x = L.x === 0 ? 1 : L.x === R.w - 1 ? L.x - 1 : L.x;
    const y = x !== L.x ? L.y : L.y === 0 ? 1 : L.y - 1;
    return { gx: R.x0 + x + 0.5, gy: R.y0 + y + 0.5 };
}

// One step along who.path, one axis at a time. Returns the direction or null.
function stepPath(who, speed) {
    const t = who.path[0];
    if (!t) return null;
    const dx = t.x - who.gx, dy = t.y - who.gy;
    if (Math.abs(dx) > 0.001) { const m = Math.min(speed, Math.abs(dx)) * Math.sign(dx); who.gx += m; return { dx: m, dy: 0 }; }
    if (Math.abs(dy) > 0.001) { const m = Math.min(speed, Math.abs(dy)) * Math.sign(dy); who.gy += m; return { dx: 0, dy: m }; }
    who.path.shift();
    return who.path.length ? stepPath(who, speed) : null;
}
function placeSprite(who) {
    const R = ROOMS[who.room], w = gridToWorld(who.gx, who.gy);
    who.sprite.setPosition(w.x, w.y).setDepth(100 + who.gx - R.x0 + who.gy - R.y0);
}
