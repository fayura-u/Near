import { illuminate } from "./light";
import {
  connectStudy,
  galleryMotion,
  pinHeader,
  trackPointer,
} from "./kinetics";

const root = document.documentElement;
const menu = document.querySelector<HTMLButtonElement>("#menu")!;
function setMenu(open: boolean) {
  menu.setAttribute("aria-expanded", String(open));
  menu.textContent = open ? menu.dataset.close! : menu.dataset.open!;
  root.toggleAttribute("data-menu", open);
}
menu.addEventListener("click", () => setMenu(!root.hasAttribute("data-menu")));
document.querySelector(".masthead")!.addEventListener("click", (e) => {
  if ((e.target as Element).closest("a")) setMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && root.hasAttribute("data-menu")) {
    setMenu(false);
    menu.focus();
  }
});
menu.closest("header")!.addEventListener("focusout", (e) => {
  if (!menu.closest("header")!.contains(e.relatedTarget as Node))
    setMenu(false);
});
matchMedia("(max-width: 700px)").addEventListener("change", () =>
  setMenu(false),
);

const hero = document.querySelector<HTMLElement>(".hero")!;
const sections = Array.from(
  document.querySelectorAll<HTMLAnchorElement>("#navigation a"),
);
const languages = document.querySelectorAll<HTMLAnchorElement>(".locales a");
const targets = sections.map((a) => document.querySelector(a.hash)!);
let previousSection: HTMLAnchorElement | undefined;
const setTravel = illuminate(document.querySelector("canvas")!);
let lastProgress = -1;
function scrollState() {
  const progress = Math.min(1, Math.max(0, scrollY / hero.offsetHeight));
  let active: HTMLAnchorElement | undefined;
  for (let i = targets.length - 1; i >= 0; i--) {
    if (targets[i]!.getBoundingClientRect().top <= innerHeight * 0.4) {
      active = sections[i];
      break;
    }
  }
  if (progress !== lastProgress) {
    lastProgress = progress;
    setTravel?.(progress);
    pinHeader(progress > 0.78);
    hero.style.setProperty("--progress", String(progress));
  }
  if (active === previousSection) return;
  previousSection = active;
  for (const link of sections) {
    if (active === link) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
  for (const link of languages) link.hash = active?.hash || "";
}
scrollState();
window.addEventListener("scroll", scrollState, { passive: true });
window.addEventListener("resize", scrollState);
const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries)
      if (entry.isIntersecting) {
        entry.target.classList.remove("waiting");
        observer.unobserve(entry.target);
      }
  },
  { rootMargin: "0px 0px -4%" },
);
document.querySelectorAll(".reveal").forEach((el) => {
  el.classList.add("waiting");
  observer.observe(el);
});

document
  .querySelectorAll<HTMLButtonElement>("[data-study]")
  .forEach(connectStudy);
trackPointer();
galleryMotion();

const motion = document.querySelector<HTMLButtonElement>(".motion")!;
motion.addEventListener("click", () => {
  const paused = root.toggleAttribute("data-paused");
  motion.setAttribute(
    "aria-label",
    paused ? motion.dataset.play! : motion.dataset.pause!,
  );
  document.dispatchEvent(new Event("motionchange"));
});
