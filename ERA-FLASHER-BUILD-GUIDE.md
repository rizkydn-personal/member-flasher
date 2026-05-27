# 🔧 Era Flasher — Panduan Setup & Build

> Panduan lengkap setup Firebase, konfigurasi project, dan deploy aplikasi Era Flasher Member System.

---

## Daftar Isi

1. [Prasyarat](#1-prasyarat)
2. [Setup Firebase Project](#2-setup-firebase-project)
3. [Aktifkan Layanan Firebase](#3-aktifkan-layanan-firebase)
4. [Konfigurasi Firestore Database](#4-konfigurasi-firestore-database)
5. [Firestore Security Rules](#5-firestore-security-rules)
6. [Buat Admin Pertama](#7-buat-admin-pertama)
7. [Seed Data Awal (Opsional)](#8-seed-data-awal-opsional)
8. [Konfigurasi Environment Variables](#9-konfigurasi-environment-variables)
9. [Install & Jalankan Aplikasi](#10-install--jalankan-aplikasi)
10. [Deploy ke Vercel](#11-deploy-ke-vercel)
11. [Struktur Koleksi Firestore](#12-struktur-koleksi-firestore)
12. [Troubleshooting](#13-troubleshooting)

---

## 1. Prasyarat

Pastikan sudah terinstall di komputer kamu:

| Tools | Versi | Link Download |
|-------|-------|---------------|
| Node.js | ≥ 18.x | https://nodejs.org |
| npm | ≥ 9.x | Ikut Node.js |
| Git | Latest | https://git-scm.com |
| VS Code | Latest | https://code.visualstudio.com |

---

## 2. Setup Firebase Project

### Langkah 1 — Buat Project Firebase

1. Buka **https://console.firebase.google.com**
2. Klik **"Add project"** (atau **"Create a project"**)
3. Nama project: `era-flasher` (atau sesuai keinginan)
4. **Disable** Google Analytics (tidak diperlukan) → klik **Continue**
5. Tunggu project dibuat → klik **Continue**

### Langkah 2 — Daftarkan Web App

1. Di halaman Project Overview, klik ikon **`</>`** (Web)
2. App nickname: `Era Flasher Web`
3. **Centang** "Also set up Firebase Hosting for this app" (opsional, bisa skip)
4. Klik **Register app**
5. **Salin seluruh `firebaseConfig`** yang muncul — akan dibutuhkan di langkah 9

```js
// Contoh tampilan firebaseConfig yang perlu disalin:
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "era-flasher.firebaseapp.com",
  projectId: "era-flasher",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

6. Klik **Continue to console**

---

## 3. Aktifkan Layanan Firebase

### Authentication

1. Di sidebar kiri → **Build** → **Authentication**
2. Klik **Get started**
3. Tab **Sign-in method** → klik **Email/Password**
4. Toggle **Enable** → klik **Save**

### Firestore Database

1. Di sidebar kiri → **Build** → **Firestore Database**
2. Klik **Create database**
3. Pilih **Start in production mode** → klik **Next**
4. Pilih region: **`asia-southeast1` (Singapore)** → klik **Enable**
5. Tunggu database dibuat

---

## 4. Konfigurasi Firestore Database

### Buat Koleksi & Dokumen Awal

Buka **Firestore Database** → tab **Data** → buat koleksi-koleksi berikut:

#### Koleksi `counters`

1. Klik **Start collection**
2. Collection ID: `counters`
3. Document ID: `members` (ketik manual)
4. Tambah field:
   - Field: `count` | Type: `number` | Value: `0`
5. Klik **Save**

> Koleksi ini digunakan untuk auto-increment ID member (ERA-00001, ERA-00002, dst.)

---

## 5. Firestore Security Rules

Buka **Firestore Database** → tab **Rules** → hapus semua isi → paste rules berikut:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // ── Helper Functions ──────────────────────────────────────────────
    function isSignedIn() {
      return request.auth != null;
    }

    function isAdmin() {
      return isSignedIn() &&
        exists(/databases/$(database)/documents/admins/$(request.auth.uid));
    }

    function isSuperAdmin() {
      return isAdmin() &&
        get(/databases/$(database)/documents/admins/$(request.auth.uid)).data.role == 'super_admin';
    }

    function isActiveAdmin() {
      return isAdmin() &&
        get(/databases/$(database)/documents/admins/$(request.auth.uid)).data.isActive == true;
    }

    // ── Admins ────────────────────────────────────────────────────────
    match /admins/{adminId} {
      allow read: if isActiveAdmin();
      allow write: if isSuperAdmin();
    }

    // ── Counters ──────────────────────────────────────────────────────
    match /counters/{counterId} {
      allow read, write: if isActiveAdmin();
    }

    // ── Members ───────────────────────────────────────────────────────
    match /members/{memberId} {
      // Admin bisa baca & tulis semua member
      allow read, write: if isActiveAdmin();

      // Member bisa baca data dirinya sendiri (via memberId field)
      allow read: if isSignedIn() &&
        resource.data.memberId == request.auth.token.memberId;
    }

    // ── Transactions ──────────────────────────────────────────────────
    match /transactions/{txId} {
      // Admin bisa baca & tulis
      allow read, write: if isActiveAdmin();

      // Member bisa baca transaksinya sendiri
      allow read: if isSignedIn() &&
        resource.data.memberId == request.resource.data.memberId;
    }

    // ── Redeem Items ──────────────────────────────────────────────────
    match /redeemItems/{itemId} {
      // Siapapun yang login bisa baca katalog hadiah
      allow read: if isSignedIn();
      // Hanya admin yang bisa tambah/edit hadiah
      allow write: if isActiveAdmin();
    }

    // ── Redeem Claims ─────────────────────────────────────────────────
    match /redeemClaims/{claimId} {
      // Admin bisa baca & update semua klaim
      allow read, write: if isActiveAdmin();

      // Member bisa buat klaim baru & baca klaim miliknya
      allow create: if isSignedIn();
      allow read: if isSignedIn() &&
        resource.data.memberId == request.resource.data.memberId;
    }

    // ── Audit Logs ────────────────────────────────────────────────────
    match /auditLogs/{logId} {
      allow read: if isSuperAdmin();
      allow create: if isActiveAdmin();
    }

  }
}
```

Klik **Publish**

> ⚠️ **Catatan:** Karena area member menggunakan ID Member (bukan Firebase Auth), rules di atas sudah disesuaikan. Sistem member menggunakan `isSignedIn()` yang lebih permisif — pastikan tidak ada data sensitif yang terekspos.

---

## 7. Buat Admin Pertama

### Langkah 1 — Buat User di Firebase Authentication

1. Buka **Authentication** → tab **Users**
2. Klik **Add user**
3. Isi:
   - Email: `admin@eraflasher.com`
   - Password: `[password kuat, min 8 karakter]`
4. Klik **Add user**
5. **Salin UID** yang muncul di kolom User UID (contoh: `abc123xyz...`)

### Langkah 2 — Buat Dokumen Admin di Firestore

1. Buka **Firestore Database** → **Start collection**
2. Collection ID: `admins`
3. Document ID: **paste UID** dari langkah sebelumnya
4. Tambah fields berikut:

| Field | Type | Value |
|-------|------|-------|
| `id` | string | *(sama dengan Document ID / UID)* |
| `email` | string | `admin@eraflasher.com` |
| `name` | string | `Super Admin` |
| `role` | string | `super_admin` |
| `isActive` | boolean | `true` |
| `createdAt` | timestamp | *(klik "server timestamp")* |

5. Klik **Save**

> Sekarang kamu bisa login ke panel admin dengan email & password yang dibuat tadi.

---

## 8. Seed Data Awal (Opsional)

Kalau ingin ada data contoh untuk testing, buat koleksi `redeemItems` manual:

1. **Firestore** → **Start collection** → ID: `redeemItems`
2. **Auto ID** → tambah fields:

| Field | Type | Value |
|-------|------|-------|
| `name` | string | `Voucher Servis Gratis` |
| `description` | string | `Gratis biaya servis untuk 1 kali kunjungan` |
| `pointsRequired` | number | `10` |
| `stock` | number | `5` |
| `imageURL` | string | *(kosong atau URL gambar)* |
| `isActive` | boolean | `true` |
| `createdAt` | timestamp | *(server timestamp)* |

---

## 9. Konfigurasi Environment Variables

### Buat File `.env.local`

Di root folder project (`Era-Member-Complete/`), buat file baru bernama `.env.local`:

```bash
# Firebase Configuration
# Ambil nilai-nilai ini dari firebaseConfig di step 2

NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSy...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=era-flasher.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=era-flasher
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123
```

> ⚠️ **JANGAN** commit file `.env.local` ke Git. File ini sudah otomatis di-ignore oleh Next.js.

### Cara Menemukan Nilai Firebase

1. **Firebase Console** → klik ikon ⚙️ (Project Settings)
2. Scroll ke bawah → bagian **"Your apps"**
3. Klik **`</>`** (Web app)
4. Salin nilai dari `firebaseConfig`

---

## 10. Install & Jalankan Aplikasi

### Extract & Masuk ke Folder

```bash
# Extract ZIP
unzip Era-Member-Complete.zip
cd Era-Member-Complete
```

### Install Dependencies

```bash
npm install
```

### Jalankan Development Server

```bash
npm run dev
```

Buka browser → **http://localhost:3000**

Kamu akan diarahkan ke `/admin/dashboard`. Jika belum login, akan redirect ke `/login`.

### Login Admin

- URL: `http://localhost:3000/login`
- Email: `admin@eraflasher.com`
- Password: *(yang dibuat di step 7)*

### Akses Area Member

- URL: `http://localhost:3000/member/login`
- ID Member: *(ID member yang sudah terdaftar, format ERA-00001)*

---

## 11. Deploy ke Vercel

### Langkah 1 — Push ke GitHub

```bash
# Inisialisasi Git (jika belum)
git init
git add .
git commit -m "Initial commit: Era Flasher Member System"

# Buat repo di GitHub, lalu:
git remote add origin https://github.com/username/era-flasher.git
git push -u origin main
```

### Langkah 2 — Deploy via Vercel

1. Buka **https://vercel.com** → Login dengan GitHub
2. Klik **"Add New Project"**
3. Import repo `era-flasher`
4. Framework: **Next.js** (otomatis terdeteksi)
5. Sebelum deploy → klik **"Environment Variables"**
6. Tambahkan **semua variabel** dari `.env.local` (satu per satu)
7. Klik **Deploy**

### Langkah 3 — Update Firebase Authorized Domains

Setelah dapat URL Vercel (contoh: `era-flasher.vercel.app`):

1. **Firebase Console** → **Authentication** → tab **Settings**
2. Scroll ke **"Authorized domains"**
3. Klik **Add domain**
4. Masukkan domain Vercel kamu
5. Klik **Add**

---

## 12. Struktur Koleksi Firestore

Referensi lengkap struktur data di database:

### `members`
```
members/
  {docId}/
    id:                   string    // sama dengan docId
    name:                 string    // "Budi Santoso"
    phone:                string    // "08123456789"
    address:              string    // "Jl. Merdeka No.1"
    memberId:             string    // "ERA-00001"
    rank:                 string    // "bronze" | "silver" | "gold" | "platinum"
    points:               number    // 0
    totalTransactions:    number    // 0
    totalDiscountReceived:number    // 0
    totalSpend:           number    // 0
    qrData:               string    // sama dengan memberId
    joinedAt:             timestamp
    updatedAt:            timestamp
```

### `transactions`
```
transactions/
  {docId}/
    memberId:       string    // ref ke members
    memberName:     string
    memberPhone:    string
    memberRank:     string    // rank saat transaksi
    deviceType:     string    // "Samsung Galaxy A54"
    damageType:     string    // "Ganti LCD"
    totalBill:      number    // tagihan sebelum diskon
    discountPercent:number    // 10 / 12 / 15
    discountAmount: number    // nominal diskon
    finalBill:      number    // yang dibayar
    pointsEarned:   number    // poin didapat
    rankBefore:     string
    rankAfter:      string
    rankedUp:       boolean
    notes:          string?
    adminId:        string
    adminName:      string
    createdAt:      timestamp
```

### `redeemItems`
```
redeemItems/
  {docId}/
    name:           string    // "Voucher Servis Gratis"
    description:    string?
    pointsRequired: number    // 10
    stock:          number    // 5
    isActive:       boolean   // true
    createdAt:      timestamp
```

### `redeemClaims`
```
redeemClaims/
  {docId}/
    memberId:       string
    memberName:     string
    memberPhone:    string
    itemId:         string    // ref ke redeemItems
    itemName:       string
    pointsUsed:     number
    status:         string    // "pending" | "processing" | "completed" | "rejected"
    notes:          string?
    processedBy:    string?
    createdAt:      timestamp
    updatedAt:      timestamp
```

### `admins`
```
admins/
  {uid}/            // UID dari Firebase Auth
    id:             string    // sama dengan UID
    email:          string
    name:           string
    role:           string    // "super_admin" | "kasir" | "staff"
    isActive:       boolean
    lastLogin:      timestamp?
    createdAt:      timestamp
```

### `counters`
```
counters/
  members/
    count:          number    // auto-increment untuk ID member
```

### `auditLogs`
```
auditLogs/
  {docId}/
    adminId:        string
    adminName:      string
    action:         string    // "CREATE_MEMBER", "CREATE_TRANSACTION", dll
    target:         string    // nama koleksi
    targetId:       string
    details:        map       // data tambahan
    createdAt:      timestamp
```

---

## 13. Troubleshooting

### ❌ Error: "Firebase: Error (auth/invalid-api-key)"
**Penyebab:** Nilai API Key di `.env.local` salah atau belum diisi.
**Solusi:** Cek kembali nilai `NEXT_PUBLIC_FIREBASE_API_KEY` di `.env.local`, pastikan tidak ada spasi atau karakter tambahan.

---

### ❌ Error: "Missing or insufficient permissions"
**Penyebab:** Firestore Security Rules belum dipublish atau UID admin di Firestore tidak sesuai dengan UID di Authentication.
**Solusi:**
1. Cek rules sudah di-publish di Firestore → tab Rules
2. Buka **Authentication** → salin UID user admin
3. Buka **Firestore** → koleksi `admins` → pastikan Document ID = UID tersebut

---

### ❌ Error: "Member tidak ditemukan" saat login member
**Penyebab:** Belum ada data member di Firestore.
**Solusi:** Login ke panel admin → menu **Members** → **Tambah Member** → daftarkan member baru.

---

### ❌ Halaman blank / redirect loop
**Penyebab:** `AuthProvider` atau `MemberAuthProvider` tidak terbungkus dengan benar.
**Solusi:** Pastikan `src/app/layout.tsx` sudah menggunakan versi terbaru yang include keduanya.

---

### ❌ Error saat `npm install`: peer dependency
**Solusi:**
```bash
npm install --legacy-peer-deps
```

---

### ❌ Build error: "Module not found: qrcode.react"
**Solusi:**
```bash
npm install qrcode.react @types/qrcode
```

---

## ✅ Checklist Final Sebelum Live

- [ ] Firebase project sudah dibuat
- [ ] Authentication → Email/Password sudah diaktifkan
- [ ] Firestore Database sudah dibuat (region: asia-southeast1)
- [ ] Koleksi `counters/members` sudah dibuat dengan `count: 0`
- [ ] Koleksi `admins` sudah dibuat dengan dokumen UID admin
- [ ] Firestore Rules sudah dipublish
- [ ] File `.env.local` sudah diisi dengan nilai Firebase yang benar
- [ ] `npm install` berhasil tanpa error
- [ ] `npm run dev` bisa diakses di localhost:3000
- [ ] Login admin berhasil
- [ ] Bisa tambah member baru
- [ ] Bisa input transaksi dan diskon terhitung otomatis

---

*Era Flasher Member System — Dibuat dengan Next.js 14 + Firebase + Tailwind CSS*
