"use client";
import { features } from "@/lib/features";
import { Component, createContext, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowUp, Pause, Play, X } from "lucide-react";
import { asset } from "@/lib/paths";
const Ambient = dynamic(() => import("./Ambient"), { ssr: false });
class Decoration extends Component<{ children: React.ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
export const options = {
  motion: ["System", "Full", "Subtle", "Off"],
  background: ["Auto", "Original", "Neural", "Clay", "Waves", "Aurora", "Math", "Flow", "Retro"],
  view: ["Default", "Recruiter", "Academic", "Developer"],
  cursor: ["Native", "Spotlight", "Trail"],
};
type Key = keyof typeof options;
type Preferences = Record<Key, string>;
const keys = Object.keys(options) as Key[];
function parse(raw: Partial<Preferences> | null) {
  return Object.fromEntries(
    keys.map((k) => [k, options[k].find((x) => x === raw?.[k]) ?? options[k][0]]),
  ) as Preferences;
}
const defaults = parse(null);
const Context = createContext({
  view: "Default",
  motion: "Off",
  paused: false,
  pause: () => {},
  settings: () => {},
  choose: (k: Key, v: string) => {},
});
export const useLiving = () => useContext(Context);
export function Living({ children }: { children: React.ReactNode }) {
  const [prefs, set] = useState(defaults),
    [reduce, setReduce] = useState(true),
    [paused, stop] = useState(false),
    [ready, mount] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null),
    top = useRef<HTMLAnchorElement>(null);
  const path = usePathname();
  useEffect(() => {
    window.dispatchEvent(new Event("pb-route"));
  }, [path]);
  const motion =
    !ready || paused || (reduce && prefs.motion !== "Full")
      ? "Off"
      : prefs.motion === "System"
        ? prefs.view === "Recruiter"
          ? "Subtle"
          : "Full"
        : prefs.motion;
  function choose(k: Key, v: string) {
    set((old) => parse({ ...old, [k]: v }));
    if (k === "motion") stop(false);
  }
  useEffect(() => {
    try {
      set(parse(JSON.parse(localStorage.getItem("pb-living") || "null")));
    } catch {}
    const media = matchMedia("(prefers-reduced-motion: reduce)"),
      dark = matchMedia("(prefers-color-scheme: dark)");
    const sync = () => setReduce(media.matches);
    function theme() {
      try {
        if (localStorage.getItem("pb-theme")) return;
      } catch {}
      document.documentElement.dataset.theme = dark.matches ? "dark" : "light";
      window.dispatchEvent(new Event("pb-theme-updated"));
    }
    let code = "";
    function key(e: KeyboardEvent) {
      if ((e.target as HTMLElement).closest("input,select,textarea,[contenteditable]")) return;
      code = (code + e.key.toLowerCase()).slice(-80);
      if (code.endsWith("arrowuparrowuparrowdownarrowdownarrowleftarrowrightarrowleftarrowrightba"))
        choose("background", "Retro");
    }
    sync();
    mount(true);
    media.addEventListener("change", sync);
    dark.addEventListener("change", theme);
    window.addEventListener("keydown", key);
    return () => {
      media.removeEventListener("change", sync);
      dark.removeEventListener("change", theme);
      window.removeEventListener("keydown", key);
    };
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem("pb-living", JSON.stringify(prefs));
      } catch {}
  }, [ready, prefs]);
  useEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    root.dataset.motion = motion;
    const hero = document.querySelector<HTMLElement>(".hero-section");
    const update = () => {
      if (!top.current) return;
      top.current.hidden = scrollY < 500;
      top.current.style.setProperty(
        "--read",
        (360 * scrollY) / Math.max(1, root.scrollHeight - innerHeight) + "deg",
      );
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    let visible = false;
    const active = () => hero?.classList.toggle("playing", visible && !document.hidden && motion === "Full");
    const watch = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      active();
    });
    if (hero) watch.observe(hero);
    document.addEventListener("visibilitychange", active);
    const animations = new Set<Animation>();
    const timers = new Map<HTMLElement, number>();
    const counters = new IntersectionObserver((entries) =>
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        counters.unobserve(target);
        const label = target as HTMLElement,
          final = label.textContent || "",
          count = parseInt(final);
        if (count < 2 || !count || count > 1000 || motion !== "Full") return;
        label.setAttribute("aria-label", final);
        let tick = 0;
        const timer = window.setInterval(() => {
          label.textContent = final.replace(/^\d+/, String(Math.floor((count * ++tick) / 12)));
          if (tick === 12) {
            clearInterval(timer);
            timers.delete(label);
          }
        }, 35);
        timers.set(label, timer);
      }),
    );
    document.querySelectorAll(".about-fact-strip strong").forEach((el) => counters.observe(el));
    const reveal = new IntersectionObserver((entries) =>
      entries.forEach(({ target, isIntersecting }, i) => {
        if (!isIntersecting) return;
        reveal.unobserve(target);
        if (motion === "Off" || target.getBoundingClientRect().top < 100) return;
        const a = target.animate(
          [
            { opacity: 0.55, translate: "0 12px" },
            { opacity: 1, translate: "0 0" },
          ],
          { duration: motion === "Full" ? 340 : 155, delay: Math.min(i, 4) * 50, easing: "ease-out" },
        );
        animations.add(a);
        a.onfinish = () => animations.delete(a);
      }),
    );
    document
      .querySelectorAll(
        ".section-head,.project-card,.about-timeline-item,.living-card,.case-article section,.page-heading",
      )
      .forEach((el) => reveal.observe(el));
    let current: HTMLElement | null = null,
      frame = 0;
    function clear() {
      current?.style.removeProperty("--dx");
      current?.style.removeProperty("--dy");
      current?.style.removeProperty("transform");
      current = null;
      cancelAnimationFrame(frame);
    }
    function move(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      const item = (e.target as Element).closest<HTMLElement>(
        ".project-frame,.portrait-stage,.hero-buttons a",
      );
      if (current === item) cancelAnimationFrame(frame);
      else clear();
      current = item;
      if (!item) return;
      frame = requestAnimationFrame(() => {
        const rect = item.getBoundingClientRect(),
          x = (e.clientX - rect.left) / rect.width - 0.5,
          y = (e.clientY - rect.top) / rect.height - 0.5;
        if (item.matches(".project-frame"))
          item.style.transform = "perspective(900px) rotateX(" + -y * 9 + "deg) rotateY(" + x * 9 + "deg)";
        item.style.setProperty("--dx", x * 10 + "px");
        item.style.setProperty("--dy", y * 10 + "px");
      });
    }
    if (features.pointerTilt && motion === "Full") window.addEventListener("pointermove", move);
    window.addEventListener("blur", clear);
    document.addEventListener("pointerleave", clear);
    return () => {
      watch.disconnect();
      reveal.disconnect();
      counters.disconnect();
      timers.forEach((timer, label) => {
        clearInterval(timer);
        label.textContent = label.getAttribute("aria-label");
      });
      animations.forEach((a) => a.cancel());
      clear();
      window.removeEventListener("blur", clear);
      document.removeEventListener("pointerleave", clear);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", update);
      document.removeEventListener("visibilitychange", active);
    };
  }, [path, motion, ready]);
  const settings = () => dialog.current?.showModal();
  const cursor = features.cursor ? prefs.cursor : "Native";
  const background = !features.backgrounds || prefs.background === "Auto" ? "Original" : prefs.background;
  return (
    <Context.Provider
      value={{ view: prefs.view, motion, paused, pause: () => stop(!paused), choose, settings }}
    >
      {children}
      <a ref={top} href="#top" hidden className="to-top" aria-label="Back to top">
        <ArrowUp />
      </a>
      {motion === "Full" && (background !== "Original" || cursor !== "Native") && (
        <Decoration key={background}>
          <Ambient background={background} cursor={cursor} />
        </Decoration>
      )}
      <dialog
        className="settings living-card"
        ref={dialog}
        aria-label="Personalize portfolio"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <button className="icon-control" aria-label="Close settings" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        <h2>Personalize</h2>
        {keys.map((k) => (
          <label key={k}>
            {k}
            <select value={prefs[k]} onChange={(e) => choose(k, e.target.value)}>
              {options[k].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        ))}
        <p>
          Motion is {motion.toLowerCase()}. Backgrounds and pointer effects run in full motion. Auto keeps the
          original backdrop.
        </p>
        <div className="living-actions">
          <PauseButton />
          <button
            onClick={() => {
              set(defaults);
              stop(false);
              try {
                localStorage.removeItem("pb-theme");
                localStorage.removeItem("pb-accent");
              } catch {}
              document.documentElement.dataset.theme = matchMedia("(prefers-color-scheme: dark)").matches
                ? "dark"
                : "light";
              document.documentElement.dataset.accent = "cobalt";
              window.dispatchEvent(new Event("pb-theme-updated"));
            }}
          >
            Reset all preferences
          </button>
        </div>
        <Link href="/explore" onClick={() => dialog.current?.close()}>
          Local search, terminal & gravity ↗
        </Link>
      </dialog>
    </Context.Provider>
  );
}
export function PauseButton() {
  const { paused, pause, motion } = useLiving();
  if (!paused && motion !== "Full") return null;
  return (
    <button
      className="pause"
      type="button"
      onClick={pause}
      title={paused ? "Resume motion" : "Pause motion"}
      aria-label={paused ? "Resume motion" : "Pause motion"}
    >
      {paused ? <Play size={16} /> : <Pause size={16} />}
    </button>
  );
}
export function ViewLinks() {
  const { view, choose } = useLiving();
  if (view === "Default") return null;
  return (
    <div className="wrap living-actions mode">
      <strong>{view} view</strong>
      {view === "Recruiter" ? (
        <>
          <Link href="/work">Projects</Link>
          <Link href="/about#experience-0">Experience</Link>
          <a href={asset("CV.pdf")}>CV</a>
          <Link href="/contact">Contact</Link>
        </>
      ) : view === "Academic" ? (
        <>
          <Link href="/research">Research & thesis</Link>
          <Link href="/about#experience-2">Teaching</Link>
        </>
      ) : (
        <>
          <Link href="/github">Repositories</Link>
          <Link href="/lab">Experiments</Link>
          <Link href="/work">Case studies</Link>
        </>
      )}
      <button onClick={() => choose("view", "Default")}>Return to default</button>
    </div>
  );
}
