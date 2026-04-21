# OpenTrip Manager

OpenTrip Manager adalah aplikasi web untuk mencatat operasional dan keuangan open trip secara lokal. Aplikasi ini membantu operator mencatat jadwal, peserta, pemasukan, pengeluaran, rencana biaya, invoice peserta, dan laporan PDF dalam satu alur kerja.

Data tersimpan di `localStorage` browser, jadi aplikasi bisa dipakai tanpa login dan tanpa backend. Untuk pindah perangkat atau berjaga-jaga dari data browser yang terhapus, gunakan fitur backup JSON.

## Fitur Utama

### Kalender operasional

- Kalender bulanan untuk melihat semua jadwal trip.
- Status trip dengan cap visual: `Booking`, `Selesai`, dan `Batal`.
- Filter agenda berdasarkan status.
- Pencarian berdasarkan nama trip, nama peserta, catatan, atau kontak peserta.
- Panel agenda bulanan dengan jumlah peserta, saldo, pembayaran masuk, dan sisa tagihan peserta.
- Tombol cepat untuk membuat trip baru dari tanggal yang dipilih.

### Form kerja trip

- Detail trip: nama, tanggal, status, dan catatan.
- Catat peserta atau grup peserta dalam satu form.
- Catat harga paket per orang dan pembayaran yang sudah diterima.
- Input nominal otomatis memakai format rupiah, misalnya `18000` menjadi `18.000`.
- Catat pemasukan, pengeluaran, kategori biaya, kuantitas, dan harga satuan.
- Rencana biaya opsional untuk memperkirakan saldo setelah biaya yang belum dibayar.
- Ringkasan saldo, total pemasukan, total pengeluaran, dan breakdown kategori.

### Invoice peserta

- Invoice per peserta atau grup.
- Nomor invoice otomatis berdasarkan tanggal trip dan ID data.
- Status pembayaran otomatis: belum dibayar, sebagian, atau lunas.
- Export invoice per peserta.
- Export semua invoice peserta sekaligus.
- Estimasi harga per peserta berdasarkan total biaya dan jumlah peserta.
- Sinkron pembayaran peserta menjadi pemasukan otomatis dengan label `Pembayaran Peserta (Auto)`.

### Template trip

- Duplikat trip lama sebagai template trip baru.
- Peserta, struktur biaya, dan rencana biaya ikut disalin.
- Pemasukan dikosongkan dan pembayaran peserta direset agar template siap dipakai untuk jadwal berikutnya.
- Status salinan otomatis menjadi `Booking`.

### Laporan dan PDF

- Export PDF laporan trip dengan ringkasan keuangan, peserta, pemasukan, pengeluaran, rencana biaya, dan status.
- Export paket PDF untuk invoice peserta.
- Ringkasan bulanan untuk memantau performa semua trip dalam satu bulan.
- Breakdown pengeluaran per kategori untuk membantu evaluasi biaya.

### Backup data

- Export semua data trip ke file JSON.
- Import backup JSON.
- Hapus semua data lokal ketika diperlukan.

## Tech Stack

| Bagian | Teknologi |
| --- | --- |
| Framework | React 18, Vite 5, TypeScript |
| UI | Tailwind CSS, shadcn/ui, Radix UI |
| Routing | React Router |
| Tanggal | date-fns dengan locale Indonesia |
| PDF | jsPDF |
| Testing | Vitest, Testing Library, jsdom |
| Data | localStorage browser |
| Icon | lucide-react |

## Struktur Proyek

```text
src/
  components/
    CurrencyInput.tsx
    Layout.tsx
    presentation.tsx
    ui/
  lib/
    calc.ts
    calendar.ts
    exportPdf.ts
    format.ts
    invoice.ts
    numberFormat.ts
    pdfReport.ts
    storage.ts
    tripWorkflow.ts
  pages/
    BackupPage.tsx
    CalendarPage.tsx
    MonthlySummary.tsx
    TripEditor.tsx
  test/
  types/
    trip.ts
```

## Menjalankan Lokal

Prasyarat:

- Node.js 18 atau lebih baru.
- npm, karena `package-lock.json` dipakai sebagai lockfile utama.

```bash
npm install
npm run dev
```

Dev server Vite biasanya berjalan di:

```text
http://localhost:8080
```

Build production:

```bash
npm run build
```

Preview hasil build:

```bash
npm run preview
```

## Script

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Menjalankan dev server |
| `npm run build` | Membuat build production |
| `npm run build:dev` | Build dengan mode development |
| `npm run preview` | Preview hasil build |
| `npm run lint` | Menjalankan ESLint |
| `npm run test` | Menjalankan Vitest sekali |
| `npm run test:watch` | Menjalankan Vitest watch mode |

## Cara Pakai Singkat

1. Buka halaman kalender.
2. Pilih tanggal dan buat trip baru.
3. Isi detail trip, peserta, pemasukan, pengeluaran, dan rencana biaya.
4. Buka tab peserta untuk mengisi harga paket dan pembayaran peserta.
5. Gunakan `Sinkron Pembayaran` agar pembayaran peserta masuk ke pemasukan otomatis.
6. Export PDF laporan trip atau invoice peserta jika dibutuhkan.
7. Backup data secara berkala melalui halaman Backup Data.

## Penyimpanan Data

Data disimpan lokal di browser memakai key:

```text
opentrip.trips.v1
```

Catatan penting:

- Data tidak tersimpan di server.
- Menghapus cache browser dapat menghapus data.
- Gunakan export backup JSON sebelum pindah perangkat atau membersihkan browser.

## Verifikasi Kualitas

Sebelum deploy atau push perubahan, jalankan:

```bash
npm run test
npm run lint
npm run build
```

Saat ini lint dapat menampilkan warning fast-refresh dari komponen shadcn/ui, tetapi tidak menghasilkan error.

## Changelog

Lihat [CHANGELOG.md](./CHANGELOG.md) untuk riwayat perubahan.

## Lisensi

Proyek ini disiapkan untuk kebutuhan operasional open trip. Sesuaikan lisensi sesuai kebutuhan pemilik repositori.
