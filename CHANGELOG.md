# Changelog

Semua perubahan penting pada proyek ini dicatat di file ini.

Format mengikuti prinsip Keep a Changelog, dengan bahasa yang disesuaikan untuk kebutuhan operasional proyek.

## [Unreleased]

### Added

- Dokumentasi proyek yang lebih lengkap di `README.md`.
- Catatan perubahan proyek di `CHANGELOG.md`.

## [2026-04-21]

### Added

- Fitur invoice peserta:
  - Invoice per peserta atau grup.
  - Export invoice peserta.
  - Export semua invoice peserta dalam satu aksi.
  - Status invoice otomatis berdasarkan total tagihan dan pembayaran.
- Field peserta baru:
  - Kontak peserta.
  - Harga per orang.
  - Nominal sudah dibayar.
  - Catatan invoice.
- Input nominal rupiah otomatis melalui komponen `CurrencyInput`.
- Helper format angka untuk mengubah input seperti `18000` menjadi `18.000`.
- Workflow duplikat trip sebagai template booking baru.
- Workflow sinkron pembayaran peserta menjadi pemasukan otomatis.
- Kalender operasional dengan:
  - Pencarian trip, peserta, kontak, dan catatan.
  - Filter status `Semua`, `Booking`, `Selesai`, dan `Batal`.
  - Cap status visual di kalender.
  - Agenda bulanan dengan saldo, jumlah peserta, pembayaran, dan sisa tagihan.
- Helper kalender untuk filtering, summary, agenda, dan informasi tagihan.
- Helper invoice untuk membuat invoice peserta dan ringkasan invoice.
- Helper PDF report untuk membuat tampilan laporan dan invoice yang lebih konsisten.
- Komponen presentasi bersama untuk header halaman, metric tile, dan empty state.
- Test untuk:
  - Invoice peserta.
  - Calendar agenda.
  - Format angka rupiah.
  - PDF report.
  - Layout presentasi.
  - Workflow template dan auto billing.

### Changed

- Tampilan utama aplikasi dibuat lebih rapi dan konsisten.
- Tampilan kalender diperbaiki agar status trip lebih mudah dibaca.
- Editor trip ditata ulang menjadi area kerja untuk peserta, pemasukan, pengeluaran, rencana biaya, dan invoice.
- Export PDF trip dibuat lebih profesional dan lebih mudah dibaca.
- Ringkasan bulanan dan halaman backup dibuat lebih konsisten dengan desain aplikasi.
- Desain komponen UI dasar disesuaikan dengan radius, warna, dan shadow aplikasi.

### Fixed

- Input nominal uang lebih mudah dibaca ketika mengetik angka besar.
- Agenda kalender sekarang menampilkan sisa tagihan peserta jika ada data invoice.
- Sinkronisasi pembayaran peserta tidak membuat pemasukan otomatis ganda.
- Duplikasi trip tidak membawa pemasukan lama dan mereset pembayaran peserta.

### Verification

- `npm run test` berhasil dengan 20 test passed.
- `npm run lint` berhasil dengan 0 error dan 7 warning fast-refresh dari komponen shadcn/ui.
- `npm run build` berhasil; Vite masih menampilkan warning Browserslist outdated dan ukuran chunk besar.
