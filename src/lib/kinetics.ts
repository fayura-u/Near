import { animate, frame, scroll, springValue } from "motion";

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const root = document.documentElement;
const enabled = () => !reduced.matches && !root.hasAttribute("data-paused");

const mastheadItems = Array.from(
  document.querySelectorAll<HTMLElement>(".brand, .locales, #navigation a"),
);
const positions = () =>
  mastheadItems.map((item) => item.getBoundingClientRect());
const shifts: Animation[] = [];
export function pinHeader(pinned: boolean) {
  if (pinned === root.hasAttribute("data-scrolled")) return;
  const move =
    enabled() && innerWidth > 700 && document.readyState === "complete";
  const previous = move ? positions() : [];
  for (const shift of shifts) shift.cancel();
  shifts.length = 0;
  root.toggleAttribute("data-scrolled", pinned);
  if (!move) return;
  const next = positions();
  mastheadItems.forEach((item, i) => {
    const x = previous[i]!.left - next[i]!.left;
    const y = previous[i]!.top - next[i]!.top;
    shifts.push(
      item.animate(
        [
          { transform: `translate(${x}px,${y}px)` },
          { transform: "translate(0,0)" },
        ],
        { duration: 520, easing: "cubic-bezier(0.19,1,0.22,1)" },
      ),
    );
  });
}

export function trackPointer() {
  const cursor = document.querySelector<HTMLElement>(".pointer")!;
  const spring = { stiffness: 530, damping: 37, mass: 0.65 };
  const x = springValue<number>(0, spring);
  const y = springValue<number>(0, spring);
  const render = () => {
    cursor.style.transform = `translate3d(${x.get()}px,${y.get()}px,0)`;
  };
  const schedule = () => frame.render(render);
  x.on("change", schedule);
  y.on("change", schedule);
  function hide() {
    delete root.dataset.cursor;
  }
  function point(e: PointerEvent) {
    if (
      e.pointerType !== "mouse" ||
      !enabled() ||
      !(e.target instanceof Element)
    )
      return hide();
    const area = e.target.closest(".art, .hero");
    if (!area || e.target.closest("a,.motion")) return hide();
    const mode = area.classList.contains("art") ? "open" : "dot";
    if (!root.dataset.cursor) {
      x.jump(e.clientX);
      y.jump(e.clientY);
      render();
    }
    if (mode !== root.dataset.cursor) root.dataset.cursor = mode;
    x.set(e.clientX);
    y.set(e.clientY);
  }
  document.addEventListener("pointermove", point);
  document.addEventListener("pointerover", point);
  document.addEventListener("pointerleave", hide);
  document.addEventListener("motionchange", hide);
  window.addEventListener("blur", hide);
  window.addEventListener("scroll", hide, { passive: true });
  reduced.addEventListener("change", hide);
}

export function galleryMotion() {
  const effects: (() => void)[] = [];
  function update() {
    for (const stop of effects) stop();
    effects.length = 0;
    if (!enabled()) return;
    for (const image of document.querySelectorAll<HTMLImageElement>(
      ".art:not(.screenshot) img",
    )) {
      const movement = animate(
        image,
        {
          transform: [
            "translateY(-4%) scale(1.09)",
            "translateY(4%) scale(1.09)",
          ],
        },
        { ease: "linear" },
      );
      const detach = scroll(movement, {
        target: image.parentElement!,
        offset: ["start end", "end start"],
      });
      effects.push(() => {
        detach();
        movement.cancel();
        image.style.removeProperty("transform");
      });
    }
  }
  reduced.addEventListener("change", update);
  document.addEventListener("motionchange", update);
  update();
}

export function connectStudy(button: HTMLButtonElement) {
  const dialog = document.getElementById(
    button.getAttribute("aria-controls")!,
  ) as HTMLDialogElement;
  const thumbnail = button.querySelector<HTMLElement>(".art");
  const image = thumbnail?.querySelector("img");
  const cover = dialog.querySelector("img");
  let transition: ViewTransition | undefined;
  function change(open: boolean) {
    const swap = () => {
      if (open) {
        dialog.showModal();
        dialog.scrollTop = 0;
      } else dialog.close();
    };
    delete root.dataset.cursor;
    if (transition) {
      transition.skipTransition();
      transition = undefined;
      if (thumbnail) thumbnail.style.viewTransitionName = "";
      if (cover) cover.style.viewTransitionName = "";
    }
    if (!enabled() || !document.startViewTransition) {
      swap();
      return;
    }
    const from = open ? thumbnail : cover;
    const to = open ? cover : thumbnail;
    const rect = from?.getBoundingClientRect();
    const share =
      from &&
      to &&
      rect &&
      rect.bottom > 0 &&
      rect.top < innerHeight &&
      image?.complete;
    function measureCrop() {
      if (!thumbnail || !image) return;
      const frame = thumbnail.getBoundingClientRect();
      const photo = image.getBoundingClientRect();
      const dx = photo.left - frame.left,
        dy = photo.top - frame.top;
      root.style.setProperty(
        "--study-crop",
        `translate(${dx}px,${dy}px) scale(${photo.width / frame.width})`,
      );
    }
    root.toggleAttribute("data-returning", !open);
    if (share && open) measureCrop();
    if (share) from.style.viewTransitionName = "study";
    const effect = document.startViewTransition(() => {
      if (share) from.style.viewTransitionName = "";
      swap();
      if (share && !open) measureCrop();
      if (share) to.style.viewTransitionName = "study";
    });
    transition = effect;
    effect.ready.catch(() => {});
    effect.finished.finally(() => {
      if (transition !== effect) return;
      if (share) to.style.viewTransitionName = "";
      root.removeAttribute("data-returning");
      root.style.removeProperty("--study-crop");
      transition = undefined;
    });
  }
  button.addEventListener("click", () => change(true));
  const close = (event: Event) => {
    event.preventDefault();
    change(false);
  };
  dialog.addEventListener("cancel", close);
  dialog.querySelector("form")!.addEventListener("submit", close);
}
