# Laporan Progres Lengkap & Dokumentasi Arsitektur Portofolio Rizky Ananda Herly (`herky.`)

**Repositori / Workspace:** `/Applications/XAMPP/xamppfiles/htdocs/Portfolio-fix`
**Cabang Git Aktif:** `nyoba2` (seluruh perubahan terisolasi aman dari `main`)
**Stack Utama:** Next.js `16.4.6` (App Router, Turbopack, React `19.3`), TypeScript `5`, Tailwind CSS `4.3`, GSAP `3.15` (`ScrollTrigger`), Lenis `1.3`, OGL `1.0` (WebGL Shaders), Radix UI Dialog (`Presence`), `cmdk`.
**Status Verifikasi Akhir:**
- `npm run lint` (`eslint`): **LULUS** (`0` error, `0` warning)
- `npx tsc --noEmit`: **LULUS** (`0` error tipe)
- `npm run build` (`next build`): **LULUS** (`38/38` halaman statis & SSG terbangun bersih)
- Unit & Regression Tests (`task2_v8_veil_timing.mts`, `task4_v8_dossier_relay.mts`, `final_review_fixes.mts`): **LULUS 100%**
- QA Interaktif Multi-Viewport Playwright (`1440×805`, `1440×774`, `768×1024`, `390×844` pada tema **Dark Charcoal** & **Light Warm Paper**): **LULUS** (`23` bukti tangkapan layar, `17` interaksi klik terverifikasi, `0` console/page/HTTP error, `0px` horizontal overflow)
- Ekosistem `.agents/`: **56 `SKILL.md` tervalidasi** + **2 bundel Plugin MCP** (`codebase-memory` & `graphify`)

---

## Daftar Isi
1. [Kronologi Evolusi Proyek (Fase 1 sampai Fase 9)](#1-kronologi-evolusi-proyek-fase-1-sampai-fase-9)
2. [Analisis Mendalam & Integrasi 4 Repositori GitHub Baru](#2-analisis-mendalam--integrasi-4-repositori-github-baru)
3. [Inventaris Seluruh Skill & Plugin di `.agents/` (56 Skill + 2 MCP Plugin)](#3-inventaris-seluruh-skill--plugin-di-agents-56-skill--2-mcp-plugin)
4. [Peta Rute Bilingual (`38` Halaman) & Inventaris Perubahan File `src/`](#4-peta-rute-bilingual-38-halaman--inventaris-perubahan-file-src)
5. [Rekaman Keputusan Teknis (*Rulings*), *Deferred Minors*, & *Antislop Delivery Gate*](#5-rekaman-keputusan-teknis-rulings-deferred-minors--antislop-delivery-gate)

---

## 1. Kronologi Evolusi Proyek (Fase 1 sampai Fase 9)

Bagian ini merangkum seluruh perjalanan, diskusi desain (*Grill-Me*), pemecahan masalah (*debugging*), dan perubahan kode dari pesan pertama hingga akhir percakapan ini.

### Fase 1 (`v1`) — Strategi Portofolio, Guardrail Faktual, & Fondasi Next.js 16.4.6
- **Tujuan Awal:** Membangun portofolio personal bilingual (`EN` dan `ID`) berstandar Awwwards untuk **Rizky Ananda Herly** (*Information Systems, Telkom University*), dengan fokus pada peran *Backend, Database Design, & Digital Business*.
- **Integrasi Skill Awal:** Memasang koleksi skill desain dan motion ke `.agents/skills/`: `awwwards`, `awwwards-design-md`, `awwwards-inspiration`, `awwwards-motion-study`, `awwwards-section-loop`, `impeccable`, `jury`, `motion-authoring`, dan `ui-ux-pro-max`.
- **Penguncian Data Faktual & Batas Atribusi (`src/data/site.ts`, `src/data/dossiers.ts`):**
  1. **01 · ObatIn** (*MotionHack 5.0 · 1st Place Winner*): Menegaskan batas peran pribadi (*Digital Business*: PRD, ruang lingkup MVP, model bisnis freemium, proyeksi finansial, sinkronisasi lintas tim 4 hari, *pitch deck*) dalam tim 4 orang, menggunakan video asli `ObatIn_Final_1080p.mp4`.
  2. **02 · Warehouse Track (WMS)**: Sistem manajemen gudang dengan video demo WMS asli serta diagram skema basis data interaktif (`src/components/WmsErdDiagram.tsx`).
  3. **03 · Pelita Bahagia**: Studi kasus sistem dan alur operasional terverifikasi.
  4. **04 · CareerCode.id**: Dipisahkan secara jujur sebagai **Concept & Pitch Assignment (bukan aplikasi yang dibangun penuh)** di rute khusus `/work/careercode` dengan penampil *slide deck* interaktif (`src/components/views/PitchCaseView.tsx`).
  5. **MotionLab PR Creative Works**: 5 karya video promosi/kampanye asli di `/motionlab` lengkap dengan ruang pemutaran modal audio (`src/components/CinemaModal.tsx`).
  6. **Aset Pendukung**: Pembuatan generator CV PDF (`make_cv.swift`) dan sistem ikon vektor teknologi (`src/components/BrandIcon.tsx`, `src/data/brandPaths.json`, `src/assets/logos/`).

### Fase 2 (`v2`) — Penyederhanaan Hero `sbwebdesign.ch` & Efek Air/Kertas WebGL OGL
- **Masalah yang Diselesaikan:** Tampilan awal versi pertama terasa terlalu padat informasi sehingga memusingkan pengunjung pada detik pertama.
- **Perubahan Utama:**
  - Merombak halaman pembuka (`/`) mengikuti kejernihan *storytelling* **Seiler & Bruttel (`sbwebdesign.ch`)** yang langsung ke inti pesan (*to-the-point*).
  - Membangun `src/components/PaperRippleCanvas.tsx`: kanvas shader WebGL berbasis **OGL** yang menghasilkan efek riak gelombang (*water/ink ripple*) halus pada latar belakang kertas bertekstur ketika kursor digerakkan atau ditekan, terinspirasi dari **Carter Ogunsola (`carterogunsola.com`)**.

### Fase 3 (`v3`) — Integrasi Filter Kualitas `miqdadbadjuber/anti-slop`
- **Perubahan Utama:**
  - Memasang 7 modul `antislop` ke `.agents/skills/` (`antislop`, `antislop-ui`, `antislop-copywriting`, `antislop-human` beserta `contrast-check.py`, `antislop-layoutmobile`, `antislop-code`, dan `antislop-pixel`).
  - Menambahkan blok penunjuk resmi `<!-- antislop:start --> ... <!-- antislop:end -->` ke `AGENTS.md` sehingga setiap perubahan UI, teks, kontras warna, aksesibilitas keyboard, dan tata letak *mobile* melewati standar *Craftsmanship* (`C-1` s.d. `C-5`) dan *Mandatory Rules* (`R-01` s.d. `R-40`).

### Fase 4 (`v4`) — Pemisahan Sub-Rute Sejati, `PaperVeil` Unskippable, & Roda Karya `/work`
- **Masalah yang Diselesaikan:** Navigasi berbasis `#anchor` satu halaman terasa penuh; pengguna menginginkan arsitektur sub-rute terpisah seperti `carterogunsola.com` dengan transisi kertas robek yang *smooth* dan tidak *skippable*.
- **Perubahan Utama:**
  - Memecah arsitektur menjadi rute App Router penuh (`/` & `/id`, `/work` & `/id/work`, `/work/[slug]`, `/work/careercode`, `/motionlab`, `/record`, `/about`).
  - Membangun `src/components/PaperVeil.tsx`, `src/engine/veil.ts`, `src/engine/loader.ts`, dan `src/engine/transition.ts`: preloader awal dan tirai transisi kertas robek (*torn-paper shader veil*) setiap berpindah sub-rute.
  - Membangun `src/components/views/WorkIndexView.tsx`: panggung **Twin Rotary Press Wheel** (roda putar proyek ala Carter) lengkap dengan sakelar tampilan `List | Wheel | Grid`.
  - Membangun `src/components/LogoOdometer.tsx`: indikator nama rute bergaya odometer mekanis di kiri atas Header.

### Fase 5 (`v5`) — Stabilisasi Scroll Lenis, Siklus Preloader, & Sinkronisasi Shader
- **Masalah yang Diselesaikan:** Bug lompatan posisi *scroll* saat berpindah halaman dan ketidaksinkronan pembukaan preloader terhadap animasi masuk elemen halaman.
- **Perubahan Utama:**
  - Menyatukan orkestrasi siklus halaman di `src/engine/index.ts`, `src/engine/next.tsx`, `src/engine/scroll.ts`, dan `src/engine/reveal.ts` (`stopScroll()` saat tirai menutup -> `resetScroll()` -> `ScrollTrigger.refresh()` -> event `rh:veil-reveal` saat tirai membuka).

### Fase 6 (`v6`) — Studi Motion `sbwebdesign.ch`, Fix 404 `/hybridaction`, Highlight-Only MotionLab, Mobile 60fps, Potret Partikel, & Buku 3D
- **Masalah yang Diselesaikan & Fitur Baru:**
  1. **Fix Spam Log `404 /hybridaction/zybTrackerStatisticsAction`:** Menambahkan `src/app/hybridaction/[...slug]/route.ts` yang mengembalikan respons `204` / callback JSONP kosong sehingga log server Next.js bersih dari gangguan pelacak ekstensi browser.
  2. **MotionLab Highlight-Only Video (`src/components/ViewportVideo.tsx`, `src/components/views/MotionLabView.tsx`):** Memastikan seluruh video di `/motionlab` diam saat tidak disorot (`playingAtRest === 0`) dan **hanya memutar baris yang sedang di-*highlight* kursor**, serta memicu *preload* video pratinjau karya di beranda sejak awal agar muncul instan tanpa jeda gerak kursor.
  3. **Performa Mobile `60fps` (`src/engine/scroll.ts`, `src/engine/env.ts`):** Menonaktifkan pembajakan *scroll* JS (Lenis) pada perangkat sentuh (`isTouch()`) sehingga ponsel memakai *native OS inertial touch scroll* yang mulus tanpa patah-patah, ditambah `ScrollTrigger.config({ ignoreMobileResize: true })`.
  4. **Potret Wajah Partikel Kode (`src/components/record/ParticlePortrait.tsx`):** Kanvas WebGL `GL_POINTS` yang menyusun potret wajah Rizky dari karakter kode dan merespons sapuan kursor dengan gelombang warna radial (terinspirasi `sbwebdesign.ch/about`).
  5. **Panggung 7 Buku 3D Organisasi & Pengalaman (`src/components/record/OrgBooksStage.tsx`):** Mengubah daftar rekam jejak menjadi 7 buku *hardcover* 3D interaktif (`MotionLab`, `EISD Practicum`, `EISD HRD`, `DASPRO SQL`, `CCI`, `SRE`, `Produktifkuy`) lengkap dengan 7 aset patung emblem 3D khusus di `public/media/dossiers/*.png`.

### Fase 7 (`v7`) — Integrasi `obra/superpowers`, Diagnosa Error Ekstensi `QuestionAI`, Zero-Collision Chrome, & 14 Rute SSG `/record/[slug]`
- **Integrasi `obra/superpowers`:** Memasang 14 skill metodologi *software engineering* ke `.agents/skills/` (`brainstorming`, `writing-plans`, `executing-plans`, `subagent-driven-development`, `test-driven-development`, `systematic-debugging`, `verification-before-completion`, `requesting-code-review`, `receiving-code-review`, `dispatching-parallel-agents`, `finishing-a-development-branch`, `using-git-worktrees`, `using-superpowers`, `diagnosing-superpowers`).
- **Diagnosa Forensik Error `autotrack.studyquicks.com` & `webpage-copilot.688f0baf.js`:**
  - Membuktikan lewat jejak *stack trace* (`chrome-extension://hajphibbdloomfdkeoejchiikjggnaif/webpage-copilot.688f0baf.js` dan parameter `ets` yang memuat daftar ekstensi Chrome pengguna) bahwa error `ERR_CONNECTION_REFUSED` dan `Uncaught TypeError: h[y] is not a function` berasal 100% dari ekstensi Chrome **QuestionAI Homework Powered AI Assistant** yang gagal menghubungi server log eksternalnya, **bukan** dari bundel Next.js portofolio.
- **Arsitektur Zero-Collision Header + Quick Utility Dock (`src/components/Header.tsx`, `src/components/headerState.ts`):**
  - Header otomatis merampingkan baris telemetri setelah `40px` (`is-compact`), bersembunyi ke atas saat *scroll down* melewati `88px` (`is-away`), dan kembali muncul saat *scroll up* atau kursor menyentuh tepi atas `<= 28px`.
  - Saat Header bersembunyi, muncul **Quick Utility Dock** ringkas di kanan bawah (`EN/ID · Theme · ⌘K · Menu`) sehingga tombol ganti bahasa/tema selalu terjangkau tanpa menabrak `rizkyherly14@gmail.com` di Footer pada layar laptop pendek `1440×774` (`sticky` Footer hanya aktif pada `@media (min-width: 960px) and (min-height: 880px)`).
- **Kursor OS Native + Dual Studio Assistant Cursors (`src/components/AssistantCursors.tsx`):**
  - Menghapus `src/components/CustomCursor.tsx` sepenuhnya.
  - Menghadirkan dua kursor asisten Figma otonom (`Herky · Sys` dan `Herky · Lab`) bergaya `sbwebdesign.ch` yang tidak mengganggu presisi klik kursor asli pengguna.
- **Pemisahan `/about` & Sub-Rute `/record/[slug]`:**
  - Memindahkan `ParticlePortrait` ke bagian pembuka `/about` (`src/components/about/AboutPortraitHero.tsx` + kartu miring 3D `src/components/TiltShineCard.tsx`).
  - Memfokuskan `/record` penuh pada panggung 7 buku 3D dan membangun 14 halaman SSG bilingual `/record/[slug]` & `/id/record/[slug]` (`src/components/views/DossierPostView.tsx`) lengkap dengan tanda tangan tinta pena `src/components/record/InkSignature.tsx`.

### Fase 8 (`v8`) — Revisi Forensik Final `sbwebdesign.ch` × `carterogunsola.com/writing` & Senior Code Review
Hasil audit langsung (*live browser inspection*) halaman demi halaman terhadap `sbwebdesign.ch` dan `carterogunsola.com/writing`, dikunci lewat sesi *Grill-Me* (`wordmark = "herky."`, Hero bersih 100%, tema bawaan Dark Charcoal + sakelar Light `#f3f0e7`, mode `antislop` `DURING`):
1. **Tipografi Variabel & Sistem Token S&B (`src/app/fonts.ts`, `src/app/globals.css`, `DESIGN.md`):**
   - Mengganti `Mona Sans` dengan **`Bricolage Grotesque`** (`opsz 12..96`, `wdth 75..100`, `wght 200..800`) + **`JetBrains Mono`**.
   - Menyelaraskan palet ke `#3a1fff` (*electric cobalt*), `--cobalt-display: #5b47ff` (lulus kontras WCAG AA `3.32:1` teks besar pada latar gelap `#141415`), `#ff5b2e` (*vermilion*), `#f3f0e7` (*warm paper*), `#121212` (*ink*), dan tekstur serat kertas `--sheet-tex`.
2. **Beranda (`/`) & StickyFooter Bersih Tanpa Kolofon Framework:**
   - **Hero `100svh` Tanpa Border (`HeroBand.tsx`, `FluidWordmark.tsx`):** Menampilkan wordmark huruf kecil **`herky.`** dengan bayangan ekstrusi `#ff5b2e` + jejak sapuan cair shader OGL & gelombang lambat `6s`. Bingkai `# Hero · Desktop` dan penggaris jarak `88 px` hanya tampil sesaat selama animasi pembuka lalu menghilang bersih. Mendekatkan kursor dalam jarak `±40px` memunculkan kotak seleksi Figma `1.5px solid #3a1fff` dengan pil ukuran di tengah bawah (`Bricolage · 243 px`) dan 4 titik sudut yang bisa ditarik membal (`1.1s elastic.out(1, 0.45)`). Swatch warna dan tombol CTA bawah Hero dihapus agar sebersih `sbwebdesign.ch`.
   - **Kanvas Figma `# Manifesto` (`DecideBand.tsx`):** Latar ruang kerja gelap `#1c1c1c` bermotif titik `22×22px` yang membingkai *artboard* kertas terang (`#ffffff -> #f3f0e7`) dan panel inspektor kanan `260px` `#2a2a2a` `T Manifesto` yang memodulasi sumbu optik `opsz 14..72` secara *real-time*.
   - **Marquee & Outro Lingkaran `1:1` (`ProcessBand.tsx`):** Menghapus tombol kotak `"Pause ticker"` yang bertabrakan dengan huruf besar (diganti interaksi klik/spasi langsung pada pita marquee untuk jeda yang tetap patuh aksesibilitas R-39), serta mengubah CTA akhir menjadi lingkaran penuh `1:1` (`.outro-disc`) yang dililit pita `#3a1fff` 360° konsentris.
   - **Zona Kursor `[data-ghosts-stay]` & `StickyFooter.tsx` Bersih:** Kursor asisten hanya mendiami zona Hero & Manifesto lalu mundur (`is-away`) di bagian bawah dan Footer; teks kolofon teknis `"Next.js · GSAP · Lenis · OGL..."` dihapus total dari seluruh kode sumber; tinggi kanvas tangan kode `CodeHandsCanvas.tsx` diperlega dengan *vertical fade mask*.
3. **Preloader Odometer Memanjat, `PaperVeil` Mundur-Z, & Modal `⌘K` Halus:**
   - **Boot Preloader (`PaperVeil.tsx`, `loader.ts`, `veilTiming.ts`):** Strip odometer 11-sel (`0 -> 5 -> 9 -> 17 -> 27 -> 39 -> 52 -> 64 -> 78 -> 89 -> 100`) memanjat naik di sepanjang tepi kanan layar dengan lencana `[H][R]` di kiri bawah sebelum tirai kertas terangkat halus selama `1.28s expo.inOut` (`1.12s` pada muat ulang di tab yang sama).
   - **Sub-Route `PaperVeil` (`transition.ts`, `next.tsx`):** Durasi penutupan diperhalus menjadi `1.18s expo.inOut` disertai efek mundur kedalaman Z pada `.page-sheet` (`scale(0.965) translateY(10px)` + peredup `0.50`), `.site-header` tetap tampil tajam di atas tirai (`z-index: 130`), tepi serat kertas bergerak dengan *crawl* 8Hz, diikuti pembukaan `1.08s expo.inOut` serta pengaman `beginNavEpoch` / `resetVeilSurface` terhadap klik beruntun maupun tombol *Back* (`popstate`).
   - **Command Palette `⌘K` (`CommandPalette.tsx`, `UiContext.tsx`):** Animasi masuk/keluar berbasis Radix `Presence` (`0ms` instan saat ditekan lewat pintasan kibor `⌘K`, `0.16s` lembut saat diklik lewat tombol), pil sorot `.cmdk-hl` yang meluncur mulus mengikuti baris aktif (`0.20s power3.out`), tekstur kertas `--sheet-tex`, *scroll fade mask*, dan baris legenda `<kbd>` di kaki modal (`z-index: 144/146`).
4. **Rak Buku 3D `/record` Super-Bersih, Relay Lembaran 2-Tahap, & Lembar Baca Tunggal `/record/[slug]`:**
   - **`/record` (`OrgBooksStage.tsx`):** Menghapus bilah tab filter atas dan kotak HUD besar di bawah sehingga layar hanya memuat Header, 7 buku 3D yang melayang tepat di tengah vertikal layar (`centerDeltaY = 0px` baik di `1440×774` maupun `390×844` berkat `.books-stage__rack { position: absolute; inset: 0 }`), dan satu tombol info bundar minimal `(i)` di tengah bawah. Seluruh 7 patung emblem 3D menyatu langsung ke sampul tanpa garis kotak pembatas (*frameless radial mask* di atas warna sampul hasil *sampling* piksel studio: `#0d1e6c`, `#1b1b20`, `#181f27`, `#12161f`, `#36140b`, `#162b22`, `#d3cab9`), dan *hover* menarik slip kutipan kertas `+97px` keluar dari lekukan jempol.
   - **Relay Terhubung 2-Tahap (`OrgBooksStage.tsx`, `DossierPostView.tsx`, `dossierFlight.ts`):** Mengklik buku tengah melewati `PaperVeil`, membuka sampul `-54deg`, dan menyelamkan lembaran kertas ke bawah (`0.28s power2.in`) -> pindah rute ke `/record/[slug]` -> lembar baca meluncur naik dari `92vh -> 0` (`0.86s expo.out`) diikuti kartu `TABLE OF CONTENTS` & tombol `×` (`0.36s` stagger). Mengklik `×` (atau `Esc`) menjatuhkan lembar baca ke bawah (`0.46s power2.in`) -> kembali ke `/record?focus=<slug>` -> lembaran kertas masuk kembali dari bawah ke dalam buku 3D yang sedang terbuka (`0.56s expo.out`) lalu sampul menutup dengan pegas (`back.out(1.55)`).
   - **Lembar Baca Tunggal Tanpa Kotak Bertumpuk (`DossierPostView.tsx`):** Satu lembar kertas `816px` tanpa garis tepi (`border: 0`, `border-radius: 3px`, tekstur `--sheet-tex`), `TL;DR` hanya dibatasi garis tipis `1px` atas-bawah, **seluruh bab mengalir langsung di atas kertas tanpa kartu/kotak di dalam kotak**, dilengkapi kartu `TABLE OF CONTENTS` kiri yang dapat dilipat `[v]` dengan cincin progres `14px` dan pil sorot meluncur `.dossier-toc__hl`.

### Fase 9 — Analisis & Integrasi 4 Repositori GitHub Baru ke `.agents/`
Mengkloning, membedah kode sumber, dan mengintegrasikan `Graphify-Labs/graphify`, `JuliusBrussee/caveman`, `ayghri/i-have-adhd`, dan `DeusData/codebase-memory-mcp` langsung ke `.agents/skills/` dan `.agents/plugins/` pada folder proyek ini (dijelaskan lengkap pada Bagian 2 di bawah).

---

## 2. Analisis Mendalam & Integrasi 4 Repositori GitHub Baru

Keempat repositori di bawah ini telah dianalisis hingga ke level kode sumber/manifes dan dipasang ke sistem kustomisasi proyek Antigravity di dalam `/Applications/XAMPP/xamppfiles/htdocs/Portfolio-fix/.agents/`.

### 2.1. `Graphify-Labs/graphify` (`https://github.com/Graphify-Labs/graphify.git`)
- **Apa Itu & Masalah yang Diselesaikan:**
  Mesin pembuat *Knowledge Graph* lokal untuk repositori multimodal (kode, dokumen Markdown, PDF, gambar, audio/video). Alih-alih melakukan `grep` berulang atau memakai *vector database* berbasis *embedding* yang kabur, Graphify mengubah proyek menjadi graf pengetahuan nyata dengan deteksi komunitas (*community clustering*), *god nodes* (simpul pusat arsitektur), serta jejak audit kejujuran pada setiap relasi.
- **Cara Kerja Arsitektur Internal:**
  1. **Jalur Kode Deterministik (100% Lokal & Gratis):** Memakai **Tree-sitter AST** untuk memetakan definisi simbol, pemanggil (*callers*), impor, dan pengujian tanpa LLM dan tanpa mengirim kode keluar mesin.
  2. **Jalur Semantik Multimodal (Paralel & Ter-cache):** Untuk dokumen, PDF, dan gambar, Graphify memecah berkas yang belum ter-cache menjadi *chunk* terukur (`<= 25` berkas & `<= 6000` baris), memverifikasi cakupan baris bacaan (*line-coverage integrity gate* agar berkas panjang tidak hanya dibaca sebagian), lalu menggabungkannya dengan graf AST.
  3. **Audit Relasi Jujur:** Setiap *edge* diberi label `EXTRACTED` (tertulis eksplisit di kode/dokumen), `INFERRED` (disimpulkan lewat resolusi simbol/konsep), atau `AMBIGUOUS`.
  4. **Tiga Output Utama di `graphify-out/`:** Visualisasi graf interaktif `graph.html`, berkas terstruktur `graph.json` (siap dijelajahi lewat CLI `def`/`callers`/`callees`/`path`/`query` maupun server MCP `graphify-mcp`), serta laporan arsitektur `GRAPH_REPORT.md` (termasuk opsi ekspor ke Obsidian Vault, Wiki, Neo4j, FalkorDB, SVG, dan GraphML).
- **Lokasi Plug-in di Folder Proyek Ini:**
  - Skill aktif: `.agents/skills/graphify/SKILL.md` beserta 8 dokumen rujukan lengkap di `.agents/skills/graphify/references/` (`query.md`, `extraction-spec.md`, `exports.md`, `github-and-merge.md`, `update.md`, `hooks.md`, `add-watch.md`, `transcribe.md`).
  - Paket Plugin MCP: `.agents/plugins/graphify/plugin.json` & `.agents/plugins/graphify/mcp_config.json` (disetel `"disabled": true` secara bawaan agar tidak memicu *spawn error* sebelum biner Python `graphify-mcp` dipasang secara global, sementara skill `/graphify` langsung siap dipakai dan otomatis menginstal paket Python `graphifyy` saat dipanggil; folder `/graphify-out/` juga sudah ditambahkan ke `.gitignore`).
- **Cara Memakai di Proyek Ini:**
  - Panggil skill **`/graphify`** untuk membangun peta graf pengetahuan penuh dari proyek ini, atau **`/graphify query "<pertanyaan>"`** untuk menelusuri hubungan komponen.
  - Jika ingin menyalakan server MCP `graphify-mcp` secara terus-menerus: jalankan `pipx install "graphifyy[mcp]"` (atau `uv tool install "graphifyy[mcp]"`), lalu aktifkan plugin `graphify` dari panel Plugins.

### 2.2. `JuliusBrussee/caveman` (`https://github.com/JuliusBrussee/caveman.git`)
- **Apa Itu & Masalah yang Diselesaikan:**
  Sistem efisiensi token dan disiplin kerja agen AI (*"why many token when few do trick"* — dirujuk oleh riset Adobe Research, JetBrains, dan Elastic Labs) yang memangkas basa-basi (*fluff*) output sekaligus menjaga ketepatan teknis kode, *path*, angka, negasi (`not`/`never`/`only`), dan pesan error 100% utuh karakter demi karakter.
- **Cara Kerja Arsitektur Internal ("Enam Pilar / Six Rocks" & Suite Engineering):**
  1. **Tiga Tingkat Kompresi Suara (*Say Less*, berbasis standar manual penerbangan ASD-STE100 — maks 20 kata/kalimat, kalimat aktif, jawaban di kalimat pertama):**
     - `caveman`: Ringkas, tanpa pembuka/penutup basa-basi, satu ide per kalimat.
     - `ultracave`: Ekstra padat (~35% lebih pendek dari *"Answer concisely"*).
     - `megacave`: Kompresi ekstrem lintas notasi padat.
  2. **Utilitas Kompresi Memori & Git:** `caveman-compress` (memadatkan berkas catatan/memori tanpa kehilangan fakta), `caveman-commit` (pesan *commit* tajam), `caveman-review` & `caveman-evidence-review` (tinjauan kode berbasis bukti baris), `caveman-explore` (eksplorasi *read-only* hemat token), `caveman-stats`, `cavecrew`, `caveman-discover`, `caveman-learn`, `caveman-manage`, `caveman-optimize`, `caveman-setup`, `caveman-help`.
  3. **Disiplin Eksekusi Kode (*Engineering Discipline Skills*):**
     - `investigate-first`: Membaca akar masalah sebelum menyentuh kode.
     - `surgical-patch`: Mengubah baris sekecil mungkin yang menyelesaikan masalah tanpa merusak sekitar.
     - `safe-refactor`: Refactor bertahap dengan jaring verifikasi.
     - `lean-build`: Membangun fitur tanpa abstraksi berlebih (*over-engineering*).
     - `migration`: Prosedur migrasi skema/API aman.
     - `verify-and-stop`: Verifikasi satu kali dengan bukti nyata lalu berhenti tanpa *loop* polesan tak diminta.
  4. **Aturan Keselamatan Penting:** Caveman otomatis kembali ke kalimat lengkap biasa saat menyampaikan peringatan keamanan, konfirmasi tindakan destruktif/ireversibel, pertanyaan klarifikasi ke pengguna, serta seluruh teks yang disimpan ke berkas kode/dokumentasi/PR.
- **Lokasi Plug-in di Folder Proyek Ini:**
  - Seluruh **22 skill resmi Caveman** telah dipasang langsung di `.agents/skills/`:
    `caveman`, `ultracave`, `megacave`, `cavecrew`, `caveman-commit`, `caveman-compress`, `caveman-discover`, `caveman-evidence-review`, `caveman-explore`, `caveman-help`, `caveman-learn`, `caveman-manage`, `caveman-optimize`, `caveman-review`, `caveman-setup`, `caveman-stats`, `investigate-first`, `lean-build`, `migration`, `safe-refactor`, `surgical-patch`, dan `verify-and-stop`.
- **Cara Memakai di Proyek Ini:**
  - Ketik **`/caveman`** (atau *"caveman mode"* / **`/ultracave`**) untuk mengaktifkan jawaban super-ringkas hemat token sepanjang sesi, dan ketik **`stop caveman`** atau **`normal mode`** kapan saja untuk kembali normal. Skill disiplin seperti `surgical-patch` atau `investigate-first` juga otomatis tersedia bagi agen saat memperbaiki bug.

### 2.3. `ayghri/i-have-adhd` (`https://github.com/ayghri/i-have-adhd.git`)
- **Apa Itu & Masalah yang Diselesaikan:**
  Skill penata struktur komunikasi asisten coding yang diadaptasi dari prinsip klinis *The Adult ADHD Tool Kit* (J. Russell Ramsay & Anthony L. Rostain). Berbeda dari sekadar "jawaban pendek", `i-have-adhd` membentuk struktur visual dan urutan kognitif balasan agar pembaca tidak kehilangan konteks (*working memory*), tidak terjebak friksi memulai (*initiation paralysis*), dan langsung melihat progres nyata.
- **Cara Kerja Arsitektur Internal (5 Fakta Kognitif -> 10 Aturan Ketat):**
  1. **Mulai dengan tindakan berikutnya (*Lead with the next action*):** Baris pertama wajib berupa perintah, *path* berkas, atau aksi konkret yang bisa langsung dilakukan sekarang.
  2. **Penomoran tugas multi-langkah:** Setiap langkah hanya memuat satu aksi terukur (tanpa *"lalu... dan kemudian..."* berantai).
  3. **Akhiri dengan tepat satu langkah lanjutan berdurasi `< 2 menit`.**
  4. **Tahan percabangan topik (*Suppress tangents*):** Selesaikan masalah utama dulu; temuan sampingan ditawarkan terpisah dalam satu baris di akhir.
  5. **Nyatakan ulang posisi progres setiap giliran (*Restate state every turn*):** Misal *"Langkah 3 dari 5 selesai: skema diperbarui. Berikutnya: ..."*.
  6. **Estimasi waktu spesifik dalam menit/jam** (bukan *"sebentar"* atau *"lumayan lama"*).
  7. **Buat keberhasilan terlihat nyata (*Make wins visible*):** Tunjukkan apa yang kini sudah berfungsi dan cara mencobanya.
  8. **Nada lugas saat error (*Matter-of-fact errors*):** Tanpa *"Uh oh"*; langsung sebut lokasi gagal, penyebab, dan perbaikan.
  9. **Batasi daftar tampil maksimal 5 butir per kelompok** (sisanya disimpan rapi oleh agen tanpa dibuang, ditampilkan saat diminta/giliran berikutnya).
  10. **Nol basa-basi pembuka, nol rekap bertele-tele, nol kalimat penutup klise** (*"Great question!"*, *"Hope this helps!"*).
- **Lokasi Plug-in di Folder Proyek Ini:**
  - Terpasang lengkap di `.agents/skills/i-have-adhd/SKILL.md` (beserta metadata adapter `agents/gemini.toml` & `agents/openai.yaml`).
- **Cara Memakai di Proyek Ini:**
  - Panggil **`/i-have-adhd`** (atau minta *"aktifkan mode i-have-adhd"*). Aturan bertahan konsisten di seluruh giliran sesi hingga Anda mengetik **`stop adhd mode`** atau **`normal mode`**.

### 2.4. `DeusData/codebase-memory-mcp` (`https://github.com/DeusData/codebase-memory-mcp.git`)
- **Apa Itu & Masalah yang Diselesaikan:**
  Server **Model Context Protocol (MCP)** berkinerja tinggi berbasis **C murni (*pure C*, tanpa ketergantungan runtime berat)** yang membangun graf pengetahuan kode lokal persisten untuk **165 bahasa & format infrastruktur** (termasuk TypeScript/TSX, Python, Go, C, SQL, Docker, Kubernetes, Terraform, GitHub Actions, dan dokumen Markdown/PDF) lengkap dengan resolusi tipe **Hybrid LSP** dan pendamping visual opsional **CBM Lens** (`http://127.0.0.1:9749`). Mengembalikan jawaban struktural presisi dalam ~500 token dibanding ~80.000 token pencarian teks mentah.
- **Cara Kerja Arsitektur Internal:**
  1. **17 Alat MCP Struktural & Kueri Cypher:**
     - Manajemen Indeks: `index_repository`, `index_status`, `list_projects`, `delete_project`, `check_index_coverage`, `compare_graphs`.
     - Penelusuran & Jejak Panggilan: `search_graph` (nama pola, derajat *fan-in*/*fan-out*, *semantic keyword vectors*), `trace_path` (`inbound` siapa yang memanggil X, `outbound` apa yang dipanggil X, `both` dua arah + `risk_labels`), `query_graph` (kueri graf **Cypher** penuh untuk relasi `CALLS`, `HTTP_CALLS`, `IMPORTS`, `DATA_FLOWS`, `MENTIONS`, `INFRA_MAPS`, `DEPLOYS`, dll.), `detect_changes` (memetakan `git diff` langsung ke simbol terdampak).
     - Pembacaan Presisi & Arsitektur: `get_code_snippet`, `get_file_outline`, `get_architecture`, `get_graph_schema`, `search_code`, `manage_adr` (*Architecture Decision Records*), `ingest_traces`.
  2. **Session Coordination Daemon:** Satu daemon lintas-sesi per akun yang menyinkronkan *watcher* berkas dan kunci indeks secara aman tanpa membocorkan log ke *stdout* JSON-RPC MCP.
  3. ** Protokol Bukti 3-Tier (`Scout` / `Verify` / `Auditor`) + `check_index_coverage`:**
     - **Tier 1 (Scout):** Pencarian cepat 3-4 kueri (hasil berstatus sementara, dilarang mengklaim *dead code* mutlak).
     - **Tier 2 (Verify — Default):** Penelusuran terarah + cuplikan sumber eksak + pemeriksaan cakupan indeks `check_index_coverage`.
     - **Tier 3 (Auditor):** Audit penuh berbatas ruang lingkup (*bounded scope*), paginasi tuntas dua arah, serta *fallback* baca berkas langsung pada setiap celah cakupan yang dilaporkan.
- **Lokasi Plug-in di Folder Proyek Ini:**
  - Skill resmi `v0.13.0` (diekstrak langsung dari sumber kanonik `src/cli/cli.c`): `.agents/skills/codebase-memory/SKILL.md`.
  - Bundel Plugin MCP Antigravity aktif:
    - `.agents/plugins/codebase-memory/plugin.json`
    - `.agents/plugins/codebase-memory/mcp_config.json` (menjalankan server stdio resmi lewat `npx -y codebase-memory-mcp@0.13.0`)
    - `.agents/plugins/codebase-memory/rules/AGENTS.md` (aturan `trigger: model_decision` untuk disiplin verifikasi Tier 1/2/3).
- **Cara Memakai di Proyek Ini:**
  - Setelah sesi memuat ulang daftar plugin workspace, server MCP `codebase-memory-mcp` otomatis aktif melalui `npx`! Anda cukup berkata **"Index this project"** (memanggil `index_repository`), lalu tanyakan struktur apa pun seperti *"Siapa saja pemanggil `skipNextVeilEnter`?"* atau *"Cek dampak perubahan git diff saat ini dengan `detect_changes`"*.
  - Untuk membuka antarmuka visual 3D **CBM Lens Beta** di browser lokal kapan saja: jalankan `npx -y codebase-memory-mcp@0.13.0 daemon start --open --port=9749`.

### Perbandingan Sinergi Keempat Repositori

| Repositori | Peran Utama | Kapan Dipakai Bersama di Proyek Ini |
|---|---|---|
| **`codebase-memory-mcp`** | Server MCP C cepat (17 *tools*, Cypher, `trace_path`, `detect_changes`) | Eksplorasi simbol harian sub-milidetik, analisis dampak *refactor*, audit *dead code* & *fan-in/fan-out*. |
| **`graphify`** | Graf pengetahuan multimodal (AST kode + ekstraksi semantik dokumen/PDF/gambar + laporan `graph.html` & Obsidian/Wiki) | Memetakan hubungan lintas dokumen spesifikasi (`DESIGN.md`, `docs/`) dengan kode `src/` serta menghasilkan laporan visual `graph.html`. |
| **`caveman`** | Efisiensi token ekstrem + 6 skill disiplin *surgical engineering* | Menghemat kuota/token saat sesi panjang (`/caveman`, `/ultracave`) dan menjaga perubahan kode tetap tajam (`surgical-patch`, `verify-and-stop`). |
| **`i-have-adhd`** | Tata saji kognitif berorientasi aksi pertama, penomoran langkah, & pelacakan progres eksplisit | Saat Anda ingin panduan eksekusi langkah-demi-langkah yang jernih, terukur dalam menit, dan bebas paragraf panjang (`/i-have-adhd`). |

---

## 3. Inventaris Seluruh Skill & Plugin di `.agents/` (56 Skill + 2 MCP Plugin)

Seluruh kustomisasi di bawah ini tersimpan rapi di dalam folder proyek `.agents/` dan telah lulus validasi skema YAML/JSON:

- **Desain, Awwwards, & Anti-Slop (16 skill):**
  `antislop`, `antislop-code`, `antislop-copywriting`, `antislop-human`, `antislop-layoutmobile`, `antislop-pixel`, `antislop-ui`, `awwwards`, `awwwards-design-md`, `awwwards-inspiration`, `awwwards-motion-study`, `awwwards-section-loop`, `impeccable`, `jury`, `motion-authoring`, `ui-ux-pro-max`.
- **Metodologi Rekayasa Superpowers (15 skill):**
  `brainstorming`, `diagnosing-superpowers`, `dispatching-parallel-agents`, `executing-plans`, `finishing-a-development-branch`, `receiving-code-review`, `requesting-code-review`, `subagent-driven-development`, `systematic-debugging`, `test-driven-development`, `using-git-worktrees`, `using-superpowers`, `verification-before-completion`, `writing-plans`, `writing-skills`.
- **Caveman Voice, Memory & Surgical Engineering (22 skill — BARU):**
  `caveman`, `ultracave`, `megacave`, `cavecrew`, `caveman-commit`, `caveman-compress`, `caveman-discover`, `caveman-evidence-review`, `caveman-explore`, `caveman-help`, `caveman-learn`, `caveman-manage`, `caveman-optimize`, `caveman-review`, `caveman-setup`, `caveman-stats`, `investigate-first`, `lean-build`, `migration`, `safe-refactor`, `surgical-patch`, `verify-and-stop`.
- **Output Kognitif & Knowledge Graph (3 skill — BARU):**
  `i-have-adhd`, `graphify` (+ 8 referensi di `references/`), `codebase-memory`.
- **Bundel Plugin MCP Workspace (`.agents/plugins/` — BARU):**
  - `.agents/plugins/codebase-memory/` (`plugin.json`, `mcp_config.json` -> `npx -y codebase-memory-mcp@0.13.0`, `rules/AGENTS.md`)
  - `.agents/plugins/graphify/` (`plugin.json`, `mcp_config.json` -> `graphify-mcp`)

---

## 4. Peta Rute Bilingual (`38` Halaman) & Inventaris Perubahan File `src/`

### 4.1. Rute Produksi yang Terbangun (`next build` — 38 Rute)
- **Beranda (`/` & `/id`):** Hero `100svh` `herky.`, Kanvas Figma `# Manifesto`, `KineticSplitBand`, `SelectedWorkBand`, `ProcessBand` (`Der Weg` + Marquee `✦` + Lingkaran `1:1` Outro), `StickyFooter` bersih.
- **Indeks Karya (`/work` & `/id/work`):** Twin Rotary Press Wheel + mode tampilan `List | Wheel | Grid`.
- **Studi Kasus Karya (`/work/[slug]` & `/id/work/[slug]`):** `obatin`, `warehouse-track` (dengan `WmsErdDiagram`), `pelita-bahagia` (6 halaman SSG).
- **Pitch Deck Khusus (`/work/careercode` & `/id/work/careercode`):** Penampil slide konsep *CareerCode.id* dengan guardrail atribusi jujur.
- **Ruang Pemutaran PR (`/motionlab` & `/id/motionlab`):** Panggung video PR *highlight-gated* + `CinemaModal`.
- **Rak Buku Arsip 3D (`/record` & `/id/record`):** Panggung `100svh` 7 buku *hardcover* 3D tanpa kotak filter/HUD, emblem 3D tanpa bingkai, slip kutipan `+97px`, tombol `(i)`.
- **Lembar Baca Dossier (`/record/[slug]` & `/id/record/[slug]`):** 14 halaman SSG (`motionlab`, `eisd-practicum`, `eisd-hrd`, `daspro-sql`, `cci`, `sre`, `produktifkuy`) dengan lembar baca tunggal `816px` tanpa kotak bab bertumpuk, TOC lipat `[v]`, dan *relay* 2-tahap.
- **Profil & Front Office (`/about` & `/id/about`):** `AboutPortraitHero` (`ParticlePortrait` WebGL), `TiltShineCard` kartu pos & telemetri, `InkSignature`, dan pil teknologi interaktif.
- **Utilitas & Metadata:** `/icon.svg`, `/opengraph-image`, `/robots.txt`, `/sitemap.xml`, `/_not-found`, serta `/hybridaction/[...slug]` (peredam 404 pelacak ekstensi browser).

### 4.2. Inventaris File Utama di `src/` & Fungsinya
- **Fondasi App & Gaya Global:**
  - `src/app/fonts.ts` — Konfigurasi font variabel `Bricolage_Grotesque` (`opsz`, `wdth`) & `JetBrains_Mono`.
  - `src/app/globals.css` — Sistem token Dark Charcoal & Light Warm Paper `#f3f0e7`, tekstur `--sheet-tex`, tata letak responsif 4 *breakpoint*, aturan `prefers-reduced-motion`, dan target sentuh `>= 44px`.
  - `src/app/layout.tsx`, `src/app/icon.svg`, `src/app/opengraph-image.tsx`, `src/app/sitemap.ts`, `src/app/robots.ts`.
  - `src/app/hybridaction/[...slug]/route.ts` — Penangan `204`/JSONP anti-spam 404 ekstensi pihak ketiga.
- **Mesin Navigasi, Scroll, & Tirai Kertas (`src/engine/`):**
  - `src/engine/veilTiming.ts` — Konstanta durasi v8 (`1.28s`/`1.12s`/`1.18s`/`1.08s`), kalkulator panjat odometer 11-sel, dan token `beginNavEpoch`/`cancelNavEpochOnPop` anti-tabrakan navigasi.
  - `src/engine/veil.ts`, `src/engine/veilBypass.ts` — State shader kertas robek & mekanisme `skipNextVeilEnter()` untuk *relay* buku `/record`.
  - `src/engine/loader.ts` — Orkestrasi preloader odometer memanjat & kunjungan ulang satu tab.
  - `src/engine/transition.ts` — Orkestrasi penutupan/pembukaan `PaperVeil`, efek mundur Z `.page-sheet`, & `resetVeilSurface()`.
  - `src/engine/index.ts`, `src/engine/next.tsx`, `src/engine/scroll.ts`, `src/engine/reveal.ts`, `src/engine/interactions.ts`, `src/engine/env.ts`.
- **Komponen Chrome, Kursor, & Kanvas WebGL (`src/components/`):**
  - `src/components/Header.tsx`, `src/components/headerState.ts`, `src/components/LogoOdometer.tsx` — Smart scroll-hide header, Quick Utility Dock, dan odometer rute.
  - `src/components/CommandPalette.tsx`, `src/context/UiContext.tsx` — Modal `⌘K` berbasis Radix `Presence` dengan pil sorot meluncur `.cmdk-hl`.
  - `src/components/PaperVeil.tsx` — Shader WebGL kertas robek 8Hz + lapisan boot odometer memanjat.
  - `src/components/PaperRippleCanvas.tsx` — Efek riak gelombang latar kertas WebGL OGL.
  - `src/components/FluidWordmark.tsx` — Wordmark `herky.` `#3a1fff` + jejak ekstrusi `#ff5b2e` & gelombang diam `6s`.
  - `src/components/AssistantCursors.tsx` — Dual kursor asisten Figma otonom dengan zona `[data-ghosts-stay]` & penjaga timer balon bicara.
  - `src/components/StickyFooter.tsx`, `src/components/CodeHandsCanvas.tsx` — Footer bersih tanpa kolofon framework + ilustrasi tangan kode WebGL bermasker.
- **Komponen Beranda (`src/components/home/`):**
  `HomeView.tsx`, `HeroBand.tsx`, `DecideBand.tsx`, `KineticSplitBand.tsx`, `SelectedWorkBand.tsx`, `ProcessBand.tsx`.
- **Komponen Rekam Jejak 3D, Profil, & Karya (`src/components/record/`, `src/components/about/`, `src/components/views/`):**
  `OrgBooksStage.tsx`, `DossierPostView.tsx`, `DossierFlightLayer.tsx`, `dossierFlight.ts`, `InkSignature.tsx`, `ParticlePortrait.tsx`, `AboutPortraitHero.tsx`, `TiltShineCard.tsx`, `AboutView.tsx`, `WorkIndexView.tsx`, `CaseStudyView.tsx`, `PitchCaseView.tsx`, `MotionLabView.tsx`, `RecordView.tsx`, `ViewportVideo.tsx`, `CinemaModal.tsx`, `CaseMediaPlayer.tsx`, `WmsErdDiagram.tsx`, `BrandIcon.tsx`.

---

## 5. Rekaman Keputusan Teknis (*Rulings*), *Deferred Minors*, & *Antislop Delivery Gate*

### 5.1. Rulings I Made (Keputusan Teknis Selama Eksekusi & Review Akhir)
1. **Token Cobalt Teks Besar Mode Gelap (`--cobalt-display: #5b47ff`):** `#3a1fff` murni memiliki rasio `2.50:1` di atas `#141415` (`< 3.0:1` batas minimum WCAG AA teks besar), sehingga `#3a1fff` tetap dipakai untuk permukaan/garis/lencana berteks putih (`6.82:1`) dan mode terang `#f3f0e7` (`6.54:1`), sedangkan teks display besar di mode gelap memakai `#5b47ff` (`3.32:1` PASS AA). *Biaya jika keliru:* rona huruf besar di mode gelap sedikit lebih terang dibanding garis bingkai `#3a1fff`.
2. **Label Penggaris Pembuka `"88 px"` pada `HeroBand.tsx:302`:** Dipertahankan sebagai properti visual `aria-hidden="true"` sementara selama `1.3s` animasi pembuka `data-building="true"` sebelum hilang otomatis. *Biaya jika keliru:* nihil (elemen dekoratif transien tanpa klaim fungsional).
3. **Fallback DOM Ekstrusi `FluidWordmark` pada Perangkat Sentuh (`FluidWordmark.tsx:155`):** Menonaktifkan shader sapuan WebGL pada Hero layar sentuh dan menampilkan wordmark DOM ekstrusi `#5b47ff` + `#ff5b2e` demi menjaga *native touch scroll* `60fps` dan hemat baterai. *Biaya jika keliru:* tidak ada efek cairan saat jari menyeret di atas teks `herky.` di ponsel.
4. **Pelestarian Panggung `/motionlab` & Roda `/work`:** Dipertahankan 100% utuh sesuai instruksi batas ruang lingkup pengguna. *Biaya jika keliru:* nihil.
5. **Plugin MCP `.agents/plugins/graphify` Disetel `"disabled": true` Secara Default:** Karena biner CLI `graphify-mcp` belum terpasang global di mesin ini (berbeda dari `codebase-memory-mcp` yang langsung jalan via `npx`), plugin MCP `graphify` disiapkan dalam status nonaktif agar tidak memicu *error* pemanggilan proses saat sesi dibuka, sementara skill `/graphify` di `.agents/skills/graphify/SKILL.md` langsung aktif 100%. *Biaya jika keliru:* pengguna perlu menjalankan `pipx install "graphifyy[mcp]"` lalu mengaktifkan sakelar plugin `graphify` jika menginginkan daemon MCP-nya selain skill `/graphify`.

### 5.2. Deferred Minors (Catatan Polesan Minor yang Ditangguhkan Sesuai Disiplin Review)
- `DossierPostView.tsx`: Menghapus prop `hidden` *no-op* pada `#dossier-toc-body`, menambahkan `aria-hidden={!tocOpen}`, dan memasang `ResizeObserver` pada `tocListRef`.
- `HeroBand.tsx`: Menunda pembacaan `prefersReducedMotion()` dari inisialisasi `useState` ke `useEffect` untuk menghindari perbedaan atribut SSR saat mode *Reduce Motion* aktif.
- `Header.tsx`: Mereset `hoveredKey` saat fokus kibor keluar dari `<nav>` menuju tombol `⌘K` (`onBlur`).
- `OrgBooksStage.tsx`, `CommandPalette.tsx`, `StickyFooter.tsx`: Membersihkan *timer* `setTimeout` pendek saat komponen *unmount*.
- `globals.css`: Menaikkan tinggi sel `.veil-boot__cell` dari `1em` ke `1.06em`, menambah `padding-right: 2.6rem` pada `.outro-marquee__loop`, dan memangkas aturan CSS lama `.record-tabs` yang tidak lagi direferensikan.

### 5.3. Antislop Delivery Gate (`DURING` Mode — 100% PASS)
- **Block 1 — Hard Gate (`R-02, R-03, R-17, R-18, R-23..R-28, R-32..R-40`):**
  - `R-02 PASS`: `0` karakter *em/en dash* (`—`/`–`) di seluruh `src/` (terverifikasi `! grep -rn "[—–]" src/`).
  - `R-03 PASS`: `0px` *horizontal overflow* di `390×844` & `768×1024`; buku 3D `/record` terpusat sempurna (`centerDeltaY = 0px`); target sentuh kontrol interaktif `>= 44px` pada `@media (hover: none), (pointer: coarse)`.
  - `R-17 / R-18 / R-23 / R-36 / R-38 PASS`: Seluruh proyek, peran tim, dan karya PR bersumber dari data terverifikasi tanpa testimoni/klaim/angka fiktif; *CareerCode.id* dilabeli jujur sebagai tugas *concept & pitch deck*.
  - `R-24 / R-26 / R-32 PASS`: Seluruh tautan navigasi memiliki halaman nyata; seluruh tombol bekerja dan dapat dioperasikan dengan kibor (`Tab`, `Enter`, `Escape`) termasuk sinkronisasi fokus buku 3D `/record` dan tombol `(i)`.
  - `R-25 PASS`: Seluruh kombinasi warna teks di mode Dark Charcoal maupun Light Warm Paper `#f3f0e7` lulus standar WCAG AA (termasuk `--cobalt-display: #5b47ff`, `.split-word--mono` `var(--vermilion)` `3.98:1` teks besar, dan `.btn-fill.is-filled` `#121212` di atas `#ff5b2e` `6.06:1`).
  - `R-27 PASS`: State *loading* (`PaperVeil` odometer), *empty search* (`CommandPalette` `.cmdk-empty`), dan *not-found* (`src/app/not-found.tsx`) tersedia lengkap.
  - `R-33 PASS`: Seluruh perubahan ditulis langsung di kode sumber tanpa skrip *string-patching*.
  - `R-34 PASS`: Kedua tema (**Dark Charcoal** & **Light Warm Paper `#f3f0e7`**) diuji penuh di browser nyata.
  - `R-35 PASS`: Aplikasi dibangun (`next build` exit `0`), dijalankan (`next start`), dan diuji klik-demi-klik pada 17 kontrol interaktif lintas 4 ukuran layar dengan `0` error konsol/jaringan:
    1. `.build-handle--se` -> ubah skala `herky.` *real-time* + pantulan elastis & event `rh:hero-handle-snap`.
    2. `.hero-scroll-cue` (`Scroll ↓`) -> *scroll* halus ke ruang kerja `#decide`.
    3. `.decide-step-pill` (`04 Contrast`) -> mengubah sumbu variabel `Bricolage`, latar `#f3f0e7`, & panel `T Manifesto`.
    4. `.outro-marquee-bar` -> menjeda & melanjutkan marquee (`aria-pressed="true"/"false"`) tanpa tombol pil pengganggu.
    5. `.sticky-foot__email` -> menyalin `rizkyherly14@gmail.com` & memperbarui lencana status salin.
    6. `.sticky-foot__top-btn` (`Back to top ↑`) -> menggulir kembali ke `y = 0`.
    7. `.bar-pill--theme` -> beralih mulus antara Dark Charcoal dan Light Warm Paper `#f3f0e7`.
    8. `.bar-pill--lang` (`EN / ID`) -> berpindah ke `/id` dan kembali ke `/` lewat `PaperVeil`.
    9. `.bar-pill--cmdk` (`⌘K`) -> membuka `CommandPalette`, `ArrowDown` menggeser pil `.cmdk-hl`, `Escape` menutup halus.
    10. Tautan Header `Record` -> menjalankan `PaperVeil` `1.18s` mundur-Z dengan Header tetap di atas tirai (`z-index: 130`).
    11. Baris ke-3 `/motionlab` -> menyorot baris & memutar hanya video indeks `[2]` sementara baris lain tetap jeda.
    12. `[data-record-info]` `(i)` pada `/record` -> membuka & menutup kartu info buku aktif secara sinkron.
    13. Klik buku tengah `/record` -> menyelamkan lembaran kertas ke bawah & menaikkan lembar baca tunggal `/record/motionlab` tanpa `PaperVeil`.
    14. `[data-toc-toggle]` `[v]` & tautan bab pada `/record/motionlab` -> melipat/membuka TOC dan menggulir ke bab dengan pil `.dossier-toc__hl`.
    15. `.quick-dock__theme` -> mengganti tema dari pojok bawah saat Header sedang tersembunyi.
    16. `[data-dossier-close]` `×` -> menjatuhkan lembar baca ke bawah dan memasukkannya kembali dari bawah ke buku `N°01` di `/record`.
    17. `.bar-pill--menu` & interaksi sentuh `390×844` -> membuka/menutup menu ponsel, mengetuk buku 3D `/record`, membuka menu TOC ponsel, dan menutup kembali lewat `×`.
  - `R-37 / R-39 / R-40 PASS`: `DESIGN.md` v8 menjadi sumber arah desain eksplisit (`ENERGY 3 / RHYTHM 3 / MOTION 3`); `cursor: pointer`, landmark semantik, `prefers-reduced-motion`, kontrol jeda marquee `> 5s`, serta dimensi eksplisit pada seluruh `<Image>` & `<video>` terpenuhi.
- **Block 2 — Purpose-Gate (`R-01, R-04, R-06..R-10, R-12..R-14, R-19, R-22`):** **PASS** — seluruh alasan pemilihan warna `#3a1fff`/`#ff5b2e`, font `Bricolage Grotesque` + `JetBrains Mono`, motif titik ruang kerja Figma `#1c1c1c`, tekstur kertas `--sheet-tex`, panah `.arrow-roll`, patung 3D sampul dossier, dan koreografi *relay* kertas terdokumentasi satu baris per keputusan di `DESIGN.md`.
- **Block 3 — Liveliness (`Dials + Levers + Design Read`):** **PASS** — `Dial: ENERGY 3 / RHYTHM 3 / MOTION 3` dideklarasikan di `DESIGN.md` dengan variasi komposisi nyata di setiap seksi dan satu titik fokus utama per layar.
- **Block 4 — Craftsmanship & Quality Locks (`C-1..C-5, R-05, R-11, R-15, R-16, R-20, R-21, R-29..R-31`):** **PASS** — bebas tata letak template AI generik, bebas *buzzword* pemasaran AI, variasi radius terukur (`3px` lembar arsip, `6px` kartu TOC, `50%` cakram outro), palet terkendali (2 warna inti + netral kertas/arang), dan identitas visual khas **`herky.`**.
