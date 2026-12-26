import { localizePhoto, type PhotoSource } from "./documentation";
import type { Lang } from "./types";

const hobby: PhotoSource[] = [
  {
    id: "golf", width: 720, height: 1280, focus: "50% 54%",
    title: ["Golf", "Golf"],
    caption: ["A flag on the green", "Bendera di lapangan golf"],
    alt: ["A red flag stands between two golf bags on push carts under tall trees.", "Bendera merah di antara dua tas golf beroda di bawah pepohonan tinggi."],
  },
  {
    id: "camera-warm", width: 2583, height: 1722, focus: "49% 38%",
    title: ["Photography", "Fotografi"],
    caption: ["A café in warm light", "Cahaya hangat di kafe"],
    alt: ["A person in glasses turns to the side, phone in hand, under amber café lights.", "Seseorang berkacamata menoleh sambil memegang ponsel di bawah lampu kuning kafe."],
  },
  {
    id: "billiards", width: 2340, height: 4160, focus: "50% 55%",
    title: ["Billiards", "Biliar"],
    caption: ["Lining up a shot", "Membidik bola"],
    alt: ["A player in a striped shirt leans across a blue pool table to aim at a ball.", "Pemain berbaju garis-garis mencondongkan badan di atas meja biliar biru untuk membidik bola."],
  },
  {
    id: "golf-swing", width: 735, height: 1280, focus: "44% 54%",
    title: ["Golf", "Golf"],
    caption: ["At the driving range", "Di tempat latihan golf"],
    alt: ["A golfer finishes a swing with the club behind his shoulders beneath a blue sky.", "Seorang pegolf mengakhiri ayunan dengan stik di belakang bahu di bawah langit biru."],
  },
  {
    id: "camera-mirror", width: 2774, height: 4160, focus: "50% 48%",
    title: ["Photography", "Fotografi"],
    caption: ["A portrait in the mirror", "Potret di cermin"],
    alt: ["A photographer and companions appear in a tall mirror with an ornate gold frame.", "Fotografer dan teman-temannya terpantul di cermin tinggi berbingkai emas berukir."],
  },
  {
    id: "camera-portrait", width: 2583, height: 1722, focus: "50% 42%",
    title: ["Photography", "Fotografi"],
    caption: ["A flash of light", "Kilatan cahaya"],
    alt: ["A woman holds her phone up as a ring of amber light curves around her.", "Seorang perempuan mengangkat ponsel di tengah lingkaran cahaya kuning."],
  },
  {
    id: "camera-trails", width: 2583, height: 1722, focus: "54% 43%",
    title: ["Photography", "Fotografi"],
    caption: ["Light trails", "Jejak cahaya"],
    alt: ["Two women look at the camera against a swirl of warm light.", "Dua perempuan menatap kamera dengan latar putaran cahaya hangat."],
  },
];

export function getHobbyPhotos(lang: Lang) {
  return hobby.map((photo) => localizePhoto(photo, lang, "hobby"));
}
