// ===========================
// SAVING (localStorage)
// ===========================
// Every key starts with SAVE_PREFIX. Change it once when the game gets its
// real name (and never again: old saves would be lost).
// Storage is per address: 127.0.0.1:8000, localhost:8000 and file:// each
// have their own saves.

const SAVE_PREFIX = 'spaceKittens.';

// In a friend's game (online.js) the adventure is theirs: it's kept in this tab
// only, so your own adventure is still there when you leave.
const FRIEND_KEYS = ['hunt', 'player', 'crashed', 'planet', 'decor', 'wall', 'houseSize', 'homeSize', 'away'];
let onlineSession = null;            // { code, key, host, round }
try { onlineSession = JSON.parse(sessionStorage.getItem(SAVE_PREFIX + 'online')); } catch (e) { /* ignore */ }
const BIG = !!onlineSession;          // the super big map (big.js)
function isGuest() { return !!onlineSession && !onlineSession.host; }
function boxFor(key) { return isGuest() && FRIEND_KEYS.includes(key) ? sessionStorage : localStorage; }

const store = {
    get(key, fallback = null) {
        try {
            const raw = boxFor(key).getItem(SAVE_PREFIX + key);
            return raw === null ? fallback : JSON.parse(raw);
        } catch (e) { return fallback; }
    },
    locked: false,                      // the page is about to load again: what is saved now stays
    set(key, value) {
        if (this.locked) return;
        try { boxFor(key).setItem(SAVE_PREFIX + key, JSON.stringify(value)); } catch (e) { /* full or blocked: carry on */ }
    },
    remove(key) {
        try { boxFor(key).removeItem(SAVE_PREFIX + key); } catch (e) { /* ignore */ }
    },
    // Wipes the game but keeps the sound setting, your kitten and its hats
    wipeGame(keep = ['muted', 'kitten', 'hats', 'stars', 'owned', 'ship', 'decor', 'wall', 'album', 'baby', 'drawing', 'friendNumber', 'houseSize', 'homeSize', 'clean']) {
        try {
            for (const k of Object.keys(localStorage)) {
                if (k.startsWith(SAVE_PREFIX) && !keep.includes(k.slice(SAVE_PREFIX.length))) localStorage.removeItem(k);
            }
        } catch (e) { /* ignore */ }
    }
};
