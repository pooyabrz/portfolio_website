"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useLiving } from "./Living";
import { projects } from "@/content/projects";
import { profile, experience, research, capabilities, education } from "@/content/profile";
import { asset } from "@/lib/paths";
const sources = [
  ...projects.map((p) => [p.title, p.summary + " " + p.technologies.join(", "), "/work/" + p.slug]),
  ...experience.map((e, i) => [e.position, e.organization + " · " + e.details, "/about#experience-" + i]),
  ...research.map((r) => [r.title, r.eyebrow + " · " + r.body, "/research"]),
  ...education.map((e) => [e.degree, e.institution + " · " + e.detail, "/about"]),
  ["Contact", profile.email, "/contact"],
  ["About", profile.about, "/about"],
];
function Assistant() {
  const [term, search] = useState("");
  const words =
    term
      .toLowerCase()
      .match(/[a-z0-9]+/g)
      ?.filter(
        (w) =>
          w.length > 2 &&
          ![
            "the",
            "what",
            "does",
            "how",
            "who",
            "pooya",
            "his",
            "where",
            "did",
            "can",
            "you",
            "tell",
            "about",
            "which",
            "with",
            "has",
            "and",
            "for",
          ].includes(w),
      ) ?? [];
  const matches = sources
    .filter(
      ([name, body]) => words.length && words.every((w) => (name + " " + body).toLowerCase().includes(w)),
    )
    .slice(0, 5);
  return (
    <div className="living-card">
      <h2>Portfolio assistant</h2>
      <p>
        Local keyword search across project, experience and research records. All results link to their
        source.
      </p>
      <div className="living-inputs">
        <label>
          Find a topic
          <input type="search" maxLength={120} value={term} onChange={(e) => search(e.target.value)} />
        </label>
      </div>
      <div className="living-actions">
        {["Python", "Teaching", "Thesis", "Contact"].map((x) => (
          <button key={x} onClick={() => search(x)}>
            {x}
          </button>
        ))}
      </div>
      <div role="status">
        {term && !matches.length
          ? "No matching information in the portfolio. Try a shorter search."
          : matches.map(([title, text, url]) => (
              <p key={title}>
                <Link href={url}>{title} ↗</Link>
                {text}
              </p>
            ))}
      </div>
    </div>
  );
}
function Terminal({ exit }: { exit: () => void }) {
  const [input, set] = useState(""),
    [history, log] = useState<string[]>(["help"]),
    [pos, seek] = useState(1);
  const commands = new Map<string, React.ReactNode>([
    ["help", "help · whoami · projects · skills · research · cv · contact · clear · exit"],
    ["whoami", profile.about],
    [
      "projects",
      projects.map((p) => (
        <Link key={p.slug} href={"/work/" + p.slug}>
          {p.title}
        </Link>
      )),
    ],
    ["skills", capabilities.flatMap((c) => c.stack).join(", ")],
    [
      "research",
      <Link key="r" href="/research">
        Research profile
      </Link>,
    ],
    [
      "cv",
      <a key="cv" href={asset("CV.pdf")}>
        Open CV
      </a>,
    ],
    [
      "contact",
      <Link key="c" href="/contact">
        {profile.email}
      </Link>,
    ],
  ]);
  return (
    <form
      className="living-card"
      onSubmit={(e) => {
        e.preventDefault();
        const cmd = input.trim().toLowerCase();
        if (cmd === "exit") return exit();
        const next = cmd === "clear" ? [] : [...history.slice(-19), cmd];
        log(next);
        seek(next.length);
        set("");
      }}
    >
      <h2>Local terminal</h2>
      <div role="log">
        {history.slice(-4).map((cmd, i) => (
          <p key={i}>
            <code>❯ {cmd}</code>
            <br />
            {commands.get(cmd) ?? "Unknown command. Try help."}
          </p>
        ))}
      </div>
      <div className="living-inputs">
        <label>
          Command
          <input
            autoComplete="off"
            value={input}
            maxLength={60}
            onChange={(e) => set(e.target.value)}
            onKeyDown={(e) => {
              if (["ArrowUp", "ArrowDown"].includes(e.key)) {
                e.preventDefault();
                const n = Math.max(0, Math.min(history.length, pos + (e.key === "ArrowUp" ? -1 : 1)));
                set(history[n] ?? "");
                seek(n);
              }
            }}
          />
        </label>
      </div>
      <div className="living-actions">
        <button>Run command</button>
        <button type="button" onClick={exit}>
          Exit
        </button>
      </div>
    </form>
  );
}
function Gravity({ exit }: { exit: () => void }) {
  const ref = useRef<HTMLDivElement>(null),
    [generation, reset] = useState(0),
    { motion } = useLiving();
  useEffect(() => {
    const box = ref.current!;
    if (motion !== "Full") return;
    const balls = Array.from(box.children).map((el, i) => ({
      el: el as HTMLElement,
      x: 12 + i * 54,
      y: 15 + i * 28,
      vx: 60 - i * 40,
      vy: 0,
    }));
    let held: (typeof balls)[number] | undefined,
      frame = 0,
      last = 0,
      visible = false;
    function tick(now: number) {
      const dt = Math.min(0.03, (now - last) / 1000);
      last = now;
      for (const a of balls) {
        if (a !== held) {
          a.vy += 650 * dt;
          a.y += a.vy * dt;
          a.x += a.vx * dt;
        }
        for (const b of balls) {
          if (a === b || a === held) continue;
          const dx = a.x - b.x,
            dy = a.y - b.y,
            d = Math.hypot(dx, dy) || 1;
          if (d < 44) {
            a.x += (dx * (44 - d)) / d;
            a.y += (dy * (44 - d)) / d;
            const impulse = Math.min(0, ((a.vx - b.vx) * dx + (a.vy - b.vy) * dy) / d);
            a.vx -= (impulse * dx) / d;
            a.vy -= (impulse * dy) / d;
          }
        }
        const w = box.clientWidth - 44,
          h = box.clientHeight - 44;
        if (a.x < 0 || a.x > w) a.vx *= -0.85;
        if (a.y > h) {
          a.vy *= -0.72;
          a.vx *= 0.97;
          if (Math.abs(a.vy) < 10) a.vy = 0;
        }
        a.x = Math.min(w, Math.max(0, a.x));
        a.y = Math.min(h, Math.max(0, a.y));
        a.el.style.transform = "translate(" + a.x + "px," + a.y + "px)";
      }
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden) frame = requestAnimationFrame(tick);
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    io.observe(box);
    document.addEventListener("visibilitychange", sync);
    box.onpointerdown = (e) => {
      held = balls.find((a) => a.el === e.target);
      if (held) box.setPointerCapture(e.pointerId);
    };
    box.onpointermove = (e) => {
      if (held) {
        const r = box.getBoundingClientRect();
        held.x = e.clientX - r.x - 22;
        held.y = e.clientY - r.y - 22;
        held.vx = held.vy = 0;
      }
    };
    box.onlostpointercapture = () => {
      held = undefined;
    };
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      box.onpointerdown = box.onpointermove = box.onlostpointercapture = null;
      balls.forEach((b) => b.el.style.removeProperty("transform"));
    };
  }, [generation, motion]);
  return (
    <div className="living-card">
      <h2>Gravity</h2>
      <p>{motion === "Full" ? "Drag a ball or drop the set again." : "Full motion enables gravity."}</p>
      <div ref={ref} className="gravity" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <i key={i} style={{ left: motion === "Full" ? 0 : i * 23 + "%" }} />
        ))}
      </div>
      <div className="living-actions">
        <button disabled={motion !== "Full"} onClick={() => reset(generation + 1)}>
          Drop again
        </button>
        <button onClick={exit}>Exit</button>
      </div>
    </div>
  );
}
export function Tools() {
  const [tab, set] = useState("Assistant"),
    exit = () => set("Assistant");
  return (
    <>
      <div className="living-actions">
        {["Assistant", "Terminal", "Gravity"].map((t) => (
          <button key={t} aria-pressed={t === tab} onClick={() => set(t)}>
            {t}
          </button>
        ))}
      </div>
      {tab === "Assistant" ? (
        <Assistant />
      ) : tab === "Terminal" ? (
        <Terminal exit={exit} />
      ) : (
        <Gravity exit={exit} />
      )}
    </>
  );
}
