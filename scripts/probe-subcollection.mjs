// Diagnosa: cek akses read subkoleksi items (list vs runQuery).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const env = {};
for (const line of fs.readFileSync(path.resolve('.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
  if (m) env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '');
}
const apiKey = env.EXPO_PUBLIC_FIREBASE_API_KEY;
const projectId = env.EXPO_PUBLIC_FIREBASE_PROJECT_ID;
const root = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;
const docsRoot = `projects/${projectId}/databases/(default)/documents`;

const email = `connectivity.probe.${Date.now()}@gmail.com`;
const password = `Ck!${crypto.randomBytes(18).toString('hex')}`;
let idToken = null;
let wishlistId = null;
let itemId = null;

const req = async (url, options = {}) => {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  return { ok: res.ok, status: res.status, text };
};

const show = (label, r) =>
  console.log(`${label}: HTTP ${r.status} ${r.ok ? 'OK' : 'GAGAL'} ${r.ok ? '' : r.text.slice(0, 200)}`);

try {
  const su = await req(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${apiKey}`, {
    method: 'POST',
    body: JSON.stringify({ email, password, returnSecureToken: true }),
  });
  idToken = JSON.parse(su.text).idToken;
  const uid = JSON.parse(su.text).localId;
  console.log('✅ signUp');

  const w = await req(`${root}/wishlists?key=${apiKey}`, {
    method: 'POST',
    body: JSON.stringify({
      fields: {
        ownerId: { stringValue: uid },
        title: { stringValue: 'Probe' },
        collaborators: { arrayValue: { values: [] } },
      },
    }),
  });
  wishlistId = JSON.parse(w.text).name.split('/').pop();
  console.log('✅ wishlist dibuat');

  const it = await req(`${root}/wishlists/${wishlistId}/items?key=${apiKey}`, {
    method: 'POST',
    body: JSON.stringify({
      fields: {
        name: { stringValue: 'Probe item' },
        createdAt: { timestampValue: new Date().toISOString() },
      },
    }),
  });
  itemId = JSON.parse(it.text).name.split('/').pop();
  show('POST item', it);

  show('GET list items', await req(`${root}/wishlists/${wishlistId}/items?key=${apiKey}`));
  show(
    'GET list items orderBy',
    await req(`${root}/wishlists/${wishlistId}/items?key=${apiKey}&orderBy=createdAt%20desc`)
  );
  show(
    'runQuery parent=wishlist',
    await req(`${root}:runQuery?key=${apiKey}`, {
      method: 'POST',
      body: JSON.stringify({
        parent: `${docsRoot}/wishlists/${wishlistId}`,
        structuredQuery: { from: [{ collectionId: 'items' }], limit: 10 },
      }),
    })
  );
  show(
    'runQuery parent=documents',
    await req(`${root}:runQuery?key=${apiKey}`, {
      method: 'POST',
      body: JSON.stringify({
        parent: docsRoot,
        structuredQuery: { from: [{ collectionId: 'wishlists' }], limit: 1 },
      }),
    })
  );
  show('GET wishlist doc', await req(`${root}/wishlists/${wishlistId}?key=${apiKey}`));
} catch (e) {
  console.log('❌', e.message);
} finally {
  if (itemId) await req(`${root}/wishlists/${wishlistId}/items/${itemId}?key=${apiKey}`, { method: 'DELETE' });
  if (wishlistId) await req(`${root}/wishlists/${wishlistId}?key=${apiKey}`, { method: 'DELETE' });
  if (idToken) {
    await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:delete?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    });
  }
  console.log('🧹 cleanup selesai');
}
