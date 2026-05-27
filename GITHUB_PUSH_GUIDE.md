# Panduan Push Project ke GitHub 🚀

Panduan ini berisi langkah-langkah lengkap untuk mengunggah (push) seluruh berkas proyek **Era Member Complete** dari sistem lokal Anda ke repositori GitHub:
`https://github.com/rizkydn-personal/member-flasher.git`

---

## 📋 Langkah-Langkah Awal (Persiapan)

Pastikan Anda sudah berada di dalam direktori proyek Anda di Terminal.
```bash
# Buka terminal dan arahkan ke direktori proyek jika belum berada di sana
cd /home/brutalx/Documents/Era-Member-Complete
```

---

## 🛠️ Langkah-Langkah Push ke GitHub

Ikuti perintah berurutan di bawah ini untuk melakukan inisialisasi Git hingga proses push berhasil:

### 1. Inisialisasi Git Lokal
Jika proyek Anda belum pernah menggunakan Git sebelumnya, lakukan inisialisasi terlebih dahulu:
```bash
git init
```

### 2. Memeriksa Status Berkas
Pastikan file `.gitignore` yang telah kita buat bekerja dengan baik (file seperti `node_modules`, `.next`, dan `.env.local` tidak akan ikut terdaftar):
```bash
git status
```

### 3. Menambahkan Berkas ke Staging Area
Tambahkan seluruh berkas proyek Anda ke dalam sistem Git:
```bash
git add .
```

### 4. Membuat Commit Pertama
Buat sebuah commit yang berisi catatan perubahan perdana Anda:
```bash
git commit -m "feat: inisialisasi awal proyek era flasher member lengkap dengan keamanan"
```

### 5. Mengatur Branch Utama ke `main`
Secara standar, branch utama GitHub menggunakan nama `main`:
```bash
git branch -M main
```

### 6. Menghubungkan Repositori Lokal dengan GitHub (Remote)
Daftarkan alamat repositori tujuan Anda ke dalam sistem Git lokal dengan nama alias `origin`:
```bash
git remote add origin https://github.com/rizkydn-personal/member-flasher.git
```
*(Catatan: Jika remote origin sudah pernah terdaftar sebelumnya dan ingin Anda ganti, jalankan perintah `git remote remove origin` terlebih dahulu).*

### 7. Melakukan Push ke GitHub
Unggah seluruh berkas lokal ke branch `main` repositori GitHub Anda:
```bash
git push -u origin main
```

---

## 🔑 Tips Otentikasi GitHub (Bila Diminta Password)

GitHub sejak tahun 2021 **tidak lagi mendukung penggunaan password akun langsung** saat melakukan push lewat HTTPS. Jika terminal meminta Anda memasukkan kredensial, ikuti opsi di bawah ini:

### Menggunakan Personal Access Token (PAT)
Gunakan PAT sebagai pengganti password Anda. Cara membuatnya:
1. Masuk ke GitHub.com → Klik foto profil Anda di kanan atas → **Settings**.
2. Gulir ke bawah di bilah kiri, klik **Developer settings**.
3. Klik **Personal access tokens** → **Tokens (classic)**.
4. Klik **Generate new token** → **Generate new token (classic)**.
5. Berikan nama catatan (misalnya: *Era Flasher Token*), centang hak akses **`repo`**, lalu klik **Generate token** di bagian bawah.
6. **Salin token tersebut** dan simpan di tempat aman. Token ini yang Anda masukkan di terminal saat dimintakan password.

---

## 🔄 Cara Update Kode di Masa Depan
Jika di kemudian hari Anda melakukan perubahan kode dan ingin mengunggahnya kembali ke GitHub, Anda hanya perlu menjalankan 3 perintah sederhana berikut:
```bash
# 1. Tambahkan perubahan kode
git add .

# 2. Buat catatan perubahan commit
git commit -m "Deskripsi perubahan Anda di sini"

# 3. Push langsung ke GitHub
git push
```

Selamat! Proyek Anda sekarang tersimpan dengan aman di GitHub. Jika ada kendala selama proses push, silakan tanyakan kepada saya!
