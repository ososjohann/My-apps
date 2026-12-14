// Sync endpoint for the gratitude journal (Netlify Functions + Netlify Blobs).
//
// The server never sees the sync code or any journal text. The phone sends:
//   - `id`: a SHA-256 hash derived from the sync code (64 hex characters)
//   - the journal, already encrypted on the phone with AES-GCM
// Writes are conditional on the ETag the phone last read, so two phones saving
// at the same moment can't overwrite each other: the loser gets 412, re-reads,
// merges, and tries again.
import { getStore } from '@netlify/blobs';

const MAX_BYTES = 10 * 1024 * 1024; // ~10 MB of encrypted journal is decades of entries
const ID_RE = /^[a-f0-9]{64}$/;

const json = (status, body, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers }
  });

export default async (req) => {
  const url = new URL(req.url);
  const id = url.searchParams.get('id') || '';
  if (!ID_RE.test(id)) return json(400, { error: 'bad id' });

  const store = getStore({ name: 'gratitude-journal', consistency: 'strong' });
  const key = `journals/${id}`;

  if (req.method === 'GET') {
    const found = await store.getWithMetadata(key, { type: 'text' });
    if (!found) return json(404, { error: 'not found' });
    return json(200, { etag: found.etag, payload: JSON.parse(found.data) });
  }

  if (req.method === 'PUT') {
    const body = await req.text();
    if (body.length > MAX_BYTES) return json(413, { error: 'too large' });
    let payload;
    try { payload = JSON.parse(body); } catch { return json(400, { error: 'bad json' }); }
    if (!payload || payload.v !== 1 || typeof payload.iv !== 'string' || typeof payload.ct !== 'string') {
      return json(400, { error: 'bad payload' });
    }
    const ifMatch = req.headers.get('if-match');
    const opts = ifMatch ? { onlyIfMatch: ifMatch } : { onlyIfNew: true };
    const result = await store.set(key, JSON.stringify(payload), opts);
    if (!result.modified) return json(412, { error: 'changed elsewhere, re-read and merge' });
    return json(200, { etag: result.etag });
  }

  if (req.method === 'DELETE') {
    await store.delete(key);
    return json(200, { deleted: true });
  }

  return json(405, { error: 'method not allowed' }, { Allow: 'GET, PUT, DELETE' });
};

export const config = { path: '/api/sync' };
