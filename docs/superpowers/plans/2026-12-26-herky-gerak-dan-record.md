# herky. — Rencana revisi About, Work dan Record

26 Desember 2026 · Audit Chrome dan rancangan implementasi · Basis lokal `01a63f4`

**Tujuan pertama** — Di About, pengunjung melihat tiga benda yang punya jarak dan kedalaman. Ia mengangkat kartu, lalu membuka surat. Di Work, ia dapat memindai empat judul atau menjelajahi gambar tanpa kehilangan pilihan. Di Record, ia bisa menuntaskan satu cerita dan langsung memilih buku berikutnya.

Dokumen ini melanjutkan [revisi sebelumnya](2026-12-21-herky-revisi-swarm.md) dan [hasil uji 22 Desember](2026-12-22-herky-verifikasi.md). Cakupan meliputi rute EN dan padanannya di `/id`. Tahap ini hanya audit dan perencanaan. Semua ukuran di bawah adalah piksel CSS kecuali disebut lain. Waktu hasil sampling bersifat perkiraan. Angka berlabel target dipakai untuk prototipe pertama.

**Urutan baca cepat** · [Keputusan](#1-keputusan-yang-sudah-dikunci-bersama-rizky) · [Bukti](#2-bukti-dari-sembilan-screenshot-dan-enam-halaman) · [GitHub dan Spotify](#4-data-pada-meja) · [Work](#8-work--list-dan-grid-yang-tetap-mengenali-empat-karya) · [Pembagian swarm dan uji Chrome](#10-urutan-implementasi-dan-pembagian-swarm)

## 1. Keputusan yang sudah dikunci bersama Rizky

- **Surat dua tahap.** Klik pertama di kartu, termasuk area About me, mengangkat kartu. Klik kedua pada About me membuka surat. Klik di luar menutup satu lapis. Tombol × dan Esc mengikuti urutan yang sama.
- **Kiri menampilkan organisasi terlebih dahulu.** Sakelar menampilkan kontribusi GitHub asli. Data kosong tetap kosong.
- **Kanan menampilkan status Spotify.** Saat ada musik aktif, tampilkan lagu itu. Saat berhenti, tampilkan lagu terakhir. Hanya informasi lagu yang ditampilkan. Tautan membuka Spotify. Pengunjung tidak perlu menyambungkan akun atau mendengar audio otomatis. Rizky sudah mengonfirmasi Premium dan mengizinkan status ini. Koneksi OAuth belum dibuat.
- **Pertahankan** Wheel sebagai mode awal Work, rak tujuh buku beserta animasi buka/tutupnya, halaman `/about/hobby`, foto pribadi, navigasi dua bahasa, serta seluruh bagian *Verified stack & production tools* termasuk tiga kelompok, 17 item, ikon, urutan, interaksi dan tautan ke Record.

## 2. Bukti dari sembilan screenshot dan enam halaman

| Gambar | Yang terlihat dan sudah dicek | Konsekuensi untuk versi Rizky |
|---|---|---|
| 01 · Produktifkuy | Di Chrome, pager artikel telah lewat atas layar saat email footer global masih bisa diklik. Bayangan rak tetap di belakang. | Hentikan halaman di akhir pager. Jangan memotong artikel atau menyembunyikan footer seluruh situs. |
| 02 · About lokal | Kartu 679 × 419, tombol 133 × 49. Vinil mulai di y 206, hampir setinggi kartu. Empat benda membagi perhatian. | Kurangi tinggi kartu dan hierarki judul. Turunkan dua objek samping. Beri Hobby pintu masuk terpisah. |
| 03 · [Carter About](https://carterogunsola.com/about) | Tiga titik berat membentuk segitiga. Klik pertama mengenai kartu. Setelah fokus, tombol surat menjadi target tersendiri. | Replikasi urutan klik serta jarak dan respons ketiga benda. Isi memakai potret, nama, riwayat dan tautan Rizky. |
| 04 · [Lando Off-Track](https://landonorris.com/off-track) | Screenshot menangkap fase tumpukan rapat. Di Chrome tujuh foto kemudian membentuk kipas, satu terangkat ketika disorot. | Tampilkan fase bertumpuk cukup lama agar terbaca, lalu buka dari pusat. Saat ini album lokal sudah terbuka penuh dalam panel. |
| 05 · [Carter Home](https://carterogunsola.com/) dan About | Pada dua tema, pola diagonal tetap terlihat saat diam. Lipatan dan bintik yang muncul setelah pointer lewat berbeda dari pola dasar. | Pisahkan cetak kertas permanen dari respons pointer yang menghilang. |
| 06 · [Iverson Work](https://iverson.inc/work) | Saat footer berhenti digulir, siluet logam terus berubah sudut. Pantulan tipis bergeser dari muka ke tepi. | Ambil kualitas material dan rasa putaran. Pemicu di portfolio adalah pilihan buku. |
| 07 · Record lokal | Logo MotionLab berubah kemiringan mengikuti pointer. EISD pindah ke tengah saat dipilih tanpa membuka halaman baru. | Ganti pemicu kemiringan logo. Pertahankan identitas berwarna, posisi rak dan klik berikutnya untuk membaca. |
| 08 · [Carter Lab](https://carterogunsola.com/lab) | List bergulir di dalam panggung, preview mengikuti baris. Grid adalah bidang gambar yang bisa digeser dua arah. | Terapkan ke `/work` dan `/id/work`. Cinema dan daftar reel `/motionlab` tetap terpisah. |
| 09 · MotionLab | Ukuran potret di artikel lokal 420 × 747. Foto lanskap standar di kolom yang sama 664 × 374. | Gunakan bidang 16:9 pada seluruh pratinjau dokumentasi. Periksa wajah serta papan penghargaan satu per satu. |

[Pembanding tulisan Strive Peptides](https://carterogunsola.com/writing/strive-peptides-webgpu) diperiksa sampai bagian kompromi dan kredit. Ukuran dan struktur bacaan dijabarkan di bagian 7. Pemeriksaan memakai halaman langsung, perpindahan pointer, scroll, klik, sampel posisi elemen dan cuplikan layar per keadaan. Durasi internal animasi situs lain tidak diasumsikan diketahui.

## 3. About — satu meja, tiga benda

**Acuan desktop 1512 × 861.** Kotak ukur sudah mencakup kemiringan. Pada pemutar, permukaan yang tampak lebih kecil daripada area interaksi transparannya. Gunakan batas visual untuk komposisi dan tombol semantik untuk interaksi.

| Benda | Saat diam di Carter, x / y dan lebar × tinggi | Saat dipilih | Detail adaptasi |
|---|---|---|---|
| Kartu | 433 / sekitar 252, 646 × 306 | 333 / sekitar 230, 848 × 402 | Sudut sekitar −1,1°. Potret monokrom memenuhi hampir seluruh tinggi sisi kiri, sekitar sepertiga lebar kartu. Klip di atas, cap Bandung, nama pada tepi perangko. |
| Aktivitas | 50 / 526, 444 × 274 | 471 / 259, 570 × 343 | Sudut sekitar −1,3°. Panel gelap di kiri bawah sedikit menutupi ujung kartu. Label kecil dan grafik terang. |
| Vinil | 1056 / 370, 459 × 415 area interaksi | 461 / 165, 590 × 531 area interaksi | Bodi yang tampak sekitar 380 × 310 di kanan bawah, sasis terang melebar, piringan kiri, jarum kanan dan layar status hitam di bawah. |

**Kartu Rizky.** Sisakan ruang kertas di kanan atas, dua tombol kotak kecil untuk pengalaman dan penghargaan, jejaring dan CV tepat di atas garis putus-putus, lalu tombol surat kecil dan lokasi Bandung. Tempatkan program studi dan Telkom University di dalam surat. Gunakan detail cap Indonesia yang sesuai data Rizky. Hindari klaim lokasi lain. Efek diam berasal dari perubahan tinggi dan bayangan lembut, dengan gerak kecil yang berbeda antarbenda. Rotor atau tilt tidak boleh membuat sasaran klik lari.

**Urutan gerak yang perlu dicocokkan**

| Keadaan | Gerak dan respons | Bukti lulus |
|---|---|---|
| Meja | Gerak vertikal kartu sekitar 5–7 px dari pengamatan beberapa saat. Hover memperbesar kartu dari 646 menjadi sekitar 660 px. Dua benda lain sedikit mengecil. | Seluruh tiga objek mudah dikenali dari siluet. Hanya benda terpilih yang memegang fokus utama. |
| Angkat | Dari klik pertama, lebar kartu terukur 757 pada 129 ms, 806 pada 222 ms, 835 pada 339 ms, 844 pada 442 ms dan 848 sekitar 720 ms. Perpindahan paling jauh di awal, lalu melambat. | Kartu bergerak dari letak asal. Aktivitas bergeser dari x 50 ke 252, vinil dari x 1056 ke 854. Latar meredup, keduanya masih terlihat. Tombol × tampil di bawah tengah. |
| Buka surat | Setelah fokus, About me membuka panel di atas kartu. Panel referensi sekitar 704 px lebar. Ikon tas dan piala membuka isinya sendiri. Tautan sosial berfungsi setelah kartu diangkat. | Satu klik pertama tidak boleh memicu panel atau membuka tab. Fokus keyboard masuk ke kontrol pertama yang relevan. Tidak ada klik tembus saat posisi berubah. |
| Mundur | Klik luar, × atau Esc dari panel mengembalikan kartu besar beserta fokus ke tombol asal. Ulangi untuk mengembalikan kartu ke meja. | Area bayangan dan area kosong bisa dipakai menutup. Teks, tautan, scroll isi dan klik di dalam panel tidak menutupnya. Jika ⌘K terbuka, tutup itu dahulu. |
| Pilih sisi | Aktivitas bergerak dari x 50 ke 378 sekitar 224 ms, x 461 sekitar 446 ms, lalu x 471 sekitar 780 ms. Vinil mendekati pusat sekitar 660–780 ms. | Objek lain bergeser ke belakang. Saat ditutup, posisi awal pulih tanpa salinan sementara yang tertinggal. |

**Pelaksanaan.** Di `AboutDesk.tsx` dan `DeskObjects.tsx`, jadikan kartu satu pemicu ketika belum fokus. Cegah kontrol di dalamnya menerima pointer maupun Tab pada tahap itu. Saat ini CTA memanggil pemilihan kartu dan panel sekaligus. Pertahankan fokus Radix selama transisi, bedakan klik dari drag, dan tangani pembatalan ketika pengguna cepat menutup. Uji tepat pada batas responsif 1059/1060 px. Di ponsel susun kartu lebih dulu dan dua objek lain di bawah dengan area sentuh minimal 44 px. Hindari teks yang hanya terbaca bila diperbesar.

## 4. Data pada meja

### Kiri — Organisasi / GitHub

1. Saat dibuka pertama kali tampilkan 6 baris × 18 bulan, Juli 2025–Desember 2026. Ikat periode ke data Record. Gabungkan dua peran EISD pada baris EISD dengan rincian peran saat dipilih. Bedakan masa aktif dengan rencana. Label sel mengandung nama dan bulan. Pertahankan tampilan monokrom di meja.
2. Setelah objek fokus, tampilkan sakelar berlabel **Organisasi / GitHub**. Ganti fungsi titik yang sekarang hanya mengubah warna. Posisi benda tetap saat sumber berubah. Pada mode organisasi, tampilkan peran dan arahkan ke buku terkait. GitHub tetap tersedia juga di kartu sosial.
3. Ambil kalender kontribusi publik [herkkyy](https://github.com/herkkyy) melalui [GitHub GraphQL](https://docs.github.com/en/graphql/reference/users#contributioncalendar). Pakai `contributionsCollection.contributionCalendar`, tanggal dan `contributionCount` per hari, misalnya 26 minggu × 7 hari. Sebut **kontribusi**, karena aktivitas bisa mencakup PR dan issue. Kredensial baca minimal di server. Jangan meminta akses repositori privat.
4. Muat pada permintaan pertama dan simpan hasil sementara di server. Pisahkan kondisi belum pernah aktif, sedang memuat, gagal, kuota habis, dan belum terhubung. Saat gagal, sediakan tautan profil dan jalan kembali ke Organisasi. Jangan menampilkan nol sebagai pengganti kegagalan API.

### Kanan — Spotify

[Profil yang diberikan Rizky](https://open.spotify.com/user/31ijqr5vpsguucd246mtirwspacu) menjadi tautan profil dan identitas yang dicocokkan saat menghubungkan akun. Profil publik sendiri tidak memberi akses pemutaran.

| Kondisi | Layar pemutar | Perilaku |
|---|---|---|
| Ada trek musik dan `is_playing` benar | Sedang diputar · judul · artis | Putaran vinil pelan, jarum turun. Klik tautan lagu membuka Spotify. |
| Pause, berhenti, atau respons kosong | Terakhir diputar · judul · artis | Tampilkan lagu valid terakhir berdasarkan waktu. Saat baru dijeda, pertahankan trek yang baru terdengar bila riwayat masih tertinggal. Jarum kembali, piringan berhenti halus. |
| Iklan, episode, item lokal atau kosong | Lagu musik terakhir yang valid, jika tersedia | Jangan menayangkan iklan, perangkat, detail sesi, daftar riwayat, atau informasi akun lain. |
| Belum terhubung, izin kedaluwarsa, kuota habis, layanan gagal | Status tak tersedia dan tautan profil | Jangan mengaku sedang live. Nama terakhir hanya boleh disebut jika ada data sah dan label waktunya jelas. Tombol putar semu ditiadakan. |

- **Koneksi pemilik.** Siapkan aplikasi sesuai [tingkat akses Spotify](https://developer.spotify.com/personal/documentation/web-api/concepts/access-tiers) dan cek kesesuaian penayangan publik sebelum rilis. Hanya Rizky yang melalui [Authorization Code](https://developer.spotify.com/documentation/web-api/tutorials/code-flow). Daftarkan [callback yang persis sama](https://developer.spotify.com/documentation/web-api/concepts/redirect_uri) untuk loopback lokal dan HTTPS produksi. Validasi pemilik dan `state`. Simpan rahasia dan token di server, di luar repo, log dan JavaScript publik. Izin di chat menetapkan rancangan. Layar persetujuan Spotify tetap dibutuhkan.
- **Izin minimum.** Gunakan [currently playing](https://developer.spotify.com/documentation/web-api/reference/get-the-users-currently-playing-track) dengan `user-read-currently-playing`, lalu [recently played](https://developer.spotify.com/documentation/web-api/reference/get-recently-played) dengan `user-read-recently-played` saat perlu. Tidak perlu kontrol playback atau akses daftar pustaka. Sajikan satu status terpilih melalui Route Handler khusus. Pengunjung tidak menerima respons mentah.
- **Biaya dan kegagalan.** Gabungkan permintaan bersamaan di server. Mulai dengan pembaruan sekitar 30 detik saat objek terlihat, sesuaikan dengan kuota, berhenti saat tab tersembunyi. Hormati [Retry-After](https://developer.spotify.com/personal/documentation/web-api/concepts/rate-limits-personal) dan siapkan penyambungan ulang saat [masa refresh token](https://developer.spotify.com/personal/documentation/web-api/concepts/refresh-tokens) berakhir. Sediakan pemutusan koneksi dan hapus cache saat izin dicabut.
- **Identitas visual.** Ikuti [pedoman desain](https://developer.spotify.com/documentation/design) dan [atribusi Spotify](https://developer.spotify.com/policy). Tampilkan merek serta tautan kembali ke trek. Jika memakai sampul, jaga gambar utuh di layar informasi. Pusat vinil memakai label orisinal herky. Gerak jarum menunjukkan keadaan, tanpa mengambil audio atau membuat visual yang tersinkron dengan rekaman. Karya PR tetap bisa dilihat di MotionLab.

## 5. Hobby — dari tumpukan ke kipas

**Keputusan desain yang diusulkan.** Pindahkan pemicu Hobby dari bawah kartu pos ke bagian tersendiri setelah meja dan sebelum Stack. Dengan begitu komposisi awal tetap berisi tiga benda. Pakai foto golf tegak sebagai muka tumpukan. Saat pengguna membukanya, URL tetap menjadi `/about/hobby` atau `/id/about/hobby`. Pertahankan layout induk, dukungan tautan langsung dan Back. Saat tautan langsung dibuka, tampilkan urutan yang sama dari tengah. Hindari modal berbingkai tebal yang mengerdilkan foto.

| Fase | Acuan dan adaptasi |
|---|---|
| Masuk layar | Tampilkan judul ringkas, banyak ruang kosong dan tujuh foto segaris di tengah. Di Lando, satu kartu berukuran 280 × 490, sudut membulat dan sedikit lapisan terlihat di bawah. Screenshot 04 menangkap momen ini. |
| Membuka | Di Lando, kipas terbuka saat bagian sosial masuk layar dan masih terbuka saat scroll dibalik sedikit. Untuk rute Hobby, klik tumpukan meneruskan gerak dari titik asal. Target awal 0,7–0,9 detik. Kartu keempat ada di depan dan tiga foto di tiap sisi keluar bertahap. |
| Kipas diam | Acuan pada lebar 1512 memberi bentang sekitar 1180 px. Ujung luar turun sekitar 130 px dan miring sekitar 22°. Pertahankan proporsi itu saat layar mengecil. Hilangkan tepian polaroid lebar dan pangkas area kertas berlebih. |
| Pilih | Saat disorot, kartu tengah terukur naik 54 px dan melebar dari 280 ke 302 px. Dua tetangga bergeser ke luar sekitar 100 px. Keluarkan pointer untuk merapatkan kipas. Fokus keyboard setara hover. |
| Lihat foto | Klik foto untuk melihat rasio asli. Di sentuh, geser untuk memilih dan ketuk yang aktif untuk memperbesar. Panah, caption, hitungan, Esc, × dan Back tetap bekerja. Kembali ke posisi scroll dan pemicu semula. |

Gunakan ketujuh aset di `src/data/hobby.ts` dengan fokus per gambar. Foto horizontal butuh komposisi khusus agar subjek tidak hilang pada bingkai tinggi. Muat resolusi penuh hanya saat diperbesar. Pada reduced motion, tampilkan keadaan akhir dan seluruh kontrol tanpa gerak menyapu.

## 6. Record — perbaiki batas halaman, lalu putaran logo

### Hentikan detail setelah navigasi buku

- [ ] Di `src/components/ClientOverlays.tsx`, pisahkan kondisi yang menentukan halaman panggung dari kondisi yang menampilkan `StickyFooter` dan `data-sheet-edge`. Saat ini hanya indeks Work dan Record yang dikecualikan. Terapkan pengecualian footer ke seluruh keluarga Record EN/ID. Pertahankan footer pada rute lain yang sudah memilikinya.
- [ ] Periksa radius dan bayangan bagian bawah `.page-sheet` agar tidak menyisakan garis hitam. Jaga tinggi dokumen alami dan scroll vertikal artikel. Pertahankan `.dossier-pager`, kredit, navigasi sebelah kiri, × dan shortcut. Menyembunyikan semua elemen `footer` akan menghilangkan pager juga.
- [ ] Di `DossierPostView.tsx`, hitung progres terhadap jarak gulir aktual sampai ujung pembaca. Ganti asumsi 130 px dan 68% tinggi layar yang dapat menyisakan progres kurang dari 100%. Perbarui sesudah foto, font dan tinggi viewport berubah. Di akhir, bab terakhir harus aktif.
- [ ] Uji langsung pada Produktifkuy dan MotionLab, lalu semua 14 halaman. Gulir sampai End dan lanjutkan wheel. Artikel tetap dapat dibaca sampai selesai, tanpa email raksasa, tangan, tautan global atau ruang kosong. Dari paling bawah, × kembali ke buku yang sama tanpa menyapu semua bab terdahulu.

### Logo buku terpilih

**Usulan gerak** — Satu putaran penuh tiap kali pengguna memilih buku baru. Arah putar utamanya sumbu vertikal dengan sedikit kemiringan tetap. Mulai saat buku yang dituju mendekati tengah, percepat singkat lalu melambat sampai logo kembali terbaca. Target prototipe 0,9–1,2 detik. Pertahankan warna merek, ketebalan tepi dan sorot cahaya dari bentuk tiga dimensi. Hindari pantulan yang membuat logo gelap lenyap di atas sampul.

- [ ] Lepaskan pengaruh koordinat pointer dari rotasi emblem di `RecordEmblem.tsx`. Biarkan sampul dan pratinjau kertas tetap merespons hover seperti sekarang.
- [ ] Satukan pemicu klik buku samping, pilihan keyboard, akhir swipe dan akhir wheel di `OrgBooksStage.tsx`. Mulai sekali untuk pilihan yang menetap. Gunakan identitas buku karena dua entri EISD berbagi model. Klik sampul tengah langsung membuka artikel, termasuk bila putaran belum selesai.
- [ ] Pertahankan satu kanvas aktif, model tersimpan dan gambar cadangan di `emblemRenderer.ts`. Batalkan putaran lama saat berganti cepat, tutup tab atau buka artikel. Kembali dari artikel tidak memutar ulang seluruh rak.
- [ ] Ulangi uji klik pada tepi dan bagian tengah buku samping. Pada satu percobaan klik koordinat belum memindahkan pilihan, sementara klik lewat tombol EISD berhasil. Periksa pengaruh drag dan pemulihan fokus sebelum menyimpulkan penyebabnya.

## 7. Record — ubah catatan singkat menjadi cerita

Pada [Strive Peptides](https://carterogunsola.com/writing/strive-peptides-webgpu), pembaca langsung tahu apa yang sulit, pilihan teknis yang diambil, lalu biaya dari pilihan itu. Detail proses muncul bersama contoh yang bisa dilihat. Bab terakhir menerangkan kapan solusi tersebut kurang cocok. Artikel menggunakan kertas sekitar 816 px, kolom teks 650 px, judul 48/51, subjudul 28/30 dan isi 18/27. Ukuran lokal 816 dan 664 px sudah dekat. Prioritaskan isi dan hubungan antarbab.

**Bentuk artikel.** Pertahankan judul dan periode. Buat ringkasan 2–3 kalimat, lalu mulai dengan situasi spesifik yang dihadapi. Setiap bab menjelaskan tugas pribadi, hal yang dipilih atau dikerjakan, alasan yang bisa dikonfirmasi, dan akibatnya. Letakkan rujukan tepat sesudah klaim yang dibuktikannya. Sisakan galeri, kredit dan pager di bagian bawah. Gunakan penutup yang jujur tentang batas hasil atau tahap berikutnya bila ada sumbernya.

Di `src/data/dossiers.ts`, pisahkan narasi panjang dari `hook`, `bullets` dan `detail` yang dipakai kembali oleh halaman lain. Dukung beberapa paragraf dan rujukan per bab. Jaga ID daftar isi dan pemetaan EN/ID. Tulisan orang pertama membedakan kontribusi Rizky dari kerja tim. Bila satu fakta belum ada, gunakan bagian yang terverifikasi dan catat kebutuhan informasi untuk revisi editorial.

| Buku | Sudut cerita dari data sekarang | Tambahan paling berguna bila tersedia |
|---|---|---|
| MotionLab | Perjalanan lima tahap dari belajar Digital Business ke pitch CareerCode.id selama 7 menit dan tanya jawab 8 menit, lalu kemenangan tim empat orang lewat ObatIn, keanggotaan dan produksi PR. Tautkan pitch, studi kasus serta reel pada tahapnya. | Satu keputusan Rizky saat sprint dan dampaknya pada demo. |
| EISD Practicum | Hubungkan sesi review kode dengan cara modul branching, kerja tim dan HTTP middleware disusun. Warehouse Track dapat menjadi contoh terapan. | Satu masalah mahasiswa yang benar-benar muncul dan contoh perbaikan. |
| EISD HRD | Ceritakan koordinasi anggota dan pemantauan tugas. Nyatakan Company Visit masih dalam rencana sampai ada bukti pelaksanaan. | Contoh alur koordinasi atau tugas yang sempat tersendat. |
| DASPRO SQL | Bagaimana empat kelas, termasuk satu kelas berbahasa Inggris, berlatih dari join sampai trigger dan mendapat umpan balik individual setiap minggu. | Contoh query yang dibetulkan dan cara menjelaskannya. |
| CCI | Jelaskan alur konten CMS Pelita Bahagia, status publikasi, API dan batas prototipe Midtrans. Samakan rujukan proyek antara Work dan Record. | Satu keputusan backend yang menjadi tanggung jawab pribadi. |
| SRE | Pisahkan peran staf, pengiriman sedikitnya lima proposal SREssay, serta dua kegiatan LO dan dokumentasi. Bedakan proposal terkirim dari sponsor diterima. | Satu kejadian lapangan yang menggambarkan peran LO. |
| Produktifkuy | Tunjukkan siklus kerja, dari pembagian tanggung jawab dan koordinasi mitra sampai LPJ serta evaluasi. Minimal tiga acara per bulan, 100+ peserta aktif per siklus. | Satu masukan peserta dan perubahan yang dilakukan pada program berikutnya. |

**Temuan CCI.** Tautan di [dossiers.ts](../../../src/data/dossiers.ts#L525) memberi 404 saat dicek melalui API GitHub. Penyebabnya belum diketahui. [Repo tim dari Work](https://github.com/zoeeyy21/CMS-PelitaBahagia) dapat dibaca publik. Gunakan tautan tim yang sama dengan [studi kasus](../../../src/data/site.ts#L403) saat implementasi dan beri label yang membedakan proyek tim dari kontribusi pribadi.

**Contoh pembuka Produktifkuy, draf berdasarkan [data yang tersedia](../../../src/data/site.ts#L666)**

> Dari Juli sampai Desember 2025, aku membantu tim Produktifkuy menjalankan sedikitnya tiga webinar atau lokakarya setiap bulan. Tiap siklus diikuti 100 peserta aktif atau lebih.
>
> Sebelum acara, aku menyusun jadwal, membagi tugas, dan memantau progres bersama tim editorial dan mitra. Setelah acara, aku menyiapkan laporan pertanggungjawaban dan merangkum masukan peserta untuk memperbaiki pelaksanaan program berikutnya.

Angka berlaku per siklus. Hindari mengubahnya menjadi angka per acara. Contoh perubahan konkret akan membuat paragraf terakhir lebih kuat ketika datanya tersedia.

### Semua pratinjau dokumentasi dalam bidang 16:9

Ke-16 thumbnail sudah ditinjau. Ada 7 foto MotionLab, 3 EISD Practicum, 1 EISD HRD, 2 DASPRO dan 3 SRE. CCI dan Produktifkuy belum punya dokumentasi foto. Hindari galeri kosong. Pengaturan komposisi dikhususkan untuk Record karena delapan foto juga muncul di Home.

| Aset atau kelompok | Perlakuan awal | Pemeriksaan saat implementasi |
|---|---|---|
| Delapan foto asli 16:9 | Pertahankan bingkai penuh. | Tidak ada zoom tambahan atau distorsi. |
| `motion-pitch` | Gambar sedikit lebih lebar. Pertahankan sisi kiri saat memangkas sisi kanan. | Kepala peserta kiri dan layar presentasi tetap masuk. |
| `motion-awarding`, `eisd-group` | Uji potongan vertikal sekitar fokus 50% dan 61%. | Barisan orang, papan dan peserta sisi kanan terlihat. |
| `motion-db-portrait` pada screenshot 09 | Pada thumbnail 480 × 853, coba ambil area y 268–538. Posisi vertikal 46% dari selisih tinggi sesuai titik fokus yang sudah ada. | Empat wajah serta dua papan penghargaan terlihat bersamaan. |
| `eisd-team` | Jarak antara dua baris wajah terlalu tinggi untuk potongan penuh 16:9. Gunakan foto utuh pada alas kertas horizontal dengan keterangan di samping. | Seluruh wajah tetap masuk. |
| `sre-team`, `sre-pair` | Mulai di sekitar y 245 dan 232 pada thumbnail 480 × 640. Sesuaikan bila pemberian hadiah atau kepala tersentuh tepi. | Gunakan alas horizontal bila wajah dan benda yang diserahkan tidak muat bersamaan. |
| `sre-collage` | Pertahankan dua momen dan teks pemisah di dalam bidang lanskap dengan alas. | Kolase tetap dapat dibaca penuh saat diperbesar. |

Di `DossierGallery.tsx` dan `Reader.module.css`, hilangkan pengecualian pratinjau potret selebar 420 px. Tetapkan ukuran sebelum gambar termuat. Pertahankan file asli, teks alternatif, caption, tombol perbesar, navigasi galeri dan rasio asli di penampil besar. Uji seluruh 16 bingkai pada desktop serta ponsel. Koordinat di atas adalah usulan potongan, belum hasil render.

## 8. Work — List dan Grid yang tetap mengenali empat karya

**Batas perubahan.** `WorkIndexView.tsx` menangani ObatIn, Warehouse Track, CMS Pelita Bahagia dan CareerCode.id. Versi sekarang menampilkan List sebagai tabel ringkasan selebar 1176 px dengan tinggi baris 120–143 px, serta Grid dua kolom dengan kartu sekitar 577 × 486 px. Wheel tetap memakai bentuk, urutan, interaksi dan mode awal yang sudah disetujui. Pertahankan dock di bawah tengah untuk ketiga tampilan.

### List

- Di [Lab](https://carterogunsola.com/lab) pada lebar 1512, teks dimulai sekitar 30 px dari kiri, berukuran 64 px dengan langkah baris 71 px. Warna baris pasif sekitar 70% tinta. Baris aktif menguat dan memperlihatkan kategori kecil. Buat judul utama menjadi nama proyek. Deskripsi panjang tetap tersedia pada studi kasus.
- Preview 352 × 264 dengan jarak 30 px dari kanan memakai rasio 4:3. Pusat vertikalnya mengikuti baris aktif dengan redaman. Contoh pengukuran pada y 319 menghasilkan sisi atas preview sekitar 187,5. Uji batas atas dan bawah agar kontrol tema dan dock tetap bisa ditekan. Transisikan media lama ke media baru setelah aset siap. Gunakan gambar dan poster proyek Rizky yang benar.
- Judul bergerak sebagai satu kolom dengan momentum dan memudar di tepi. Pilihan mengikuti baris di bawah pointer setelah scroll, meski mouse diam. Navigasi Tab dan panah menyelaraskan preview. Untuk empat karya, gunakan pengulangan visual seperlunya agar layar terisi seperti acuan. Pertahankan hanya empat tujuan unik untuk keyboard dan pembaca layar. Hindari menciptakan nama baru atau menampilkan dua salinan bersebelahan.
- Di layar sempit, pertahankan nama utuh dan tempatkan satu preview di area yang tidak menimpa teks. Ketukan pertama pada item baru memilihnya. Ketukan item aktif atau tombol buka menuju detail. Tautan keyboard tetap bisa dibuka dengan Enter.

### Grid

- Pada referensi, ukuran dasar media sekitar 287 × 216 px, tinggi total 245 px dengan keterangan. Terlihat sekitar empat kartu utama melintang dan potongan tetangga di tepi. Foto mengisi bidang, nama dan kategori kecil duduk di bawah. Hilangkan panel deskripsi tinggi dari Grid lokal.
- Susun bidang yang bisa digeser horizontal dan vertikal. Pada percobaan drag sekitar 231 px ke kanan dan 60 px ke atas, gambar bergerak di kedua sumbu dan masih bergeser setelah dilepas. Gerak mengikuti kecepatan terakhir lalu melambat. Skala, kemiringan dan perspektif berubah halus menurut jarak dari pointer dan pusat layar.
- Susun empat karya dengan urutan yang digeser per baris agar tetangga tidak identik. Daur ulang posisi di luar layar. Gunakan satu sumber gambar dan satu tujuan semantik untuk setiap proyek. Salinan visual di tepi tetap bisa dipilih lewat pemetaan ke proyek asli. Uji versi empat karya terhadap screenshot. Cek keterbacaan sebelum memperbanyak pengulangan.
- Klik tanpa drag membuka detail. Sesudah drag, jangan menjalankan navigasi. Untuk ponsel, utamakan swipe dan teks yang terbaca. Pada reduced motion, berikan daftar atau grid yang stabil dengan empat tautan tanpa duplikasi visual dan tanpa lemparan inersia.

### Pergantian mode

Gunakan satu ID proyek aktif. Ambil posisi visual kartu terpilih sebelum mode berubah. Pindahkan media ke lokasi barunya, lalu biarkan tetangga bergerak keluar atau menyusun diri kembali. List melepas preview samping saat kartu Grid mulai terlihat. Target awal perpindahan 0,55–0,8 detik dengan selisih kecil antarbaris. Hindari layar kosong dan pengulangan transisi halaman. Pergantian cepat harus berlanjut dari posisi visual terakhir. Tombol mode, header dan bahasa tidak ikut terseret. Kembali dari detail memulihkan mode, fokus dan proyek sebelumnya.

## 9. Kertas, 3D dan kelancaran

### Tekstur tetap di mode terang dan gelap

Di `globals.css` pola statis `--sheet-tex` pada latar utama bergantung pada `data-printed`. `ClientOverlays.tsx` tidak memasang atribut itu pada lembar utama. Di `PaperRippleCanvas.tsx`, pola titik dinamis muncul ketika energi gerakan cukup tinggi. Ini menjelaskan mengapa permukaan versi lokal terlihat rata setelah pointer berhenti.

1. **Dasar.** Uji warna kertas terang lebih netral seperti screenshot 03, dengan arang gelap pada tema kedua. Pertahankan aksen cobalt, identitas herky. dan kontras teks. Buat lapisan permanen berisi serat tipis, garis lipat tak seragam dan titik diagonal 45° dengan intensitas yang berubah perlahan menurut area. Mulai dari jarak 4–6 px CSS. Cek pada layar 1× dan 2× agar titik tidak membentuk moiré.
2. **Respons.** Gunakan bidang bergerak yang ada untuk meninggalkan jejak titik tidak merata mengikuti lintasan pointer, kemudian pulihkan cetakan dasar. Pastikan kanvas yang menutup latar tidak menimpa pola diam. Uji terang dan gelap terpisah, termasuk saat tema diubah di tengah efek. Bekukan simulasi setelah jejak hilang.
3. **Keterbacaan.** Kurangi intensitas di tengah kertas artikel. Foto, wajah, logo dan huruf kecil tidak mendapat lapisan bintik di atasnya. Home, Work, MotionLab, Record dan About berbagi bahan dasar. Uji juga permukaan khusus yang menutup lapisan global. Tanpa akselerasi grafis atau saat reduced motion aktif, tekstur statis tetap ada.

### Pembagian kerja renderer

| Bagian | Implementasi yang direncanakan | Pemeriksaan |
|---|---|---|
| Scroll artikel dan halaman panjang | [Lenis](https://github.com/darkroomengineering/lenis#gsap-scrolltrigger) sudah aktif di `src/engine/scroll.ts` dengan lerp 0,1 dan ticker GSAP. Pertahankan satu instance. Ukur latensi input, sinkronkan awal dan akhir transisi rute dan perubahan tinggi artikel. | Scroll native sentuh tetap lancar. Tidak ada dorongan kedua saat melepas trackpad. TOC, Back, dialog dan mode reduced motion bekerja. |
| Panggung Work dan Record | Satu pengelola input per panggung. Periksa `data-lenis-prevent`, listener wheel, drag, dan panah saat dialog terbuka. Hentikan pembaruan transform saat stabil. Jika redaman Wheel bergantung jumlah frame, kalibrasi berbasis waktu tanpa mengubah rasa pada 60 Hz. | Bandingkan Wheel sebelum dan sesudah. Uji 60 dan 120 Hz bila perangkat tersedia, termasuk saat pengguna cepat berganti mode. |
| Emblem dan vinil | Pertahankan mesh Three.js aktif di Record. Prototipe vinil sebagai benda 3D dengan ketebalan, pencahayaan, poros piringan dan engsel jarum yang benar. Label teks, kontrol dan fokus tetap di DOM. Pakai transform ringan untuk kertas serta foto. | Muat per rute dan ketika terlihat. Hentikan render saat objek tertutup atau tab tersembunyi. Sediakan gambar statis yang tetap memuat status dan tautan. |
| WebGPU | Uji [Three.js WebGPURenderer](https://threejs.org/docs/pages/WebGPURenderer.html) pada vinil dahulu, dengan WebGL2 sebagai jalur cadangan. Bandingkan visual dan biaya awal dengan renderer yang ada. Simulasi jejak kertas bisa menjadi uji kedua bila profil menunjukkan beban GPU. | Uji adapter tidak tersedia, perangkat hilang dan shader gagal. Hindari menjalankan dua renderer untuk benda yang sama. Aktifkan jalur produksi berdasarkan hasil ukur. |

**Tolok ukur.** Pada [pengukuran terdahulu](2026-12-22-herky-verifikasi.md#performa-dan-batas-pengujian), median frame terlama saat membuka EISD adalah 47,1 ms dengan cache kosong dan 38,4 ms dengan cache hangat. Ada satu frame 53,6 ms dengan 26 ms untuk gaya dan tata letak. Ini alasan untuk memeriksa pengukuran DOM berulang, perubahan layout, decoding foto dan pemanasan shader secara terpisah.

Ulangi lima kali per kondisi sebelum dan sesudah pada perangkat yang sama. Catat median frame terlama, p95 waktu frame saat bergerak, jumlah frame di atas 50 ms, waktu sampai kertas muncul, waktu sampai × responsif, transfer awal dan biaya saat diam. Anggaran per frame pada 60 Hz sekitar 16,7 ms dan pada 120 Hz sekitar 8,3 ms. Target untuk sesi uji adalah mengurangi lonjakan tanpa menambah beban awal Home atau menunda klik. Simpan catatan penurunan performa dan perangkat yang belum diuji. Jangan menyimpulkan kelancaran dari angka FPS sesaat.

## 10. Urutan implementasi dan pembagian swarm

| Tahap | Penanggung jawab | Pekerjaan dan batas berkas |
|---|---|---|
| 0 · Sebelum edit | Integrator | Simpan tangkapan Chrome dan profil awal. Tetapkan kontrak input, ukuran, fallback dan state aktif. Verifikasi docs Next.js lokal sebelum menulis kode. |
| 1 · Fondasi | Integrator | Aturan footer, tekstur permanen, `ClientOverlays.tsx`, `globals.css`, `PaperRippleCanvas.tsx` dan mesin scroll. Jaga CSS bersama di satu tangan. |
| 2A · Paralel | Agen About | `components/about/`, `AboutView.tsx`, rute data baru dan album. Selesaikan interaksi dua tahap lebih dulu. Uji status GitHub dan Spotify dengan data uji terisolasi, dilanjutkan sambungan pemilik bila siap. |
| 2B · Paralel | Agen Record | `components/record/`, `DossierPostView.tsx`, data dossier dan dokumentasi. Selesaikan batas pembaca, putaran, bingkai foto dan naskah EN/ID. |
| 2C · Paralel | Agen Work | `WorkIndexView.tsx` dan gaya terisolasi untuk List/Grid. Jaga Wheel. Uji transisi, fokus, input dan rute balik. |
| 3 · Integrasi | Integrator dan pemilik tiap bagian | Cocokkan gerak antarrute. Verifikasi akses API, fallback, tab tersembunyi, navigasi cepat, anggaran performa dan mode perangkat. Jangan menggabungkan perubahan pada data bersama sebelum mengecek semua pemakainya. |
| 4 · Verifikasi | Integrator | Jalankan lint, pemeriksaan tipe, build produksi dan seluruh tes. Buka hasil build baru di Chrome satu per satu. Catat bukti, koreksi masalah, lalu ulangi tes yang terdampak. |

**Pemeriksaan produksi berikutnya.** Dari root proyek, gunakan `npm run lint`, `npx tsc --noEmit`, `git diff --check`, dan `npm run build`. Gunakan server baru untuk build ini pada port lokal yang tersedia. Arahkan `BASE_URL` ke server tersebut ketika menjalankan `node --test --test-concurrency=1 tests/portfolio/*.spec.mjs`. Pisahkan pengukuran performa dari sesi interaktif. Perluas tes yang masih mengasumsikan susunan lama. Pertahankan pemeriksaan navigasi, keyboard, fokus dan fallback.

### Daftar uji Chrome setelah build

- [ ] Home dan seluruh permukaan utama. Bandingkan light/dark ketika diam, sesudah gerakan pointer, saat efek hilang dan tanpa GPU.
- [ ] About. Uji klik tepat di label About me sebelum fokus, klik kedua, tas, piala, sosial, klik luar dua kali, Esc, ×, Tab, ⌘K dan perubahan bahasa. Cocokkan geometri di 1512 × 861 dan uji laptop lebih pendek.
- [ ] Aktivitas. Organisasi bawaan, GitHub, hari tanpa kontribusi, jaringan gagal dan kembali ke organisasi. Spotify. Uji sedang diputar, pause, terakhir, kosong, 401, 429, putus koneksi dan buka tautan. Jangan mencatat token ke bukti QA.
- [ ] Hobby. Bandingkan keadaan tumpukan, kipas, hover kiri/tengah/kanan, swipe, pembesaran, tautan langsung, Back dan Forward. Pastikan 17 item Stack beserta tautan dan ikon tetap cocok dengan baseline.
- [ ] Work. Periksa enam arah perpindahan antarmode termasuk klik cepat, keempat proyek, drag dari gambar, panah, Enter dan kembali dari detail. Cek ulang Cinema MotionLab.
- [ ] Rak. Pilih tujuh buku, termasuk EISD berturut-turut, pindah cepat, buka ketika sedang berputar dan kembali dari akhir artikel. Uji tanpa WebGPU, tanpa WebGL dan dengan reduced motion.
- [ ] Artikel. Buka `motionlab`, `eisd-practicum`, `eisd-hrd`, `daspro-sql`, `cci`, `sre` dan `produktifkuy` pada kedua bahasa. Baca sampai bawah, cek TOC, progres, pager, kredit, 16 pratinjau dan 16 versi besar. Periksa Home agar crop-nya tidak berubah.
- [ ] Jalankan skenario utama di desktop, tablet, 390 × 844 dan 320 px, keyboard, zoom 200%, reduced motion dan jaringan lambat. Pisahkan hasil emulasi dari perangkat fisik. Laporkan masalah terbuka dan bukti per rute.

**Batas tahap ini.** Implementasi, login Spotify, pembuatan kredensial, build baru dan rilis belum dilakukan. Detail yang memerlukan informasi baru dari Rizky dicatat di tabel editorial. Pekerjaan visual dapat berjalan dengan aset yang sudah ada.
