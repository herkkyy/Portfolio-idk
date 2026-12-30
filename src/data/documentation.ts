import type { DossierSlug } from "./dossiers";
import type { Lang } from "./types";

export type PhotoSource = {
  id: string;
  width: number;
  height: number;
  focus: string;
  title: [string, string];
  alt: [string, string];
  caption: [string, string];
};

type Activity = PhotoSource & {
  slug: DossierSlug;
  homeOrder?: number;
  date?: string;
};

export function localizePhoto(photo: PhotoSource, lang: Lang, folder: "documentation" | "hobby") {
  const index = lang === "id" ? 1 : 0;
  const { id, width, height, focus } = photo;
  const path = (size: number) => `/media/${folder}/${id}-${Math.min(size, width)}.webp`;
  const widths = [...new Set([480, 960, 1600].map((size) => Math.min(size, width)))];
  return {
    id, width, height, focus,
    ratio: width / height,
    title: photo.title[index],
    alt: photo.alt[index],
    caption: photo.caption[index],
    thumb: path(480),
    src: path(960),
    full: path(1600),
    srcSet: widths.map((size) => `${path(size)} ${size}w`).join(", "),
  };
}

const activities: Activity[] = [
  {
    id: "motion-team", slug: "motionlab", width: 8064, height: 4536, focus: "50% 58%",
    title: ["MotionLab assistants", "Asisten MotionLab"],
    alt: ["Three rows of assistants on a wooden stage under a slatted roof.", "Tiga baris asisten di panggung kayu dengan atap berkisi."],
    caption: ["MotionLab assistants on stage", "Para asisten MotionLab di panggung"],
  },
  {
    id: "motion-lab", slug: "motionlab", width: 5712, height: 3213, focus: "50% 62%",
    title: ["MotionLab assistants", "Asisten MotionLab"],
    alt: ["A group in red and dark jackets poses in a bright room with glass partitions.", "Kelompok berjaket merah dan gelap berfoto di ruang bersekat kaca."],
    caption: ["A group portrait at MotionLab", "Foto bersama tim MotionLab"],
  },
  {
    id: "motion-assistants", slug: "motionlab", width: 1280, height: 720, focus: "50% 55%",
    title: ["MotionLab assistants", "Asisten MotionLab"],
    alt: ["Seven assistants pose in two rows beside a presentation screen.", "Tujuh asisten berfoto dalam dua baris di samping layar presentasi."],
    caption: ["Seven of us from MotionLab", "Kami bertujuh dari MotionLab"],
  },
  {
    id: "motion-pitch", slug: "motionlab", width: 1179, height: 606, focus: "50% 48%", homeOrder: 6,
    title: ["Digital Business", "Digital Business"],
    alt: ["A presenter points to a slide on a monitor as teammates stand on either side.", "Seorang anggota tim menunjuk slide di monitor, diapit rekan satu tim."],
    caption: ["Presenting our Digital Business project", "Presentasi proyek Digital Business"],
  },
  {
    id: "motion-db", slug: "motionlab", width: 4032, height: 2268, focus: "50% 55%",
    title: ["Digital Business", "Digital Business"],
    alt: ["The group stands and crouches in front of a red screen, holding award signs.", "Para peserta berdiri dan berjongkok di depan layar merah sambil memegang papan penghargaan."],
    caption: ["Digital Business award recipients", "Penerima penghargaan Digital Business"],
  },
  {
    id: "motion-db-portrait", slug: "motionlab", width: 2340, height: 4160, focus: "50% 46%", homeOrder: 4,
    title: ["Digital Business", "Digital Business"],
    alt: ["Four teammates hold two award signs in front of a wall marked 1.", "Empat anggota tim memegang dua papan penghargaan di depan dinding bernomor 1."],
    caption: ["Our team after the Digital Business awards", "Tim kami seusai penghargaan Digital Business"],
  },
  {
    id: "motion-awarding", slug: "motionlab", width: 1179, height: 702, focus: "50% 50%", homeOrder: 1,
    title: ["Digital Business", "Digital Business"],
    alt: ["Five people pose with an award sign against a red and gold backdrop.", "Lima orang berfoto sambil memegang papan penghargaan dengan latar merah dan emas."],
    caption: ["Digital Business awards at MotionLab", "Penghargaan Digital Business di MotionLab"],
  },
  {
    id: "eisd-lab", slug: "eisd-practicum", width: 1280, height: 720, focus: "50% 63%",
    title: ["EISD practicum", "Praktikum EISD"],
    alt: ["Eight assistants line up beneath a blue projection screen.", "Delapan asisten berjajar di bawah layar proyektor berwarna biru."],
    caption: ["EISD practicum assistants", "Asisten praktikum EISD"],
  },
  {
    id: "eisd-class", slug: "eisd-practicum", width: 4032, height: 2268, focus: "50% 53%", homeOrder: 3,
    title: ["EISD practicum", "Praktikum EISD"],
    alt: ["Students and assistants gather between desks in front of a projected slide.", "Mahasiswa dan asisten berkumpul di antara meja kelas dengan slide di belakang mereka."],
    caption: ["An EISD practicum class", "Suasana kelas praktikum EISD"],
  },
  {
    id: "eisd-group", slug: "eisd-practicum", width: 1600, height: 1200, focus: "50% 61%", homeOrder: 7,
    title: ["EISD practicum", "Praktikum EISD"],
    alt: ["A group of students in white and assistants in dark jackets faces the camera.", "Mahasiswa berbaju putih dan asisten berjaket gelap berpose menghadap kamera."],
    caption: ["EISD students and assistants", "Mahasiswa dan asisten praktikum EISD"],
  },
  {
    id: "eisd-team", slug: "eisd-hrd", width: 904, height: 1600, focus: "50% 54%",
    title: ["EISD Laboratory", "Laboratorium EISD"],
    alt: ["Laboratory assistants pose outside, some seated in front of the group.", "Para asisten berfoto di luar gedung, sebagian duduk di baris depan."],
    caption: ["The EISD laboratory team", "Tim asisten laboratorium EISD"],
  },
  {
    id: "daspro-group", slug: "daspro-sql", width: 1600, height: 900, focus: "50% 50%",
    title: ["DASPRO", "DASPRO"],
    alt: ["A group in matching blue and white jackets leans in for a studio portrait.", "Kelompok berjaket biru putih merapat untuk foto studio."],
    caption: ["DASPRO team portrait", "Potret tim DASPRO"],
  },
  {
    id: "daspro-screen", slug: "daspro-sql", width: 1600, height: 900, focus: "50% 57%", homeOrder: 5,
    title: ["DASPRO", "DASPRO"],
    alt: ["A row of assistants stands in front of a projector screen and classroom shelves.", "Para asisten berjajar di depan layar proyektor dan rak kelas."],
    caption: ["DASPRO assistants in the classroom", "Asisten DASPRO di ruang kelas"],
  },
  {
    id: "sre-team", slug: "sre", width: 960, height: 1280, focus: "50% 52%", homeOrder: 2,
    title: ["SRE", "SRE"],
    alt: ["A group in green jackets and patterned shirts gathers around a green classroom table.", "Kelompok berjaket hijau dan berkemeja motif mengelilingi meja hijau di kelas."],
    caption: ["A classroom visit with SRE", "Kunjungan SRE ke ruang kelas"],
  },
  {
    id: "sre-pair", slug: "sre", width: 960, height: 1280, focus: "50% 50%", homeOrder: 8,
    title: ["SRE", "SRE"],
    alt: ["Two people hold a package in front of a classroom wall chart.", "Dua orang memegang bingkisan di depan poster dinding kelas."],
    caption: ["A handover during the SRE visit", "Penyerahan bingkisan saat kunjungan SRE"],
  },
  {
    id: "sre-collage", slug: "sre", width: 902, height: 1600, focus: "50% 50%",
    title: ["SRE", "SRE"],
    alt: ["Two outdoor group portraits stacked vertically, with SRE members in green jackets.", "Dua potret kelompok tersusun vertikal di luar ruangan bersama anggota SRE berjaket hijau."],
    caption: ["With the founder of SRE", "Bersama pendiri SRE"],
  },
];

function localizeActivity(photo: Activity, lang: Lang) {
  return { ...localizePhoto(photo, lang, "documentation"), slug: photo.slug, date: photo.date };
}

export function getDocumentation(lang: Lang, slug: DossierSlug) {
  return activities.filter((photo) => photo.slug === slug).map((photo) => localizeActivity(photo, lang));
}

export function getHomePhotos(lang: Lang) {
  return activities.filter((photo) => photo.homeOrder !== undefined)
    .sort((a, b) => (a.homeOrder ?? 0) - (b.homeOrder ?? 0))
    .map((photo) => localizeActivity(photo, lang));
}
