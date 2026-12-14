// Run with: npm test   (or: node --test tests/*.test.mjs)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const GJ = require('../core.js');
const { THEMES } = require('../prompts.js');

// Deterministic random numbers so failures are reproducible.
function seeded(seed) {
  return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
}
function fresh(seed = 1) {
  const s = GJ.emptyState();
  GJ.ensureCycle(s, THEMES, seeded(seed), 1000);
  return s;
}
let clock = 10_000;
const write = (s, rng, extra = {}) => GJ.addEntry(s, THEMES, { text: 'grateful ' + clock, now: ++clock, ...extra }, rng);

test('prompt data: 15 themes, unique ids, several prompts each', () => {
  assert.equal(THEMES.length, 15);
  assert.equal(new Set(THEMES.map((t) => t.id)).size, 15);
  for (const t of THEMES) assert.ok(t.prompts.length >= 6, t.id);
});

test('each round visits every theme exactly once, with no theme twice in a row across rounds', () => {
  const rng = seeded(7);
  const s = fresh(7);
  const seen = [];
  for (let i = 0; i < 15 * 6; i++) seen.push(write(s, rng).themeId);
  for (let r = 0; r < 6; r++) {
    const round = seen.slice(r * 15, r * 15 + 15);
    assert.equal(new Set(round).size, 15, `round ${r} covers all themes`);
  }
  for (let i = 1; i < seen.length; i++) assert.notEqual(seen[i], seen[i - 1], `no repeat at ${i}`);
  assert.equal(s.cycle.round, 6);
});

test('prompts within a theme do not repeat until all have been used', () => {
  const rng = seeded(3);
  const s = fresh(3);
  const byTheme = {};
  for (let i = 0; i < 15 * 7; i++) {
    const e = write(s, rng);
    (byTheme[e.themeId] ||= []).push(e.promptIdx);
  }
  for (const t of THEMES) {
    const first = byTheme[t.id].slice(0, Math.min(t.prompts.length, byTheme[t.id].length));
    assert.equal(new Set(first).size, first.length, `${t.id} repeated a prompt early`);
  }
});

test('"another prompt" stays in the same theme and changes the prompt', () => {
  const s = fresh(5);
  const before = GJ.current(s, THEMES);
  const after = GJ.anotherPrompt(s, THEMES, seeded(9));
  assert.equal(after.theme.id, before.theme.id);
  assert.notEqual(after.promptIdx, before.promptIdx);
});

test('a free write does not use up the theme', () => {
  const s = fresh(2);
  const before = GJ.current(s, THEMES);
  const e = write(s, seeded(2), { freeWrite: true });
  assert.equal(e.themeId, GJ.FREE);
  assert.deepEqual(GJ.current(s, THEMES), before);
});

test('before 5am counts as the previous day', () => {
  assert.equal(GJ.dayKey(new Date(2026, 11, 15, 1, 30)), '2026-12-14');
  assert.equal(GJ.dayKey(new Date(2026, 11, 15, 5, 0)), '2026-12-15');
  assert.equal(GJ.dayKey(new Date(2026, 11, 14, 22, 0)), '2026-12-14');
});

test('merging two phones keeps both sides\' entries, edits and deletions', () => {
  const rng = seeded(11);
  const a = fresh(11);
  const shared = write(a, rng);
  const gone = write(a, rng);
  const b = GJ.mergeStates(GJ.emptyState(), a); // phone B syncs a copy

  write(a, rng);                                  // A writes offline
  write(b, rng);                                  // B writes offline
  GJ.updateEntry(b, shared.id, 'edited on B', ++clock);
  GJ.deleteEntry(a, gone.id, ++clock);

  const m1 = GJ.mergeStates(a, b), m2 = GJ.mergeStates(b, a);
  assert.equal(GJ.fingerprint(m1), GJ.fingerprint(m2), 'merge order does not matter');
  const vis = GJ.visibleEntries(m1);
  assert.equal(vis.length, 3);
  assert.equal(vis.find((e) => e.id === shared.id).text, 'edited on B');
  assert.ok(!vis.some((e) => e.id === gone.id));
  assert.equal(m1.cycle.updatedAt, Math.max(a.cycle.updatedAt, b.cycle.updatedAt), 'newest cycle wins');
});

test('merge is idempotent', () => {
  const rng = seeded(4);
  const s = fresh(4);
  for (let i = 0; i < 5; i++) write(s, rng);
  assert.equal(GJ.fingerprint(GJ.mergeStates(s, s)), GJ.fingerprint(s));
});

test('sync codes: generate, normalize forgiving input, reject junk', () => {
  const code = GJ.generateCode();
  assert.match(code, /^([0-9A-HJKMNP-TV-Z]{4}-){4}[0-9A-HJKMNP-TV-Z]{4}$/);
  assert.equal(GJ.normalizeCode(code.toLowerCase().replace(/-/g, ' ')), code);
  assert.equal(GJ.normalizeCode('oooo-iiii-llll-0000-1111'), '0000-1111-1111-0000-1111');
  assert.equal(GJ.normalizeCode('too-short'), null);
});

test('encryption round-trips, and the wrong code cannot decrypt', async () => {
  const s = fresh(8);
  write(s, seeded(8), { text: 'my secret gratitude' });
  const k = await GJ.deriveKeys(GJ.generateCode());
  const payload = await GJ.encryptState(s, k.key);
  assert.ok(!JSON.stringify(payload).includes('secret'));
  assert.match(k.storageId, /^[a-f0-9]{64}$/);
  const back = await GJ.decryptState(payload, k.key);
  assert.equal(GJ.fingerprint(back), GJ.fingerprint(s));
  const other = await GJ.deriveKeys(GJ.generateCode());
  await assert.rejects(GJ.decryptState(payload, other.key));
});

test('export: markdown is readable and backups import back', () => {
  const rng = seeded(6);
  const s = fresh(6);
  write(s, rng, { text: 'Line one\nLine two' });
  write(s, rng, { text: 'Free thoughts', freeWrite: true });
  const md = GJ.toMarkdown(s, THEMES);
  assert.match(md, /# Gratitude journal/);
  assert.match(md, /Line one\nLine two/);
  assert.match(md, /\*Free write\*/);
  const back = GJ.fromBackup(GJ.toBackup(s));
  assert.equal(GJ.fingerprint(back), GJ.fingerprint(s));
  assert.throws(() => GJ.fromBackup('{"hello":1}'));
});
