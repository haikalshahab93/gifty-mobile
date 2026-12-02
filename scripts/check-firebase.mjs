// Cek koneksi Firebase project "gifty" tanpa membuat data apa pun.
// Pakai: node scripts/check-firebase.mjs
import fs from 'node:fs';
import path from 'node:path';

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

const required = [
  'EXPO_PUBLIC_FIREBASE_API_KEY',
  'EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN',
  'EXPO_PUBLIC_FIREBASE_PROJECT_ID',
  'EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET',
  'EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
  'EXPO_PUBLIC_FIREBASE_APP_ID',
];

const missing = required.filter((k) => !env[k]);
if (missing.length) {
  console.log('❌ Belum lengkap di .env:', missing.join(', '));
  process.exit(1);
}

const apiKey = env.EXPO_PUBLIC_FIREBASE_API_KEY;
const projectId = env.EXPO_PUBLIC_FIREBASE_PROJECT_ID;
console.log('projectId:', projectId);

// 1) Auth: createAuthUri hanya mengecek API key/project, tidak membuat akun.
const authRes = await fetch(
  `https://identitytoolkit.googleapis.com/v1/accounts:createAuthUri?key=${apiKey}`,
  {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      identifier: 'config-check@example.com',
      continueUri: 'http://localhost',
    }),
  }
);
const authJson = await authRes.json().catch(() => ({}));
if (authRes.ok) {
  console.log('✅ Firebase Auth API key valid (createAuthUri OK)');
} else {
  const msg = authJson?.error?.message || `HTTP ${authRes.status}`;
  console.log('❌ Firebase Auth gagal:', msg);
}

// 2) Firestore: tanpa login harus ditolak (API aktif), bukan SERVICE_DISABLED.
const fsRes = await fetch(
  `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents?key=${apiKey}`
);
const fsJson = await fsRes.json().catch(() => ({}));
const fsStatus = fsJson?.error?.status || '';
const fsReason = fsJson?.error?.message || '';
if (fsStatus === 'PERMISSION_DENIED' || fsStatus === 'UNAUTHENTICATED') {
  console.log('✅ Firestore aktif (akses tanpa login ditolak, sesuai rules)');
} else if (fsReason.includes('SERVICE_DISABLED')) {
  console.log('❌ Firestore API belum diaktifkan:', fsReason);
} else if (fsStatus === 'NOT_FOUND') {
  console.log('❌ Database/project Firestore tidak ditemukan:', fsReason);
} else {
  console.log('ℹ️ Firestore respons:', fsStatus || `HTTP ${fsRes.status}`);
}
