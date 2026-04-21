# 💰 Open Trip Finance

Aplikasi pencatatan keuangan **Open Trip** berbasis web — kelola jadwal trip lewat kalender, catat pemasukan & pengeluaran per trip, lihat ringkasan bulanan, dan ekspor laporan PDF profesional. Semua data tersimpan **lokal di browser** (tanpa login, tanpa server).

> Dibuat untuk operator open trip skala kecil-menengah yang ingin laporan rapi seperti contoh "Laporan Keuangan Open Trip Bukit Premium" — tapi tanpa repot Excel.

---

## ✨ Fitur Utama

### 📅 Kalender Trip (Halaman Utama)
- Tampilan kalender bulanan dengan navigasi prev/next & tombol "Hari Ini"
- Setiap tanggal menampilkan **status berwarna** + nama trip:
  - 🔵 **Booking** — trip terjadwal, peserta sudah booking
  - 🟢 **Selesai** — trip sudah berjalan
  - 🔴 **Batal** — trip dibatalkan
- Ringkasan bulan berjalan: jumlah trip, total pemasukan, pengeluaran, profit
- Klik tanggal → daftar trip pada hari itu + tombol **"Buat Trip Baru"**
- Responsif: chip status di desktop, dot warna ringkas di mobile

### ✏️ Editor Trip
Form lengkap untuk satu trip:
- **Detail**: nama trip, tanggal, status (Booking / Selesai / Batal)
- **Daftar Peserta**: nama grup/peserta + jumlah orang (bisa banyak baris)
- **Pemasukan / Modal**: keterangan + jumlah (cth: Modal Awal, DP Masuk, Dana Tambahan)
- **Pengeluaran**: nama item, **kategori**, qty, harga satuan → total dihitung otomatis
  - Kategori: **Konsumsi · Transport · Tiket · Rokok · Toilet & Parkir · Lain-lain**
- **Ringkasan**: sisa saldo, rencana pengeluaran (cth: DP Sewa Mobil), breakdown per kategori dengan bar chart visual
- **Catatan tambahan**

### 📄 Export PDF
Tombol **Export PDF** menghasilkan laporan profesional persis format contoh — siap dibagikan ke partner / sponsor / arsip pribadi.

### 📊 Ringkasan Bulanan
- Pilih bulan dengan date picker
- Statistik agregat: jumlah trip, total peserta, pemasukan, pengeluaran, profit
- Tabel daftar trip bulan tersebut + status + profit per trip
- Breakdown pengeluaran per kategori untuk seluruh bulan

### 💾 Backup & Restore
- **Export Backup (JSON)** — unduh semua data trip
- **Import Backup** — pulihkan data dari file JSON (pindah perangkat / setelah clear cache)
- **Hapus Semua Data** — reset total (zona bahaya)

---

## 🛠️ Tech Stack

| Layer | Teknologi |
|-------|-----------|
| Framework | **React 18** + **Vite 5** + **TypeScript 5** |
| Styling | **Tailwind CSS v3** + design system (semantic tokens HSL) |
| UI Components | **shadcn/ui** (Radix UI primitives) |
| Routing | **React Router v6** |
| Date utils | **date-fns** + locale Indonesia |
| PDF generation | **jsPDF** |
| State / data | React state + **localStorage** (no backend) |
| Notifikasi | **Sonner** (toast) |
| Icons | **lucide-react** |

---

## 📂 Struktur Proyek

```
src/
├── components/
│   ├── Layout.tsx           # Header + nav + outlet
│   ├── StatusBadge.tsx      # Badge status trip (booking/done/cancel)
│   └── ui/                  # Komponen shadcn/ui
├── pages/
│   ├── CalendarPage.tsx     # Halaman utama — kalender & ringkasan bulan
│   ├── TripEditor.tsx       # Buat / edit / hapus trip + tab keuangan
│   ├── MonthlySummary.tsx   # Ringkasan bulanan + tabel trip
│   ├── BackupPage.tsx       # Export / import / hapus data
│   └── NotFound.tsx
├── lib/
│   ├── storage.ts           # CRUD trips di localStorage
│   ├── calc.ts              # Perhitungan total income/expense/profit
│   ├── format.ts            # formatRupiah(), uid()
│   ├── exportPdf.ts         # Generator laporan PDF
│   ├── seed.ts              # Data contoh "Bukit Premium 20 April 2026"
│   └── utils.ts             # cn() helper Tailwind
├── types/
│   └── trip.ts              # Type definitions: Trip, IncomeItem, ExpenseItem, dll
├── App.tsx                  # Routes
├── main.tsx                 # Entry + jalankan seed sekali
└── index.css                # Design tokens (HSL) + tema teal/forest
```

---

## 🗃️ Model Data

```ts
interface Trip {
  id: string;
  name: string;                                    // "Open Trip Bukit Premium"
  date: string;                                    // ISO yyyy-mm-dd
  status: "booking" | "done" | "cancel";
  participants: { id; name; count }[];             // peserta + jumlah orang
  incomes:      { id; description; amount }[];     // modal & pemasukan
  expenses:     { id; name; category; qty; unitPrice }[];
  plannedExpense?: { description; amount } | null; // rencana (cth: DP sewa mobil)
  notes?: string;
  createdAt: string;
}
```

Disimpan di `localStorage` dengan key **`opentrip.trips.v1`**.

---

## 🚀 Menjalankan Lokal

Prasyarat: **Node.js 18+** dan **npm** (atau bun/pnpm).

```bash
# 1. Install dependencies
npm install

# 2. Jalankan dev server
npm run dev
# → buka http://localhost:8080

# 3. Build production
npm run build

# 4. Preview hasil build
npm run preview
```

### Skrip lain
| Perintah | Fungsi |
|---------|--------|
| `npm run lint` | Cek ESLint |
| `npm run test` | Jalankan unit test (Vitest) |

---

## 🎨 Design System

Semua warna pakai **semantic tokens HSL** di `src/index.css` — tema utama **teal/forest** (nuansa traveling & alam).

| Token | Pemakaian |
|-------|-----------|
| `--primary` | Aksi utama, branding |
| `--success` | Pemasukan, profit positif |
| `--destructive` | Pengeluaran, profit negatif, hapus |
| `--status-booking` | Trip terjadwal (biru) |
| `--status-done` | Trip selesai (hijau) |
| `--status-cancel` | Trip batal (merah) |

Otomatis ada **dark mode** lewat class `.dark` (token sudah disiapkan).

---

## 💡 Tips Penggunaan

1. **Backup berkala** — buka menu **Backup Data** → Export, simpan file JSON. Jika ganti perangkat / clear cache, tinggal Import.
2. **Pakai kategori konsisten** — agar breakdown bulanan akurat.
3. **Status booking → selesai** — ubah status setelah trip berjalan agar laporan bulanan rapi.
4. **Rencana pengeluaran** — pakai field "Rencana Pengeluaran" untuk dana yang belum dibayar (cth: DP sewa mobil) agar estimasi sisa saldo realistis.
5. **Export PDF** — ideal untuk arsip, transparansi ke partner, atau bukti laporan ke peserta.

---

## 📋 Catatan Penting

- **Data tersimpan lokal** di browser. Jika browser cache dibersihkan tanpa backup, **data hilang**.
- Tidak ada login — siapa pun yang akses browser ini bisa lihat & edit data.
- Untuk multi-perangkat / kolaborasi tim, gunakan fitur **Export → Import** secara manual.

---

## 🌱 Data Contoh

Saat pertama kali dibuka, aplikasi otomatis menambahkan satu trip contoh:
> **Open Trip Bukit Premium — 20 April 2026** (lengkap dengan 16 item pengeluaran, 3 sumber pemasukan, dan rencana DP sewa mobil)

Bisa dihapus kapan saja lewat editor trip. Seed hanya jalan **sekali** — tidak akan dibuat ulang.

---

## 🗺️ Roadmap (Ide Pengembangan)

- [ ] Duplikat trip sebagai template
- [ ] Hitung pemasukan otomatis dari `peserta × harga`
- [ ] Grafik tren 6 bulan terakhir
- [ ] Filter status di kalender
- [ ] Dark mode toggle
- [ ] Sinkronisasi cloud opsional (Lovable Cloud)
- [ ] Multi-akun / share trip ke peserta

---

## 📄 Lisensi

Proyek pribadi. Bebas digunakan & dimodifikasi untuk kebutuhan operasional open trip Anda.

---

**Selamat berpetualang & semoga laporan keuangan trip Anda selalu rapi! 🏔️**
