# Portfolio herky. · Hasil revisi 27 Desember 2026

[Preview lokal](http://127.0.0.1:3311/about) · [Rancangan dan referensi](2026-12-26-herky-gerak-dan-record.md)

Build produksi lokal berhasil. Next.js menghasilkan 42 halaman statis dan menyediakan dua endpoint dinamis. Pemeriksaan TypeScript, ESLint dan `git diff --check` lulus. Tidak ada perubahan di situs publik.

## Yang sudah diperiksa

| Bagian | Hasil |
| --- | --- |
| About | Klik pertama mengangkat kartu, klik kedua membuka surat. Klik di luar atau Esc mundur satu tahap. Pengalaman, penghargaan, sosial, CV, menu keyboard dan 17 item Stack diuji. |
| Aktivitas | Enam organisasi menjadi tampilan awal. Sakelar mengambil 26 minggu kalender GitHub. Saat dicek, profil publik herkkyy mencatat 124 kontribusi dalam 182 hari. Total berubah mengikuti tanggal. |
| Vinil | Chrome desktop memakai WebGPU. Tes juga memeriksa WebGL 2, hilangnya konteks, animasi terbatas dan fallback statis. Selama akun belum dihubungkan, tautan mengarah ke profil Spotify. |
| Hobby | Tujuh cetakan beralih dari tumpukan ke kipas. Hover tiap foto, sentuhan, pembesaran, tautan langsung, Back dan Forward lulus. |
| Work | Wheel tetap menjadi mode awal. List dan Grid menjaga proyek aktif. Uji mencakup perpindahan cepat, drag, keyboard, layar sentuh dan kembali dari detail. |
| MotionLab | Latar kertas mengikuti tema, area video tetap gelap. Cinema lulus dalam dua bahasa. |
| Record | Tujuh emblem berputar saat buku dipilih. Artikel berakhir pada navigasi antar-buku, dengan progres 100%. Daftar isi yang panjang bisa digulir sendiri. Tautan CCI mengikuti repositori tim yang dipakai di Work. |
| Dokumentasi | 16 pratinjau memakai bidang 16:9. Tiga foto memakai bingkai agar subjek utuh. Saat diperbesar, gambar mempertahankan rasio asli. CCI dan Produktifkuy belum memiliki foto. |

Chrome otomatis lulus 90 skenario fungsional dan lima skenario performa. Tujuh tes server lulus, termasuk uji simulasi callback OAuth untuk akun benar, akun salah, state salah, dan pemutusan akses lokal. Uji ponsel, tablet dan zoom menggunakan emulasi. Pengujian performa tidak mencakup layar 120 Hz fisik.

Chrome desktop juga dipakai meninjau Home, About, Hobby, Work, MotionLab, ketujuh sampul serta artikel Produktifkuy, MotionLab, EISD Practicum, EISD HRD dan DASPRO. Konektor Chrome terputus sebelum pemeriksaan manual artikel CCI dan SRE selesai. Kedua artikel lulus tes otomatis bahasa Indonesia dan Inggris.

## Waktu membuka EISD Practicum

Lima pengulangan per kondisi di Chrome lokal. Kolom frame terlama memakai median dari lima nilai maksimum. P95 memakai gabungan durasi frame dalam tiap kondisi. Hasil dipengaruhi beban mesin dan waktu pengujian.

| Metrik | Awal, cache kosong | Revisi, cache kosong | Awal, cache hangat | Revisi, cache hangat |
| --- | ---: | ---: | ---: | ---: |
| Artikel mulai terlihat | 368,4 ms | 364,3 ms | 357,2 ms | 351,2 ms |
| Tombol tutup siap | 927,0 ms | 928,0 ms | 927,3 ms | 926,4 ms |
| Frame terlama | 47,6 ms | 47,0 ms | 40,2 ms | 35,8 ms |
| P95 per frame | 17,8 ms | 18,2 ms | 19,0 ms | 19,0 ms |
| Frame di atas 50 ms | 2 | 0 | 1 | 0 |
| Transfer sesudah klik | 269.465 B | 163.889 B | 1.465 B | 1.165 B |

Waktu kemunculan artikel sedikit membaik. P95 pada cache kosong bertambah 0,4 ms. Perubahan ini belum membuktikan 60 fps stabil. Dalam urutan kunjungan yang sama, transfer Home naik dari 638 ke 651 kB dan About dari 215 ke 663 kB. About sekarang memuat adegan 3D beserta gambar album. Transfer lanjutan ke Hobby turun dari 259 ke 40 kB. Home tidak memuat adegan Three.js rak ataupun vinil.

## Menghubungkan Spotify pemilik

Tautan profil cukup untuk membuka akun publik. Untuk menampilkan lagu saat ini atau terakhir diputar, aplikasi membutuhkan [persetujuan pemilik melalui OAuth dengan PKCE](https://developer.spotify.com/documentation/web-api/tutorials/code-pkce-flow).

1. Di [Spotify Developer Dashboard](https://developer.spotify.com/dashboard), pilih atau buat aplikasi Web API milikmu. Daftarkan [alamat callback loopback](https://developer.spotify.com/documentation/web-api/concepts/redirect_uri) persis `http://127.0.0.1:3327/callback`.
2. Di folder proyek jalankan `npm run spotify:connect`. Masukkan Client ID saat diminta. Client Secret tidak diperlukan. Jangan kirim kredensial atau tautan hasil otorisasi lewat chat.
3. Buka [koneksi lokal](http://127.0.0.1:3327) dalam lima menit. Masuk menggunakan [akun pemilik](https://open.spotify.com/user/31ijqr5vpsguucd246mtirwspacu). Setujui izin membaca lagu saat ini dan riwayat terakhir. Skrip memastikan profil yang masuk sesuai sebelum menyimpan token di direktori pengguna di luar proyek.
4. Mulai ulang proses Next.js lalu buka [About](http://127.0.0.1:3311/about). Ketika lagu dimainkan, layar menampilkan judul dan artis. Saat dijeda, layar menampilkan lagu terakhir. Pembaruan sekitar 30 detik saat pemutar terlihat. Tidak ada audio yang diputar di situs.

Untuk memutus koneksi lokal, jalankan `npm run spotify:disconnect`, mulai ulang server dan [cabut akses aplikasi](https://www.spotify.com/account/apps/). Jika akses kedaluwarsa, ulangi proses koneksi. Di server hosting, gunakan penyimpanan rahasia untuk `SPOTIFY_CLIENT_ID` dan `SPOTIFY_REFRESH_TOKEN` dan hapus keduanya ketika memutus akses. Periksa ketentuan akses akun pengembang sebelum rilis publik.

## Cara mengulang pengujian

Gunakan Node 24 dan Google Chrome. Setelah `npm run build`, jalankan `npm run start -- -H 127.0.0.1 -p 3311` di satu terminal. Di terminal lain jalankan perintah berikut.

```sh
export BASE_URL=http://127.0.0.1:3311
export QA_DIR="$(mktemp -d)"
node --test tests/server/*.spec.mjs
node --test --test-concurrency=1 tests/portfolio/*.spec.mjs
```
