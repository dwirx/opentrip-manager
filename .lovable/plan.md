
# 💰 Aplikasi Keuangan Open Trip

Aplikasi pencatatan keuangan untuk setiap trip, dengan kalender booking di halaman utama dan laporan PDF per trip.

## 📅 Halaman Utama — Kalender Trip
- Tampilan kalender bulanan (bisa navigasi prev/next bulan)
- Tanggal yang sudah ada trip ditandai dengan **titik warna sesuai status**:
  - 🔵 Booking
  - 🟢 Selesai
  - 🔴 Batal
- Klik tanggal → muncul daftar trip pada hari itu, atau tombol "+ Buat Trip Baru"
- Card ringkasan di atas kalender: total trip bulan ini, total pemasukan, total pengeluaran, profit

## ✏️ Buat / Edit Trip
Form berisi:
- Nama trip (cth: "Open Trip Bukit Premium")
- Tanggal trip
- Status (Booking / Selesai / Batal)
- **Daftar peserta** (nama + jumlah orang, bisa tambah/hapus baris)
- Catatan tambahan

## 💵 Halaman Detail Trip — Pencatatan Keuangan
Tab atau seksi:

**1. Pemasukan (Modal & Dana)**
- Tambah baris: keterangan + jumlah (cth: "Modal Awal", "DP Masuk", "Dari Kakak")
- Otomatis hitung Total Dana Tersedia

**2. Pengeluaran**
- Tambah baris: nama item, **kategori** (Konsumsi, Transport, Tiket, Rokok, Toilet/Parkir, Lain-lain), qty, harga satuan → total dihitung otomatis
- List ditampilkan bernomor seperti contoh laporan
- Total pengeluaran otomatis di bawah

**3. Ringkasan & Catatan**
- Sisa Saldo = Total Dana − Total Pengeluaran
- Field opsional "Rencana Pengeluaran" (cth: DP Sewa Mobil) → tampilkan estimasi sisa setelah dikurangi
- Field catatan tambahan
- Breakdown pengeluaran per kategori (chart sederhana / list %)

**4. Tombol Export PDF** — generate laporan keuangan persis format contoh Bukit Premium yang Anda kirim, bisa di-download.

## 📊 Halaman Ringkasan Bulanan
- Pilih bulan
- Total: pemasukan, pengeluaran, profit, jumlah trip, jumlah peserta
- Tabel daftar semua trip bulan tersebut + status + profit per trip
- Breakdown pengeluaran per kategori untuk seluruh bulan

## 💾 Penyimpanan
- Semua data disimpan di **localStorage browser** (tanpa login, tanpa cloud)
- Tombol **Export Backup (JSON)** & **Import Backup** agar data bisa di-backup manual / pindah perangkat

## 🎨 Desain
- Bahasa Indonesia, format Rupiah (Rp1.234.567)
- Bersih, modern, mobile-friendly (kalender & form responsif)
- Warna utama hijau-tosca (nuansa traveling/alam), aksen sesuai status trip

## 🧭 Navigasi
Header dengan 3 menu: **Kalender** · **Ringkasan Bulanan** · **Backup Data**
