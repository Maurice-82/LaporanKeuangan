# Sistem Manajemen & Laporan Kas Paroki Roh Kudus

Website laporan keuangan kas keluar-masuk berbasis **GitHub Pages** dengan sistem login multi-unit (**43 Wilayah Rohani & Kelompok Kategorial** sesuai `Book1.xlsx` + **1 Master Admin**) yang terhubung secara otomatis ke **Google Spreadsheet** dan **GitHub Repository**.

---

## 1. Akun Master Admin
- **Username:** `masteradmin`
- **Password:** `MasterParoki2026!`

*(Master Admin dapat mengganti username/password sendiri maupun mengubah nama Wilayah Rohani, username, dan password seluruh unit melalui menu **Kelola User & Wilayah**).*

---

## 2. Langkah Upload ke GitHub & Aktifkan GitHub Pages
1. Buat repositori baru di GitHub (misalnya: `laporan-kas-paroki`).
2. Upload seluruh file yang ada di dalam paket ini ke repositori tersebut:
   - `index.html`
   - `users.json`
   - `Code.gs`
   - `README.md`
3. Buka tab **Settings > Pages** di repositori GitHub Anda.
4. Pada bagian **Build and deployment > Branch**, pilih `main` dan folder `/ (root)`, lalu klik **Save**.
5. Tunggu 1–2 menit hingga tautan website GitHub Pages Anda aktif (misal: `https://username.github.io/laporan-kas-paroki/`).

---

## 3. Langkah Update Google Apps Script (`Code.gs`)
Agar setiap transaksi per unit dan perubahan username/password tersimpan otomatis ke Google Spreadsheet:
1. Buka Google Spreadsheet Anda, lalu klik **Extensions (Ekstensi) > Apps Script**.
2. Hapus kode lama dan tempel seluruh isi file `Code.gs`.
3. Klik **Deploy > New deployment** (atau *Manage deployments > Edit > New version*).
4. Pilih tipe **Web app**, set *Execute as*: **Me**, dan *Who has access*: **Anyone**.
5. Salin **Web App URL** dan pastikan sudah terpasang di menu **Sync GitHub & Sheet** pada dashboard Master Admin.

---

## 4. Mengaktifkan Auto-Save Otomatis ke GitHub
1. Login sebagai **Master Admin** (`masteradmin`).
2. Klik tombol **Sync GitHub & Sheet** di pojok kanan atas.
3. Masukkan:
   - **GitHub Username / Owner**
   - **Nama Repository**
   - **Branch** (`main`)
   - **GitHub Personal Access Token** (buat di *GitHub Settings > Developer settings > Personal access tokens > Fine-grained tokens* dengan izin **Contents: Read and write**).
4. Klik **Simpan & Sinkronkan Sekarang**. Mulai saat itu, setiap perubahan transaksi maupun nama wilayah/username/password akan otomatis di-commit ke GitHub (`users.json` & `data-kas.json`) sekaligus tersimpan di Google Spreadsheet.
