// Uji query Firestore yang dipakai aplikasi (fetchWishlist, getAllItemWishlist, dll).
// Membuat wishlist + item + komentar + poll lalu menghapusnya kembali.
// Pakai: node scripts/test-firebase-queries.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const envPath = path.resolve(process.cwd(), '.env');
const raw = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '';
const env = {};
for (const line of raw.split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
  if (!m) continue;
  let v = m[2].trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    v = v.slice(1, -1);
  }
  env[m[1]] = v;
}

const apiKey = env.EXPO_PUBLIC_FIREBASE_API_KEY;
const projectId = env.EXPO_PUBLIC_FIREBASE_PROJECT_ID;
if (!apiKey || !projectId) {
  console.log('❌ .env belum lengkap (API key / project id kosong)');
  process.exit(1);
}

const root = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;
const email = `connectivity.query.${Date.now()}@gmail.com`;
const password = `Ck!${crypto.randomBytes(18).toString('hex')}`;
const username = `connectivity.check.${Date.now()}`;
let idToken = null;
const created = { wishlistId: null, itemId: null, commentId: null, pollId: null };

const call = async (url, options = {}) => {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
      ...(options.headers || {}),
    },
  });
  let body = {};
  try {
    body = await res.json();
  } catch {
    body = {};
  }
  if (!res.ok) {
    const err = new Error(
      `${body?.error?.status || res.status}: ${body?.error?.message || res.statusText}`
    );
    err.status = res.status;
    err.body = body;
    err.bodyText = JSON.stringify(body).slice(0, 400);
    throw err;
  }
  return body;
};

const field = (name) => ({ field: { fieldPath: name } });

const documentsRoot = `projects/${projectId}/databases/(default)/documents`;

const runQuery = async (collectionId, structuredQuery, parent) => {
  const res = await call(`${root}:runQuery?key=${apiKey}`, {
    method: 'POST',
    body: JSON.stringify({
      parent: parent || documentsRoot,
      structuredQuery: { from: [{ collectionId }], ...structuredQuery },
    }),
  });
  return (Array.isArray(res) ? res : []).filter((row) => row.document);
};

const fields = (obj) => ({ fields: obj });

const cleanup = async () => {
  const deletes = [
    created.itemId && `wishlists/${created.wishlistId}/items/${created.itemId}`,
    created.commentId && `wishlists/${created.wishlistId}/comments/${created.commentId}`,
    created.pollId && `wishlists/${created.wishlistId}/polls/${created.pollId}`,
    created.wishlistId && `wishlists/${created.wishlistId}`,
  ].filter(Boolean);
  for (const p of deletes) {
    try {
      await call(`${root}/${p}?key=${apiKey}`, { method: 'DELETE' });
      console.log(`🧹 hapus ${p.split('/').slice(-1)[0]} OK`);
    } catch (e) {
      console.log(`⚠️ gagal hapus ${p}:`, e.message);
    }
  }
  if (idToken) {
    try {
      const res = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:delete?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken }),
        }
      );
      console.log(res.ok ? '🧹 user test dihapus' : `⚠️ gagal hapus user (HTTP ${res.status})`);
    } catch (e) {
      console.log('⚠️ gagal hapus user:', e.message);
    }
  }
};

try {
  const su = await call(
    `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${apiKey}`,
    {
      method: 'POST',
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    }
  );
  idToken = su.idToken;
  const uid = su.localId;
  console.log('✅ Auth signUp OK');

  // 1) Query username (read-only, dipakai cek ketersediaan username)
  const users = await runQuery('users', {
    where: {
      fieldFilter: {
        ...field('username'),
        op: 'EQUAL',
        value: { stringValue: 'username-yang-tidak-ada-12345' },
      },
    },
    limit: 1,
  });
  console.log(`✅ query users (username ==) OK — ${users.length} hasil`);

  // 2) createWishlist
  const wishlist = await call(`${root}/wishlists?key=${apiKey}`, {
    method: 'POST',
    body: JSON.stringify(
      fields({
        ownerId: { stringValue: uid },
        title: { stringValue: 'Query Check' },
        eventDate: { stringValue: '2026-12-31' },
        description: { stringValue: 'test' },
        type: { stringValue: 'PERSONAL' },
        collaborators: { arrayValue: { values: [] } },
        category: { stringValue: 'Other' },
        privacy: { stringValue: 'private' },
        createdAt: { timestampValue: new Date().toISOString() },
      })
    ),
  });
  created.wishlistId = wishlist.name.split('/').pop();
  console.log('✅ createWishlist OK');

  // 3) fetchWishlist: ownerId == uid
  const own = await runQuery('wishlists', {
    where: {
      fieldFilter: { ...field('ownerId'), op: 'EQUAL', value: { stringValue: uid } },
    },
  });
  console.log(
    own.some((r) => r.document.name.endsWith(created.wishlistId))
      ? '✅ query wishlists ownerId == uid OK'
      : '❌ query wishlists ownerId tidak menemukan dokumen test'
  );

  // 4) fetchWishlist: collaborators array-contains uid
  const docUrl = `${root}/wishlists/${created.wishlistId}`;
  await call(`${docUrl}?key=${apiKey}&updateMask.fieldPaths=collaborators`, {
    method: 'PATCH',
    body: JSON.stringify(
      fields({ collaborators: { arrayValue: { values: [{ stringValue: uid }] } } })
    ),
  });
  const collab = await runQuery('wishlists', {
    where: {
      fieldFilter: {
        ...field('collaborators'),
        op: 'ARRAY_CONTAINS',
        value: { stringValue: uid },
      },
    },
  });
  console.log(
    collab.some((r) => r.document.name.endsWith(created.wishlistId))
      ? '✅ query wishlists array-contains OK'
      : '❌ query array-contains tidak menemukan dokumen test'
  );

  // 5) createItemWishlist + getAllItemWishlist (orderBy createdAt desc)
  const item = await call(`${root}/wishlists/${created.wishlistId}/items?key=${apiKey}`, {
    method: 'POST',
    body: JSON.stringify(
      fields({
        name: { stringValue: 'Barang Test' },
        details: { stringValue: 'test' },
        price: { doubleValue: 100 },
        targetPrice: { doubleValue: 80 },
        link: { stringValue: '' },
        claimedBy: { nullValue: 'NULL_VALUE' },
        createdAt: { timestampValue: new Date().toISOString() },
      })
    ),
  });
  created.itemId = item.name.split('/').pop();
  const wishlistParent = `${documentsRoot}/wishlists/${created.wishlistId}`;
  const itemsList = await call(`${root}/wishlists/${created.wishlistId}/items?key=${apiKey}`);
  const items = itemsList.documents || [];
  console.log(
    items.length === 1 ? '✅ list items OK (sort dilakukan di app)' : `❌ items: ${items.length}`
  );

  // 6) claim item (updateDoc claimedBy)
  await call(`${root}/wishlists/${created.wishlistId}/items/${created.itemId}?key=${apiKey}&updateMask.fieldPaths=claimedBy`, {
    method: 'PATCH',
    body: JSON.stringify(fields({ claimedBy: { stringValue: 'Tester' } })),
  });
  console.log('✅ claim item (update claimedBy) OK');

  // 7) komentar + poll
  const comment = await call(`${root}/wishlists/${created.wishlistId}/comments?key=${apiKey}`, {
    method: 'POST',
    body: JSON.stringify(
      fields({
        userId: { stringValue: uid },
        text: { stringValue: 'test komentar' },
        createdAt: { timestampValue: new Date().toISOString() },
      })
    ),
  });
  created.commentId = comment.name.split('/').pop();
  const poll = await call(`${root}/wishlists/${created.wishlistId}/polls?key=${apiKey}`, {
    method: 'POST',
    body: JSON.stringify(
      fields({
        title: { stringValue: 'Poll Test' },
        options: { arrayValue: { values: [{ stringValue: 'A' }, { stringValue: 'B' }] } },
        createdBy: { stringValue: uid },
        createdAt: { timestampValue: new Date().toISOString() },
      })
    ),
  });
  created.pollId = poll.name.split('/').pop();
  const commentsList = await call(`${root}/wishlists/${created.wishlistId}/comments?key=${apiKey}`);
  const pollsList = await call(`${root}/wishlists/${created.wishlistId}/polls?key=${apiKey}`);
  const comments = commentsList.documents || [];
  const polls = pollsList.documents || [];
  console.log(comments.length === 1 ? '✅ komentar OK' : `❌ komentar: ${comments.length}`);
  console.log(polls.length === 1 ? '✅ poll OK' : `❌ poll: ${polls.length}`);
} catch (e) {
  console.log('❌ Error:', e.message, e.bodyText || '');
} finally {
  await cleanup();
}
