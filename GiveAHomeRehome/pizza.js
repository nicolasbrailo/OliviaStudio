// ===========================
// STELLA BAKES HER PIZZA
// ===========================
// Owner asked: "make Stella cook pizzas when she eats them". When she takes
// the pizza out of the fridge (you chose it, or a hungry snack on autopilot)
// she doesn't eat it cold: to the kitchen counter, crouches and slides it into
// the oven (the oven door under the hob glows orange), waits while it bakes
// (♨️ puffs, "Mmm, smells amazing!"), a ding, takes out a hot pizza (steam)
// and eats it at the table. keeper.js calls startPizza / updatePizza (state
// 'pizza'). Leo sometimes bakes one for both of them (HOME_DISHES in
// partner.js, `oven: true`): the same oven glow while he crouches at it.

const PIZZA_SPOT = { x: HOME_X0 + 3.45, y: 1.3 };
const PIZZA_TIME = 480;          // frames in the oven (~8 s)
let pizzaGlow = null;

function startPizza(k) {
    k.state = 'walk'; k.target = { ...PIZZA_SPOT }; k.axis = 'x';
    keeperSay(pick(['Pizza time! Into the oven it goes 🍕', 'I\'ll heat this up! 🍕🔥', 'Hot pizza is the best pizza! 🍕']), 140);
    k.onArrive = () => { k.state = 'pizza'; k.pizzaT = 0; k.face = 1; keeperHold({ emoji: '🍕' }); };
}

function ovenGlow(on, t = 0) {
    const scene = keeper.scene;
    if (!pizzaGlow) {
        pizzaGlow = scene.add.graphics().setDepth(50 + HOME_X0 + 3.5 + 0.02);
        // The oven is on while Stella or Leo is baking; otherwise (walked
        // away, bedtime, done) it goes off
        scene.events.on('update', () => {
            const cook = typeof homeMeal !== 'undefined' && homeMeal ? (homeMeal.by === 'k' ? keeper : partner) : null;
            const leo = cook && homeMeal.dish.oven && homeMeal.phase === 'cook' && cook.state === 'job';   // Leo's (or Stella's menu) pizza
            if (leo) ovenGlow(true, scene.game.loop.frame);
            else if (!(keeper && keeper.state === 'pizza' && keeper.pizzaT > 40 && keeper.pizzaT < 40 + PIZZA_TIME)) pizzaGlow.clear();
        });
    }
    pizzaGlow.clear();
    if (!on) return;
    const c = bunnyScreen(HOME_X0 + 3.5, 0.8), a = 0.65 + Math.sin(t / 8) * 0.2;
    pizzaGlow.fillStyle(0x2e2b27, 1); pizzaGlow.fillRect(c.x - 9, c.y - 18, 13, 13);
    pizzaGlow.fillStyle(0xff8a2a, a); pizzaGlow.fillRect(c.x - 8, c.y - 17, 11, 11);
    pizzaGlow.fillStyle(0xffd86a, a * 0.8); pizzaGlow.fillRect(c.x - 6, c.y - 15, 7, 4);
}

function pizzaPuff(k, emoji, dy = 30) {
    const c = bunnyScreen(HOME_X0 + 3.5, 0.8);
    const p = k.scene.add.text(c.x - 3 + (Math.random() - 0.5) * 10, c.y - dy, emoji, { fontSize: '11px' }).setOrigin(0.5).setDepth(1449);
    k.scene.tweens.add({ targets: p, y: p.y - 20, alpha: 0, duration: 1000, onComplete: () => p.destroy() });
}

// One frame of baking; returns the keeper's animation frame
function updatePizza(k) {
    const t = ++k.pizzaT;
    if (k.room !== 'keeperHome') { ovenGlow(false); k.state = 'idle'; k.timer = 30; return KEEPER_FRAMES.stand; }
    if (t === 40) { keeperHold(null); ovenGlow(true, t); if (CatSounds.thump) CatSounds.thump(); }            // in it goes
    if (t > 40 && t < 40 + PIZZA_TIME) {
        ovenGlow(true, t);
        if (t % 45 === 0) pizzaPuff(k, '♨️');
        if (t === 160) keeperSay(pick(['Mmm, smells amazing! 🤤', 'Nearly ready… 🍕', '*watches the cheese bubble* 🧀']), 120);
        if (t === 330) keeperSay(pick(['Come on, pizza! 😋', 'I\'m sooo hungry!']), 100);
    }
    if (t === 40 + PIZZA_TIME) {
        ovenGlow(false);
        if (CatSounds.bell) CatSounds.bell(0.7);
        pizzaPuff(k, '🔔', 40);
        keeperSay('Ding! 🍕 Pizza\'s ready!', 120);
    }
    if (t === 40 + PIZZA_TIME + 40) {
        keeperHold({ emoji: '🍕' });
        for (let i = 0; i < 3; i++) k.scene.time.delayedCall(i * 250, () => pizzaPuff(k, '♨️', 20));
    }
    if (t >= 40 + PIZZA_TIME + 90) {
        k.food = Object.assign({}, k.food || { key: 'pizza', emoji: '🍕' }, { name: 'a hot pizza' });
        k.state = 'walk'; k.target = { ...HOME_EAT_SPOT }; k.axis = 'y';
        k.onArrive = () => { k.state = 'eat'; k.timer = 360; k.face = -1; keeperSay(pick(['Hot pizza! Nom nom 😋🍕', 'Mmm, so cheesy! 🧀😋', 'Best pizza ever! 🍕']), 140); };
        return KEEPER_FRAMES.stand;
    }
    // Crouching at the oven to put it in / take it out, standing while it bakes
    return (t < 50 || t > 40 + PIZZA_TIME) ? KEEPER_FRAMES.crouch : KEEPER_FRAMES.stand;
}
