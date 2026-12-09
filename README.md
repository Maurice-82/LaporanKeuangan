# Sistem Manajemen & Laporan Kas Paroki Roh Kudus

Website laporan keuangan kas keluar-masuk berbasis **GitHub Pages** di mana **seluruh username dan password disimpan terpisah di file `users.json` pada repositori GitHub** (tidak tertanam di dalam kode `index.html`) dan tersinkronisasi otomatis ke **Google Spreadsheet**.

---

## 1. Struktur Penyimpanan Kredensial (Aman & Terpisah)
- **`index.html`**: Hanya berisi tampilan dan logika aplikasi (bebas dari daftar username maupun password).
- **`users.json`**: Berisi seluruh akun (1 Master Admin + 43 Wilayah Rohani & Kelompok Kategorial dari `Book1.xlsx`). Saat website dibuka di GitHub Pages, aplikasi otomatis membaca `users.json` dari repositori GitHub.

---

## 2. Langkah Upload ke GitHub & Aktifkan GitHub Pages
1. Buat repositori baru di GitHub (misalnya: `laporan-kas-paroki`).
2. Upload seluruh file berikut ke repositori tersebut:
   - `index.html`
   - `users.json`
   - `Code.gs`
   - `README.md`
3. Buka **Settings > Pages** di repositori GitHub Anda, pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.

---

## 3. Mengaktifkan Auto-Save User & Password ke GitHub (`users.json`)
1. Login menggunakan akun Master Admin yang tercatat di `users.json`.
2. Klik tombol **Sync GitHub & Sheet** di pojok kanan atas.
3. Masukkan **GitHub Username/Owner**, **Nama Repository**, **Branch** (`main`), dan **GitHub Personal Access Token** (izin **Contents: Read and write**), serta **Web App URL** Google Apps Script.
4. Klik **Simpan & Sinkronkan Sekarang**. Setiap perubahan pada nama wilayah, username, atau password di menu **Kelola User & Wilayah** akan otomatis memperbarui file `users.json` langsung di repositori GitHub dan Google Spreadsheet.
