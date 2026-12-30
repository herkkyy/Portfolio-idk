# herky. · Rencana implementasi revisi portofolio

> **Untuk tim pelaksana** · Rencana ini disusun pada 21 Desember 2026. Semua kotak masih terbuka. Belum ada izin implementasi. Saat tahap pelaksanaan diminta, jalankan per tugas dengan *subagent-driven-development* untuk jalur paralel atau *executing-plans* untuk jalur tunggal.

**Tujuan**  
Pengunjung mengenali `herky.` sejak layar pertama, melihat dokumentasi asli sesudah The Path, lalu bisa memilih, membaca, dan mengembalikan satu buku tanpa kehilangan konteks. Di About, pengunjung dapat membaca surat Rizky, memeriksa pengalaman dan pencapaian, lalu membuka album hobi tanpa kehilangan meja di belakangnya.

**Arsitektur**  
Pertahankan rute EN/ID dan komponen yang sudah bekerja. Pisahkan kendali waktu navigasi, koreografi per bagian, dan pemuatan media. Home dan Record berbagi katalog dokumentasi. Hobby memakai koleksi pribadi terpisah. Satu renderer Three.js khusus rak menampilkan logo aktif. Layout About menampung tiga objek lokal dan satu rute anak yang diusulkan untuk Hobby.

**Teknologi**  
Next.js 16.4.6, React, TypeScript, GSAP/ScrollTrigger, Lenis, OGL, Radix dan cmdk sudah ada. Three.js diusulkan khusus untuk emblem 3D. Rencana ini tidak memasang paket, mengubah aplikasi, atau memproses ulang aset sumber.

**Acuan**  
[Audit 001](/Users/rizkyherly/.codex/visualizations/2026/12/21/01a2975a-c93b-7f22-9700-e8f66a3bbed3/anti-slop/audit-001-2026-12-21.md) menyimpan bukti pengukuran awal. [DESIGN.md](../../../DESIGN.md) dan [keputusan v8](../../../.superpowers/sdd/2026-12-14-v8-sb-carter-forensic-revision/progress.md) memuat arah sebelumnya. Permintaan terbaru mengubah meja About, galeri hobi, dokumentasi, latar dan aturan logo. Angka bertanda **target uji** adalah usulan awal untuk herky. Pengukuran referensi dan hasil pengujian dipisahkan dari angka usulan.

## Ringkasan untuk peninjauan

**Bukti pertama yang diminta dari swarm** adalah dua rekaman berdampingan pada ukuran layar sama. Perlihatkan pembukaan sampai Hero diam, kemudian pemilihan buku sampai kembali dari tengah artikel. Lihat lintasan objek di antara dua keadaan. Dua screenshot akhir saja tidak cukup.

| Yang dinilai | Sasaran | Detail |
|---|---|---|
| 13 temuan lama | 6 P0, 5 P1, 2 P2. Setiap ID punya pemilik dan uji | [Urutan prioritas](#1-urutan-kerja-untuk-13-temuan) dan [pembagian berkas](#2-pembagian-swarm-dan-kepemilikan-berkas) |
| Latar | Butiran tetap terlihat saat diam di dua tema. Efek pointer tetap terpisah | [Pembukaan dan tekstur](#3-pembukaan-navigasi-dan-latar) |
| Home | Nama dominan dan gerak kedua kursor selaras. Delapan foto pilihan mendekat sesudah The Path | [Urutan dan acuan video](#4-home-dan-galeri-dokumentasi) |
| Record | Hanya logo pada muka tujuh buku. Enam desain 3D, termasuk logo huruf. Lima buku berisi dokumentasi kegiatan | [Peta aset dan Three.js](#5-record-threejs-dan-dokumentasi) |
| About | Tiga objek dan semua panel di dalamnya tetap di About. Blok stack, tombol Record dan 17 entri tetap utuh | [Meja About dan footer](#6-about-dan-akhir-halaman) |
| Hobby | Tumpukan foto di meja membuka tujuh foto berbentuk kipas. Latar About tetap tampak saat dibuka lewat tautan | [Rute dan gerak Hobby](#b4-galeri-hobby) |
| Mutu | Buktikan fungsi, visual dan biaya render pada setiap gelombang | [Pemeriksaan akhir](#7-kapan-satu-bagian-dianggap-selesai) |

**Keputusan Rizky** · Revisi profil berlaku di `/about` dan `/id/about`. Kartu pos, aktivitas dan vinil membuka detail lokal tanpa URL baru. Pertahankan seluruh bagian Verified stack & production tools beserta tombol Record. Pakai data dan media milik Rizky. Di Record tampilkan simbol 3D saja bila tersedia, atau logo huruf 3D bila huruf itu sendiri adalah identitasnya. Hilangkan semua tulisan pendamping. Foto kegiatan CCI dan Produktifkuy sengaja kosong.

**Rekomendasi untuk Hobby** · Hanya album yang memperoleh alamat baru, yaitu `/about/hobby` dan `/id/about/hobby`. Pemicunya berupa cetakan foto kecil yang menyembul di meja. Gerak kipas mengikuti rekaman 11.08.30 PM. [B4](#b4-galeri-hobby) merinci alasan, gestur, dan perilaku saat tautan dibuka langsung.

## Batas lingkup bersama

- S&B mengarahkan skala tulisan, cara kursor membuat perubahan, ritme bagian Home dan pembukaan footer. Carter mengarahkan ruang baca, kesinambungan buku, navigasi dan meja About. Rekaman 9.16.57 PM menjadi acuan tekstur dan material logo, 10.23.27 PM untuk gerak foto Home, dan 11.08.30 PM untuk kipas foto Hobby.
- Jaga `herky.` huruf kecil, tema awal Dark Charcoal, pilihan Warm Paper, EN/ID, pointer sistem, URL langsung, akses papan ketik, scroll sentuh, tombol jeda dan pengurangan gerak.
- Pertahankan Work dengan mode wheel/list/grid, MotionLab yang memutar video sesuai sorotan atau pilihan, Cinema, bukti proyek, tujuh buku dan empat belas halaman baca. Peran tim ObatIn, Midtrans prototipe, Flutter kolaborasi dan CareerCode.id sebagai pitch tetap jelas.
- Jangan hapus efek lain untuk mengimbangi biaya fitur baru. Tangani biaya di sumbernya, misalnya jadwal pemuatan, ukuran gambar sesuai layar, penghentian render saat diam, atau alokasi memori ganda.
- Sebelum implementasi, baca panduan lokal Next.js di `node_modules/next/dist/docs/` untuk fitur yang disentuh. Catat kondisi kerja yang mencakup perubahan terlacak dan berkas baru. Jangan menimpa atau mengembalikan perubahan pengguna. Sumber mentah tetap di `Visual & Document Assets/`.
- Screenshot dan isi situs referensi memberi contoh perilaku. Identitas, foto, kontak, fakta, statistik dan keterangan yang tampil harus berasal dari Rizky.

## Lima kondisi yang paling perlu diuji

1. Pengunjung menggulir atau memilih rute lain saat angka 100 dan dua kursor masih bergerak. Tidak ada gerakan kedua yang muncul terlambat.
2. Pengunjung berhenti di batas antar buku, membalik arah, lalu mengklik sisi sampul. Buku yang terlihat itulah yang terpilih.
3. Pengunjung menutup artikel panjang dari bagian dokumentasi, menekan Back, atau datang lewat tautan langsung. Tidak ada lembar terpotong atau riwayat yang berputar.
4. Foto belum selesai dimuat saat orang menggulir cepat ke bawah lalu kembali ke atas. Teks tidak berpindah posisi dan bagian berikutnya tetap dapat dijangkau.
5. Pengunjung berpindah dari meja ke kartu dan surat, lalu menutup satu lapisan setiap kali. Hobby juga diuji dengan Back, Forward, reload dan ganti bahasa. Hanya lapisan teratas menerima input. Fokus kembali ke pemicu dan halaman di belakang tidak meloncat.

## 1. Urutan kerja untuk 13 temuan

Nomor asli audit dipertahankan. P0 menangani hambatan penggunaan dan kesalahan pengukuran. P1 menghilangkan putusnya gerak. P2 menyelaraskan komposisi. P2 tetap bagian wajib dari hasil akhir. Urutan di dalam tabel menunjukkan prioritas integrasi. Tugas pada jalur berbeda dapat berjalan bersamaan setelah dependensinya terpenuhi.

| Urut | ID audit | Prioritas | Pemilik | Perubahan | Syarat lulus |
|---|---|---|---|---|---|
| 1 | 06 | P0 | D | Ubah cara QA mengukur pusat, pintasan dan frame selama transisi | Pengujian awal menangkap selisih +44 px serta jalur ⌘K yang berbeda dari klik |
| 2 | 01 | P0 | B | Pulihkan lima langkah Process yang berhenti pada opacity 0,35 di ponsel | Kelimanya terbaca, termasuk di 899 dan 900 px, serta saat animasi tidak berjalan |
| 3 | 04 | P0 | C | Selaraskan area pilih dengan sampul tampak, termasuk tetangga | Klik tiga titik yang tampak per buku berhasil. Drag dan lepas tidak membuka buku tanpa sengaja |
| 4 | 05 | P0 | B | Langsung berikan keadaan akhir Hero untuk pengurangan gerak | Tidak ada bingkai membangun, penggaris atau petunjuk tersisa saat muat, reload, dan ganti preferensi |
| 5 | 03 | P0 | C | Perbesar target daftar isi dari 38–41 px | Area tekan minimal 44 × 44 px, judul dua baris tidak bertumpuk |
| 6 | 02 | P0 | A | Hilangkan FPS publik beserta penghitung yang tidak terpakai | Tidak ada nilai 60 bawaan, lompatan tinggi header atau spasi kosong pengganti |
| 7 | 07 | P1 | A | Satukan pengendali posisi angka dari naik sampai keluar | Dua tab baru dan muat ulang tanpa lompatan y 24 → 685 px saat 100 masih tampak |
| 8 | 08 | P1 | C | Haluskan sudut, jarak dan skala melintasi pusat | Tidak ada loncatan 36–52° pada drag lambat maupun balik arah |
| 9 | 09 | P1 | C + A | Tumpangtindihkan gerak rak dan kertas, perbaiki penutupan serta riwayat | Dari atas, tengah dan akhir, isi tampak tidak terpotong. Kembali ke buku dan fokus yang sama |
| 10 | 10 | P1 | B + A | Satukan waktu gerak tulisan, ujung kursor, pegangan dan garis | Satu pembukaan per kunjungan, petunjuk baru muncul setelah interaksi siap |
| 11 | 11 | P1 | B | Ukur jarak dan ukuran huruf dari objek yang digambar | Hilangkan 88 px dan Desktop 1440 statis. Angka mengikuti resize atau tidak ditampilkan |
| 12 | 12 | P2 | B + A | Besarkan tinta nama dan rapikan informasi Home | Nama dominan, satu kalimat, navigasi dan akses utilitas terbaca. Tidak ada kolofon framework |
| 13 | 13 | P2 | C | Pusatkan buku dan kertas terhadap layar | Target uji selisih pusat maksimum 4 px saat diam, tanpa menyenggol header atau daftar isi |

**Dua pemeriksaan tambahan di luar nomor audit.** Sejak gelombang pertama, ukur jeda EISD yang pernah menghasilkan frame 1.717 dan 1.864 ms, lalu 189 dan 118 ms. Periksa juga tiga tautan prinsip kerja dalam `src/data/site.ts` yang sudah memakai `/id` sebelum diprefiks lagi di `KineticSplitBand.tsx`. Uji bahwa tujuan akhirnya `/id/work/careercode`, `/id/work/warehouse-track` dan `/id/motionlab`, masing-masing dengan satu prefiks.

## 2. Pembagian swarm dan kepemilikan berkas

Empat peran aktif, termasuk satu integrator. Pekerjaan desain dibagi menurut bagian situs. Satu pemeriksa independen menguji hasil sejak awal.

| Peran | Tanggung jawab dan berkas yang boleh ditulis saat pelaksanaan | Hasil yang diserahkan |
|---|---|---|
| **A · Integrator** | `src/engine/`, `src/app/globals.css`, `src/components/ClientOverlays.tsx`, `Header.tsx`, `AssistantCursors.tsx`, `CommandPalette.tsx`, `PaperVeil.tsx`, `PaperRippleCanvas.tsx`, `StickyFooter.tsx`, `CodeHandsCanvas.tsx`, `FluidWordmark.tsx`, `LogoOdometer.tsx`, rute di `src/app/about/` dan `src/app/id/about/`, `src/app/sitemap.ts`, `src/data/localePath.ts`, kamus `src/data/site.ts`, `types.ts`, dependensi dan lockfile | Navigasi, layout About dan riwayat Hobby, tekstur, waktu gerak, bantuan kursor, footer, integrasi akhir dan pengawasan performa |
| **B · Home dan About** | `src/components/home/`, `src/components/about/`, `src/components/views/AboutView.tsx` dan gaya khusus bagian ini | Hero, Manifest, Selected Work, Process, galeri, outro, meja About, isi kontrol, panel, kipas Hobby dan tampilan foto. Lindungi blok stack dan tombol Record |
| **C · Record dan aset** | `src/components/record/`, `src/components/views/DossierPostView.tsx`, `src/data/dossiers.ts`, katalog `src/data/documentation.ts` dan `src/data/hobby.ts` yang diusulkan, model beserta turunan media terpilih di `public/media/` | Rak stabil, buka dan tutup artikel, tujuh penempatan logo, dokumentasi EN/ID dan tujuh foto hobi ringan untuk B |
| **D · Verifikasi independen** | Skenario Playwright dan catatan perbandingan di `tests/portfolio/`. Tidak mengubah kode yang sedang diuji | Reproduksi awal, bukti sesudah revisi, rekaman gerak, pengukuran dan daftar regresi per ID termasuk pengujian fokus, tautan langsung dan latar Hobby |

**Aturan kerja paralel.** Hanya A mengubah berkas bersama. B dan C mengirim kebutuhan gaya, teks dan event ke A atau menggunakan modul gaya lokal. C memberikan daftar ID foto dan rasio kepada B sebelum galeri ditata. A memberikan ukuran bidang tulisan kepada B dan status navigasi kepada C. D menguji hasil gabungan yang memuat perubahan awal pengguna. Jangan memulai dari salinan Git yang kehilangan aset belum terlacak. Setiap paket ditinjau terpisah dan bisa dibatalkan tanpa mengembalikan pekerjaan paket lain.

| Gelombang | A | B | C | D | Kapan lanjut |
|---|---|---|---|---|---|
| 0 · Sebelum revisi | Catat kondisi kerja, tetapkan pemilik event dan tema | Rekam komposisi dan urutan Home | Verifikasi aset, rasio dan peta slug | Reproduksi ID 06 dan profil EISD | Rekaman awal, daftar aset dan titik ukur disepakati |
| 1 · Akses dan stabilitas | 02, 07, tautan ID, navigasi | 01, 05 | 03, 04, 08 | Periksa perbaikan, input cepat dan sentuh | Rak stabil dan pembukaan tidak meloncat |
| 2 · Dua alur utama | Tekstur, kursor, wordmark, koordinasi rute | 10, 11, 12 dan bagian Home sebelum galeri | 09, 13 serta struktur dokumentasi | Bandingkan rekaman Home dan Record dengan acuan | Kedua alur lolos sebelum menambah beban Three.js |
| 3a · Media dan meja | Muat Three.js hanya di rak. Siapkan layout About dan footer | Galeri Home dan tiga objek About beserta kontrol | Foto pada lima buku dan prototipe EISD serta SRE. Serahkan urutan dan rasio foto Hobby ke B | Uji meja sebelum penambahan Hobby dan bandingkan dua jenis logo | Tiga objek berfungsi tanpa pergantian rute. Kedua logo lulus pada gambar diam dan saat bergerak |
| 3b · Album dan logo | Rute anak Hobby, bahasa, riwayat, fokus, pengecualian transisi | Tumpukan foto, kipas dan pembesaran dalam panel | Empat logo tersisa, turunan gambar hobi dan pemeriksaan titik fokus | Uji ketujuh sampul, gerak kipas, URL langsung dan biaya media | Tidak ada teks tambahan di muka buku. Latar tetap terlihat dan ketiga objek tetap berfungsi saat album ditutup |
| 4 · Integrasi | Footer, tema, bahasa dan penyelesaian | Koreksi visual Home dan About | Koreksi posisi dan isi Record | Uji silang, laporan tiap temuan dan fitur | Hasil terukur tanpa kehilangan fungsi lama |

## 3. Pembukaan, navigasi, dan latar

### A1 · Rekam dan perbaiki alur yang ada

**Berkas utama** · `src/engine/loader.ts`, `veilTiming.ts`, `transition.ts`, `index.ts`, `next.tsx`, `src/components/PaperVeil.tsx`, `Header.tsx` dan `CommandPalette.tsx`. Verifikasi D melalui `tests/portfolio/navigation.spec.ts`.

- [ ] Rekam tab baru, reload, Home ke Record dari atas dan dari bawah, lalu Back saat tirai bergerak. Simpan posisi angka, saat konten pertama terbaca dan saat pertama bisa menerima input. Tandai hasil sebelum revisi.
- [ ] Berikan posisi vertikal angka kepada satu pengendali dari awal hingga akhir. Hindari perpindahan antara nilai transformasi langsung dan cache GSAP. Setelah 100, posisi terakhir menjadi titik awal keluarnya angka.
- [ ] Gunakan satu tanda pembukaan untuk setiap navigasi. Pilih satu awal yang sah antara `rh:veil-reveal` dan cadangan jika event terlewat. Batalkan timer ketika awal sudah terjadi. `rh:veil-done` hanya menyelesaikan tugas yang tersisa. Ketika rute dibatalkan, singkirkan handler lama dan pulihkan scroll.
- [ ] Uji gerak lokal 1,18 + 1,08 detik terlebih dahulu. Gunakan pusat layar yang sedang terlihat sebagai titik penyusutan. Materi tujuan mulai masuk saat kertas menyingkapnya. Jika masih terburu-buru, bandingkan dengan 1,30 + 1,10 detik milik [Carter](https://carterogunsola.com/writing). Pertahankan versi yang tidak meninggalkan layar kosong. Jangan menambah waktu tunggu buatan pada pembukaan awal sekitar 4,27 detik.
- [ ] Jaga ⌘K dan Ctrl+K langsung menerima karakter pertama. Klik menu boleh memakai gerak pendek 120–160 ms, sorotan baris sekitar 200 ms. Uji panah saat Work atau Record di belakangnya, ketik cepat, pilih hasil, Escape dan fokus kembali. Pastikan tidak ada buku atau roda yang ikut bergerak.
- [ ] A dan B sepakati prioritas input. Dialog teratas menangani Escape, lalu mengembalikan fokus satu tingkat. Perpindahan lokal About ↔ Hobby dijelaskan di [B4](#b4-galeri-hobby). Jangan panggil ulang pembukaan global untuk perubahan ini.
- [ ] Periksa satu pembaruan visual per frame pada tirai, termasuk kombinasi jalur bangun dan loop render. Catat pemanggilan aktual sebelum mengganti mekanismenya. Uji saat tab ditinggalkan dan dibuka kembali.

### A2 · Tekstur yang terlihat saat halaman diam

**Acuan visual** · Rekaman 9.16.57 PM berdurasi 12,09 detik, terutama 00:02–00:09 dan frame 00:05,83. Di bidang gelap sekitar emblem terlihat **butiran acak sangat halus** dengan variasi terang yang lembut. Pada screenshot Carter #2–6 ada pula **pola titik cetak** yang lebih teratur dan serat kertas. Dua skala ini perlu dibedakan dari kisi besar area Manifest.

- [ ] Bandingkan bidang kosong saat pointer diam di Home, Work, MotionLab, Record, artikel, About, panel Hobby, menu dan footer. Periksa kedua tema. `PaperRippleCanvas.tsx` sudah punya grain dan lipatan, tetapi titik halftone yang menonjol bergantung pada interaksi. Footer berada di luar `.paper-clip-box`. Beberapa bagian memiliki latar sendiri.
- [ ] Beri seluruh permukaan latar tekstur dasar statis sejak frame pertama, juga ketika WebGL mati. Gunakan butiran terang tipis pada arang dan butiran tinta tipis pada kertas hangat. Tambahkan pola cetak diagonal lembut pada kertas About dan Record, lebih tenang di bawah paragraf.
- [ ] Pertahankan gelombang pointer OGL sebagai respons lokal. Hindari penumpukan dua lapis grain di permukaan yang sama. Jangan memasang kanvas animasi baru hanya untuk tekstur dasar. Teks, gambar, video, emblem, bidang fokus dan kontrol berada di atas tekstur.
- [ ] **Target uji** · Siapkan dua tingkat intensitas untuk pembanding. Periksa potongan 100% dan tampilan utuh pada DPR 1/2. Saat diam butiran terlihat tanpa pola berulang yang kentara, kedipan, garis moiré atau selubung abu-abu pada foto. Periksa kontras 4,5∶1 pada teks biasa dan 3∶1 pada teks besar, termasuk titik yang paling terang atau gelap.
- [ ] D memeriksa `tests/portfolio/surfaces.spec.ts` dengan tema berubah saat dialog terbuka, pengurangan gerak, reload dan jalur tanpa grafis. Foto, teks dan posisi pointer tidak berubah karena lapisan tekstur.

## 4. Home dan galeri dokumentasi

**Urutan halaman**  
Hero → Manifest → dua kata dan profil singkat → Selected Work → The Path dengan lima langkah → **galeri foto** → outro dengan teks dan lingkaran → footer kontak.

### B1 · Identitas dan gerakan Home

**Berkas** · `src/components/home/HeroBand.tsx`, `DecideBand.tsx`, `KineticSplitBand.tsx`, `SelectedWorkBand.tsx`, `ProcessBand.tsx`. A menangani `FluidWordmark.tsx` dan `AssistantCursors.tsx`. D menguji melalui `tests/portfolio/home.spec.ts`.

- [ ] Pertahankan Bricolage Grotesque dan JetBrains Mono. Ukur huruf sesudah font siap di jalur DOM dan WebGL. Di layar 1512 × 805, tinta lokal sekitar 40% lebar, sedangkan [S&B](https://sbwebdesign.ch/) hampir 95%. Batas tinggi kanvas saat ini menahan pembesaran. Sesuaikan bidang lukis dan jarak huruf bersama.
- [ ] **Target uji** · Bandingkan dua komposisi dengan lebar tinta 78% dan 88% desktop serta 80–90% satu baris di ponsel. Jaga bentuk huruf, ekor y, titik, efek cair dan sapuan merah. Tinjau laptop pendek sebelum menetapkan ukuran. Selisih ukuran kalimat pendukung sekarang kurang dari 1 px terhadap acuan, jadi pertahankan dulu.
- [ ] Sederhanakan header dan informasi bawah nama. Pertahankan navigasi, bahasa, tema dan pencarian. Jam, afiliasi berulang, skor, panel petunjuk dan teknologi pembuat situs tidak perlu menetap. Selama mengetik atau membaca, pengguna tetap memegang pointer asli.
- [ ] Buat satu urutan visual. Kursor pertama membentuk bidang, kursor kedua menghadirkan teks kecil, ujung kursor mengikuti tarikan sudut, tulisan berubah biru, lalu bagian penting kalimat digarisbawahi. Tampilkan pengukuran nyata sebentar, kemudian tarik kembali semua alat. Jika pengguna menyeret atau menggulir lebih awal, selesaikan keadaan yang diperlukan dan serahkan kendali. Tidak ada palet permanen.
- [ ] Saat meninggalkan Hero, kurangi tinta dan naikkan teks pendamping sesuai scroll. Manifest menampilkan satu perubahan font dan satu kontrol aktif pada tiap tahap. Bandingkan jarak 135% tinggi layar lokal dengan 400% acuan untuk lima tahap. Uji waktu baca dan scroll balik sebelum memilih panjang. Bagian dua kata bertemu lebih dahulu, profil menyusul.
- [ ] Selected Work menonjolkan judul, kontribusi singkat dan satu tujuan utama. Pertahankan preview saat minat pengguna jelas. Ukur transfer dengan pointer di luar daftar, melintas dan hover sengaja. Pertahankan akses via fokus.
- [ ] Untuk Process, nyatakan juga kondisi layar sempit normal. Tampilkan semua teks sebagai keadaan dasar. Pertahankan kurva dan pengendara desktop. Uji semua langkah dengan dan tanpa gerak. Lanjut ke galeri setelah langkah kelima terbaca.

### B2 · Gerak foto sesuai rekaman 10.23.27 PM

Bagian relevan dalam rekaman 6,41 detik berada di 00:00–00:03,68. Pengunjung menggulir vertikal dan seperti melewati kumpulan foto yang tersebar dalam kedalaman. Ada beberapa foto dalam pandangan, tetapi hanya satu atau dua yang paling dekat. Waktu berikut adalah **posisi dalam video**, bukan timer pemutaran otomatis.

| Waktu | Yang terlihat di rekaman | Perilaku untuk herky. |
|---|---|---|
| 00:00–00:00,68 | Judul besar di tengah, foto kecil dan redup melintas di depannya | Mulai dengan satu judul singkat dan beberapa foto di kedalaman berbeda. Redupkan judul sebelum keterangan foto muncul |
| 00:01,02 | Foto pertama membesar ke kiri, foto baru mendekat dari kanan bawah | Gunakan jalur berbeda dari pusat menuju tepi. Biarkan gambar berikutnya sudah tampak di belakang |
| 00:01,27–00:01,68 | Foto lanskap terang di bawah tengah dan foto jauh di kiri atas serta kanan | Pertahankan rasio asli. Di bawah foto dekat tampilkan keterangan kiri dan waktu kanan hanya jika terverifikasi |
| 00:02,02–00:02,68 | Potret membesar keluar ke kiri dan bawah. Foto lain mengambil fokus di kanan | Susun pergantian kedalaman bergantian. Jangan memotong wajah ketika gambar berada di titik baca |
| 00:03,02–00:03,35 | Foto terakhir keluar lewat kiri atas, bagian selanjutnya mulai terlihat | Lepas penahanan bagian secara kontinu. Saat scroll balik, kembalikan foto dengan urutan dan posisi yang sama |
| Sekitar 00:03,68 | Bagian penghargaan pada situs referensi sudah masuk | Di herky. lanjutkan ke outro yang sudah ada. Bagian penghargaan dalam video tidak perlu disalin |

**Berkas** · Tambah `src/components/home/MomentsBand.tsx` dan `MomentsBand.module.css`. Tempatkan di `ProcessBand.tsx` tepat setelah penutup `#process` dan sebelum `.outro-band`. Saat ini kedua bagian berada dalam satu komponen. Menaruh galeri setelah seluruh ProcessBand akan membuat urutannya salah.

- [ ] Pakai daftar terkurasi dari katalog bersama. **Target uji** awal 8 foto dengan 3–5 foto tampak bersamaan di desktop. Uji 2–3 sekaligus di ponsel. Pertahankan ukuran potret dan lanskap berbeda. Sediakan ukuran gambar sebelum unduhan selesai.
- [ ] Hubungkan progres scroll dengan jarak, skala, posisi, urutan kedalaman, opasitas dan keterangan masing-masing foto. Gunakan perspektif CSS serta GSAP yang tersedia. Bagian ini tidak perlu mengunduh Three.js. Gunakan arena tertahan yang melepas sendiri, tanpa memblokir roda mouse atau swipe.
- [ ] **Target uji** awal 3–4 tinggi layar perjalanan desktop, lalu sesuaikan menurut waktu baca. Turunkan jarak di ponsel. Beri jeda visual saat mendekat, tanpa menghentikan scroll pengguna. Jangan menyalin palet ungu, navigasi, atau isi profil situs pada rekaman.
- [ ] Saat pengurangan gerak aktif, tampilkan urutan foto beserta keterangan dalam alur baca biasa. Gunakan teks alternatif EN/ID. Hindari tautan tak terlihat di foto yang sudah berlalu. Jika perlu tautan ke Record, letakkan pada keterangan yang aktif dan sediakan daftar setara bagi keyboard.
- [ ] D menguji `tests/portfolio/gallery.spec.ts` dengan scroll lambat, cepat, balik arah, resize, perpindahan bahasa, Back, media tertunda dan gambar gagal. Pastikan awal dan akhir bagian tidak meloncat, tidak ada garis scroll horizontal, caption terbaca dan outro bisa dicapai tanpa area kosong panjang.

## 5. Record, Three.js, dan dokumentasi

### C1 · Rak dan lembar baca sebelum menambah 3D

**Berkas** · `src/components/record/OrgBooksStage.tsx`, `dossierFlight.ts`, `DossierFlightLayer.tsx`, `InkSignature.tsx`, `src/components/views/DossierPostView.tsx`. A mengoordinasikan riwayat di `src/engine/next.tsx` dan aturan lewat tirai. D menguji `tests/portfolio/record.spec.ts`.

- [ ] Uji semua buku dari kedua arah. Ukur sudut, jarak sampul dan skala ketika melewati 0,18, 0,32, 0,35 dan 0,42 posisi buku. Ganti perubahan mendadak dengan kurva kontinu dan redaman berbasis selisih waktu. Uji gerak yang sama di layar 60 dan 120 Hz bila tersedia.
- [ ] Ukur pusat sampul aktif terhadap viewport, lalu perbaiki offset +44 px akibat ruang header. Pastikan area klik mengikuti bagian sampul yang terlihat. Klik tetangga menggeser buku ke tengah. Klik buku aktif membuka. Hover lekukan menarik slip dan merenggangkan tetangga. Sentuhan dan keyboard dapat memilih tanpa hover.
- [ ] Pertahankan rak asli atau representasi beku yang identik selama lembar aktif. Simpan slug, urutan, posisi, tema, bahasa dan fokus. Lapisan kedua tidak menerima input. Hindari tiga kotak latar pengganti, rak duplikat yang hidup dan tirai global di jalur ini.
- [ ] Gunakan [Writing Carter](https://carterogunsola.com/writing) dan [artikel Nightfall](https://carterogunsola.com/writing/nightfall-webgpu-glass) sebagai pembanding. Siapkan tujuan sejak ada niat membuka. Sebagai titik awal, sampul membuka, lembar mulai turun setelah 80 ms selama sekitar 300 ms. Mulai perpindahan saat posisi lembar sudah melewati sekitar 45% jarak setelah easing. Jika artikel belum siap, tahan komposisi terakhir yang aman. Lembar naik sekitar 0,9 detik, kontrol menyusul sekitar 0,38 detik.
- [ ] Untuk tutup, gunakan wilayah yang sedang terlihat sebagai acuan. Uji penurunan sekitar 0,55 detik mulai detik 0,10, sementara rak mulai menerima lembar sekitar detik 0,18. Animasi pulang sekitar 0,62 detik. Jangan mengganti halaman ketika isi lama masih melintas. Setelah gerak beres, sampul menutup dan fokus kembali.
- [ ] Bedakan datang dari rak dan datang dari luar melalui URL detail. Jika dari rak, kembalikan entri yang tepat saat × atau Escape ditekan. Jika akses langsung, beri tujuan rak dengan bahasa dan buku yang tepat. Uji juga Back, Forward, tautan bab, klik ganda dan permintaan rute gagal.
- [ ] Pusatkan kertas lebar maksimum 816 px terhadap layar, baru letakkan daftar isi di margin. Target desktop 1512 px adalah tepi kiri x 348 dan pusat x 756. Saat margin sempit, pakai daftar isi lipat. Uji isi 17–18 px dan tinggi baris 26–28 px. Di bagian atas tampilkan judul, peran, periode dan satu ringkasan. Pertahankan kredit dan bukti di isi.
- [ ] Profilkan tanda tangan SVG dan pemasangan kembali kanvas footer secara terpisah. Uji menyimpan titik jalur yang tidak berubah dan menunda persiapan sampai mendekati viewport. Pengukuran pembacaan jalur terdahulu sekitar 75–86 ms belum menjelaskan seluruh jeda EISD.

### C2 · Inventaris aktual dan pemetaan

Semua nama berikut relatif terhadap [Visual & Document Assets](../../../Visual%20%26%20Document%20Assets). Enam file logo organisasi mencakup tujuh sampul karena dua buku EISD memakai lambang yang sama. Logo Telkom terpisah untuk About. Ada 16 foto kegiatan dari empat folder, yaitu 7 MotionLab, 4 EISD, 2 Daspro dan 3 SRE. Foto profil dan koleksi Hobby terpisah dari 16 foto itu.

**Aturan muka sampul** · Pakai satu logo 3D pada satu muka buku. Jika ada simbol yang bisa berdiri sendiri, pakai simbolnya saja. Jika identitasnya berupa huruf yang digambar khusus, bentuk huruf itulah yang diekstrusi. Hapus tulisan pendamping dari komposisi, termasuk versi datar dan gambar cadangan. Jangan menyalin teks ke mesh tambahan atau mengetik ulang logo memakai font generik.

**Cakupan usulan** · Saat ini [muka buku](../../../src/components/record/OrgBooksStage.tsx#L579) juga mencetak nomor Record, nama organisasi, kategori dan periode di luar PNG. Untuk memenuhi “tanpa teks lain”, kosongkan seluruh tulisan di bidang depan dan pusatkan logo secara optis. Nama, peran dan periode tetap tersedia di panel informasi rak, label aksesibel tombol dan isi buku. Punggung dan penanda divisi tetap membantu membedakan dua buku EISD. Cek sampul, gambar kecil tetangga, bayangan saat transisi dan tampilan tanpa WebGL agar teks lama tidak muncul lagi.

| Buku | Bahan emblem dan pendekatan bentuk | Dokumentasi dalam lembar baca |
|---|---|---|
| `motionlab` | `MotionLab/MotionLabLogo (text nya jangan dijadiin 3d, logo aja!).png`. Hanya simbol M merah dengan titik dan detail hijau. Tanpa nama laboratorium | `Aslab1.JPG`, `Aslab2.JPG`, `ASLAB3.heic` untuk tim. `Pitching DB.heic`, `DB 1.jpg`, `DB2.jpg`, `Awarding DB.jpg` untuk kegiatan Digital Business. Pisahkan dari reel PR dan tautan proyek yang sudah ada |
| `eisd-practicum` | `EISD/EISD Logo (text nya jangan dijadiin 3d, logo aja!).png`. Hanya simbol geometris hijau dan biru. Hapus seluruh tulisan EISD Laboratory | `Asisten Praktikum.jpeg`, `Asisten Praktikum 2.jpeg`, `Asisten Praktikum 3.jpeg`. Pertahankan Warehouse Track sebagai bukti teknis terkait |
| `eisd-hrd` | Model EISD yang sama. Bedakan melalui warna buku, punggung dan informasi divisi di luar muka sampul | `EISD/Aslab Division.heic` sebagai foto tim jika konteks divisinya sesuai. Hindari pelabelan Company Visit yang dalam data masih direncanakan |
| `daspro-sql` | `Daspro/Daspro Logo (text nya jangan dijadiin 3d, logo aja!).png`. Usulan logo huruf. Ikuti kontur DASPRO dengan panah menyatu pada D serta potongan negatif PRO. Singkirkan foto laptop dan latar biru | `PHOTO-2026-12-21-21-53-48.jpg` dan `Pasted 2026-12-21 at 9.55.32 PM.heic` di folder Daspro. ERD tetap bukti terpisah |
| `cci` | `CCI Logo.png` di akar. Pertahankan monogram grafis hijau/biru dan dua bintang. Hilangkan bidang latar dan keterangan tambahan | **Tanpa foto kegiatan.** Sembunyikan galeri. Simpan CMS Pelita Bahagia dan repositori pada bagian bukti proyek |
| `sre` | `SRE/Logo SRE(SRE aja, telkom univ nya jangan dijadikan 3d!).png`. Gunakan hanya monogram hijau bergaya SRE di sebelah kiri, termasuk bentuk khas huruf terakhir. Hapus seluruh tulisan Universitas Telkom di kanan. Ganti ilustrasi lama pada sampul | `SRE/PHOTO-2026-12-21-21-46-55.jpg`, `SRE/PHOTO-2026-12-21-21-46-55 2.jpg` untuk momen lain, dan `With Founder Sre.heic` berupa kolase vertikal. Pertahankan seluruh isi kolase |
| `produktifkuy` | `Produktifkuy Logo.png` di akar. Usulan logo huruf. Pertahankan tulisan tangan Produktif dan KUY! yang membentuk nama merek, dengan gelombang warna asli. Buang latar persegi dan jangan ulang nama di luar logo | **Tanpa foto kegiatan.** Sembunyikan galeri. Pertahankan riwayat magang dan tautan CV pada bagian bukti |

**Pilihan awal delapan foto Home** · Urutan ini mengatur variasi posisi dan rasio, bukan kronologi. Semua foto lain tetap tersedia di Record yang sesuai. Nama file hasil ekspor tidak membuktikan tanggal acara.

| Urutan | Sumber | Peran di layar |
|---|---|---|
| 1 | MotionLab · `Awarding DB.jpg` | Foto pembuka di kiri atas, latar merah menarik mata setelah The Path |
| 2 | SRE · `PHOTO-2026-12-21-21-46-55.jpg` | Potret kelompok di kanan bawah, bergantian dengan foto pembuka |
| 3 | EISD · `Asisten Praktikum 2.jpeg` | Lanskap kelas lebar menuju bawah tengah |
| 4 | MotionLab · `DB2.jpg` | Potret kecil di kiri yang membesar saat lanskap keluar |
| 5 | Daspro · `Pasted 2026-12-21 at 9.55.32 PM.heic` | Kelompok di depan layar proyektor, kanan atas |
| 6 | MotionLab · `Pitching DB.heic` | Adegan presentasi sebagai variasi dari foto kelompok |
| 7 | EISD · `Asisten Praktikum 3.jpeg` | Kelompok praktikum, bergerak ke kanan |
| 8 | SRE · `PHOTO-2026-12-21-21-46-55 2.jpg` | Potret dua orang untuk keluar ke kiri atas. Uji komposisi bersama awal outro |

### C3 · Alur foto dan bukti

**Berkas** · `src/data/documentation.ts` baru, `src/data/dossiers.ts`, `src/components/record/DossierGallery.tsx` baru, `src/components/views/DossierPostView.tsx`. C menyerahkan daftar media yang sama kepada B. D memeriksa `tests/portfolio/documentation.spec.ts`.

- [ ] Daftarkan setiap foto sekali dengan ID tetap, slug, dimensi, rasio, titik fokus, judul, alt, keterangan EN/ID, tanggal jika diketahui, urutan Home bila dipilih, dan varian ukuran. Simpan lokasi file asli hanya di catatan produksi lokal. Folder lama `Dokumentasi kerja/SRE` kosong dan `archiveFolderHint` tidak menghubungkan file secara otomatis.
- [ ] Periksa orientasi lima HEIC dokumentasi Record dan foto potret. Buat salinan web dari sumber asli, hapus metadata lokasi pada salinan, pertahankan profil warna dan orientasi. Siapkan ukuran sesuai tampilan, misalnya 480, 960, 1600 px tanpa memperbesar sumber kecil. Simpan varian detail lebih besar bila dibutuhkan. Jangan kirim foto asli 8064 × 4536 pada muat awal.
- [ ] Bedakan foto yang bisa diperbesar, tautan bukti, reel dan dokumen. Struktur sekarang mewajibkan `href` untuk semua item. Tampilkan foto sebagai figur dengan tombol pembesar bila tersedia. Jangan memaksa gambar potret ke rasio 16∶9,5. Pertahankan rasio dan ruang untuk caption saat gambar dimuat.
- [ ] Pisahkan galeri foto kegiatan dari bukti proyek dan tautan. Pada CCI dan Produktifkuy, kosongkan daftar foto kegiatan. Jangan tampilkan galeri, judul, entri daftar isi untuk foto, kartu kosong, foto pengganti, atau pesan menyusul. Bukti dan kredit yang sudah tersedia tetap terjangkau. Cek juga `sec-artifacts` agar poster CMS yang saat ini ada di `documentationMedia` tidak memunculkan galeri CCI.
- [ ] Pada lima buku dengan foto, satukan dokumentasi per kegiatan dengan caption singkat. Saat pembesar ditutup, pulihkan posisi dan fokus ke foto. Escape pertama menutup pembesar, berikutnya baru kembali ke rak.
- [ ] Periksa ketujuh slug pada kedua bahasa. Tidak ada URL mati, caption rekaan, media dari organisasi lain, thumbnail kosong, atau informasi pribadi dari metadata kamera. Konfirmasi foto kelompok dan keterbacaan layar presentasi sebelum publikasi.

### C4 · Logo 3D di tiap sampul

**Acuan** · Pada rekaman pertama sekitar 00:02–00:06 terlihat tepi tipis, bagian berongga dan sorot di permukaan gelap. Sekitar 00:07–00:09 pantulan berpindah melintasi muka emblem. Ambil kesan kedalaman dan perubahan cahaya. Pertahankan warna dan bentuk setiap organisasi.

**Berkas** · A mengelola `package.json` dan `package-lock.json` hanya pada tahap implementasi. C menangani `src/components/record/RecordEmblem.tsx`, `emblemRenderer.ts`, `OrgBooksStage.tsx` dan aset hasil olahan di `public/media/dossiers/`. D menguji `tests/portfolio/emblems.spec.ts`.

- [ ] Buat dua prototipe yang mewakili kasus berbeda. EISD menguji keterbacaan simbol. SRE menguji bentuk huruf serta ruang negatif tanpa nama kampus. Bandingkan siluet dari depan, samping, dan saat sampul membuka. Model memerlukan kontur bersih, volume nyata, sisi dan tepi halus. Periksa masker radial lama dan posisi logo sesudah teks muka dihilangkan.
- [ ] Gunakan kontur vektor tertutup dengan ruang negatif dan ekstrusi seperlunya. Untuk bentuk rumit, siapkan model ringan yang sudah diperiksa sebelum dipakai. Gunakan material dengan sorot terarah, pencahayaan lembut dan warna asli. Jangan menjadikan seluruh PNG sebagai bidang persegi mengilap. Rujukan teknis ada di [Three.js ExtrudeGeometry](https://threejs.org/docs/pages/ExtrudeGeometry.html).
- [ ] Pertahankan buku dan area interaksi DOM/CSS. Pakai satu renderer transparan yang terpasang ke sampul aktif. Setiap buku memperoleh model yang sesuai saat terpilih dan render diam dari model yang sama pada buku tetangga. Saat berpindah, pertahankan gambar lama sampai frame baru siap. Uji bahwa logo mengikuti sudut, urutan tumpukan dan bukaan sampul tanpa menyerap input.
- [ ] Hubungkan perubahan cahaya dan kemiringan kecil dengan gerak buku, pointer atau fokus. Kembalikan model ke sudut istirahat dengan lembut. Hindari tujuh logo berputar terus-menerus. Perangkat dengan kemampuan grafis terbatas dan pengguna pengurangan gerak mendapat render diam berkualitas sama. Bila WebGL hilang, buku tetap dapat dipakai.
- [ ] Muat Three.js saat rak digunakan. Pastikan Home, pembukaan About dan halaman artikel langsung tidak ikut mengunduh renderer rak. Selaraskan dengan jadwal render yang ada. Ikuti [render sesuai kebutuhan](https://threejs.org/manual/pages/rendering-on-demand.html) dan [pelepasan sumber daya GPU](https://threejs.org/manual/pages/how-to-dispose-of-objects.html). Uji tab tidak aktif, keluar dan masuk lagi, resize dan sepuluh siklus buka-tutup.
- [ ] Setelah dua prototipe lulus, cek enam desain pada tujuh sampul di ukuran 88–132 px. Bandingkan bentuk depan dan sudut miring terhadap C2. Uji ketajaman huruf kecil, terutama Produktifkuy. Pastikan tidak ada nama tambahan, duplikasi huruf, latar persegi, foto laptop, atau tulisan kampus. Cek juga gambar diam cadangan, fokus keyboard dan nama aksesibel untuk tiap buku.

## 6. About dan akhir halaman

### B3 · Mengganti panel potret dengan meja interaktif

**Rute yang dikonfirmasi** · Panel yang diganti berada di `/about` dan `/id/about`. Ikuti [About Carter](https://carterogunsola.com/about) untuk bagian atas yang lapang. Pertahankan tampilan ala S&B pada bagian stack di bawahnya. Tidak perlu membuat `/contact` atau mengubah tujuan kontak. Pekerjaan footer global di A3 tetap terpisah dari penggantian panel ini.

**Berkas** · `src/components/views/AboutView.tsx`, `src/components/about/AboutDesk.tsx` dan `AboutLetter.tsx` serta panel pengalaman dan pencapaian yang diusulkan, `src/components/TiltShineCard.tsx` serta `src/components/AssistantCursors.tsx` melalui A. Gunakan foto asli `personnal photo.jpg` atau turunannya `public/media/about/rizky-herly.jpg` dan `Telkom Univ logo(letak di :about).png`. Acuan komposisi dan urutan fokus berasal dari [About Carter](https://carterogunsola.com/about) serta screenshot #2–6. Dua screenshot tambahan pada 11.14.11 dan 11.14.22 PM menunjukkan tabel pengalaman di atas kartu serta fokus kembali ke ikon tas.

| Acuan | Tampilan dan interaksi yang direncanakan |
|---|---|
| #1 · 9.13.34 PM | Lepaskan seluruh panel **Interactive Code Particle Portrait**, judul teknis, petunjuk, tombol Trigger color wave dan bingkai wajah besar. Hentikan pemuatan komponen dan petunjuk kursor yang merujuk ke potret lama. Pertahankan sumber foto untuk prangko |
| #2 · 9.14.13 PM | Satu meja lapang. Kartu pos di tengah dengan klip, prangko potret monokrom, cap Bandung dan aksen Telkom. Di kanan atas ada dua tombol kecil bergambar tas dan piala. Di bawah ada tautan milik Rizky dan tombol About me. Nama Rizky menjadi satu judul utama |
| #3 · 9.20.29 PM | Saat dipilih, kartu pos yang sama mendekat ke tengah, latar meredup dan objek lain bergeser dengan jarak lebih pendek. Berdasarkan proporsi screenshot, uji lebar desktop dari sekitar 44% menuju 56% layar. Tombol × di bawah mengembalikan meja |
| #4 · 9.20.37 PM | About me membuka lembar surat di atas kartu yang masih terlihat. Uji lebar sekitar 700 px desktop. Isi berupa pengantar singkat Rizky, fokus kerja, pengalaman dan peran tim, pendidikan, domisili serta tanda tangan. Salin informasi dari data EN/ID, tanpa meminjam biografi Carter. × atau Escape mengembalikan pengguna ke kartu |
| #5 · 9.20.44 PM | **Vinil kanan.** Pemutar menghadap pengunjung ketika dipilih. Jarum, piringan dan area informasi tetap satu objek. Gerakan pointer mengubah sudut pandang secara halus. Saat ditutup, kembalikan ke tempat semula |
| #6 · 9.20.53 PM | **Kartu aktivitas kiri.** Bidang gelap maju ke tengah. Detail waktu dan grafik terlihat lebih jelas. Titik kecil kanan atas menjadi kontrol untuk mengganti warna grafik |

**Hasil cek langsung di [About Carter](https://carterogunsola.com/about)** · Saat kartu pos dipilih di Chrome, lebarnya berubah dari sekitar 646 menjadi 848 piksel CSS. Dua objek lain tetap terlihat, bergeser ke belakang dan meredup. Ketiga objek, termasuk panel di dalam kartu, tetap di URL yang sama. Tombol × di bawah mengembalikan objek ke meja. Tombol × di sudut panel menutup detail satu tingkat.

| Kontrol | Perilaku yang diperiksa | Adaptasi untuk Rizky |
|---|---|---|
| Kartu pos → About me | Membuka surat di atas kartu yang masih terlihat. Ada tautan dalam isi dan tanda tangan | Surat singkat dari data About EN/ID. Satukan fokus, kontribusi, pendidikan dan tanda tangan. Tautan hanya untuk rujukan yang relevan |
| Ikon tas | Dialog riwayat memakai tabel perusahaan, peran dan tahun. Ada tautan LinkedIn. Escape mengembalikan fokus ke tas | Gunakan [data pengalaman](../../../src/data/dossiers.ts#L175) untuk organisasi, peran, periode dan status. Pisahkan magang, asisten dan organisasi. LinkedIn di bawah. Membuka tas tidak mengirim pengunjung ke rak |
| Ikon piala | Dialog lain memisahkan penghargaan dan liputan, disertai tautan bukti | Tampilkan [ObatIn, juara 1 MotionHack 5.0](../../../src/data/site.ts#L160) dengan tautan ke studi kasus EN/ID. Hilangkan kelompok liputan bila belum ada sumber. Jangan menganggap foto penyerahan hadiah sebagai bukti acara tertentu tanpa verifikasi |
| Ikon sosial dan tautan | Tautan profil memiliki tujuan masing-masing. Tujuannya diperiksa tanpa meninggalkan halaman | Gunakan [kontak Rizky](../../../src/data/site.ts#L3) untuk GitHub, Instagram, LinkedIn, email dan CV. Beri label aksesibel, umpan balik hover dan fokus. Pisahkan klik tautan dari pemicu pembesaran kartu |
| Aktivitas → titik kanan atas | Saat kartu fokus, tombol mengubah grafik monokrom menjadi hijau dan sebaliknya. Status tombol ikut berubah | Pakai data kontribusi GitHub milik Rizky yang bertanggal atau riwayat kegiatan yang bisa dibuktikan. Pertahankan nilai saat warna berubah. Bila hanya ada periode kegiatan, tampilkan per bulan sesuai sumber. Jangan meniru jumlah pengunjung, angka commit, lokasi presisi atau status live Carter |
| Vinil → fokus, piringan dan sakelar | Objek membesar. Ada judul, artis, rotasi dan lama mendengar. Pada sesi Off-air, klik piringan dan area sakelar tidak mengubah status. Tidak terverifikasi sebagai tombol play/pause | Usulan awal berupa pratinjau media Rizky yang benar-benar tersedia. Jika ada klip audio milik Rizky, sediakan putar/jeda nyata, sinkronkan putaran dan jarum dengan progres, hentikan saat keluar. Tanpa audio, gunakan pilihan karya dengan sampul asli dan tombol menuju reel milik Rizky yang sudah ada. Jangan tampilkan kontrol putar palsu |

**Ritme acuan** · Angka ini terbaca di modul publik yang dimuat halaman saat audit. [Gerak meja Carter](https://carterogunsola.com/_astro/canvas.D9laMI3q.js) membedakan klik dan seret setelah perpindahan lebih dari 6 px pada desktop. Seret yang dilepas meluncur kembali. Fokus memakai gerak melambat di akhir selama 0,8 detik, pembesaran maksimum 1,3 kali dengan batas ruang layar, sementara objek lain mengecil ke 96,5%. Kembali memerlukan 0,7 detik. [Panel kartu](https://carterogunsola.com/_astro/frank-card.DhMVYsEP.js) naik dari bawah selama 0,42 detik. Isi mulai menyusul 60 ms kemudian dengan jeda 30 ms antarbagian. Keluar ke bawah selama 0,34 detik. Gunakan sebagai acuan dan uji ulang dengan tinggi konten Rizky.

**Dua interaksi kecil** · [Tombol aktivitas](https://carterogunsola.com/_astro/Base.astro_astro_type_script_index_0_lang.B6EDQPmU.js) membalik sel grafik secara berurutan dari dekat tombol. [Model vinil](https://carterogunsola.com/_astro/deck.B2MaSR4n.js) merespons arah pointer serta status lagu. Jangan menyimpulkan ada pemutaran audio lokal dari pergerakan model. Belum ditemukan berkas audio mandiri di koleksi yang diperiksa. Implementasi vinil herky. perlu menjaga pemuatan awal About tetap ringan. Uji perspektif, material dan pergerakan sebagai satu objek, tanpa memuat renderer logo Record di About.

- [ ] B menjaga tiga jalur lokal. Meja → kartu pos → salah satu dari surat, pengalaman atau pencapaian → kartu pos → meja. Meja → aktivitas → ganti warna → meja. Meja → vinil → interaksi media yang tersedia → meja. Tidak ada perubahan URL, hash, entri riwayat atau tirai ketika membuka objek dan panel. Tautan tujuan yang sengaja dipilih tetap berfungsi.
- [ ] Klik, Enter atau Spasi memilih objek. Saat drag desktop, lepaskan untuk kembali tanpa membuka detail. Jangan tangkap drag pada tombol, tautan atau isi yang sedang digulir. Saat fokus, nonaktifkan interaksi objek belakang. ×, Escape atau klik latar menutup hanya lapisan teratas. Kembalikan fokus ke tombol yang tepat, termasuk ikon tas dan piala. Jika ⌘K terbuka, selesaikan menu itu lebih dahulu. Back browser biasa tetap mengikuti riwayat nyata.
- [ ] Ponsel menempatkan kartu pos lebih dahulu, diikuti objek pendamping yang dapat diketuk langsung. Target tekan minimal 44 × 44 px termasuk titik kecil, ikon dan ×. Dialog panjang menggulir di dalamnya. Jika tabel terlalu sempit, biarkan tiap entri menggunakan dua baris dengan label yang terbaca. Pengurangan gerak langsung menampilkan keadaan akhir tanpa putaran otomatis.
- [ ] Pindahkan paragraf `aboutPage`, pendidikan, batas kontribusi dan tanda tangan ke surat sesuai kebutuhan. Hilangkan pengulangan blok cerita, catatan fokus dan daftar pendidikan di bawah meja. Pertahankan akses CV, email dan tautan sosial di kartu. Jangan pindahkan tombol Record dari judul stack.
- [ ] **Blok yang dikunci** · Pertahankan [bagian stack di AboutView](../../../src/components/views/AboutView.tsx#L258) secara utuh. Judul Verified stack & production tools, tombol Record sejajar judul, tiga grup, 17 item, ikon, urutan, teks dalam kurung, gaya dan tata letaknya tetap sama. Tautan tetap menuju `/record` untuk EN dan `/id/record` untuk ID. Di bawah meja hanya blok ini sebelum footer global.
- [ ] D menguji `tests/portfolio/about.spec.ts` dengan klik, drag, tap, Tab, Enter, Spasi, Escape, perubahan tema dan dua bahasa. Verifikasi URL tidak berubah, urutan tumpukan, fokus setelah penutupan bertingkat, warna grafik dua arah dan kecocokan kontrol vinil dengan media. Periksa hilangnya petunjuk color wave dan beban kanvas potret lama. Bandingkan blok stack sebelum dan sesudah pada lebar yang sama, termasuk tujuan tombol Record.

| Grup | Isi yang dipertahankan |
|---|---|
| Backend & relational databases | Laravel 11 & 12 · PHP 8.2+ · MySQL · DDL/DML, Joins, Triggers, Procedures · Livewire 3 & Volt · Midtrans PHP SDK (prototype) |
| Web, mobile collaboration & tooling | Tailwind CSS · Vite · Git Branching · GitHub Collaboration · Flutter (team MVP sync) · Figma & PRD |
| Programmatic motion, PR & operations | Remotion (React video) · Claude Code (for Remotion) · CapCut (campaign editing) · Jira · Slack |

### B4. Galeri Hobby

**Pilihan yang disarankan** · Tampilkan satu tumpukan kecil berisi dua atau tiga cetakan foto yang menyembul dari bawah kartu pos sebagai pintu ke Hobby. Posisikan sebagai tautan tersendiri dengan label pendek Hobby atau Hobi. Biarkan cukup bidang fotonya terlihat agar mudah ditemukan. Jangan menutupi ikon, objek lain atau tombol About me. Di ponsel, taruh pemicu tepat di dalam area meja sesudah tiga objek. Bagian setelah meja tetap langsung menuju stack.

| Pilihan | Konsekuensi |
|---|---|
| Bagian baru di bawah meja | Tujuh foto menambah panjang halaman dan menggeser blok stack. Galeri juga akan bersaing dengan dokumentasi Home |
| Panel lokal seperti ketiga objek | Latar mudah dipertahankan, tetapi album tidak punya URL yang bisa dibagikan |
| `/hobby` | Alamat pendek. Menjaga latar About saat reload memerlukan layout bersama lintas rute atau perakitan ulang meja di halaman lain |
| **`/about/hobby` dan `/id/about/hobby`** | **Rekomendasi.** Polanya sejalan dengan `/record/motionlab`. Alamat bisa disalin. Meja About dan kedua tema tetap tersedia melalui layout yang sama. Tidak perlu item baru di navigasi utama |

**Perilaku saat dibuka** · Hobby merupakan rute anak pada domain yang sama. Saat dipilih, tumpukan naik ke depan, meja meredup dan terlihat di tepi panel. Pertahankan bentuk kartu, vinil, grafik, warna, posisi dan tekstur halaman belakang. Gunakan satu bidang kertas lebar dengan ruang di atas dan bawah untuk gerakan foto. Hindari layar baru yang menutup seluruh meja, tangkapan layar latar dan putaran loader kedua. Tutup dengan gerak balik ke tumpukan. Perbesar satu foto di dalam panel yang sama tanpa membuat rute per foto.

**Acuan rekaman 11.08.30 PM** · Rekaman 15,09 detik menunjukkan [Off Track](https://landonorris.com/off-track). Waktu berikut menunjukkan posisi di rekaman. Durasi interaksi di situs bergantung pada scroll dan gerak pointer. Bagian yang diambil untuk Hobby adalah cara foto berkumpul, menyebar dan memberi ruang. Foto, judul dan tautan tetap milik Rizky.

| Waktu | Yang terlihat | Adaptasi |
|---|---|---|
| 00:00–00:02 | Foto editorial bergeser keluar saat digulir. Ikon kecil dan judul muncul di atas tumpukan | Mulai dari cetakan di meja. Saat panel naik, perlihatkan judul pendek. Lewati bagian editorial pembuka agar tidak mengulang galeri Home |
| 00:02–00:03 | Kartu yang bertumpuk naik lalu tujuh foto membuka menjadi kipas. Tengah paling tinggi dan hampir tegak | Satu gerak berkesinambungan dari pemicu ke panel. Susun tiga foto di tiap sisi, dengan tepi luar lebih rendah dan miring ke luar. Hindari tujuh animasi masuk terpisah |
| 00:04–00:08 | Foto yang ditunjuk maju dan terangkat. Tetangga bergeser untuk memberi ruang. Saat pointer menjauh, kipas kembali | Pertahankan urutan, arah lengkung dan titik pijak. Fokus dapat berpindah langsung dari foto tengah ke samping. Hitung dari posisi dasar agar hover tidak berulang akibat area klik ikut berpindah |
| 00:09–00:15 | Scroll menyingkap tautan sosial di bawah. Interaksi kipas masih bisa dilakukan | Sisakan ruang untuk keterangan foto aktif. Tautan sosial tetap di kartu pos. Klik untuk melihat foto utuh adalah usulan khusus herky., belum terlihat dalam rekaman |

**Tujuh sumber** · [Folder Hobby](../../../Visual%20%26%20Document%20Assets/Hobby) berisi empat HEIC dan tiga JPEG. C menyiapkan turunan web dengan rasio, orientasi, titik fokus, teks alternatif EN/ID dan tanpa metadata lokasi. Pisahkan dari 16 foto kegiatan Record serta delapan pilihan Home. Urutan di bawah adalah usulan komposisi kiri ke kanan.

| Posisi | Sumber | Peran |
|---|---|---|
| 1 | `golf.heic` | Warna lapangan di tepi kiri |
| 2 | `Camera/DSCF0307.jpg` | Potret bernuansa hangat |
| 3 | `Billiard.heic` | Aksen biru di dekat pusat |
| 4 | `golf 2.heic` | Ayunan golf di tengah. Jaga kepala dan ujung stik tetap terlihat |
| 5 | `Camera/Pasted 2026-12-21 at 10.56.01 PM.heic` | Potret cermin vertikal |
| 6 | `Camera/DSCF0318.jpg` | Peralihan ke arah luar |
| 7 | `Camera/IMG_2885.JPG` | Jejak cahaya di sisi kanan. Periksa posisi wajah saat foto masih tertutup sebagian |

- [ ] **A · Rute**. Gunakan [layout bersama Next.js](https://nextjs.org/docs/app/getting-started/layouts-and-pages) per bahasa di `src/app/about/layout.tsx` dan `src/app/id/about/layout.tsx`. Render satu AboutView di layout. Sesuaikan dua halaman indeks agar tidak membuat meja kedua. Tambahkan `hobby/page.tsx` di masing-masing cabang untuk isi lapisan depan. Uji akses langsung dan reload sejak awal. [Intersepsi rute](https://nextjs.org/docs/app/api-reference/file-conventions/intercepting-routes) saja tidak menjamin latar pada akses langsung.
- [ ] **A · Navigasi**. [Mesin saat ini](../../../src/engine/next.tsx#L64) memanggil leave dan cleanup, lalu enter ketika pathname berubah. Pengecualian klik atau `scroll: false` saja belum cukup. Bedakan hanya pasangan About ↔ Hobby dalam bahasa yang sama pada klik, ⌘K, Back dan Forward. Lewati pembongkaran meja, reset scroll, tirai dan pemutaran ulang animasi halaman. Dari luar About tetap gunakan transisi situs sekali. Sinkronkan [pemetaan bahasa](../../../src/data/localePath.ts), status About di header dan LogoOdometer, bantuan kursor, metadata dua bahasa dan sitemap.
- [ ] **A + B · Riwayat**. Berasal dari About, simpan pemicu dan posisi gulir, buka satu entri baru. Back menutup, Forward membuka lagi. × dan Escape dari galeri kembali melalui entri asal bila memang berasal dari About. Untuk URL langsung, reload tanpa asal yang bisa dipastikan atau perpindahan bahasa, × dan Escape mengganti entri dengan About sebahasa agar pengunjung tetap di situs. Pertahankan navigasi Back asli bila datang dari luar. Jangan menumpuk riwayat saat berpindah foto.
- [ ] **B · Fokus**. Usulan komponen `AboutDesk`, `HobbyGallery` dan gaya lokal di `src/components/about/`. Panel menonaktifkan input dan scroll meja, termasuk Lenis. Fokus masuk ke panel. Saat foto diperbesar, Escape pertama mengembalikan kipas dan fokus foto. Escape berikutnya mengembalikan meja dan fokus tumpukan. Saat URL dibuka langsung, gunakan tumpukan sebagai tujuan fokus sesudah tutup. Jika Back mengeluarkan pengguna dari Hobby saat foto terbuka, bersihkan kedua lapisan sekaligus. Jangan sisakan pengunci scroll.
- [ ] **B · Gerak**. Target uji awal 0,65–0,85 detik untuk membuka panel dan menyebar foto secara tumpang tindih, 0,22–0,32 detik untuk perpindahan fokus, 0,45–0,60 detik untuk kembali. Uji kemiringan tepi sekitar 18–24° serta angkatan foto aktif 6–10% tinggi kartu. Jaga foto terangkat tetap di bawah judul dan tombol tutup. Hentikan gerak lama dari posisinya saat ini ketika arah pointer berbalik. Terapkan transformasi dan urutan lapisan pada foto biasa tanpa kanvas 3D baru.
- [ ] **B + C · Akses media**. Desktop mendukung hover, fokus, tombol panah dan Enter. Klik atau ketuk memperlihatkan foto utuh sesuai rasio asli. Di ponsel uji kipas rapat dengan tiga foto dominan dan semua tujuh dapat dijangkau lewat geser atau tombol. Hindari ketergantungan pada hover dan perebutan scroll vertikal. Pengurangan gerak menggunakan susunan diam yang dapat dipilih. Muat pratinjau pemicu lebih dahulu, ukuran kartu saat panel dibuka dan gambar besar hanya ketika dipilih. Cadangkan dimensi gambar sebelum dimuat.
- [ ] **D · Bukti**. Di `tests/portfolio/hobby.spec.ts`, rekam tumpukan → kipas → fokus kiri/tengah/kanan → foto utuh → kipas → meja. Bandingkan dengan cuplikan 00:02, 00:03, 00:05 dan 00:07. Uji Back/Forward, akses langsung, reload, perubahan bahasa, tema, Escape cepat, ⌘K, sentuhan, foto gagal, reduced motion dan sepuluh siklus buka-tutup. Pastikan satu meja, satu URL album per bahasa, tidak ada animasi pembuka ulang, lapisan hitam penuh, pergeseran latar atau pengunduhan tujuh foto penuh di awal.

### A3 · Outro dan footer S&B

Acuan dari [bagian akhir S&B](https://sbwebdesign.ch/about) dan screenshot #7–8. Komponen terkait ada di `ProcessBand.tsx`, `StickyFooter.tsx`, `CodeHandsCanvas.tsx`, `FluidWordmark.tsx` dan `globals.css`.

- [ ] **#7, 10.35.55 PM** · Sejajarkan tulisan besar bergerak, lingkaran CTA dan pita biru pada satu bidang. Ujung kertas bersudut bulat terangkat menyingkap footer gelap di bawah. Pertahankan jeda ticker dengan klik dan keyboard. Jangan membuat CTA melayang di bagian terpisah.
- [ ] **#8, 10.36 PM** · Letakkan email Rizky berukuran besar di kiri atas, kembali ke atas di kanan. Dua tangan dari karakter kode mendekat dari sisi layar, dipisahkan ruang kosong di tengah. Pertahankan kemampuan menyalin email dan membuka aplikasi email ketika akses clipboard gagal.
- [ ] Beri garis tipis di atas kelompok navigasi, sosial dan akses CV atau pencarian. Bentangkan outline `herky.` hampir selebar layar, dengan isi warna hangat yang merespons pointer dan kembali tenang. Jangan menambahkan identitas studio acuan atau informasi pembuat situs.
- [ ] Footer saat ini hanya menempel di layar lebar minimal 960 px dengan tinggi minimal 880 px. Uji juga 1512 × 805 dan 1440 × 774. Jika isi tidak muat, beri ruang scroll yang utuh, pertahankan sensasi halaman tersingkap tanpa memotong email. Ponsel tetap memiliki tata letak vertikal dan semua tautan dapat ditekan.
- [ ] D memeriksa `tests/portfolio/footer.spec.ts` dari Home dan About, termasuk batas 879/880 px. Jaga Work dan rak Record yang memang tampil penuh tanpa footer pada indeksnya. Pastikan tangan tidak menghalangi interaksi dan tidak aktif di luar pandangan.

## 7. Kapan satu bagian dianggap selesai

Setiap tugas dimulai dengan rekaman atau pemeriksaan yang memperlihatkan kondisi awal. Pemilik menjalankan ulang uji yang sama setelah perubahan. D menyimpan tampilan dan hasil pengukuran sebelum/sesudah, lalu A mengintegrasikan hanya lingkup tugas tersebut. Catat unit perubahan yang dapat dibatalkan terpisah. Lolos build saja belum cukup untuk menutup temuan visual.

| Alur bukti | Langkah dan hasil yang harus terlihat |
|---|---|
| Pembukaan | Tab baru → angka 100 → Hero dibentuk → diam → hover dan seret → gulir. Tidak ada lompatan, perintah prematur, atau pembukaan terulang |
| Home sampai kontak | Lima langkah terbaca → judul dokumentasi → foto mendekat → scroll balik → foto terakhir → pita dan lingkaran → footer. Uji ulang sambil media lambat |
| Record | Uji buku sisi → tengah → logo aktif → buka → bab → tutup → Back/Forward untuk ketujuh slug, kedua bahasa, dan URL langsung. Pada lima buku dengan foto, uji pembesar dan Escape. Pada CCI serta Produktifkuy pastikan galeri dan entri fotonya tidak muncul, lalu cek bukti yang sudah ada |
| About | Buka tiga objek tanpa mengubah URL. Cek surat, tas, piala, tautan, pergantian warna, keadaan vinil, pengembalian fokus dan posisi meja. Bandingkan tiga grup stack, 17 entri, ikon dan tombol Record, lalu uji CV, email dan pencarian |
| Hobby | Hanya pemicu album yang mengubah rute dari meja. Buka, muat ulang, tutup dan kembali lewat riwayat dalam dua bahasa. Latar asli masih terlihat. Ketujuh foto dapat dipilih, judul tidak tertutup dan gambar utuh mempertahankan rasio |
| Regresi | Tiga mode Work, detail kasus, pitch, MotionLab, Cinema, pemutaran sesuai sorotan, menu mobile, ganti bahasa, tema dan pintasan. Pastikan panah menu tidak memindahkan konten di belakang |
| Tampilan dan akses | Bandingkan acuan dengan versi lokal pada viewport sama. Desktop 1512 × 805 dan 1440 × 774, ponsel 390 × 844 dan lebar 320 px, ambang 899/900 dan 1060/1061 px. Sertakan sentuhan, keyboard, zoom 200%, gelap, terang, pengurangan gerak dan WebGL gagal |

### Pengujian performa tanpa menurunkan kualitas

- [ ] Jalankan dari build produksi dengan profil browser bersih, kemudian ulangi di profil biasa. Samakan perangkat, DPR, jaringan, posisi awal dan jalur input. Ambil lima pengulangan cache kosong dan lima hangat pada alur sensitif. Simpan median serta percobaan terburuk. Bedakan waktu animasi yang disengaja dari frame macet.
- [ ] Ukur empat tahap terpisah. Mulai dari versi awal, lanjut versi dengan navigasi dan rak stabil, lalu versi dengan foto, terakhir dengan renderer 3D. Catat ukuran transfer khusus rute, klik hingga perubahan pertama terlihat, waktu input diterima, frame terlama, pekerjaan saat diam dan memori setelah sepuluh siklus.
- [ ] **Target uji** · Tidak ada Three.js atau model rak pada muat awal Home. Muat awal tidak menarik seluruh foto kegiatan atau album hobi beresolusi penuh. Ukur biaya kipas dan pembesaran foto terpisah dari galeri Home. Tidak ada jeda EISD berskala detik yang dibiarkan tanpa diagnosis. Pada sampel 60 Hz, upayakan gerakan mengikuti anggaran 16,7 ms per frame. Selidiki frame lebih dari 50 ms dan regresi median lebih dari 10% terhadap tahap pembanding. Angka ini merupakan ambang investigasi internal.
- [ ] Uji kegagalan satu gambar, model, koneksi lambat, perpindahan saat dialog aktif, tab disembunyikan dan pemulihan konteks grafis. Jika jalur 3D terhambat, gunakan render diam sementara dan perbaiki inisialisasi sebelum melanjutkan. Jangan menurunkan mutu seluruh situs sebagai kompensasi.
- [ ] Bandingkan detail foto pada titik terdekat, ketajaman tepian emblem, ruang baca, kontras dan ritme scroll sebelum menyetujui penghematan. Tidak ada kompresi ulang video atau pemangkasan fitur lama tanpa bukti yang relevan.
- [ ] Pada sesi pelaksanaan, jalankan lint proyek, pemeriksaan TypeScript tanpa emit, build produksi dan skenario Playwright. Pastikan keluaran berhasil dan tidak ada error baru di konsol. Jika Chrome tidak tersambung saat audit GUI, berhenti dan laporkan. Beri label terpisah untuk emulasi dan perangkat fisik.

### Serah terima tiap gelombang

D menyerahkan status per ID audit dan fitur baru, satu rekaman normal serta cuplikan gerak lambat di titik rawan, catatan performa dan keterbatasan. A memeriksa perubahan terhadap baseline pengguna. Catat status sebagai **lulus**, **perlu perbaikan**, **menunggu aset** atau **belum diuji**. Tampilkan perbedaan yang tersisa dari acuan secara terbuka.

**Batas tahap sekarang** · Dokumen ini merencanakan pengerjaan. Pengukuran situs lokal berasal dari audit 001. Kontrol Carter dicek di Chrome, gerakan album dilihat dari rekaman dan pemetaan berkas berasal dari inventaris lokal. Rute Hobby, komposisi foto, perlakuan DASPRO dan Produktifkuy, serta media vinil adalah usulan. Belum ada pengujian hasil revisi, model baru, penggantian media, pemasangan dependensi atau perubahan aplikasi.
