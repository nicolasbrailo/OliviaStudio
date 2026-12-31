// ===========================
// SAVING (localStorage)
// ===========================
// Every key starts with SAVE_PREFIX. Change it once when the game gets its
// real name (and never again: old saves would be lost).
// Storage is per address: 127.0.0.1:8000, localhost:8000 and file:// each
// have their own saves.

const SAVE_PREFIX = 'scaryGame.';

const store = {
    get(key, fallback = null) {
        try {
            const raw = localStorage.getItem(SAVE_PREFIX + key);
            return raw === null ? fallback : JSON.parse(raw);
        } catch (e) { return fallback; }
    },
    set(key, value) {
        try { localStorage.setItem(SAVE_PREFIX + key, JSON.stringify(value)); } catch (e) { /* full or blocked: carry on */ }
    },
    remove(key) {
        try { localStorage.removeItem(SAVE_PREFIX + key); } catch (e) { /* ignore */ }
    },
    // Wipes the game but keeps settings (sound, music)
    wipeGame(keep = ['muted', 'music', 'jumpScares', 'veryScary', 'ultraScary', 'storyDone', 'bonusMax', 'bonusAt', 'bigPart', 'pluto', 'times', 'oldSteps', 'againBag', 'aya', 'luna', 'masks', 'bonusWon', 'skin', 'skinsSeen', 'partMax', 'trophies', 'moons', 'powersUsed', 'wondersUsed', 'mate', 'animalBook', 'den', 'photos', 'mySong', 'tale', 'taleWon', 'chooseView', 'nights', 'pack', 'wild', 'town', 'zoo', 'voices', 'twoPlayers', 'dress', 'tricks', 'dug', 'bossTimes']) {
        try {
            for (const k of Object.keys(localStorage)) {
                if (k.startsWith(SAVE_PREFIX) && !keep.includes(k.slice(SAVE_PREFIX.length))) localStorage.removeItem(k);
            }
        } catch (e) { /* ignore */ }
    }
};
