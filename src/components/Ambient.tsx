import { useEffect, useRef } from "react";
export default function Ambient({ background, cursor }: { background: string; cursor: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d");
    if (!ctx) return;
    let frame = 0,
      last = 0,
      x = -500,
      y = -500,
      slow = 0,
      low = matchMedia("(pointer:coarse)").matches;
    const trail: number[][] = [];
    function move(e: PointerEvent) {
      if (e.pointerType === "mouse") {
        x = e.clientX;
        y = e.clientY;
      }
    }
    function leave() {
      x = y = -500;
      trail.length = 0;
    }
    function draw(now: number) {
      if (document.hidden) return;
      frame = requestAnimationFrame(draw);
      if (now - last < (low ? 60 : 32)) return;
      if (last && now - last > 90 && ++slow > 10) low = true;
      last = now;
      const w = innerWidth,
        h = innerHeight,
        t = now / 1500,
        c = ctx!;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      c.clearRect(0, 0, w, h);
      const color = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
      c.fillStyle = c.strokeStyle = color;
      c.globalAlpha = 0.16;
      const points: number[][] = [];
      for (let i = 0; i < (low ? 24 : 52); i++) {
        let a = w * ((i * 0.618) % 1) + Math.sin(i + t) * 30,
          b = h * ((i * 0.413) % 1) + Math.cos(i + t) * 32;
        switch (background) {
          case "Neural": {
            const d = Math.hypot(a - x, b - y);
            if (d < 130) {
              a += (x - a) * 0.18;
              b += (y - b) * 0.18;
            }
            c.beginPath();
            c.arc(a, b, 3, 0, Math.PI * 2);
            c.fill();
            for (const [u, v] of points)
              if (Math.hypot(a - u, b - v) < 165) {
                c.beginPath();
                c.moveTo(a, b);
                c.lineTo(u, v);
                c.stroke();
              }
            points.push([a, b]);
            break;
          }
          case "Waves":
          case "Flow":
            c.beginPath();
            c.globalAlpha = 0.085;
            for (let j = 0; j <= w + 12; j += 12) {
              const row = (i * h) / (low ? 24 : 52);
              c.lineTo(
                j,
                row +
                  30 * Math.sin(j / 120 + t + i * 0.14) +
                  (background === "Flow" ? 28 * Math.cos(j / 67 - t + row / 90) : 0),
              );
            }
            c.stroke();
            break;
          case "Retro":
          case "Math":
            c.font = "20px monospace";
            c.fillText(
              background === "Retro" ? String(i % 2) : "∑πλ∇∞"[i % 5],
              a,
              background === "Retro" ? (b + now * 0.045) % h : b,
            );
            break;
          case "Clay":
          case "Aurora":
            if (i > 5) break;
            const radius = Math.min(w, h) * 0.32;
            c.save();
            c.translate(a + 80 * Math.sin(i + t), b);
            if (background === "Aurora") {
              c.rotate(-0.5);
              c.scale(3, 0.5);
            }
            const gradient = c.createRadialGradient(
              0,
              0,
              background === "Clay" ? radius * 0.72 : 0,
              0,
              0,
              radius,
            );
            gradient.addColorStop(0, color);
            gradient.addColorStop(1, "transparent");
            c.fillStyle = gradient;
            c.fillRect(-radius, -radius, radius * 2, radius * 2);
            c.restore();
        }
      }
      if (cursor === "Trail") {
        trail.unshift([x, y]);
        trail.length = Math.min(10, trail.length);
        trail.forEach(([u, v], i) => {
          c.globalAlpha = 0.45 - i * 0.04;
          c.beginPath();
          c.arc(u, v, 5 - i * 0.4, 0, Math.PI * 2);
          c.fill();
        });
      }
      if (cursor === "Spotlight") {
        const g = c.createRadialGradient(x, y, 0, x, y, 150);
        g.addColorStop(0, color);
        g.addColorStop(1, "transparent");
        c.fillStyle = g;
        c.fillRect(x - 150, y - 150, 300, 300);
      }
    }
    function start() {
      cancelAnimationFrame(frame);
      if (!document.hidden) frame = requestAnimationFrame(draw);
    }
    start();
    document.addEventListener("visibilitychange", start);
    window.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", start);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, [background, cursor]);
  return <canvas aria-hidden="true" className="ambient" ref={ref} />;
}
