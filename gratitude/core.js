// Core logic for the gratitude journal: no DOM here, so it can be tested in Node.
//
// State shape (stored in localStorage, and encrypted as a whole for sync):
// {
//   v: 1,
//   entries: [{ id, date, themeId, promptId, prompt, text, createdAt, updatedAt, deleted? }],
//   cycle:   { order: [themeId...], index, round, promptId, updatedAt },
//   used:    { [themeId]: { round, ids: [promptId...] } },
//   marks:   { [promptId]: { v: 'good' | 'retired' | null, at } },  your prompt notes
//   onceUsed:{ [promptId]: timestamp }   when a once-only prompt was last answered
// }
// themeId is 'free' for a free-write entry (free writes do not use up the day's theme).
(function (root) {
  const DAY_CUTOFF_HOUR = 5; // before 5am counts as the previous day (journaling after midnight)
  const FREE = 'free';
  const ONCE_REST_MS = 365 * 24 * 3600 * 1000; // a once-only prompt rests for a year after use

  // ---------- small helpers ----------
  function pad(n) { return String(n).padStart(2, '0'); }

  function dayKey(now) {
    const d = new Date(now == null ? Date.now() : now);
    if (d.getHours() < DAY_CUTOFF_HOUR) d.setDate(d.getDate() - 1);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function uid() {
    const b = new Uint8Array(12);
    crypto.getRandomValues(b);
    return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  }

  function randInt(n, rng) { return Math.floor((rng || Math.random)() * n); }

  function shuffle(arr, rng) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = randInt(i + 1, rng);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // A fresh random order of themes. `avoidFirst` (the theme that just ended a round)
  // is never placed first, so the same theme never comes up two days running.
  function newOrder(themeIds, avoidFirst, rng) {
    const order = shuffle(themeIds, rng);
    if (avoidFirst && order.length > 1 && order[0] === avoidFirst) {
      const j = 1 + randInt(order.length - 1, rng);
      [order[0], order[j]] = [order[j], order[0]];
    }
    return order;
  }

  function emptyState() {
    return { v: 1, entries: [], cycle: { order: [], index: 0, round: 0, promptId: null, updatedAt: 0 }, used: {}, marks: {}, onceUsed: {} };
  }

  function themeById(themes, id) { return themes.find((t) => t.id === id) || null; }

  // ---------- prompts ----------
  // A prompt is { id, t, kind: 'S' | 'B', once }. Everything refers to prompts by id,
  // so prompts.js can be reworded, reordered or trimmed without losing your marks.
  function promptText(p) { return p ? p.t : ''; }
  function isOnce(p) { return !!(p && p.once); }
  function findPrompt(theme, id) { return theme.prompts.find((p) => p.id === id) || null; }
  function lookupPrompt(themes, id) {
    for (const theme of themes) { const p = findPrompt(theme, id); if (p) return { theme, prompt: p }; }
    return null;
  }

  function usedFor(state, themeId) {
    return state.used[themeId] || { round: 0, ids: [] };
  }

  function getMark(state, promptId) {
    const m = state.marks && state.marks[promptId];
    return m ? m.v : null;
  }

  // Mark a prompt 'good', 'retired', or null (clear). Synced; newest mark wins.
  function setMark(state, promptId, v, now) {
    state.marks = state.marks || {};
    state.marks[promptId] = { v: v || null, at: now == null ? Date.now() : now };
  }

  // Prompts that can be offered: not retired, and not a once-only prompt that is resting.
  function availablePrompts(state, theme, now) {
    now = now == null ? Date.now() : now;
    return theme.prompts.filter((p) => {
      if (getMark(state, p.id) === 'retired') return false;
      const last = p.once && state.onceUsed && state.onceUsed[p.id];
      return !(last && now - last < ONCE_REST_MS);
    }).map((p) => p.id);
  }

  // Pick a prompt id for a theme that has not been used yet this round.
  // `exclude` is skipped too (the prompt currently on screen).
  function pickPrompt(state, theme, rng, exclude, now) {
    const avail = availablePrompts(state, theme, now);
    const used = new Set(usedFor(state, theme.id).ids);
    let pool = avail.filter((id) => !used.has(id) && id !== exclude);
    if (pool.length === 0) pool = avail.filter((id) => id !== exclude);
    if (pool.length === 0) {
      // You retired everything in this theme: fall back to the whole list rather than nothing.
      pool = theme.prompts.map((p) => p.id).filter((id) => id !== exclude);
    }
    if (pool.length === 0) return theme.prompts[0].id;
    return pool[randInt(pool.length, rng)];
  }

  function markPromptUsed(state, theme, promptId, now) {
    now = now == null ? Date.now() : now;
    if (isOnce(findPrompt(theme, promptId))) {
      state.onceUsed = state.onceUsed || {};
      state.onceUsed[promptId] = now;
    }
    const u = usedFor(state, theme.id);
    const ids = new Set(u.ids);
    ids.add(promptId);
    const left = availablePrompts(state, theme, now).filter((id) => !ids.has(id));
    if (left.length === 0) {
      // Every available prompt in this theme has been written: start a new round of prompts.
      state.used[theme.id] = { round: u.round + 1, ids: [] };
    } else {
      state.used[theme.id] = { round: u.round, ids: Array.from(ids).sort() };
    }
  }

  // Your prompt notes, for the Settings list.
  function markedPrompts(state, themes) {
    const out = [];
    for (const [id, m] of Object.entries(state.marks || {})) {
      if (!m || !m.v) continue;
      const found = lookupPrompt(themes, id);
      if (!found) continue; // a prompt that was deleted from prompts.js
      out.push({ id, themeId: found.theme.id, theme: found.theme.name, text: found.prompt.t, v: m.v, at: m.at });
    }
    return out.sort((a, b) => b.at - a.at);
  }

  // Make sure the cycle is valid for the current theme list (first run, or themes changed),
  // and that the current theme has a valid prompt chosen. Returns true if the state changed.
  function ensureCycle(state, themes, rng, now) {
    const ids = themes.map((t) => t.id);
    const c = state.cycle;
    let changed = false;
    const sameSet = c.order.length === ids.length && ids.every((id) => c.order.includes(id));
    if (!sameSet) {
      const done = c.order.slice(0, c.index).filter((id) => ids.includes(id));
      const missing = ids.filter((id) => !done.includes(id));
      // Keep the themes already written this round in place, shuffle the rest after them.
      c.order = done.concat(shuffle(missing, rng));
      c.index = Math.min(done.length, c.order.length - 1);
      if (c.index < 0) c.index = 0;
      c.promptId = null;
      changed = true;
    }
    const theme = themeById(themes, c.order[c.index]);
    if (!c.promptId || !findPrompt(theme, c.promptId)) {
      c.promptId = pickPrompt(state, theme, rng, undefined, now);
      changed = true;
    }
    if (changed) c.updatedAt = now == null ? Date.now() : now;
    return changed;
  }

  function current(state, themes) {
    const c = state.cycle;
    const theme = themeById(themes, c.order[c.index]);
    return {
      theme,
      promptId: c.promptId,
      prompt: promptText(findPrompt(theme, c.promptId)),
      mark: getMark(state, c.promptId),
      position: c.index + 1,
      total: c.order.length
    };
  }

  function anotherPrompt(state, themes, rng, now) {
    const c = state.cycle;
    const theme = themeById(themes, c.order[c.index]);
    c.promptId = pickPrompt(state, theme, rng, c.promptId, now);
    c.updatedAt = now == null ? Date.now() : now;
    return current(state, themes);
  }

  function advanceCycle(state, themes, rng, now) {
    const c = state.cycle;
    const ended = c.order[c.index];
    c.index += 1;
    if (c.index >= c.order.length) {
      c.order = newOrder(themes.map((t) => t.id), ended, rng);
      c.index = 0;
      c.round += 1;
    }
    c.promptId = pickPrompt(state, themeById(themes, c.order[c.index]), rng, undefined, now);
    c.updatedAt = now == null ? Date.now() : now;
  }

  // ---------- entries ----------
  function visibleEntries(state) {
    return state.entries
      .filter((e) => !e.deleted)
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.createdAt - a.createdAt));
  }

  function entryForDay(state, day) {
    return visibleEntries(state).find((e) => e.date === day) || null;
  }

  // Save tonight's entry. A themed entry uses up the day's theme and moves the cycle on;
  // a free write does not, so the same theme is waiting next time.
  function addEntry(state, themes, opts, rng) {
    const now = opts.now == null ? Date.now() : opts.now;
    const text = String(opts.text || '').trim();
    if (!text) throw new Error('Entry is empty');
    let entry;
    if (opts.freeWrite) {
      entry = { id: uid(), date: opts.date || dayKey(now), themeId: FREE, promptId: null, prompt: '', text, createdAt: now, updatedAt: now };
    } else {
      const cur = current(state, themes);
      entry = { id: uid(), date: opts.date || dayKey(now), themeId: cur.theme.id, promptId: cur.promptId, prompt: cur.prompt, text, createdAt: now, updatedAt: now };
      markPromptUsed(state, cur.theme, cur.promptId, now);
      advanceCycle(state, themes, rng, now);
    }
    state.entries.push(entry);
    return entry;
  }

  function updateEntry(state, id, text, now) {
    const e = state.entries.find((x) => x.id === id);
    if (!e) return null;
    e.text = String(text).trim();
    e.updatedAt = now == null ? Date.now() : now;
    return e;
  }

  // Deletion leaves a tombstone so the other phone learns about it on the next sync.
  function deleteEntry(state, id, now) {
    const e = state.entries.find((x) => x.id === id);
    if (!e) return false;
    e.deleted = true;
    e.text = '';
    e.updatedAt = now == null ? Date.now() : now;
    return true;
  }

  function randomEntry(state, excludeId, rng) {
    const list = visibleEntries(state);
    if (!list.length) return null;
    const pool = list.length > 1 ? list.filter((e) => e.id !== excludeId) : list;
    return pool[randInt(pool.length, rng)];
  }

  function entriesByTheme(state, themeId) {
    return visibleEntries(state).filter((e) => e.themeId === themeId);
  }

  // ---------- merging two copies (this phone + the cloud copy) ----------
  function mergeStates(a, b) {
    a = normalize(a); b = normalize(b);
    const out = emptyState();
    const byId = new Map();
    for (const e of a.entries.concat(b.entries)) {
      const prev = byId.get(e.id);
      if (!prev || e.updatedAt > prev.updatedAt || (e.updatedAt === prev.updatedAt && e.deleted && !prev.deleted)) {
        byId.set(e.id, e);
      }
    }
    out.entries = Array.from(byId.values()).map((e) => Object.assign({}, e))
      .sort((x, y) => x.createdAt - y.createdAt || (x.id < y.id ? -1 : 1));

    const ca = a.cycle, cb = b.cycle;
    out.cycle = Object.assign({}, cb.updatedAt > ca.updatedAt ? cb : ca);
    out.cycle.order = out.cycle.order.slice();

    const themeIds = new Set(Object.keys(a.used).concat(Object.keys(b.used)));
    for (const id of themeIds) {
      const ua = a.used[id], ub = b.used[id];
      if (!ua || !ub) { out.used[id] = clone(ua || ub); continue; }
      if (ua.round !== ub.round) out.used[id] = clone(ua.round > ub.round ? ua : ub);
      else out.used[id] = { round: ua.round, ids: Array.from(new Set((ua.ids || []).concat(ub.ids || []))).sort() };
    }
    for (const k of new Set(Object.keys(a.marks).concat(Object.keys(b.marks)))) {
      const ma = a.marks[k], mb = b.marks[k];
      out.marks[k] = clone(!ma ? mb : !mb ? ma : (mb.at > ma.at ? mb : ma));
    }
    for (const k of new Set(Object.keys(a.onceUsed).concat(Object.keys(b.onceUsed)))) {
      out.onceUsed[k] = Math.max(a.onceUsed[k] || 0, b.onceUsed[k] || 0);
    }
    return out;
  }

  function clone(x) { return JSON.parse(JSON.stringify(x)); }

  // Fill in anything missing from an older or hand-edited copy.
  function normalize(s) {
    const base = emptyState();
    if (!s || typeof s !== 'object') return base;
    return {
      v: 1,
      entries: Array.isArray(s.entries) ? s.entries.filter((e) => e && e.id && e.date) : [],
      cycle: Object.assign(base.cycle, s.cycle || {}),
      used: s.used && typeof s.used === 'object' ? s.used : {},
      marks: s.marks && typeof s.marks === 'object' ? s.marks : {},
      onceUsed: s.onceUsed && typeof s.onceUsed === 'object' ? s.onceUsed : {}
    };
  }

  // A stable fingerprint used to decide whether a merge changed anything worth uploading.
  function fingerprint(s) {
    s = normalize(s);
    const entries = s.entries.slice().sort((x, y) => (x.id < y.id ? -1 : 1))
      .map((e) => [e.id, e.updatedAt, e.deleted ? 1 : 0]);
    const used = Object.keys(s.used).sort().map((k) => [k, s.used[k].round, s.used[k].ids]);
    const marks = Object.keys(s.marks).sort().map((k) => [k, s.marks[k] && s.marks[k].v, s.marks[k] && s.marks[k].at]);
    const onceUsed = Object.keys(s.onceUsed).sort().map((k) => [k, s.onceUsed[k]]);
    return JSON.stringify([entries, s.cycle.updatedAt, used, marks, onceUsed]);
  }

  // ---------- export / import ----------
  function formatDate(day) {
    const [y, m, d] = day.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  }

  function toMarkdown(state, themes) {
    const list = visibleEntries(state).slice().reverse();
    const lines = ['# Gratitude journal', '', `${list.length} entries, exported ${formatDate(dayKey())}.`, ''];
    for (const e of list) {
      const theme = e.themeId === FREE ? 'Free write' : (themeById(themes, e.themeId) || { name: e.themeId }).name;
      lines.push(`## ${formatDate(e.date)}`, '', `*${theme}*${e.prompt ? ': ' + e.prompt : ''}`, '', e.text, '');
    }
    const marks = markedPrompts(state, themes);
    for (const [v, title] of [['good', 'Good prompts'], ['retired', 'Retired prompts']]) {
      const list = marks.filter((m) => m.v === v);
      if (list.length) lines.push(`## ${title}`, '', ...list.map((m) => `- ${m.theme}: ${m.text}`), '');
    }
    return lines.join('\n');
  }

  function toBackup(state) {
    return JSON.stringify({ app: 'gratitude-journal', exportedAt: new Date().toISOString(), state: normalize(state) }, null, 2);
  }

  function fromBackup(text) {
    const data = JSON.parse(text);
    if (!data || data.app !== 'gratitude-journal' || !data.state) throw new Error('This is not a gratitude journal backup file.');
    return normalize(data.state);
  }

  // ---------- sync code + encryption ----------
  // The sync code is 20 random characters (100 bits). From it we derive two things:
  //  - a storage id (SHA-256), which is all the server ever sees, and
  //  - an AES-GCM key (PBKDF2), so the server only stores encrypted text.
  const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // Crockford base32: no I, L, O, U

  function generateCode() {
    const b = new Uint8Array(20);
    crypto.getRandomValues(b);
    const chars = Array.from(b, (x) => ALPHABET[x % 32]).join(''); // 256 is a multiple of 32: no bias
    return chars.match(/.{4}/g).join('-');
  }

  function normalizeCode(input) {
    const s = String(input || '').toUpperCase().replace(/[\s-]/g, '')
      .replace(/O/g, '0').replace(/[IL]/g, '1');
    if (!/^[0-9A-HJKMNP-TV-Z]{20}$/.test(s)) return null;
    return s.match(/.{4}/g).join('-');
  }

  const enc = new TextEncoder();
  const dec = new TextDecoder();

  function toB64(buf) {
    const bytes = new Uint8Array(buf);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }
  function fromB64(s) {
    const bin = atob(s);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function hex(buf) { return Array.from(new Uint8Array(buf), (x) => x.toString(16).padStart(2, '0')).join(''); }

  async function deriveKeys(code) {
    const norm = normalizeCode(code);
    if (!norm) throw new Error('That sync code does not look right.');
    const storageId = hex(await crypto.subtle.digest('SHA-256', enc.encode('gratitude-journal/id/' + norm)));
    const material = await crypto.subtle.importKey('raw', enc.encode(norm), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: enc.encode('gratitude-journal/key/v1'), iterations: 150000, hash: 'SHA-256' },
      material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']
    );
    return { code: norm, storageId, key };
  }

  async function encryptState(state, key) {
    const iv = new Uint8Array(12);
    crypto.getRandomValues(iv);
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(normalize(state))));
    return { v: 1, iv: toB64(iv), ct: toB64(ct) };
  }

  async function decryptState(payload, key) {
    if (!payload || payload.v !== 1) throw new Error('Unknown sync format');
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(payload.iv) }, key, fromB64(payload.ct));
    return normalize(JSON.parse(dec.decode(pt)));
  }

  const api = {
    FREE, dayKey, uid, shuffle, newOrder, emptyState, normalize, themeById,
    promptText, isOnce, findPrompt, lookupPrompt, getMark, setMark, availablePrompts, markedPrompts,
    pickPrompt, markPromptUsed, ensureCycle, current, anotherPrompt, advanceCycle,
    visibleEntries, entryForDay, addEntry, updateEntry, deleteEntry, randomEntry, entriesByTheme,
    mergeStates, fingerprint, formatDate, toMarkdown, toBackup, fromBackup,
    generateCode, normalizeCode, deriveKeys, encryptState, decryptState
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GJ = api;
})(typeof self !== 'undefined' ? self : this);
