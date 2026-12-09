# Gifty Mobile 🎁

Aplikasi **wishlist hadiah** berbasis React Native + Expo, dengan **Firebase Auth** (email/password) dan **Firestore** sebagai database. Cocok untuk membuat daftar hadiah, mengajak kolaborator, klaim barang, komentar, dan polling.

Project Firebase yang dipakai: **`gifty-haikal`**

---

## Fitur

| Fitur | Keterangan |
| --- | --- |
| Daftar / Masuk | Email + password lewat Firebase Auth |
| Profil | Username unik, avatar, edit profil |
| Pembayaran | Simpan metode pembayaran (opsional, diminta sekali saat setup) |
| Wishlist | Buat wishlist dengan tanggal, kategori, privasi, dan kolaborator |
| Item hadiah | Nama, link produk, harga, target harga, badge "Good price" |
| Detail item | Tahan kartu item: lihat harga, target, catatan, buka link produk, hapus item |
| Klaim | Tandai item sudah diklaim orang lain, lengkap dengan progres dan persentase |
| Ringkasan | Total item, jumlah diklaim, dan perkiraan nilai hadiah per wishlist |
| Urutkan item | Terbaru, termurah, termahal, atau hanya yang belum diklaim |
| Kolaborator | Wishlist bisa dibagikan & diakses kolaborator |
| Komentar | Diskusi di dalam wishlist |
| Polling | Buat polling, pilih opsi, suara tersimpan di Firestore |
| Edit wishlist | Ubah judul, tanggal, kategori, dan deskripsi dari menu wishlist |
| Tandai selesai | Tutup wishlist yang sudah selesai, bisa dibuka lagi |
| Hitung mundur | Label "3 hari lagi", "Hari ini", "Lewat" di kartu dan halaman detail |
| Riwayat | Ringkasan aktivitas dari data wishlist: total, akan datang, selesai |
| Tema gelap | Mode gelap global, tersimpan di perangkat |
| Offline | Cache wishlist terakhir via AsyncStorage |
| Pengingat | Notifikasi pengingat tanggal event (`expo-notifications`) |

---

## Tampilan & tema

Semua layar memakai satu **design system kecil** supaya tampilan konsisten dan mudah diubah:

| Bagian | Lokasi | Isi |
| --- | --- | --- |
| Token desain | [App/Utils/theme.js](App/Utils/theme.js) | `spacing`, `radius`, tipografi, palet `themes.light` / `themes.dark`, dan helper `shadows()` |
| Tema global | [App/Context/ThemeContext.js](App/Context/ThemeContext.js) | `useTheme()` → `{ theme, isDark, toggleDark, setDark }`; pilihan disimpan di AsyncStorage (`darkMode`) |
| Komponen UI | `App/Components/ui/` | `Screen`, `Card`, `Button`, `Field`, `Badge`, `EmptyState`, `SectionTitle`, `Logo` |

Token warna utama yang aman dipakai di layar mana pun:

```
background, backgroundSoft, surface, surfaceAlt
primary, primaryDeep, primaryText, primarySoft
accent, accentSoft, danger, dangerSoft, warning, warningSoft
chipBg, chipText, text, subtitle, muted, border, borderStrong
overlay, tabTrack, glowA, glowB, shadow
```

Contoh membuat layar baru yang langsung ikut tema terang/gelap:

```jsx
import { Text } from 'react-native';
import Screen from '../Components/ui/Screen';
import Card from '../Components/ui/Card';
import Button from '../Components/ui/Button';
import { useTheme } from '../Context/ThemeContext';

const MyScreen = () => {
  const { theme } = useTheme();

  return (
    <Screen scroll>
      <Card>
        <Text style={{ color: theme.text }}>Halo</Text>
        <Button title="Simpan" onPress={() => {}} />
      </Card>
    </Screen>
  );
};
```

- **Mengganti warna**: cukup edit palet di `theme.js`, jangan hardcode warna baru di layar.
- **Mode gelap**: tombol ☀️/🌙 ada di halaman **Profile**; statusnya tersimpan dan dipulihkan otomatis saat aplikasi dibuka.
- **Animasi ringan**: setiap layar muncul dengan fade + naik halus, tombol memberi respons mengecil saat ditekan, dan daftar wishlist/item bisa ditarik ke bawah untuk refresh.
- **Header**: judul dan warna header stack diatur dari `MainNavigator` mengikuti tema aktif.
- **Splash & ikon**: warna latar splash/adaptive icon ada di `app.json` (`#F5F7FB`, warna tema terang).

---

## Teknologi

- **Expo SDK 49** + React Native 0.72
- **React Navigation 6** (stack)
- **Firebase JS SDK** (`firebase` 10.x): Auth + Firestore
- **AsyncStorage** untuk sesi, tema, dan cache
- `expo-image-picker` untuk avatar, `expo-notifications` untuk pengingat

> Versi paket Expo **harus** cocok dengan SDK 49. Kalau menambah paket, gunakan `npx expo install <paket>` (bukan `npm install`), dan jalankan `npx expo install --fix` bila ada peringatan versi.

---

## Prasyarat

- Node.js 18+ dan npm
- Akun Firebase dengan project **`gifty-haikal`**
- (Opsional) Firebase CLI untuk deploy rules dari terminal

---

## Menjalankan aplikasi

```bash
# 1. Install dependency (pakai lockfile, jangan upgrade)
npm ci --legacy-peer-deps

# 2. Isi konfigurasi Firebase di .env (lihat bagian berikut)

# 3. Jalankan
npx expo start          # lalu tekan w / a / i
npm run web              # langsung mode web
```

Build web statis:

```bash
npx expo export:web      # hasil ada di folder web-build/
```

---

## Konfigurasi Firebase

### 1) Isi `.env`

Ambil nilai dari Firebase console → **Project settings → General → Your apps → Web app → SDK setup and configuration (Config)**.

```env
EXPO_PUBLIC_FIREBASE_API_KEY=...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=gifty-haikal.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=gifty-haikal
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=gifty-haikal.firebasestorage.app
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
EXPO_PUBLIC_FIREBASE_APP_ID=...
```

Nama variabel yang sama ada di [.env.example](.env.example). File `.env` **ikut di-commit** karena repo ini privat, jadi cukup clone lalu `npm install`. Nilai `EXPO_PUBLIC_*` selalu ikut ter-bundle di build web, jadi jangan anggap rahasia. `EXPO_PUBLIC_*` dibaca saat server Expo start — **restart** `npx expo start` setelah mengubah `.env`.

### 2) Aktifkan Auth

Firebase console → **Authentication → Sign-in method → Email/Password → Enable**.

### 3) Buat Firestore

Firebase console → **Firestore Database → Create database** (mode production).

### 4) Publish security rules

Firebase console → **Firestore Database → tab Rules** → salin seluruh isi [firestore.rules](firestore.rules) → **Publish**.

Tanpa langkah ini semua tulis/baca akan gagal dengan `PERMISSION_DENIED`.

### 5) Authorized domains

Firebase console → **Authentication → Settings → Authorized domains** → pastikan `localhost` ada. Kalau web di-hosting di GitHub Pages, tambahkan `haikalshahab93.github.io`.

### 6) Index

Query yang dipakai aplikasi hanya butuh index bawaan Firestore (satu field), jadi [firestore.indexes.json](firestore.indexes.json) boleh kosong.

---

## Uji koneksi (tanpa membuka aplikasi)

Semua skrip membaca `.env` sendiri, membuat data uji sementara, lalu **menghapusnya kembali**.

```bash
node scripts/check-firebase.mjs        # validasi API key + Firestore
node scripts/test-firebase-e2e.mjs      # signUp → tulis → baca → hapus wishlist + user
node scripts/test-firebase-queries.mjs  # semua query app: ownerId, array-contains,
                                       # list items, claim, komentar, poll
node scripts/probe-subcollection.mjs    # diagnosa akses subkoleksi (list vs query)
```

Contoh hasil yang benar:

```
projectId: gifty-haikal
✅ Firebase Auth API key valid (createAuthUri OK)
✅ Auth signUp OK (user test dibuat)
✅ Firestore write OK (wishlists)
✅ Firestore read OK
🧹 dokumen test dihapus
🧹 user test dihapus
```

---

## Struktur project

```
App.js                        # entry: AuthProvider + ThemeProvider + navigator
App/
  Config/firebase.js          # init Firebase App/Firestore/Auth dari env
  Services/index.js           # semua fungsi Auth + Firestore (satu pintu)
  Services/notifications.js   # penjadwalan pengingat event
  Context/AuthContext.js      # sesi login (userToken/userData) + isLoading
  Context/ThemeContext.js     # tema terang/gelap global
  Navigations/MainNavigator.js# atur layar berdasarkan status user
  Screen/                     # semua layar
  Components/ui/              # Screen, Card, Button, Field, Badge, EmptyState, SectionTitle, Logo
  Components/                 # komponen kecil lain (SubHeading, dll.)
  Utils/theme.js              # token desain + palet terang/gelap + shadow
  Utils/Colors.js             # palet warna lama (PRIMARY, WHITE, dll.)
scripts/                      # skrip uji Firebase (Node)
firestore.rules               # aturan keamanan Firestore
firestore.indexes.json        # index (kosong = pakai bawaan)
firebase.json / .firebaserc   # konfigurasi Firebase CLI
.github/workflows/            # deploy rules otomatis lewat GitHub Actions
```

### Alur layar

```
SignIn / SignUp / Scrool (onboarding)
        │ login berhasil
        ▼
hasSetUsername? ── tidak ──▶ SetupProfile (isi username)
        │ ya
        ▼
hasSetPayment? ── tidak ──▶ SetupPayment (metode pembayaran)
        │ ya
        ▼
Profile ─▶ History ─▶ Button-Wishlist ─▶ Wishlist-Item
                     Create-Wishlist ─▶ CreateItem-Wishlist
```

---

## Model data Firestore

```
users/{uid}
  name, email, username, hasSetUsername, hasSetPayment,
  paymentMethod, accountHolder, accountNumber, createdAt

wishlists/{wishlistId}
  ownerId, title, eventDate, description, type,
  collaborators[], category, privacy, createdAt
  │
  ├── items/{itemId}
  │     name, details, price, targetPrice, link, claimedBy, createdAt
  ├── comments/{commentId}
  │     userId, text, createdAt
  └── polls/{pollId}
        title, options[], createdBy, createdAt
```

Akses data lewat `App/Services/index.js`:

`registerUser`, `loginUser`, `logoutUser`, `checkLoginStatus`, `fetchData`, `getAllUser`,
`updateUsernameInDatabase`, `updatePaymentInDatabase`,
`fetchWishlist`, `createWishlist`, `deleteWishlist`,
`createItemWishlist`, `getAllItemWishlist`,
`claimItem`, `addComment`, `getComments`, `createPoll`

---

## Aturan keamanan (ringkas)

| Path | Baca | Tulis |
| --- | --- | --- |
| `users/{uid}` | semua user login | hanya pemilik `uid` |
| `wishlists/{id}` | semua user login | pembuat (`ownerId`) atau kolaborator |
| `wishlists/{id}/items` | semua user login | semua user login (klaim) |
| `wishlists/{id}/comments` | semua user login | pembuat komentar |
| `wishlists/{id}/polls` | semua user login | semua user login |

Tanpa login, semua akses ditolak.

---

## Deploy rules

**Cara termudah (console):** Firestore → Rules → tempel isi [firestore.rules](firestore.rules) → **Publish**.

**Lewat CLI (di komputer sendiri):**

```bash
npx firebase-tools login
npx firebase-tools deploy --only firestore --project gifty-haikal
```

**Lewat GitHub Actions:** workflow [.github/workflows/deploy-firestore.yml](.github/workflows/deploy-firestore.yml) sudah disiapkan.

1. Di komputer: `npx firebase-tools login:ci` → salin token
2. Repo GitHub → **Settings → Secrets and variables → Actions** → buat secret `FIREBASE_TOKEN`
3. **Actions → Deploy Firestore rules → Run workflow** (atau push ke `main`)

---

## Troubleshooting

| Gejala | Penyebab & solusi |
| --- | --- |
| `auth/invalid-api-key` | `EXPO_PUBLIC_FIREBASE_API_KEY` salah / beda project. Cocokkan dengan project `gifty-haikal`, lalu restart Expo |
| `PERMISSION_DENIED` / `Missing or insufficient permissions` | Rules belum dipublish, atau user belum login. Publish [firestore.rules](firestore.rules) |
| `auth/operation-not-allowed` | Email/Password belum diaktifkan di Firebase Auth |
| `Missing EXPO_PUBLIC_FIREBASE_* config` | `.env` kosong; isi lalu restart `npx expo start` |
| `Cannot determine the project's Expo SDK version because the module expo is not installed` | Dependency belum terpasang: `npm ci --legacy-peer-deps` |
| `Attempted import error: 'PermissionStatus' is not exported from 'expo'` | Versi paket tidak cocok SDK 49: `npx expo install --fix` |
| `The query requires an index` | Jalankan `npx firebase-tools deploy --only firestore:indexes` |
| Query subkoleksi ditolak (403) | Sudah ditangani: item dibaca via list + sort di app |

---

## Catatan

- `.env` ikut di-commit (repo privat). Jangan tambahkan kunci rahasia lain seperti service account JSON ke file itu; nilai `EXPO_PUBLIC_*` terlihat di bundle web.
- `App/Components/HomeScreen/CourseList.js` adalah sisa template (mengimpor `getCourseList` yang tidak ada) dan tidak dipakai layar mana pun.
- `App/Screen/CollaboratorScreen.js` belum didaftarkan di navigator; kolaborator saat ini diatur dari layar **Create-Wishlist**.
- `axios` sudah tidak dipakai (semua data lewat Firebase SDK).
- Runtime aplikasi (login/CRUD nyata dari UI) perlu dicoba langsung di Expo; skrip di atas hanya menguji jalur Firebase-nya.
