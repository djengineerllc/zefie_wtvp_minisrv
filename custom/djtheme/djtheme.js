#!/usr/bin/env node
'use strict';
/*
 * Themes for minisrv: "dj" (DJ Engineer, black and gold) and "classic" (original WebTV look).
 *
 * Install this folder as UserServiceDeps/djtheme, then from the folder containing app.js:
 *   node UserServiceDeps/djtheme/djtheme.js dj         DJ Engineer look
 *   node UserServiceDeps/djtheme/djtheme.js classic    classic WebTV look
 *   node UserServiceDeps/djtheme/djtheme.js off        remove everything this tool added
 *
 * After that, the look can also be changed from the client at wtv-setup:/theme.
 * Run it again after updating the server, so the themed pages are rebuilt from the new ones.
 *
 * The dj theme is made from the stock pages in includes/, recoloured into UserServiceVault and
 * UserServiceDeps, plus the hand-made pages in packs/. Stock files are never modified. Custom
 * files that are in the way of a pack file are moved to backup/ and put back by "off".
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = path.resolve(__dirname, '..', '..');
const STATE = path.join(__dirname, 'state.json');
const BACKUP = path.join(__dirname, 'backup');
const CSETUP = 'UserServiceVault/wtv-tricks/cSetup.js';
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');

// Files handed out before this tool existed. They are replaced rather than treated as custom files.
const EARLIER = new Set([
    '1a60e219e3beba3df038bc36db3ec428c6b4aa391ec59ab64eae13dcf9feb7db',
    '26027671fd92de8f2259fffe1b52dece4c4145ad0343d7b81f2667877ae27bdc',
    '2e0b586d57c17e831ef7bdb1fff6e2538c3fecb4a3ac6bf352fabd1035191a0a',
    '3af8510e8bde7c9aadcab0d24c15458352d5be133d70e2efa2cda48049e264e7',
    '531b0f2dd8ce3f3c6b51f4e76af660e39b895457d213c8b5794046b265e8fea4',
    '7a1f7767be8cea7b0548a403b3511db748617cc5c0df855caf0ecb4e690ac850',
    '9c4782f0690927880554b78301ea56aabb42a70ec8a53a6195097a7e4ea389b5',
    '9ee408f01632f6bd81060588d68ac32bbf1b854c4ab7f9e4f9d7af1e26afb12c',
    'a7ecab9ffc4e8537b6a19f4c7fa4a590bb09dbb3b1203dcde359b50bb59fd9df',
    'cbbfcc0232df484fbbb5762bd8ee454cc09fb23de35863ebde18db10b165768e',
    'cd483228dde8587cd16f820d5a921b0229aad2873b2427e7d89f5885bafa54cc',
    'd0db88376238a92eac4225e07f9b86a0af5e8f099ea344c63281fd064154d808',
    'ff13651ff4fc180aea1cb6caa3ad0e84b7affbb2b375c14e6f15e9e466237007',
]);

// ---- colours ---------------------------------------------------------------------------------
const BODY = '0b0a0e', PANEL = '1c1a22', LINE = '8a6200', RULE = '4a370f', TEXT = 'e6e1d6', LINK = 'ffb400', HEAD = 'ffd36b';
const BG = {
    '191919': BODY, '171726': BODY, '101010': BODY, '101c1e': BODY, '1e1e1e': BODY, '3c2f47': BODY, '192133': BODY,
    '2b2b2b': RULE, '0d0d0d': '000000', '444444': '2a1f08',
    // sidebars, with the dark and light halves of their divider lines
    '452a36': PANEL, '2e1e26': '000000', '6b4657': LINE,     // settings
    '284a52': PANEL, '1f3136': '000000', '436f79': LINE,     // favorites
    '333b5a': PANEL, '202434': '000000', '515b84': LINE,     // mail
    '3d2f3a': PANEL, '231d22': '000000', '5b4b58': LINE,     // discuss
    '30364d': PANEL, '1c1e28': '000000', '4d5573': LINE,     // music, help
    '3b3a4d': PANEL, '69758b': PANEL,
    '8a99b0': LINE, '1e4261': PANEL, '0f283f': '000000',     // pagebuilder
    '4a525a': RULE, '5b6c81': RULE
};
const FG = {
    'e7ce4a': HEAD, 'e6cd4a': HEAD, 'caca4a': HEAD, 'd6dfd0': HEAD,
    '42cc55': TEXT, '44cc55': TEXT, '42bd52': TEXT, '42bc52': TEXT, '449944': TEXT, '44a1cc': TEXT, 'ff3455': TEXT, 'ee44bb': TEXT, 'aa9b4a': TEXT,
    '189cd6': LINK, '36d5ff': LINK, 'ff55ff': LINK, '1bb0f1': LINK, '0080ff': LINK, 'cc9933': LINK, 'bbaec8': LINK
};
const DONE = new Set([BODY, PANEL, LINE, RULE, TEXT, LINK, HEAD, '000000', 'ffffff', '2a1f08', '3a2b0b', '5c4412']);

const lum = (r, g, b) => (0.299 * r + 0.587 * g + 0.114 * b) / 255;
// Black > brown > gold > cream, chosen so that the result has the requested brightness.
const RAMP = [[0, 0, 0], [58, 43, 11], [138, 98, 0], [255, 180, 0], [255, 211, 107], [255, 244, 214], [255, 255, 255]];
function gold(l) {
    for (let i = 1; i < RAMP.length; i++) {
        const lo = lum(...RAMP[i - 1]), hi = lum(...RAMP[i]);
        if (l <= hi) {
            const t = (l - lo) / (hi - lo);
            return RAMP[i].map((v, k) => Math.round(RAMP[i - 1][k] + (v - RAMP[i - 1][k]) * t));
        }
    }
    return [255, 255, 255];
}
const isGrey = (r, g, b) => Math.max(r, g, b) - Math.min(r, g, b) < 14;
const toHex = (c) => c.map((v) => v.toString(16).padStart(2, '0')).join('');
function mapColour(hex, background) {
    const h = hex.toLowerCase();
    if (DONE.has(h)) return hex;
    const known = (background ? BG : FG)[h];
    if (known) return known.toUpperCase();
    const rgb = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
    if (isGrey(...rgb)) return hex;
    const l = lum(...rgb);
    if (background && l < 0.4) return (l < 0.15 ? BODY : l < 0.27 ? PANEL : RULE).toUpperCase();
    return toHex(gold(l)).toUpperCase();
}
function themeText(text) {
    // Mail and discussion pages get their default colours from the server's mail class. Swap only
    // those defaults, so that colours chosen by whoever wrote the message still show.
    if (/^const minisrv_service_file = true;/m.test(text) && /mailstore\.(getSignatureColors|defaultColors)/.test(text)) {
        text = text
            .replace(/session_data\.mailstore\.getSignatureColors(\((?:[^()]|\([^()]*\))*\))/g, 'djColors(session_data.mailstore.getSignatureColors$1)')
            .replace(/session_data\.mailstore\.defaultColors/g, 'djColors(session_data.mailstore.defaultColors)')
            .replace(/^const minisrv_service_file = true;/m, `$&
function djColors(colors) {
    const swap = { "#1F2033": "#1C1A22", "#82A9D9": "#E6E1D6", "#BDA73A": "#FFB400", "#62B362": "#FFB400" };
    const out = Object.assign({}, colors);
    for (const k in out) if (swap[out[k]]) out[k] = swap[out[k]];
    return out;
}`);
    }
    return text
        .replace(/\b(bgcolor|gradcolor|text|link|vlink|color|cursor)(\s*=\s*["']?#?)([0-9a-f]{6})\b/gi, (m, attr, mid, hex) =>
            attr + mid + mapColour(hex, /^(bg|grad)color$/i.test(attr)))
        // colours chosen inside ${...} expressions
        .replace(/(["'])#(e7ce4a|e6cd4a|42cc55|44cc55|189cd6|36d5ff)\1/gi, (m, q, hex) => q + '#' + mapColour(hex, false) + q)
        // the copy of the logo built into the client can't be changed, so use the server's
        .replace(/file:\/\/ROM\/Cache\/WebTVLogoJewel\.gif/gi, 'wtv-star:/ROMCache/WebTVLogoJewel.gif');
}

// ---- GIF colour tables -----------------------------------------------------------------------
function themeGif(src, bright, scale = 1) {
    const b = Buffer.from(src);
    if (b.toString('latin1', 0, 3) !== 'GIF') return null;
    const tables = [];
    let p = 13;
    if (b[10] & 0x80) { const n = 2 << (b[10] & 7); tables.push([p, n]); p += n * 3; }
    const skip = () => { while (p < b.length && b[p] !== 0) p += b[p] + 1; p++; };
    while (p < b.length && b[p] !== 0x3b) {
        if (b[p] === 0x21) { p += 2; skip(); }
        else if (b[p] === 0x2c) {
            const f = b[p + 9]; p += 10;
            if (f & 0x80) { const n = 2 << (f & 7); tables.push([p, n]); p += n * 3; }
            p++; skip();
        } else break;
    }
    for (const [at, n] of tables) {
        let top = 0;
        for (let i = 0; i < n; i++) if (!isGrey(b[at + i * 3], b[at + i * 3 + 1], b[at + i * 3 + 2])) top = Math.max(top, lum(b[at + i * 3], b[at + i * 3 + 1], b[at + i * 3 + 2]));
        const gain = bright && top ? Math.min(3, 0.6 / top) : scale;
        for (let i = 0; i < n; i++) {
            const o = at + i * 3, c = [b[o], b[o + 1], b[o + 2]];
            if (isGrey(...c) && !bright) continue;
            gold(Math.min(1, lum(...c) * gain)).forEach((v, k) => { b[o + k] = v; });
        }
    }
    return b;
}
const BRIGHT = /(Banner[A-Za-z]*|[A-Za-z]+Banner|BannerDiscuss|pagebuilder)\.gif$/;
// Large page backgrounds, which would be mustard at their original brightness.
const DARK = /^wtv-author\/ROMCache\/(\w*blue_tile\w*|grad_tile|\w*shadow[\w-]*)\.gif$/;
const TINT = [
    /^SharedROMCache\/(NameStrip|cSetup|cSetupShadowLogo|ExploreTitle|MessageGradient|PromotionLeftEdge|PanelEdge|PaperTop|topbanner|bgpattern|BulletArrow|UtilityBullet|ContinueButton|DoneButton|AT_BannerGradient)\.gif$/,
    /^wtv-author\/ROMCache\/[^/]+\.gif$/, /^wtv-favorite\/ROMCache\/(?!WebTVLogo)[^/]+\.gif$/, /^wtv-news\/images\/[^/]+\.gif$/,
    /^wtv-register\/images\/[^/]+\.gif$/, /^wtv-mail\/content\/images\/(Mail\w*|Corner\w*|dot|side\w*|widget)\.gif$/,
    /^wtv-setup\/images\/(\w+GreenArrow|ResetButton)\w*\.gif$/, /^wtv-chat\/images\/(?!.*emot)[^/]+\.gif$/, /^wtv-home\/images\/[^/]+\.gif$/, /^wtv-guide\/images\/[^/]+\.gif$/
];

// ---- what to theme ---------------------------------------------------------------------------
const SERVICES = ['wtv-setup', 'wtv-mail', 'wtv-favorite', 'wtv-news', 'wtv-chat', 'wtv-tricks', 'wtv-head-waiter', 'wtv-register',
    'wtv-music', 'wtv-search', 'wtv-flashrom', 'wtv-admin', 'wtv-cookie', 'wtv-author', 'wtv-home', 'wtv-guide'];
const DEPS = ['templates/wtv-guide', 'templates/wtv-register'];
function* walk(dir) {
    if (!fs.existsSync(dir)) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const f = path.join(dir, e.name);
        if (e.isDirectory()) yield* walk(f); else yield f;
    }
}


// ---- small additions to stock pages, for both themes -------------------------------------------
function addLinks(unix, text, theme) {
    if (unix === 'wtv-setup/setup.js') {
        return text.replace(/(\["wtv-setup:\/tweaks", "Tweaks"\])/, '$1,\n  ["wtv-setup:/theme", "Theme"]');
    }
    if (unix === 'wtv-home/home.js' && theme === 'classic') {
        return text.replace(/&#149;&nbsp; Added a new minisrv logo<br>/, '&#149;&nbsp; <a href="wtv-setup:/theme">Switch to the DJ Engineer look</a><br>');
    }
    return text;
}

const readState = () => fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : { theme: 'off', files: {}, backups: [] };
const current = () => readState().theme;

function apply(theme) {
    if (!['dj', 'classic', 'off'].includes(theme)) throw new Error('Unknown theme: ' + theme);
    if (!fs.existsSync(path.join(app, 'app.js')) || !fs.existsSync(path.join(app, 'includes', 'ServiceVault'))) {
        throw new Error('This folder must be installed as UserServiceDeps/djtheme inside the minisrv app folder');
    }

    // Work out every file first, so that a problem reading one leaves the current theme in place.
    const files = new Map();
    const packed = new Set();
    if (theme !== 'off') {
        for (const pack of ['common', theme]) {
            const from = path.join(__dirname, 'packs', pack);
            for (const f of walk(from)) {
                const rel = 'UserServiceVault/' + path.relative(from, f).split(path.sep).join('/');
                files.set(rel, fs.readFileSync(f));
                packed.add(rel);
            }
        }
        const stock = path.join(app, 'includes', 'ServiceVault');
        if (theme === 'classic') {
            const logo = fs.readFileSync(path.join(stock, 'SharedROMCache', 'WebTVLogoJewel.gif'));
            files.set('UserServiceVault/SharedROMCache/minisrv.gif', logo);
            packed.add('UserServiceVault/SharedROMCache/minisrv.gif');
        }
        const themeTree = (from, to, dirs) => {
            for (const d of dirs) for (const f of walk(path.join(from, d))) {
                const unix = path.relative(from, f).split(path.sep).join('/');
                const rel = to + '/' + unix;
                if (files.has(rel)) continue;
                const src = fs.readFileSync(f);
                let out = null;
                if (/\.(js|html?|njk)$/i.test(f)) {
                    const text = src.toString('latin1'); // byte-exact round trip
                    if (/\b(cwd|__dirname)\b/.test(text) && !unix.startsWith('templates/')) continue; // depends on where it lives
                    out = addLinks(unix, text, theme);
                    if (theme === 'dj') {
                        out = themeText(out);
                        // The folder tabs are grey pictures, so the grey behind them has to stay.
                        if (unix.startsWith('wtv-favorite/')) out = out.replace(/(bgcolor\s*=\s*"?#?)4a370f\b/gi, (m, a) => a + '2b2b2b');
                    }
                    out = Buffer.from(out, 'latin1');
                } else if (theme === 'dj' && to === 'UserServiceVault' && /\.gif$/i.test(f)) {
                    const bright = BRIGHT.test(unix) && !/clipart|quickhelp|\/help\//.test(unix);
                    if (bright || TINT.some((r) => r.test(unix))) out = themeGif(src, bright, DARK.test(unix) ? 0.3 : 1);
                }
                if (out && (!out.equals(src) || unix.startsWith('templates/'))) files.set(rel, out);
            }
        };
        themeTree(stock, 'UserServiceVault', ['SharedROMCache', ...SERVICES]);
        // Templates look for each other in their own folder, so those folders are copied whole.
        if (theme === 'dj') themeTree(path.join(app, 'includes', 'ServiceDeps'), 'UserServiceDeps', DEPS);
    }

    const state = readState();
    const next = { theme, files: {}, backups: state.backups.slice() };
    const at = (rel) => path.join(app, rel);
    const store = (rel) => path.join(BACKUP, rel);
    const put = (f, data) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data); };

    // Remove what the last run wrote, unless it has been edited since.
    const edited = [];
    for (const [rel, hash] of Object.entries(state.files)) {
        if (!fs.existsSync(at(rel))) continue;
        if (sha(fs.readFileSync(at(rel))) === hash) fs.unlinkSync(at(rel)); else edited.push(rel);
    }
    // Put custom files back; any that are in the way again are handled below.
    next.backups = next.backups.filter((rel) => {
        if (fs.existsSync(at(rel))) return true;
        put(at(rel), fs.readFileSync(store(rel)));
        fs.unlinkSync(store(rel));
        return false;
    });
    const setAside = (rel) => { put(store(rel), fs.readFileSync(at(rel))); if (!next.backups.includes(rel)) next.backups.push(rel); };

    for (const f of walk(path.join(app, 'UserServiceVault'))) {
        if (EARLIER.has(sha(fs.readFileSync(f)))) fs.unlinkSync(f);
    }

    // The connection setup page may be a custom one with its own presets: keep it, recoloured.
    if (theme === 'dj' && fs.existsSync(at(CSETUP)) && !edited.includes(CSETUP)) {
        files.set(CSETUP, Buffer.from(themeText(fs.readFileSync(at(CSETUP), 'latin1')), 'latin1'));
        packed.add(CSETUP);
    }

    let skipped = 0;
    for (const [rel, data] of files) {
        if (fs.existsSync(at(rel))) {
            if (edited.includes(rel) || !packed.has(rel)) { skipped++; continue; }
            setAside(rel);
        }
        put(at(rel), data);
        next.files[rel] = sha(data);
    }
    put(STATE, JSON.stringify(next, null, 1));
    return { written: Object.keys(next.files).length, skipped, edited };
}

module.exports = { apply, current };

if (require.main === module) {
    const theme = process.argv[2];
    if (!['dj', 'classic', 'off'].includes(theme)) {
        console.log('Current theme: ' + current() + '\nUsage: node djtheme.js dj | classic | off');
        process.exit(1);
    }
    const r = apply(theme);
    console.log(`Theme is now "${theme}" (${r.written} files). Left ${r.skipped} of your own files alone.`);
    r.edited.forEach((f) => console.log(' * Kept your edited copy of ' + f));
}
