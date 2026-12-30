import { parse } from "yaml";
import { profile, project, projectId } from "../../scripts/content";
import yaml from "../../content/profile.yaml?raw";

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

export function portfolio(id: boolean) {
  const t = (en: string, indonesian: string) => (id ? indonesian : en);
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
    studies: projects.map(({ indonesian, ...entry }) =>
      id ? { ...entry, ...indonesian } : entry,
    ),
  };
}
