# Catatan Implementasi SIAKAD UNTAG (Design to Code)

Cara menjalankan: buka `index.html` di browser. Akun demo: **1462400100 / untag123**.

## Struktur berkas

| Berkas | Isi |
|---|---|
| `css/tokens.css` | Design token: warna, tipografi, spasi, radius, elevasi |
| `css/style.css` | Komponen dan layout, ditulis mobile first (`min-width`) |
| `js/data.js` | Data contoh (bukan data asli) |
| `js/app.js` | Komponen bersama: navigasi, dialog, notifikasi, 4 keadaan data |
| `index.html` | S01 Masuk |
| `beranda.html` | S02 Beranda |
| `akun.html` | S10 Biodata dan Akun |
| `krs.html` + `js/krs.js` | S03 Pengisian KRS |
| `krs-detail.html` + `js/krs-detail.js` | S04 Detail Mata Kuliah dan Kelas |
| `krs-status.html` + `js/krs-status.js` | S05 Status KRS dan Perwalian |
| `js/krs-data.js` | Data contoh mata kuliah dan kelas semester Genap 2026/2027 |
| `js/krs-store.js` | Satu sumber data KRS dan aturannya (bentrok, kuota, batas SKS, prasyarat) |
| `jadwal.html` + `js/jadwal.js` | S06 Jadwal Kuliah (harian / pekanan) |
| `presensi.html` + `js/presensi.js` | S07 Presensi (persentase per MK, riwayat per pertemuan) |
| `js/akademik.js` | Perhitungan bersama jadwal dan kehadiran (dipakai Beranda, Jadwal, Presensi) |
| `khs.html` + `js/khs.js` | S08 Kartu Hasil Studi |
| `js/nilai-data.js` | Data nilai contoh, skala nilai, perhitungan IPS dan IPK |
| `tagihan.html` + `js/tagihan.js` | S09 Tagihan Keuangan |
| `js/tagihan-store.js` | Data tagihan contoh dan status pembayaran |
| `halaman.html` | Halaman sementara untuk S12 Kuesioner (opsional, belum dibangun) |

## Breakpoint (mengikuti ukuran di tugas ETS)

| Lebar | Navigasi | Susunan Beranda |
|---|---|---|
| < 600px (ponsel) | Bar bawah, 5 tujuan | 1 kolom ringkas: ringkasan, 3 pintasan, jadwal (jam, ruang, kehadiran), total tagihan |
| 600 sampai 839px (tablet) | Navigation rail di kiri | 2 kolom, detail dosen, SKS, rincian tagihan, dan pengumuman mulai tampil |
| >= 840px (desktop) | Sidebar: Menu utama + Layanan lain | Pintasan disembunyikan (sudah ada di sidebar), jadwal jadi area utama |

Pola navigasi mengikuti rujukan pertemuan 6 (Android: Build adaptive navigation, window size classes;
Apple HIG: Tab bars): bar bawah di layar kecil, rail di layar sedang, sidebar di layar lebar.
Navigasi bawah dipilih daripada menu garis tiga (hamburger) karena 5 tujuan utama muat dan langsung terlihat.

Pintasan Beranda hanya berisi layanan yang tidak ada di navigasi utama (Presensi, Tagihan, Kuesioner),
supaya tidak dobel dengan bar bawah.

Konten dibatasi `max-width: 1180px` supaya tidak terlalu lebar di monitor besar.

## Demo empat keadaan data (Beranda)

Tambahkan parameter di URL:

- `beranda.html`: terisi (normal)
- `beranda.html?keadaan=memuat`: skeleton memuat
- `beranda.html?keadaan=kosong`: tidak ada jadwal / tidak ada tagihan
- `beranda.html?keadaan=galat`: gagal dimuat, ada tombol "Coba lagi"

## Alur A: KRS (S01 > S02 > S03 > S04 > S03 > S05)

1. Masuk, lalu buka menu **KRS**.
2. Pilih mata kuliah, lalu **Ambil kelas** di halaman detail. Setiap aksi Ambil / Lepas memunculkan snackbar dengan tombol **Urungkan**.
3. Kelas yang tidak bisa diambil tidak memakai tombol nonaktif, tetapi diganti alasan yang jelas:
   prasyarat belum lulus (ikon gembok), kelas penuh, jadwal bentrok, atau SKS melebihi batas.
4. Kembali ke daftar, tekan **Ajukan KRS**, konfirmasi di dialog.
5. Halaman Status menampilkan langkah perwalian. Di panel **Simulasi dosen wali (khusus demo)**,
   pilih Setujui atau Minta perbaikan. Setelah disetujui, tombol **Cetak KRS** tersedia.
6. Status KRS juga tampil di Beranda (kartu ringkasan).

Data KRS tersimpan di sessionStorage, jadi hilang saat Keluar atau saat tab ditutup.
Untuk mengulang demo tanpa keluar, tekan **Ulangi demo dari awal** di panel simulasi halaman Status KRS.
Contoh skenario bentrok: ambil Pemrograman Mobile kelas A (Senin 07.30), lalu buka Keamanan Informasi:
kelas A (Senin 08.00) akan ditandai bentrok.

Keadaan halaman KRS: `krs.html?keadaan=memuat`, `?keadaan=kosong` (periode belum dibuka), `?keadaan=galat`.

## Alur B: Jadwal dan Presensi (S02 > S06 > S07)

1. Di Beranda, tekan **Lihat semua** pada Jadwal Hari Ini (atau menu **Jadwal**).
2. Jadwal punya dua tampilan: **Harian** (tab Senin-Jumat, bawaan di ponsel) dan **Pekanan**
   (bawaan di desktop: 5 kolom berdampingan; di ponsel bertumpuk per hari).
3. Setiap kelas menampilkan persentase hadir. Tekan untuk membuka **Presensi** mata kuliah itu.
4. Presensi: ponsel menampilkan daftar dulu, lalu riwayat setelah dipilih.
   Desktop menampilkan daftar di kiri dan riwayat di kanan (master-detail).

Presensi tidak memakai scan QR. Halaman ini untuk **memeriksa** kehadiran, sesuai isi S07 di ETS.
Syarat UAS minimal 75% (contoh) dari 14 pertemuan, jadi batas tidak hadir 3 kali.
Contoh mata kuliah yang mendekati batas: Jaringan Komputer (75%) dan Basis Data Lanjut (85%).

Keterhubungan dengan KRS: pilih semester **Genap 2026/2027** di halaman Jadwal.
Jadwal Genap kosong selama KRS belum disetujui, dan langsung terisi setelah disetujui di halaman Status KRS.

Keadaan: `jadwal.html?keadaan=memuat|galat|kosong`, `presensi.html?keadaan=memuat|galat|kosong`.

## Alur C: Nilai dan Tagihan (S02 > S08 > S02 > S09)

1. Di Beranda, tekan angka **IPK** (atau menu **Nilai**) untuk membuka KHS.
2. KHS otomatis membuka semester terakhir yang sudah ada nilainya (Semester 4).
   Pilih semester lain lewat menu pilihan. Semester 5 (berjalan) menampilkan keadaan kosong
   "Nilai semester ini belum keluar".
3. KHS menampilkan IPS, perbandingan dengan semester sebelumnya, IPK s.d. semester itu,
   grafik perkembangan IPS, dan tombol **Cetak KHS**.
4. Kembali ke Beranda, tekan **Lihat detail tagihan** (atau pintasan Tagihan).
5. Tagihan dikelompokkan: Belum lunas, Lunas, Semua. Contoh tagihan lewat jatuh tempo: Asuransi Mahasiswa.
6. **Bayar** membuka nomor virtual account (bisa disalin) dan panel
   **Simulasi pembayaran (khusus demo)**. Setelah ditandai lunas, ada snackbar **Urungkan**,
   dan total di Beranda ikut berkurang.

IPK (3,76) dan SKS lulus (78) di Beranda dan Akun dihitung dari data KHS, jadi selalu sama.
Skala nilai (A = 85 ke atas, dan seterusnya) adalah contoh dan bisa disesuaikan di `js/nilai-data.js`.

Keadaan: `khs.html?keadaan=memuat|galat`, `tagihan.html?keadaan=memuat|galat|kosong`.

## Catatan perubahan dari desain Figma (changelog)

| Bagian | Perubahan | Alasan |
|---|---|---|
| Navigasi | Bawah: Beranda, Presensi (QR), Akun -> Beranda, KRS, Jadwal, Nilai, Akun | Mengikuti navigasi utama SIAKAD di ETS (5 tujuan) |
| Presensi | Tombol scan QR dihapus. Kehadiran (%) ditampilkan per mata kuliah | S07 berisi persentase hadir dan riwayat; scan QR tidak masuk akal di laptop |
| Tombol Masuk | Teks putih -> teks gelap di atas kuning | Putih di atas #F6A821 hanya 1,99:1 (gagal). Teks gelap 8,54:1 (lulus) |
| Teks isi | 14px -> 16px | Syarat design system: teks isi 16 |
| Teks sekunder | #71717A -> #52525B | #71717A di atas latar abu-abu hanya 4,32:1 (gagal) |
| Beranda | Ditambah tagihan per jenis, pengumuman, status kelas (berlangsung/selesai) | Isi wajib S02: IPK, status KRS, jadwal, tagihan, pintasan |
| Biodata | Ditambah ubah foto dan ganti kata sandi dengan validasi | Isi wajib S10 |
| Keluar | Ditambah dialog konfirmasi, tombol berupa tombol tersier | Tangga gesekan aksi destruktif (pertemuan 6) |
| Beranda ponsel | Dosen, SKS, rincian tagihan, dan pengumuman disaring | Ponsel menampilkan info inti dulu; pengumuman tetap ada di lonceng notifikasi |
| Pintasan | 6 pintasan -> 3, disembunyikan di desktop | Tidak dobel dengan navigasi utama; di desktop pindah ke sidebar |
| Pesan singkat | Muncul di bawah layar (snackbar) | Definisi snackbar di pertemuan 6 |

## Audit kontras (WCAG 2.2: teks biasa minimal 4,5:1)

| Teks | Latar | Rasio | Hasil |
|---|---|---|---|
| Putih | Merah utama #A81B20 | 7,39:1 | Lulus |
| Putih | Merah tua #8B1418 (sidebar) | 9,50:1 | Lulus |
| Merah #A81B20 | Putih | 7,39:1 | Lulus |
| Gelap #1C1C1E | Kuning #F6A821 (tombol Masuk) | 8,54:1 | Lulus |
| Abu #52525B | Putih | 7,73:1 | Lulus |
| Abu #71717A (placeholder) | Putih | 4,83:1 | Lulus |
| Hijau #15803D | Hijau muda #DCFCE7 | 4,57:1 | Lulus |
| Merah #A81B20 | Merah muda #FDECEC | 6,47:1 | Lulus |
| Oranye #B45309 | Kuning muda #FEF3C7 | 4,51:1 | Lulus |
| Biru #1D4ED8 | Biru muda #DBEAFE | 5,49:1 | Lulus |
| Putih | Kuning #F6A821 (desain awal) | 1,99:1 | Gagal, sudah diperbaiki |
| Abu #71717A | Abu muda #F2F2F4 (desain awal) | 4,32:1 | Gagal, sudah diperbaiki |

## Aksesibilitas yang sudah diterapkan

- Elemen HTML yang tepat: `<button>`, `<a>`, `<nav>`, `<dialog>`, `<dl>`, label di atas input
- Tanda fokus terlihat saat ditekan Tab, ada tautan "Lewati ke konten"
- Area sentuh minimal 44px
- Galat formulir dihubungkan ke input (`aria-describedby`, `aria-invalid`)
- Zoom tidak dimatikan, animasi dimatikan bila pengguna memilih "reduce motion"
