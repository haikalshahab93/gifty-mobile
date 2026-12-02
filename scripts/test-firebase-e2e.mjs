// Uji end-to-end Firebase Auth + Firestore untuk project "gifty-haikal".
// Membuat 1 user test + 1 dokumen wishlist, membaca, lalu menghapus keduanya.
// Pakai: node scripts/test-firebase-e2e.mjs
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

const base = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;
const email = `connectivity.check.${Date.now()}@gmail.com`;
const password = `Ck!${crypto.randomBytes(18).toString('hex')}`;
let idToken = null;
let uid = null;
let docName = null;

const readJson = async (res) => {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
};

const cleanup = async () => {
  if (idToken && docName) {
    try {
      const del = await fetch(`https://firestore.googleapis.com/v1/${docName}?key=${apiKey}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${idToken}` },
      });
      console.log(del.ok ? '🧹 dokumen test dihapus' : `⚠️ gagal hapus dokumen test (HTTP ${del.status})`);
    } catch (e) {
      console.log('⚠️ gagal hapus dokumen test:', e.message);
    }
  }
  if (idToken) {
    try {
      const del = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:delete?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken }),
        }
      );
      console.log(del.ok ? '🧹 user test dihapus' : `⚠️ gagal hapus user test (HTTP ${del.status})`);
    } catch (e) {
      console.log('⚠️ gagal hapus user test:', e.message);
    }
  }
};

try {
  // 1) Auth: daftar user test
  const su = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    }
  );
  const suJ = await readJson(su);
  if (!su.ok) {
    console.log('❌ Auth signUp gagal:', suJ?.error?.message || `HTTP ${su.status}`);
    process.exit(1);
  }
  idToken = suJ.idToken;
  uid = suJ.localId;
  console.log('✅ Auth signUp OK (user test dibuat)');

  // 2) Firestore: buat dokumen wishlist (aturan: ownerId == uid)
  const create = await fetch(`${base}/wishlists?key=${apiKey}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      fields: {
        ownerId: { stringValue: uid },
        title: { stringValue: 'Connectivity Check' },
        type: { stringValue: 'PERSONAL' },
        collaborators: { arrayValue: { values: [] } },
        createdAt: { timestampValue: new Date().toISOString() },
      },
    }),
  });
  const createJ = await readJson(create);
  if (!create.ok) {
    console.log(
      '❌ Firestore write gagal:',
      createJ?.error?.status || `HTTP ${create.status}`,
      createJ?.error?.message || ''
    );
    console.log('   Jika PERMISSION_DENIED → deploy rules: npx firebase-tools deploy --only firestore');
  } else {
    docName = createJ.name;
    console.log('✅ Firestore write OK (wishlists)');

    // 3) Firestore: baca kembali
    const read = await fetch(`https://firestore.googleapis.com/v1/${docName}?key=${apiKey}`, {
      headers: { Authorization: `Bearer ${idToken}` },
    });
    console.log(read.ok ? '✅ Firestore read OK' : `❌ Firestore read gagal (HTTP ${read.status})`);
  }
} catch (e) {
  console.log('❌ Error:', e.message);
} finally {
  await cleanup();
}
