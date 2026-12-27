import type { DossierLinkItem, DossierSlug, ExperienceDossierBook } from "./dossiers";
import { prefixPath } from "./site";
import type { Lang } from "./types";

type Paragraph = { text: string; link?: Pick<DossierLinkItem, "label" | "href" | "external"> };
type Chapters = Record<string, Paragraph[]>;

export function getChapterParagraphs(book: ExperienceDossierBook, lang: Lang): Chapters {
  const id = lang === "id";
  const paragraph = (en: string, indonesian: string, link?: Paragraph["link"]) => ({
    text: id ? indonesian : en,
    link,
  });
  const route = (path: string, en: string, indonesian: string) => ({
    href: prefixPath(lang, path),
    label: id ? indonesian : en,
  });
  const stories: Record<DossierSlug, Chapters> = {
    motionlab: {
      "motionlab-ch-1": [
        paragraph(
          "My first assignment at MotionLab was to learn how a product team works. In the Digital Business study group, we practised keeping track of tasks in Jira and discussing changes in Slack and GitHub.",
          "Waktu pertama masuk kelompok belajar Digital Business di MotionLab, aku belajar cara kerja tim produk. Kami berlatih mencatat tugas di Jira dan membahas perubahan lewat Slack dan GitHub.",
        ),
        paragraph(
          "We also practised setting objectives and checking whether a feature met a user’s needs. Those were classroom exercises. In February I had to make the case for a product of my own.",
          "Kami juga berlatih menetapkan tujuan dan menguji apakah sebuah fitur sudah sesuai dengan kebutuhan pengguna. Waktu itu semuanya masih latihan di kelas. Baru pada Februari aku mendapat tugas mengajukan ide produk sendiri.",
        ),
      ],
      "motionlab-ch-2": [
        paragraph(
          "I had seven minutes to present CareerCode.id and eight minutes to take questions. For this individual internship assignment I proposed a way for graduates to practise the kinds of technical tasks they saw in job listings, like finding a bug or speeding up a SQL query.",
          "Aku punya tujuh menit untuk mempresentasikan CareerCode.id dan delapan menit untuk menjawab pertanyaan. Untuk tugas individu saat magang ini, aku mengusulkan tempat latihan bagi lulusan baru. Soalnya mengikuti pekerjaan yang muncul di lowongan, misalnya mencari bug atau mempercepat kueri SQL.",
        ),
        paragraph(
          "Each attempt would cost money to evaluate. My proposal used static code analysis for the first pass and called an AI model only when someone asked for an explanation. I included those costs in the subscription model I presented. CareerCode.id remained a pitch.",
          "Setiap jawaban yang diperiksa punya biaya. Dalam usulanku, sistem menganalisis kode secara statis lebih dulu dan baru memanggil model AI ketika peserta meminta penjelasan. Biaya itu masuk ke hitungan harga langganan di slide. CareerCode.id masih berupa konsep.",
          route("/work/careercode", "Read the CareerCode.id pitch", "Lihat slide CareerCode.id"),
        ),
      ],
      "motionlab-ch-3": [
        paragraph(
          "At MotionHack 5.0, four of us had four days to build ObatIn. We designed it for a family managing several people’s medication schedules on one phone, even when the phone was offline.",
          "Di MotionHack 5.0, kami berempat punya empat hari untuk membuat ObatIn. Kami merancangnya untuk keluarga yang mengatur jadwal minum obat beberapa orang lewat satu ponsel, termasuk saat ponsel itu tidak tersambung ke internet.",
        ),
        paragraph(
          "I wrote the product requirements and narrowed the demo to switching profiles, checking a schedule, logging a dose and spotting a low supply. I left cloud sync and telemedicine out of the sprint so our two designers and Flutter developer could finish that flow in time.",
          "Aku menulis kebutuhan produk dan membatasi demo pada empat hal. Pengguna bisa berganti profil, melihat jadwal, mencatat obat yang diminum, dan mengecek peringatan stok. Aku menunda sinkronisasi cloud dan telemedisin supaya dua desainer dan satu pengembang Flutter di tim kami bisa menuntaskan alur itu tepat waktu.",
        ),
        paragraph(
          "I checked the designs against what our developer could implement and put together the business case for the final pitch. Our prototype won first place.",
          "Aku mencocokkan rancangan layar dengan fitur yang bisa dikerjakan pengembang, lalu menyusun model bisnis untuk presentasi akhir. Prototipe kami meraih juara pertama.",
          route("/work/obatin", "See the ObatIn prototype and team roles", "Lihat prototipe ObatIn dan peran tim"),
        ),
      ],
      "motionlab-ch-4": [
        paragraph(
          "I formally joined the Digital Business division in September. For CareerCode.id I’d calculated what it would cost to run a service. For ObatIn I also had to work out what three teammates could build in four days.",
          "Pada September aku resmi menjadi anggota divisi Digital Business. Dua presentasi sebelumnya menuntut pertimbangan yang berbeda. Di CareerCode.id aku menghitung biaya menjalankan layanan. Di ObatIn aku juga perlu memperhitungkan apa yang bisa diselesaikan tiga rekan satu tim dalam empat hari.",
        ),
        paragraph(
          "I stayed in Digital Business when I joined the PR team in November. This time I was explaining the lab’s study tracks to students deciding where to apply.",
          "Aku tetap di Digital Business saat bergabung dengan tim humas pada November. Kali ini aku perlu menjelaskan pilihan divisi kepada mahasiswa yang hendak mendaftar.",
        ),
      ],
      "motionlab-ch-5": [
        paragraph(
          "A student passing a campus screen needs to understand the message without sound. For the 35-second recruitment video, I put the three tracks on screen with a QR code students could scan.",
          "Mahasiswa yang lewat di depan videotron kampus perlu menangkap pesannya tanpa suara. Di video rekrutmen berdurasi 35 detik, aku menampilkan tiga pilihan divisi beserta kode QR yang bisa langsung dipindai.",
          route("/motionlab", "Watch the MotionLab videos", "Tonton video MotionLab"),
        ),
        paragraph(
          "The registration guide had a different job. In a vertical reel, I paired the presenter’s instructions with details from the portal so applicants could follow along as they chose a division and prepared their documents.",
          "Untuk panduan hari pendaftaran, aku memakai format video vertikal. Arahan presenter muncul bersama petunjuk di layar portal supaya pendaftar bisa mengikuti langkah memilih divisi dan menyiapkan berkas.",
          book.links.find((entry) => entry.href.includes("DfpL0grTkvI")),
        ),
      ],
    },
    "eisd-practicum": {
      "eisd-web-ch-1": [
        paragraph(
          "When a student shows me a working web page, I can see the result. To review their code, I also need to understand which changes produced it and what happens when the browser sends a request.",
          "Saat mahasiswa menunjukkan halaman web yang sudah berjalan, aku bisa melihat hasil akhirnya. Untuk meninjau kodenya, aku juga perlu tahu perubahan mana yang menghasilkan tampilan itu dan apa yang terjadi saat peramban mengirim permintaan.",
        ),
        paragraph(
          "I work with students during the practical sessions and review their code. The same change looks different to a teammate reading it on GitHub and to the application receiving an HTTP request. I cover both perspectives in the modules I write for the lab.",
          "Aku mendampingi mahasiswa selama praktikum dan meninjau kode mereka. Ada dua sisi yang perlu mereka pahami. Rekan satu tim perlu bisa menelusuri perubahan di GitHub, sementara aplikasi harus memeriksa permintaan yang masuk. Keduanya kubahas dalam modul praktikum.",
        ),
      ],
      "eisd-web-ch-2": [
        paragraph(
          "In the Git material I explain how branches let teammates work on separate changes and compare them on GitHub before merging. A reviewer can then follow one change at a time, even when several people are editing the same application.",
          "Di materi Git, aku membahas cara memakai branch agar tiap anggota tim bisa mengerjakan perubahan secara terpisah. Sebelum digabung, perbedaannya bisa diperiksa di GitHub. Dengan begitu, orang yang meninjau kode bisa mengikuti satu perubahan dulu meski banyak orang mengerjakan aplikasi yang sama.",
        ),
        paragraph(
          "The middleware module moves to the request itself. A useful example from my own work is Warehouse Track. I configured separate access for warehouse staff, managers and requesters. Someone requesting goods needs to track a request, while a manager needs access to approvals.",
          "Di modul middleware, aku beralih ke perjalanan permintaan HTTP. Contoh dari proyekku sendiri ada di Warehouse Track. Aku membedakan hak akses staf gudang, manajer, dan pemohon barang. Pemohon perlu melacak permintaannya, sedangkan manajer perlu mengakses proses persetujuan.",
          route("/work/warehouse-track", "See how Warehouse Track handles access", "Lihat pembagian hak akses di Warehouse Track"),
        ),
      ],
    },
    "eisd-hrd": {
      "eisd-hrd-ch-1": [
        paragraph(
          "My other role at EISD is in the Enabler Division. In the web practicum, I work with students on their code. Here I work with the members who keep the division running.",
          "Di EISD aku juga bertugas di Divisi Enabler. Saat praktikum web, aku mendampingi mahasiswa mengerjakan kode. Di divisi ini aku berkoordinasi dengan anggota yang menjalankan kegiatan lab.",
          route("/record/eisd-practicum", "Read about the web practicum", "Baca cerita praktikum web"),
        ),
        paragraph(
          "As a supervisor, I keep track of who is working on each operational task and whether it’s finished. Knowing which tasks are still open tells me who I need to follow up with.",
          "Sebagai supervisor, aku memantau siapa yang menangani tiap tugas operasional dan sejauh mana pengerjaannya. Dari tugas yang masih terbuka, aku bisa melihat anggota mana yang perlu kuhubungi lagi.",
        ),
      ],
      "eisd-hrd-ch-2": [
        paragraph(
          "One item on the division’s agenda is a company visit. My planned role is in public relations for the visit.",
          "Salah satu agenda divisi kami adalah kunjungan perusahaan. Rencananya aku akan membantu bagian humas untuk kegiatan ini.",
        ),
        paragraph(
          "The visit hasn’t started yet. My work so far has been the day-to-day coordination of division members.",
          "Kunjungan ini belum berjalan. Sejauh ini, pekerjaanku di divisi berpusat pada koordinasi tugas harian anggota.",
        ),
      ],
    },
    "daspro-sql": {
      "daspro-ch-1": [
        paragraph(
          "From February to May I taught four database lab classes. I taught the international class in English. In every class, students worked directly with SQL to define tables and add or change the records inside them.",
          "Dari Februari sampai Mei aku mengajar empat kelas praktikum basis data. Di kelas internasional aku mengajar dalam bahasa Inggris. Di setiap kelas, mahasiswa langsung menulis SQL untuk membuat tabel serta menambah atau mengubah data di dalamnya.",
        ),
        paragraph(
          "Once the data spans several tables, the choice of join matters. A list of vendors with deliveries can leave out a vendor who hasn’t shipped anything yet. A list of every vendor needs to keep that row. The 15-table schema I designed for Warehouse Track gives a concrete example of these relationships.",
          "Saat data tersebar di beberapa tabel, pilihan join menentukan baris yang ikut muncul. Daftar pemasok yang sudah mengirim barang boleh melewatkan pemasok yang belum pernah mengirim. Daftar seluruh pemasok tetap perlu memuatnya. Contoh relasi seperti ini bisa dilihat di skema 15 tabel yang kurancang untuk Warehouse Track.",
          route("/work/warehouse-track", "Inspect the Warehouse Track schema", "Lihat skema tabel Warehouse Track"),
        ),
      ],
      "daspro-ch-2": [
        paragraph(
          "We also practised writing subqueries, stored procedures and triggers. With a trigger, it matters when the database runs the code. A procedure can be called directly, while a trigger responds to a change such as inserting a row.",
          "Kami juga berlatih menulis subquery, stored procedure, dan trigger. Untuk trigger, waktu eksekusinya penting. Sebuah prosedur bisa dipanggil langsung, sementara trigger berjalan ketika ada peristiwa tertentu, misalnya penambahan baris.",
        ),
        paragraph(
          "I graded each student’s work every week. They could try out my feedback on their queries in the next lab session.",
          "Setiap minggu aku menilai pekerjaan mahasiswa satu per satu. Mereka bisa mencoba memperbaiki kuerinya berdasarkan masukanku di praktikum berikutnya.",
        ),
      ],
    },
    cci: {
      "cci-ch-1": [
        paragraph(
          "A program can stay on the foundation’s website for months while the activities under it each have a start and end date. Staff needed to update those dates and decide when to publish content without asking a developer to edit the site.",
          "Satu program yayasan bisa menaungi beberapa kegiatan dengan tanggal mulai dan selesai yang berbeda. Pengurus perlu bisa mengubah jadwal dan menentukan kapan konten terbit tanpa menunggu pengembang mengedit situs.",
        ),
        paragraph(
          "I wrote the Laravel migrations and validation rules for the CMS. I kept publication status separate from the activity dates and worked with our frontend and full-stack developers to agree on what the REST API would return. The admin forms and public pages could then use the same definitions.",
          "Aku menulis migrasi basis data dan aturan validasi di Laravel. Status publikasi kupisahkan dari tanggal kegiatan. Bersama pengembang frontend dan full-stack, aku menyepakati data yang dikirim REST API agar formulir admin dan halaman publik memakai definisi yang sama.",
          book.links.find((entry) => entry.external),
        ),
        paragraph(
          "The API also served gallery items, impact figures and site settings. My teammates built the public interface shown in our project video.",
          "API itu juga menyediakan data galeri, angka dampak program, dan pengaturan situs. Rekan satu timku mengerjakan antarmuka publik yang terlihat di video proyek.",
          route("/work/pelita-bahagia", "See the team’s CMS walkthrough", "Lihat demo CMS buatan tim kami"),
        ),
        paragraph(
          "I tested an online donation checkout with Midtrans Snap using the PHP SDK. After weighing tax obligations and the fee on each transaction, the foundation decided to keep the gateway out of the live site. My integration stayed a prototype.",
          "Untuk donasi daring, aku menguji alur pembayaran Midtrans Snap dengan SDK PHP. Setelah mempertimbangkan kewajiban pajak dan biaya tiap transaksi, yayasan memutuskan untuk tidak mengaktifkan layanan itu di situs. Integrasiku berhenti di tahap prototipe.",
        ),
      ],
    },
    sre: {
      "sre-ch-1": [
        paragraph(
          "I was already helping the SREssay committee when I joined the SRE Telkom University division staff in September. The two appointments overlapped until November.",
          "Aku sudah membantu panitia SREssay saat mulai bertugas sebagai staf bidang SRE Telkom University pada September. Kedua tanggung jawab itu berjalan bersamaan sampai November.",
        ),
        paragraph(
          "The university approved my TAK submission for the staff role on 30 November 2025, based on the board’s 2024/2025 accountability report.",
          "Pada 30 November 2025, kampus menyetujui pengajuan TAK untuk peranku sebagai staf bidang berdasarkan laporan pertanggungjawaban pengurus 2024/2025.",
        ),
      ],
      "sre-ch-2": [
        paragraph(
          "I joined the SREssay sponsorship committee in July. My job was to contact potential partners outside the university organization about supporting the event.",
          "Sejak Juli aku bergabung dengan tim sponsor di kepanitiaan SREssay. Tugasku menghubungi calon mitra di luar organisasi untuk menawarkan kerja sama.",
        ),
        paragraph(
          "By the end of my term in November, I’d sent at least five sponsorship proposals on the committee’s behalf.",
          "Sampai masa tugasku berakhir pada November, aku sudah mengirim sedikitnya lima proposal sponsor atas nama panitia.",
        ),
      ],
      "sre-ch-3": [
        paragraph(
          "For Teach & Reach at SMK Negeri 4 Bandung, I worked as a liaison officer. My job on site was to coordinate participants and document the activity in the classroom.",
          "Saat Teach & Reach di SMK Negeri 4 Bandung, aku bertugas sebagai liaison officer atau penghubung peserta. Di lokasi aku mengoordinasikan peserta sekaligus mendokumentasikan kegiatan di kelas.",
        ),
        paragraph(
          "I took on the same responsibilities for SRE Tel-U’s event with Laboratorium ESDM. The photographs below show the classroom visit and a gift handover.",
          "Aku juga menangani koordinasi peserta dan dokumentasi saat SRE Tel-U berkegiatan bersama Laboratorium ESDM. Foto-foto di bawah memperlihatkan kunjungan kelas dan penyerahan bingkisan.",
        ),
      ],
    },
    produktifkuy: {
      "pk-ch-1": [
        paragraph(
          "With at least three events on the calendar every month, I had to plan beyond the next webinar. I drew up a timeline for each program and assigned the work that had to happen before the event.",
          "Dengan sedikitnya tiga acara setiap bulan, aku perlu menyiapkan lebih dari satu webinar dalam satu waktu. Aku menyusun jadwal tiap program dan membagi pekerjaan yang harus selesai sebelum acara.",
        ),
        paragraph(
          "I kept track of each assignment as the team worked through it. Putting the owner and the deadline together made it easier for me to see who to check in with before the next date on the calendar.",
          "Aku memantau perkembangan tiap tugas selama persiapan. Dengan mencatat penanggung jawab dan tenggatnya, aku tahu siapa yang perlu kuhubungi sebelum jadwal berikutnya tiba.",
        ),
      ],
      "pk-ch-2": [
        paragraph(
          "The editorial team and our external partners worked on the same program. I coordinated their schedules and followed up on the work each side was responsible for, whether we were running a webinar or a workshop.",
          "Tim editorial dan mitra dari luar Produktifkuy terlibat dalam program yang sama. Aku menyelaraskan jadwal mereka dan menindaklanjuti tugas masing-masing, baik untuk webinar maupun lokakarya.",
        ),
        paragraph(
          "Across the webinars and workshops in each program cycle, we reached at least 100 active participants.",
          "Dalam satu siklus, rangkaian webinar dan lokakarya kami menjangkau sedikitnya 100 peserta aktif.",
        ),
      ],
      "pk-ch-3": [
        paragraph(
          "After the event I prepared the accountability report, or LPJ. The schedule I’d drawn up before the event gave me a starting point for reporting what we’d carried out.",
          "Seusai acara aku menyusun laporan pertanggungjawaban atau LPJ. Jadwal yang kubuat sebelum acara menjadi acuan untuk mencatat apa saja yang sudah terlaksana.",
        ),
        paragraph(
          "Participants also gave us feedback after the program. I summarised their comments for the team so we could use them when planning how to run the next cycle.",
          "Setelah program selesai, peserta juga memberi masukan. Aku merangkum tanggapan mereka untuk tim agar bisa kami pakai saat menyusun pelaksanaan siklus berikutnya.",
          book.links.find((entry) => entry.href.endsWith(".pdf")),
        ),
      ],
    },
  };
  return stories[book.slug];
}
