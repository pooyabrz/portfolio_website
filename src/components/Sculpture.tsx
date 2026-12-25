"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Shuffle } from "lucide-react";

const forms = ["Trefoil knot", "Twisted loop", "Cinquefoil"];
const tau = Math.PI * 2;

// Project circular cross sections perpendicular to the curve's tangent.
function draw(ctx: CanvasRenderingContext2D, form: number, phase: number) {
  const {sin, cos} = Math;
  const frequency = [3, 2, 5][form];
  const winding = form === 1 ? 1 : 2;
  const radius = form === 2 ? .48 : .65;
  const rings = [];
  for (let i = 0; i < 320; i++) {
    const t = i * tau / 320;
    const a = t * winding - .54 + phase * .22;
    const b = frequency * t + phase;
    const r = 1.64 + radius * cos(b);
    const dx = -radius * frequency * sin(b) * cos(a) - winding * r * sin(a);
    const dy = -radius * frequency * sin(b) * sin(a) + winding * r * cos(a);
    const dz = frequency * cos(b);
    rings.push({x:r*cos(a), y:r*sin(a), z:sin(b), angle:Math.atan2(dy,dx),
      ratio:Math.abs(dz)/Math.hypot(dx,dy,dz)});
  }
  ctx.clearRect(-3.4,-3.4,6.8,6.8);
  for (const ring of rings.sort((a,b)=>a.z-b.z)) {
    ctx.beginPath();
    const width = (.68 + .09 * ring.z) * (form === 2 ? .82 : 1);
    ctx.ellipse(ring.x,ring.y,width*ring.ratio,width,ring.angle,0,tau);
    ctx.globalAlpha = .28;
    ctx.fill();
    ctx.globalAlpha = .73 + ring.z * .26;
    ctx.stroke();
  }
}

export function Sculpture() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const phase = useRef(0);
  const [form,setForm] = useState(0);
  const [playing,setPlaying] = useState(false);
  useEffect(()=>setPlaying(!matchMedia("(prefers-reduced-motion: reduce)").matches),[]);
  useEffect(()=>{
    const node = canvas.current!;
    const ctx = node.getContext("2d")!;
    let frame = 0;
    let last = 0;
    function paint() {
      const style = getComputedStyle(node);
      ctx.strokeStyle = style.color;
      ctx.fillStyle = style.getPropertyValue("--bg").trim();
      ctx.lineWidth = .012;
      draw(ctx,form,phase.current);
    }
    function tick(now:number) {
      if (now-last >= 40) {
        phase.current += Math.min(now-last,80)*.00016;
        last = now;
        paint();
      }
      frame = requestAnimationFrame(tick);
    }
    const visibility = new IntersectionObserver(([entry])=>{
      cancelAnimationFrame(frame);
      if (entry.isIntersecting && playing) frame = requestAnimationFrame(tick);
    });
    visibility.observe(node);
    const theme = new MutationObserver(paint);
    theme.observe(document.documentElement,{attributes:true});
    ctx.setTransform(180,0,0,180,600,600);
    paint();
    return ()=>{cancelAnimationFrame(frame); visibility.disconnect(); theme.disconnect();};
  },[form,playing]);

  return <figure className="sculpture">
    <canvas width="1200" height="1200" ref={canvas} aria-hidden="true"/>
    <figcaption>
      <span aria-live="polite">Fig. 0{form+1} &nbsp;/&nbsp; {forms[form]}</span>
      <button onClick={()=>setPlaying(!playing)} aria-label={playing?"Pause animation":"Play animation"}>
        {playing?<Pause size={14}/>:<Play size={14}/>}
      </button>
      <button onClick={()=>setForm((form+1)%forms.length)} aria-label="Next shape"><Shuffle size={15}/></button>
    </figcaption>
  </figure>;
}
