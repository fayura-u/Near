import { parse } from "yaml";
import { profile, project, projectId } from "../../scripts/content";
import yaml from "../../content/profile.yaml?raw";
import type { z } from "zod";

const person = profile.parse(parse(yaml));
const files = import.meta.glob<string>("../../content/projects/*.yaml", {
  query: "?raw",
  import: "default",
  eager: true,
});
const projects = Object.entries(files)
  .map(([path, raw]) => {
    const id = projectId.parse(path.split("/").pop()?.slice(0, -5));
    return { id, ...project.parse(parse(raw)) };
  })
  .filter((entry) => !entry.draft);

type Study = z.infer<typeof project> & { id: string };

export function portfolio(id: boolean) {
  const t = (en: string, indonesian: string) => (id ? indonesian : en);
  const demo: Study[] = [
    {
      id: "tempo",
      draft: false,
      title: "Tempo",
      role: t("Mobile app design", "Desain aplikasi seluler"),
      cover: "/work/tempo.webp",
      alt: t(
        "Tempo run summary on a phone resting on an orange jacket",
        "Ringkasan lari Tempo di atas jaket oranye",
      ),
      summary: t(
        "A post-run summary you can read while catching your breath.",
        "Ringkasan lari yang mudah dibaca saat mengatur napas.",
      ),
      challenge: t(
        "After a run, distance, pace and time all matter. Which number should a runner see first?",
        "Seusai berlari, jarak, kecepatan dan waktu sama pentingnya. Angka mana yang sebaiknya dilihat lebih dulu?",
      ),
      contribution: t(
        "I put distance above the map and paired pace with time below it. The route doubles as a memory of the run, so a runner can recognise a familiar loop without reading a street name.",
        "Saya menaruh jarak di atas peta, lalu memasangkan tempo dan waktu di bawahnya. Bentuk rute membantu pelari mengenali lintasan tanpa membaca nama jalan.",
      ),
      outcome: t(
        "The concept fits the route and three measurements on one screen. The next test would compare that order with a pace-first version for interval sessions.",
        "Konsep ini memuat rute dan tiga ukuran di satu layar. Langkah berikutnya adalah membandingkannya dengan versi yang mengutamakan tempo untuk latihan interval.",
      ),
    },
    {
      id: "forma",
      draft: false,
      title: "Forma",
      role: t("Web design", "Desain web"),
      cover: "/work/forma.webp",
      alt: t(
        "Forma architecture journal showing a house among pines",
        "Jurnal arsitektur Forma menampilkan rumah di antara pepohonan pinus",
      ),
      summary: t(
        "A digital architecture journal that opens with a building.",
        "Jurnal arsitektur digital yang dibuka dengan sebuah bangunan.",
      ),
      challenge: t(
        "How can a journal give a photograph room to tell a story and still help readers find a particular project?",
        "Bagaimana memberi ruang bagi sebuah foto untuk bercerita sekaligus membantu pembaca menemukan proyek tertentu?",
      ),
      contribution: t(
        "I tried a cover with several stories before choosing one photograph and a small title. The project index stays in the masthead, within reach even when the cover changes.",
        "Saya mencoba sampul dengan beberapa cerita sebelum memilih satu foto dan judul kecil. Indeks proyek tetap di bagian atas halaman, meski sampul berubah.",
      ),
      outcome: t(
        "The web concept offers two ways in. Readers can follow the featured house or go straight to the archive. Finding a past issue on a phone is the next task to test.",
        "Pembaca bisa membuka liputan utama atau langsung ke arsip. Selanjutnya, saya ingin menguji cara pembaca menemukan edisi lama melalui ponsel.",
      ),
    },
  ];
  const intro = t(
    "I design interfaces around the moment someone needs to make a choice.",
    "Saya merancang antarmuka untuk saat seseorang perlu mengambil keputusan.",
  );
  const author = person.draft
    ? {
        name: "Near",
        role: t("UI/UX Designer", "Desainer UI/UX"),
        intro,
        about: t(
          "I work on websites and mobile apps. I like to start with a small question. What does someone need to see to take the next step? That question shapes everything from the first sketch to the last line of copy.",
          "Saya merancang situs web dan aplikasi seluler. Saya mulai dengan pertanyaan sederhana. Apa yang perlu dilihat seseorang untuk melangkah? Pertanyaan itu memandu saya dari sketsa awal hingga kata terakhir.",
        ),
        email: "",
        location: "",
        resume: "",
        linkedin: "",
      }
    : person;
  return {
    author,
    t,
    studies: projects.length ? projects : demo,
    concepts: !projects.length,
  };
}
