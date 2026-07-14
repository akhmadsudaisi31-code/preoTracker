# Dokumen Produksi & Development
## Platform Tracker Pre-Order — "Dapur Keluarga" (Working Title)

**Versi:** 1.0
**Tanggal:** 14 Juli 2026
**Disusun untuk:** Kebutuhan internal — pencatatan order 2 usaha pre-order rumahan
**Disusun oleh:** Senior UI/UX & Product Engineering (Claude)

---

## 1. Ringkasan Eksekutif

Platform ini dibangun untuk membantu 1 keluarga (Anda + istri sebagai admin) mengelola pencatatan order dari **2 unit usaha pre-order rumahan** yang berjalan bersamaan:

| Unit Usaha | Fokus Produk | Pemilik |
|---|---|---|
| Unit A | Camilan & makanan khas Arab Saudi | Mertua |
| Unit B | Makanan rumahan harian | Ibu |

**Masalah utama yang ingin diselesaikan:**
1. Tidak ada sistem terpusat untuk melacak status order — mana yang **sudah dilayani/selesai** dan mana yang **masih pending**.
2. Tidak ada rekap otomatis **total biaya per order** dan **omzet per periode** (harian/mingguan) per unit usaha.
3. Pencatatan manual (chat WA/kertas) rawan terlewat, dobel input, dan sulit dicari kembali.

**Prinsip desain solusi:**
- **Ringan** — tidak membebani perangkat (HP lama sekalipun), tidak perlu install aplikasi besar.
- **Gratis 100%** — baik biaya development, hosting, maupun database, memakai free-tier yang cukup untuk skala UMKM rumahan.
- **Sederhana dipakai** — target pengguna bukan orang teknis (Anda & istri sebagai admin utama; mertua/ibu opsional hanya lihat).

---

## 2. Target Pengguna & Peran (User Roles)

| Role | Siapa | Akses |
|---|---|---|
| **Admin Utama** | Anda & Istri | Input order, ubah status, lihat semua rekap, edit produk & harga |
| **Viewer (opsional)** | Mertua & Ibu | Lihat daftar order milik unitnya sendiri saja (read-only), tanpa perlu login rumit |

> Asumsi: mertua/ibu tidak perlu input sendiri — cukup Anda/istri yang input dari pesan WA pelanggan. Viewer mode bisa berupa link khusus yang dibuka dari HP mereka.

---

## 3. Kebutuhan Fungsional (Functional Requirements)

### 3.1 Wajib ada di MVP (Fase 1)
- [ ] **Input order cepat**: nama pelanggan, kontak (WA), unit usaha (A/B), item + qty, tanggal pesan, tanggal ambil/kirim, catatan.
- [ ] **Kalkulasi otomatis total biaya** per order (harga produk × qty, otomatis dijumlah).
- [ ] **Status order** dengan alur jelas: `Baru` → `Diproses` → `Siap Diambil/Dikirim` → `Selesai` (bisa juga `Dibatalkan`).
- [ ] **Filter & pencarian**: per unit usaha, per status, per rentang tanggal, per nama pelanggan.
- [ ] **Dashboard ringkas**: jumlah order pending hari ini, jumlah selesai, total omzet hari ini/minggu ini (per unit & gabungan).
- [ ] **Status pembayaran**: `Belum Bayar` / `DP` / `Lunas`, dengan nominal yang sudah dibayar.
- [ ] Bisa diakses dari HP (mobile-first), tanpa install apk.
- [ ] **Diterapkan sebagai PWA**: bisa di-"Add to Home Screen", punya ikon aplikasi sendiri, dan tetap bisa menampilkan data terakhir walau koneksi terputus sesaat (lihat Bagian 5.1).

### 3.2 Fase 2 (Peningkatan)
- [ ] Rekap otomatis mingguan/bulanan (siap export ke Excel/PDF).
- [ ] Reminder H-1 sebelum tanggal ambil/kirim (notifikasi sederhana).
- [ ] Manajemen daftar produk & harga per unit usaha (agar tidak ketik ulang tiap order).
- [ ] Link "resi digital" per order yang bisa dikirim ke pelanggan via WhatsApp (isi ringkasan order & status).
- [ ] Mode offline (tetap bisa input saat sinyal jelek, sinkron otomatis saat online kembali).

### 3.3 Tidak masuk cakupan (out of scope) — kecuali diminta lain
- Sistem pembayaran online (payment gateway).
- Multi-tenant untuk usaha lain di luar keluarga.
- Aplikasi native Android/iOS terpisah (cukup PWA — dijelaskan di bagian arsitektur).

---

## 4. Kebutuhan Non-Fungsional

| Aspek | Target |
|---|---|
| **Biaya** | Rp 0 — memakai layanan free-tier untuk hosting, database, dan domain (opsional pakai subdomain gratis) |
| **Performa** | Ringan, waktu muat < 2 detik di koneksi 4G biasa, ukuran halaman kecil (hindari framework berat/animasi besar) |
| **Kompatibilitas perangkat** | Berjalan baik di HP entry-level (RAM kecil), browser bawaan Android/iOS |
| **Aksesibilitas** | Diterapkan sebagai **PWA** — bisa "Add to Home Screen" seperti aplikasi asli, tanpa perlu Play Store/App Store, sejak Fase 1 |
| **Keamanan dasar** | Login sederhana (PIN/password) khusus admin, data tidak publik |
| **Skalabilitas** | Cukup untuk puluhan–ratusan order/bulan; free-tier yang direkomendasikan masih jauh dari batas untuk skala rumahan |

---

## 5. Rekomendasi Arsitektur & Tech Stack

Karena syarat utamanya **gratis penuh + ringan**, berikut 2 opsi dengan trade-off berbeda. Rekomendasi: **mulai dari Opsi A**, upgrade ke **Opsi B** kalau kebutuhan berkembang.

> **Keputusan desain:** PWA (Progressive Web App) diterapkan **di kedua opsi sejak awal**, bukan hanya di fase lanjutan. Artinya sejak Fase 1, aplikasi sudah bisa di-"Add to Home Screen" oleh Anda, istri, mertua, dan ibu — tampil seperti aplikasi biasa (ikon di layar HP, buka tanpa address bar), tanpa perlu upload ke Play Store/App Store (yang berbayar & ribet approval-nya).

### Opsi A — "Cepat Jalan, Zero-Code" + PWA (Direkomendasikan untuk mulai)
| Komponen | Teknologi | Alasan |
|---|---|---|
| Database | **Google Sheets** | Gratis, familiar, bisa diedit manual kalau darurat, mudah dibuat rekap manual |
| Backend/API | **Google Apps Script** (Web App) | Gratis, terhubung langsung ke Sheets, tidak perlu server terpisah |
| Frontend | HTML/CSS/JS ringan, dibungkus sebagai **PWA** (manifest.json + service worker) yang memanggil Apps Script sebagai API | Tidak perlu framework berat, load cepat, bisa di-install ke HP |
| Hosting | **GitHub Pages / Netlify / Vercel** (gratis) untuk frontend PWA, Apps Script tetap sebagai backend | PWA butuh HTTPS agar bisa di-install — semua opsi ini otomatis HTTPS gratis |
| Notifikasi | Tautan `wa.me` otomatis (klik → buka WhatsApp berisi ringkasan order) | Tidak perlu integrasi API WA berbayar |

**Kelebihan:** paling cepat dibangun (bisa jalan dalam hitungan hari), nol biaya selamanya, mudah di-backup (tinggal download Sheets), tetap dapat "rasa aplikasi" lewat PWA.
**Kekurangan:** offline mode terbatas (Apps Script butuh koneksi internet untuk baca/tulis Sheets — data baru tidak bisa disimpan saat offline, hanya tampilan terakhir yang tersimpan di cache yang bisa dilihat).

### Opsi B — "Custom Web App" + PWA penuh (Fase lanjutan, jika skala bertambah)
| Komponen | Teknologi | Alasan |
|---|---|---|
| Frontend | HTML/JS ringan atau React (statis) sebagai **PWA** dengan offline-first | Bisa "Add to Home Screen", terasa seperti aplikasi, tetap bisa dipakai walau sinyal jelek |
| Database | **Supabase Free Tier** (Postgres) atau **Firebase Free Tier** (Firestore) | Gratis untuk skala kecil–menengah, real-time update antar HP (Anda & istri lihat data yang sama live), keduanya punya SDK offline-sync |
| Hosting | **Vercel** / **Netlify** / **GitHub Pages** (semua free tier) | Deploy gratis, otomatis dari kode, HTTPS bawaan (syarat wajib PWA) |
| Auth | PIN sederhana atau email/password bawaan Supabase/Firebase Auth (gratis) | Cukup untuk 2 admin |

**Kelebihan:** lebih fleksibel, real-time, tampilan bisa didesain sesuai brand keluarga, offline-first sungguhan (input order tetap bisa dilakukan saat tidak ada sinyal, otomatis sync saat online kembali).
**Kekurangan:** butuh sedikit effort development lebih (masih bisa dikerjakan bertahap tanpa biaya).

> **Catatan penting free-tier:** Supabase gratis memberi 500MB database & Firebase Spark plan memberi kuota harian yang cukup besar — untuk skala order rumahan (puluhan/hari) ini jauh dari batas, jadi aman dipakai jangka panjang tanpa biaya, selama tidak dipakai untuk traffic skala besar/publik.

### 5.1 Spesifikasi Teknis PWA
Agar sebuah web app resmi dikenali browser sebagai PWA dan bisa di-install, ada 3 komponen wajib — ini masuk ke Fase 1 sejak awal:

| Komponen | Fungsi |
|---|---|
| **`manifest.json`** | Mendefinisikan nama aplikasi, ikon (mis. logo "Dapur Keluarga"), warna tema, dan mode tampilan (`standalone` — supaya tidak ada address bar browser, terlihat seperti aplikasi asli) |
| **Service Worker** | Script kecil yang berjalan di background untuk meng-cache file inti aplikasi (HTML/CSS/JS), sehingga: (1) load kedua kali jadi jauh lebih cepat, (2) tampilan terakhir tetap bisa dibuka walau tanpa internet |
| **HTTPS** | Wajib — semua opsi hosting yang direkomendasikan (GitHub Pages, Netlify, Vercel) sudah otomatis HTTPS gratis |
| **Ikon aplikasi** | Set ikon 192×192 & 512×512 px (bisa dibuat sederhana dari logo/nama usaha) agar tampil rapi saat di-"Add to Home Screen" |

**Manfaat langsung untuk kasus Anda:**
- Mertua & Ibu bisa buka "aplikasi" order mereka dari ikon di layar HP, tanpa perlu diajari buka browser & ketik alamat web tiap kali.
- Anda & istri bisa kerja lebih cepat karena aplikasi terasa ringan & instan (berkat caching), cocok dipakai sambil packing pesanan.
- Tidak ada biaya publikasi ke Play Store/App Store (yang masing-masing berbayar & butuh proses review).

---

## 6. Skema Data (Data Model)

Struktur ini berlaku untuk kedua opsi (baik sebagai sheet terpisah di Google Sheets, atau tabel di Supabase/Firebase).

**Tabel: `Sellers` (Unit Usaha)**
| Field | Tipe | Keterangan |
|---|---|---|
| seller_id | text | `A` (Mertua) / `B` (Ibu) |
| nama_unit | text | mis. "Camilan Arab Mertua" |

**Tabel: `Products`**
| Field | Tipe | Keterangan |
|---|---|---|
| product_id | text | ID unik |
| seller_id | text | relasi ke Sellers |
| nama_produk | text | |
| harga | number | harga satuan |
| satuan | text | pcs/box/porsi |

**Tabel: `Orders`**
| Field | Tipe | Keterangan |
|---|---|---|
| order_id | text | ID unik (auto) |
| seller_id | text | unit usaha |
| nama_pelanggan | text | |
| kontak_wa | text | |
| tanggal_order | date | |
| tanggal_ambil_kirim | date | |
| status | enum | Baru / Diproses / Siap / Selesai / Batal |
| status_bayar | enum | Belum / DP / Lunas |
| jumlah_dibayar | number | |
| total_biaya | number | auto-kalkulasi dari Order_Items |
| catatan | text | |

**Tabel: `Order_Items`**
| Field | Tipe | Keterangan |
|---|---|---|
| order_id | text | relasi ke Orders |
| product_id | text | relasi ke Products |
| qty | number | |
| subtotal | number | qty × harga |

---

## 7. Alur Pengguna (User Flow) & Konsep UI/UX

### 7.1 Prinsip desain UI
- **Mobile-first**, tombol besar (mudah ditekan saat sambil bawa dagangan/HP satu tangan).
- **Warna status** konsisten: Kuning = Baru, Biru = Diproses, Hijau = Siap/Selesai, Merah = Batal — agar sekali lihat langsung paham tanpa baca teks.
- **Minim scroll & klik** untuk input order baru — target < 30 detik per input.
- Pisahkan tampilan **per unit usaha** dengan tab/toggle (Mertua | Ibu | Semua), karena dua bisnis punya produk & pelanggan berbeda.

### 7.2 Alur utama: Input Order Baru
```
[Dashboard] → tekan tombol "+ Order Baru"
  → Pilih unit usaha (Mertua/Ibu)
  → Pilih produk dari daftar (qty langsung di sini) → total otomatis muncul
  → Isi nama & kontak pelanggan
  → Pilih tanggal ambil/kirim
  → Simpan → order otomatis masuk status "Baru"
```

### 7.3 Alur utama: Update Status Order
```
[Daftar Order] → cari/filter order → tekan card order
  → Ubah status (dropdown atau swipe kanan = maju ke status berikutnya)
  → (Opsional) update status bayar
  → Simpan
```

### 7.4 Struktur Halaman (Wireframe konsep)
1. **Dashboard** — ringkasan hari ini (jumlah pending, selesai, omzet), tombol besar "+ Order Baru".
2. **Daftar Order** — list/card per order dengan badge warna status, filter di atas (unit, status, tanggal).
3. **Detail Order** — semua info order, tombol ubah status, tombol "Kirim ke WA".
4. **Rekap** — total omzet per unit usaha per periode (hari/minggu/bulan), grafik sederhana batang.
5. **Kelola Produk** (Fase 2) — daftar produk & harga per unit usaha, bisa tambah/edit.

---

## 8. Roadmap Pengembangan

| Fase | Fokus | Estimasi Waktu* |
|---|---|---|
| **Fase 0 — Setup** | Buat struktur Google Sheets (Orders, Products, Order_Items), buat akun gratis yang dibutuhkan, siapkan `manifest.json` & ikon aplikasi | 1 hari |
| **Fase 1 — MVP + PWA dasar** | Form input order + Apps Script Web App + dashboard ringkas + filter status + service worker (caching & "Add to Home Screen") | 3–5 hari |
| **Fase 2 — Penyempurnaan** | Rekap otomatis, kelola produk dari UI, link WA otomatis, perbaikan tampilan offline (halaman "tidak ada koneksi") | 3–5 hari |
| **Fase 3 — Upgrade (opsional)** | Migrasi ke Supabase/Firebase + PWA offline-first penuh (input tetap jalan tanpa sinyal) jika volume order meningkat signifikan | Sesuai kebutuhan |

*Estimasi untuk pengerjaan bertahap di waktu senggang, bukan full-time.

---

## 9. Opsi Hosting & Biaya (Semua Rp 0)

| Kebutuhan | Layanan Gratis |
|---|---|
| Backend + DB (Opsi A) | Google Sheets + Google Apps Script |
| Hosting Web App (Opsi B) | Vercel / Netlify / GitHub Pages |
| Database (Opsi B) | Supabase Free Tier / Firebase Spark Plan |
| Notifikasi | Link `wa.me` (tanpa API berbayar) |
| Domain | Subdomain bawaan gratis (mis. `.vercel.app`, `.netlify.app`), tidak wajib beli domain custom |

---

## 10. Risiko & Mitigasi

| Risiko | Mitigasi |
|---|---|
| Data hilang/rusak | Google Sheets otomatis punya version history; jadwalkan backup manual berkala (download .xlsx) |
| Admin lupa update status | Tambahkan reminder visual di dashboard untuk order yang sudah lewat tanggal ambil tapi belum "Selesai" |
| Free-tier ada batas kuota | Untuk skala rumahan, batas free-tier (Google/Supabase/Firebase) jauh di atas kebutuhan; pantau saja jika usaha berkembang pesat |
| Kesulitan teknis saat setup awal | Mulai dari Opsi A (Google Sheets + Apps Script) yang paling minim kendala teknis |

---

## 11. Rekomendasi Langkah Selanjutnya

1. Konfirmasi apakah Opsi A (Google Sheets, cepat & paling sederhana) sudah cukup, atau langsung mau ke Opsi B (web app custom, tampilan lebih rapi).
2. Setelah dipilih, saya bisa langsung bantu buatkan **prototipe fungsional** (mis. dashboard + form input order) sebagai artifact yang bisa langsung dicoba.
3. Uji coba dengan data order asli selama 1–2 minggu, lalu evaluasi apakah perlu lanjut ke Fase 2/3.

---

*Dokumen ini adalah dokumen hidup (living document) — dapat diperbarui seiring perkembangan kebutuhan usaha.*
