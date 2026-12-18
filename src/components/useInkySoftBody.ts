import { useEffect, useRef } from "react";

/** Bends Rizz according to how he is really moving, with springs so he wobbles like liquid. */
export function useInkySoftBody() {
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, last = performance.now(), px: number | null = null, py = 0, el: HTMLSpanElement | null = null;
    let vx = 0, vy = 0;
    const stretch = { x: 0, v: 0 }, lean = { x: 0, v: 0 };
    // STIFF = how fast he reacts, DAMP = how quickly the wobble dies (lower = wobblier)
    const STIFF = 170, DAMP = 11;
    const spring = (s: { x: number; v: number }, goal: number, dt: number) => {
      s.v += ((goal - s.x) * STIFF - s.v * DAMP) * dt;
      s.x += s.v * dt;
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      if (ref.current !== el) { el = ref.current; px = null; }
      if (!el || !el.parentElement || dt <= 0) return;
      const r = el.parentElement.getBoundingClientRect(); // the button, which this layer does not deform
      const x = r.left + window.scrollX, y = r.top + window.scrollY;
      const jumped = px === null || Math.hypot(x - px, y - py) > 80; // ignore teleports on resize
      const k = Math.min(1, dt * 12);
      vx += ((jumped ? 0 : (x - px!) / dt) - vx) * k;
      vy += ((jumped ? 0 : (y - py) / dt) - vy) * k;
      px = x; py = y;

      const speed = Math.hypot(vx, vy);
      // mostly sideways: stretch long; mostly up/down: stretch tall
      const axis = speed > 1 ? (Math.abs(vx) - Math.abs(vy)) / speed : 0;
      spring(stretch, Math.min(speed / 1800, 0.22) * axis, dt);
      spring(lean, Math.max(-10, Math.min(10, vx / 40)), dt);
      el.style.transform = `rotate(${lean.x.toFixed(2)}deg) scale(${(1 + stretch.x).toFixed(3)}, ${(1 / (1 + stretch.x)).toFixed(3)})`;

      // the tail ripples faster the faster he goes (run frames keep a steady pace so they never skip)
      // uneven bursts, so the trail never settles into a steady beat
      const rate = (0.75 + Math.min(speed / 300, 1)) * (1 + 0.35 * Math.sin(now / 90) * Math.sin(now / 233));
      el.querySelectorAll(".inky__run, .inky__idle, .inky__blink").forEach((node) =>
        node.getAnimations().forEach((a) => {
          const name = (a as CSSAnimation).animationName;
          if (name === "inky-tail" && Math.abs(a.playbackRate - rate) > 0.1) a.updatePlaybackRate(rate);
        }));
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return ref;
}
