# herky. · Hasil revisi dan pemeriksaan Chrome

22 Desember 2026 · [Rencana awal](2026-12-21-herky-revisi-swarm.md) · [Tes regresi](../../../tests/portfolio)

**80 dari 80 tes lulus** pada build produksi lokal. ESLint, TypeScript tanpa emit, `git diff --check` dan build Next.js berhasil. Build menghasilkan 40 halaman statis. Uji otomatis memakai Google Chrome melalui Playwright. Pemeriksaan manual memakai profil Chrome desktop. Belum ada deploy publik.

## Bandingkan geraknya

| Rekaman lokal | Yang perlu dilihat |
|---|---|
| [Home sebelum dan sesudah](/Users/rizkyherly/.codex/visualizations/2026/12/21/01a2975a-c93b-7f22-9700-e8f66a3bbed3/verifikasi-herky/home.mp4) | Perhatikan perpindahan angka ke nama, titik awal drag dan jejak warna saat huruf ditarik. |
| [Record sebelum dan sesudah](/Users/rizkyherly/.codex/visualizations/2026/12/21/01a2975a-c93b-7f22-9700-e8f66a3bbed3/verifikasi-herky/record.mp4) | Ikuti perpindahan dari rak ke buku kedua, lompat ke bagian tengah lalu tutup artikel. |
| [Cuplikan 0,5×](/Users/rizkyherly/.codex/visualizations/2026/12/21/01a2975a-c93b-7f22-9700-e8f66a3bbed3/verifikasi-herky/slow.mp4) | Periksa pertemuan tirai, nama, sampul dan kertas. |
| [Hobby](/Users/rizkyherly/.codex/visualizations/2026/12/21/01a2975a-c93b-7f22-9700-e8f66a3bbed3/verifikasi-herky/hobby.mp4) | Perhatikan meja di belakang kipas, posisi foto saat diperbesar dan arah kembali saat ditutup. |

Dua perbandingan memakai viewport 1512 × 805 yang sama. Kiri menampilkan versi awal dan kanan menampilkan revisi. Rekaman dan pengukuran waktu berjalan terpisah.

## 13 temuan

Seluruh baris lulus pada skenario yang diuji. Nomor mengikuti audit awal.

| ID | Hasil pemeriksaan |
|---|---|
| 01 | Lima langkah The Path berubah dari opasitas 0,35 ke 1 pada lebar 320, 390 dan 899 px. Semuanya juga terbaca di 900 px. |
| 02 | Angka FPS dan informasi alat pengembangan hilang dari tampilan publik. |
| 03 | Target tekan daftar isi minimal 44 px pada lima lebar, termasuk 1060 dan 1061 px. |
| 04 | Tiga titik pada setiap sampul memilih buku yang benar. Semua 21 titik lulus. |
| 05 | Hero langsung mencapai keadaan akhir saat pengurangan gerak aktif, termasuk saat preferensi diubah di halaman. |
| 06 | Uji mengukur pusat terhadap viewport dan memeriksa ⌘K, Ctrl+K serta klik. Fokus kembali ke pemicu dan panah tidak menggeser konten di belakang. |
| 07 | Pada dua pembukaan, lompatan vertikal angka turun dari 661 px menjadi 0. Tidak ada penggambaran tirai dua kali dalam frame yang sama. |
| 08 | Perubahan sudut terbesar per langkah saat drag perlahan berkurang dari 50,34° ke 3,28°. |
| 09 | Rak dan kertas bergerak bersambung. Tutup dari awal, tengah, akhir, klik ganda, Escape dan Back mengembalikan buku aktif. |
| 10 | Petunjuk drag muncul saat nama siap di kedua pembukaan. Gulir awal, perubahan ukuran dan drag diuji. |
| 11 | Pengukuran nama memakai area tinta yang digambar. Lebar menyesuaikan viewport tanpa membuat halaman melebar. |
| 12 | Tinta nama memenuhi 88% lebar desktop 1512 px dan sekitar 82–83% di 320 dan 390 px. |
| 13 | Selisih vertikal pusat sampul turun dari 44 px menjadi kurang dari 0,1 px. Kertas berada di tengah secara horizontal. |

## Bagian yang berubah

- **Home** memakai tekstur halus di kedua tema, kursor pendamping dan delapan foto kegiatan setelah The Path. Footer menampilkan tangan dari karakter kode, email yang dapat disalin dan nama bergaris tepi. Klik langsung dan Enter pada tombol kembali ke atas membawa scroll ke nol dan fokus ke konten utama.
- **Record** memiliki tujuh buku dan enam desain logo. Dua buku EISD berbagi simbol. Satu renderer Three.js melayani buku aktif. Buku lain memakai gambar diam. Home tidak mengambil renderer atau model rak. SRE memakai monogram di atas sampul hijau muda agar terbaca. Lima buku memuat total 16 foto kegiatan. CCI dan Produktifkuy tanpa galeri.
- **About** memuat kartu pos, aktivitas dan vinil sebagai objek lokal. Surat, pengalaman dan pencapaian dibuka dari kartu pos. Aktivitas memakai riwayat kegiatan. Vinil menampilkan pilihan reel MotionLab milik Rizky dan tautan ke karya. Blok stack di bawahnya identik dengan versi awal pada sampel EN dan ID, termasuk judul, 17 entri, ikon, ukuran, urutan dan tautan Record.
- **Hobby** memakai `/about/hobby` dan `/id/about/hobby`. Tujuh foto bisa dipilih dan diperbesar. Meja tetap terlihat. Tautan langsung, muat ulang, ganti bahasa, Back, Forward dan Escape diuji.
- **Work dan MotionLab** mencakup List, Wheel, Grid, empat detail proyek, Cinema dan pemulihan fokus ke tombol asal sesudah pindah reel atau menutup layar. Pesan konsol berbentuk Object saat muat ulang Home terlacak ke konteks ekstensi Chrome. Sesi bersih tidak melaporkan error aplikasi.

## Performa dan batas pengujian

Median lima kali membuka EISD Practicum pada masing-masing kondisi cache di server lokal. Frame terlama adalah nilai terlama tiap percobaan yang kemudian diambil mediannya.

| Ukuran | Awal | Revisi |
|---|---:|---:|
| Frame terlama, cache kosong | 115,9 ms | 47,1 ms |
| Frame terlama, cache hangat | 104,3 ms | 38,4 ms |
| Kertas mulai terlihat, cache kosong | 477,7 ms | 366,8 ms |
| Tombol tutup bisa digunakan, cache kosong | 961,3 ms | 929,5 ms |
| Transfer setelah klik, cache kosong | 26,5 KB | 269,5 KB |
| Transfer setelah klik, cache hangat | 9,8 KB | 1,5 KB |

- Satu frame mencapai 53,6 ms saat cache kosong. Chrome mencatat 26 ms untuk menghitung ulang gaya dan tata letak pada tugas tersebut. Gerak belum konsisten 60 fps. Setelah sepuluh siklus rak, jumlah node tetap 519 dan listener tetap 457. Heap naik dari 8,74 ke 10,33 MB. Sampel ini belum cukup untuk menentukan ada kebocoran memori.
- Kenaikan transfer awal EISD mencakup tiga foto baru. Pembaca tetap bisa ditutup saat gambar tertunda atau rusak. Pada Hobby, tiga gambar kecil di meja memerlukan 133 KB, empat sisanya 218 KB lagi. Foto cermin 1600 px menambah 900 KB hanya saat diperbesar.
- Ukuran ponsel, sentuhan dan reflow setara zoom 200% diuji melalui emulasi. Perangkat fisik, 120 Hz, kinerja jaringan publik dan tab latar belum divalidasi. Perbandingan performa mencakup versi awal dan hasil akhir. Dampak foto dan Three.js tidak diukur dalam empat build terpisah.

[Bukti lokal](/Users/rizkyherly/.codex/visualizations/2026/12/21/01a2975a-c93b-7f22-9700-e8f66a3bbed3/verifikasi-herky/bukti) mencakup [70 tes umum](/Users/rizkyherly/.codex/visualizations/2026/12/21/01a2975a-c93b-7f22-9700-e8f66a3bbed3/verifikasi-herky/bukti/all.log), [5 tes transisi](/Users/rizkyherly/.codex/visualizations/2026/12/21/01a2975a-c93b-7f22-9700-e8f66a3bbed3/verifikasi-herky/bukti/transition.log), [5 tes performa](/Users/rizkyherly/.codex/visualizations/2026/12/21/01a2975a-c93b-7f22-9700-e8f66a3bbed3/verifikasi-herky/bukti/performance.log), [rincian EISD](/Users/rizkyherly/.codex/visualizations/2026/12/21/01a2975a-c93b-7f22-9700-e8f66a3bbed3/verifikasi-herky/bukti/eisd.json) dan [transfer foto Hobby](/Users/rizkyherly/.codex/visualizations/2026/12/21/01a2975a-c93b-7f22-9700-e8f66a3bbed3/verifikasi-herky/bukti/hobby-transfer.json). Tiga proses pengambilan video berhasil dan dihitung terpisah dari 80 tes.
