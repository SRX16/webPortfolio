import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { FALLBACK_START, PET_NAME, SPRITES, START, intro, cursorLines, type Anchor, hoverLines, quips, ticklish, tour } from "./inkyScript";
import "./inky.css";
import { useInkySoftBody } from "./useInkySoftBody";

type Btn = { label: string; onClick: () => void; ghost?: boolean };
type Bubble = { text: string; sub?: string; buttons?: Btn[]; autoHide?: number };
type Pt = { x: number; y: number };

const SEEN_KEY = "inky:seen";
const HIDDEN_KEY = "inky:hidden";
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), Math.max(lo, hi));

function anchorPoint(a: Anchor): Pt {
  let box: { left: number; top: number; width: number; height: number };
  if (a.target) {
    const r = document.querySelector(a.target)?.getBoundingClientRect();
    box = r ?? { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
  } else {
    const m = document.querySelector(".main")?.getBoundingClientRect();
    box = { left: m?.left ?? 0, top: 0, width: m?.width ?? window.innerWidth, height: window.innerHeight };
  }
  // Rizz lives in the page (not on the screen), so every position is in document coordinates.
  return { x: box.left + a.x * box.width + (a.dx ?? 0), y: box.top + a.y * box.height + (a.dy ?? 0) + window.scrollY };
}

function store(key: string, value?: string): string | null {
  try {
    if (value === undefined) return localStorage.getItem(key);
    if (value === "") localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch { /* storage can be blocked; the pet works without it */ }
  return null;
}

export default function InkyPet() {
  const { pathname } = useLocation();

  const [pos, setPos] = useState<Pt | null>(null);
  const [facing, setFacing] = useState<1 | -1>(1);
  const [moving, setMoving] = useState(false);
  const [duration, setDuration] = useState(0);
  const [bubble, setBubble] = useState<Bubble | null>(null);
  const [typed, setTyped] = useState(0);
  const [touring, setTouring] = useState(false);
  const [hidden, setHidden] = useState(() => store(HIDDEN_KEY) === "1");
  const [settling, setSettling] = useState(false);
  const wasMoving = useRef(false);
  const [popping, setPopping] = useState(false);
  const [jump, setJump] = useState(0);
  const [bubblePos, setBubblePos] = useState<{ left: number; top: number; tail: number; below: boolean } | null>(null);

  const softRef = useInkySoftBody();
  const posRef = useRef<Pt | null>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const bubbleStateRef = useRef<Bubble | null>(null);
  const touringRef = useRef(false);
  const runId = useRef(0); // bumping this cancels any in-flight tour/walk sequence
  const mouse = useRef<{ x: number; y: number; t: number }>({ x: 0, y: 0, t: 0 });
  const clicks = useRef<number[]>([]);
  const lastHover = useRef(0);
  const reduced = useRef(false);
  const hiddenRef = useRef(hidden);
  const pathRef = useRef(pathname);

  useEffect(() => { bubbleStateRef.current = bubble; }, [bubble]);
  useEffect(() => { hiddenRef.current = hidden; }, [hidden]);
  useEffect(() => { pathRef.current = pathname; }, [pathname]);

  // ---------- geometry ----------
  const size = () => {
    const w = window.innerWidth < 700 ? SPRITES.width.mobile : SPRITES.width.desktop;
    return { w, h: Math.round(w / SPRITES.aspect) };
  };
  const bounds = useCallback(() => {
    const { w, h } = size();
    const main = document.querySelector(".main")?.getBoundingClientRect();
    const mobile = window.innerWidth <= 860;
    const left = (mobile ? 0 : main?.left ?? 0) + 8;
    const sy = window.scrollY;
    const top = sy + (mobile ? 64 : 12);
    return { left, top, right: document.documentElement.clientWidth - w - 8, bottom: sy + window.innerHeight - h - 12 };
  }, []);
  const keepIn = useCallback((p: Pt): Pt => {
    const b = bounds();
    return { x: clamp(p.x, b.left, b.right), y: clamp(p.y, b.top, b.bottom) };
  }, [bounds]);

  // ---------- movement ----------
  const arriveAt = useRef(0); // when the current walk ends
  const moveTo = useCallback(async (target: Pt, id = runId.current, offScreen = false) => {
    // offScreen: keep him inside the sides, but let him walk past the top or bottom of the screen
    const to = offScreen ? { x: keepIn(target).x, y: target.y } : keepIn(target);
    const from = posRef.current ?? to;
    const dist = Math.hypot(to.x - from.x, to.y - from.y);
    if (dist < 4) {
      // already heading there: let that walk finish first
      await sleep(Math.max(0, arriveAt.current - Date.now()));
      if (id === runId.current) setMoving(false);
      return;
    }
    const ms = reduced.current ? 0 : clamp(dist / 0.22, 500, 4500); // ~220px per second
    if (to.x - from.x > 6) setFacing(1);
    else if (to.x - from.x < -6) setFacing(-1);
    posRef.current = to;
    arriveAt.current = Date.now() + ms;
    setDuration(ms);
    setMoving(true);
    setPos(to);
    await sleep(ms + 40);
    if (id === runId.current) setMoving(false);
  }, [keepIn]);

  // play the turn frames whenever he changes direction
  const [turning, setTurning] = useState(false);
  const lastFacing = useRef(facing);
  useLayoutEffect(() => {
    if (lastFacing.current === facing) return;
    lastFacing.current = facing;
    setTurning(true);
    const t = setTimeout(() => setTurning(false), 300);
    return () => clearTimeout(t);
  }, [facing]);

  // a little jelly wobble each time he arrives
  useEffect(() => {
    if (wasMoving.current && !moving) {
      setSettling(true);
      const t = setTimeout(() => setSettling(false), 650);
      wasMoving.current = false;
      return () => clearTimeout(t);
    }
    wasMoving.current = moving;
  }, [moving]);

  // ---------- speech ----------
  const say = useCallback((b: Bubble | null) => { setTyped(0); setBubble(b); }, []);
  const close = useCallback(() => setBubble(null), []);

  // typewriter
  useEffect(() => {
    if (!bubble) return;
    if (reduced.current) { setTyped(bubble.text.length); return; }
    setTyped(0);
    let n = 0;
    const t = setInterval(() => {
      n += 1;
      setTyped(n);
      if (n >= bubble.text.length) clearInterval(t);
    }, 24);
    return () => clearInterval(t);
  }, [bubble]);

  const done = bubble ? typed >= bubble.text.length : false;

  // auto-hide casual comments (never ones with buttons the visitor might still want)
  useEffect(() => {
    if (!bubble?.autoHide || !done) return;
    const t = setTimeout(close, bubble.autoHide);
    return () => clearTimeout(t);
  }, [bubble, done, close]);

  // place the bubble beside the pet and keep it inside the viewport
  useLayoutEffect(() => {
    if (!bubble || !pos || !bubbleRef.current) { setBubblePos(null); return; }
    const { w, h } = size();
    const bw = bubbleRef.current.offsetWidth;
    const bh = bubbleRef.current.offsetHeight;
    const gap = 14;
    const mobile = window.innerWidth <= 860;
    const topLimit = mobile ? 60 : 8;
    const sy = window.scrollY;
    const py = pos.y - sy; // his spot on the screen right now
    const noRoomAbove = py - bh - gap < topLimit;
    const fitsBelow = py + h + gap + bh <= window.innerHeight - 8;
    const below = bubbleSide.current === "below" ? fitsBelow || noRoomAbove : noRoomAbove;
    const top = (below ? py + h + gap : py - bh - gap) + sy; // back to document coordinates
    const cx = pos.x + w / 2;
    const left = clamp(cx - 36, 8, document.documentElement.clientWidth - bw - 8);
    setBubblePos({ left, top, below, tail: clamp(cx - left, 18, bw - 18) });
  }, [bubble, typed >= (bubble?.text.length ?? 0), pos]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- tour ----------
  const endTour = useCallback((farewell?: string) => {
    runId.current += 1;
    touringRef.current = false;
    setTouring(false);
    setMoving(false);
    if (farewell) say({ text: farewell, autoHide: 4500 });
    else close();
  }, [say, close]);

  // Rizz never scrolls the page. He waits until the visitor reaches a section, walks over,
  // tells them about it, then asks whether to keep touring.
  const engaged = useRef(false); // the visitor has clicked him at least once
  const guide = useRef(false); // the visitor is being guided
  const visited = useRef<Set<number>>(new Set());
  const bubbleSide = useRef<"above" | "below" | undefined>(undefined);
  const answer = useRef<((yes: boolean) => void) | null>(null);
  const visitRef = useRef<(idx: number) => void>(() => {});
  const beginRef = useRef<() => void>(() => {});

  const onLanding = () => /^\/(services|stack|about|portfolio|blog|contact)?$/.test(pathRef.current);

  /** Index of the tour stop whose section is under the middle of the screen, or -1. */
  const sectionInView = () => {
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) return tour.length - 1;
    const mid = window.innerHeight * 0.55;
    return tour.findIndex((s) => {
      const r = document.querySelector(s.section)?.getBoundingClientRect();
      return !!r && r.top <= mid && r.bottom > mid;
    });
  };

  const popOut = useCallback((farewell: string) => {
    runId.current += 1;
    guide.current = false;
    touringRef.current = false;
    setTouring(false);
    setMoving(false);
    say({ text: farewell });
    setTimeout(() => {
      setBubble(null);
      setPopping(true);
      setTimeout(() => {
        setPopping(false);
        setHidden(true);
        store(HIDDEN_KEY, "1");
      }, 520);
    }, 2200);
  }, [say]);

  const checkCurrent = useCallback(() => {
    if (!guide.current || hiddenRef.current || !onLanding()) return;
    const idx = sectionInView();
    if (idx >= 0 && !visited.current.has(idx)) visitRef.current(idx);
  }, []);

  const narrate = useCallback(async (step: number, id: number) => {
    const s = tour[step];
    const lastStep = step === tour.length - 1;
    const stop = { label: "No thanks", ghost: true, onClick: () => popOut("Okay, no problem! Bye for now. 👋") };
    for (const text of s.lines) {
      say({ text, sub: `Stop ${step + 1} of ${tour.length}`, buttons: [stop] });
      await sleep(text.length * 24 + Math.max(2200, text.length * 45));
      if (id !== runId.current) return;
    }
    if (lastStep || visited.current.size >= tour.length) {
      guide.current = false;
      touringRef.current = false;
      setTouring(false);
      say({
        text: "That's the whole tour! Thanks for coming along. 🫧",
        autoHide: 14000,
        buttons: [
          { label: "Email Jaimes", onClick: () => { window.location.href = "mailto:Jaimescrtz@gmail.com"; } },
          { label: "Tour again", ghost: true, onClick: () => beginRef.current() },
        ],
      });
      return;
    }
    // ask before carrying on; silence counts as a yes
    const yes = await new Promise<boolean>((resolve) => {
      const t = setTimeout(() => resolve(true), 9000);
      answer.current = (v) => { clearTimeout(t); resolve(v); };
      say({
        text: "Can I keep touring you? There's more to see. 👀",
        buttons: [
          { label: "Yes, keep going", onClick: () => answer.current?.(true) },
          { label: "No thanks", ghost: true, onClick: () => answer.current?.(false) },
        ],
      });
    });
    answer.current = null;
    if (id !== runId.current) return;
    if (!yes) return popOut("Okay, no problem! Bye for now. 👋");
    touringRef.current = false;
    setTouring(false);
    close();
    // go straight to the next stop and wait there quietly; he starts talking once the visitor arrives
    let next = tour.findIndex((_, i) => i > step && !visited.current.has(i));
    if (next < 0) next = tour.findIndex((_, i) => !visited.current.has(i));
    const { anchor } = tour[next] ?? {};
    if (anchor) {
      const { w, h } = size();
      const p = anchorPoint(anchor);
      moveTo({ x: p.x - (anchor.ax ?? 0) * w, y: p.y - (anchor.ay ?? 0) * h }, id, true);
    }
    setTimeout(checkCurrent, 400); // the visitor may already be there
  }, [say, close, moveTo, popOut, checkCurrent]);

  const visit = useCallback(async (idx: number) => {
    runId.current += 1;
    const id = runId.current;
    touringRef.current = true;
    setTouring(true);
    close();
    visited.current.add(idx);
    store(SEEN_KEY, "1");
    const s = tour[idx];
    bubbleSide.current = s.bubble;
    const target = document.querySelector(s.target)?.getBoundingClientRect();
    if (target) {
      const { w, h } = size();
      if (s.anchor) {
        const p = anchorPoint(s.anchor);
        await moveTo({ x: p.x - (s.anchor.ax ?? 0) * w, y: p.y - (s.anchor.ay ?? 0) * h }, id);
      } else {
        const b = bounds();
        const x = s.side === "right" ? Math.min(target.right - w - 16, b.right) : Math.max(target.left + 16, b.left);
        const y = s.stand === "bottom" ? target.bottom - h - 16 : Math.max(target.top + 12, 190);
        await moveTo({ x, y: Math.min(y, window.innerHeight - h - 24) + window.scrollY }, id);
      }
    }
    if (id !== runId.current) return;
    if (s.face) setFacing(s.face === "right" ? 1 : -1);
    narrate(idx, id);
  }, [bounds, close, moveTo, narrate]);
  useEffect(() => { visitRef.current = visit; });

  const begin = useCallback(() => {
    guide.current = true;
    visited.current = new Set();
    checkCurrent();
  }, [checkCurrent]);
  useEffect(() => { beginRef.current = begin; });

  // when the visitor scrolls into a new section, go meet them there
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const onScroll = () => { clearTimeout(t); t = setTimeout(checkCurrent, 700); };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); clearTimeout(t); };
  }, [checkCurrent]);

  // ---------- wake / hide ----------
  const hide = () => {
    guide.current = false;
    endTour();
    close();
    setHidden(true);
    store(HIDDEN_KEY, "1");
  };
  const wake = () => {
    setHidden(false);
    store(HIDDEN_KEY, "");
    setTimeout(() => say({ text: "I'm back! 🫧", autoHide: 3000 }), 300);
  };

  // Rizz is removed when the visitor leaves the home page, so cancel any tour or walk still running
  useEffect(() => () => { runId.current += 1; guide.current = false; }, []);

  // ---------- initial placement + greeting ----------
  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = keepIn(anchorPoint(document.querySelector(START.target ?? "body") ? START : FALLBACK_START));
    posRef.current = start;
    setPos(start);
    if (hiddenRef.current) return;
    // Rizz just waits here. After a moment he shows one small hint, then keeps still until clicked.
    const t = setTimeout(() => {
      bubbleSide.current = "below";
      if (intro.hint && !engaged.current) say({ text: intro.hint, autoHide: 4000 });
    }, 2000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // keep the pet on screen when the window changes
  useEffect(() => {
    const onResize = () => {
      if (!posRef.current) return;
      const b = bounds();
      const p = { x: clamp(posRef.current.x, b.left, b.right), y: posRef.current.y };
      posRef.current = p;
      setDuration(0);
      setPos(p);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [bounds]);

  // on other pages (blog post, project) the document is different, so bring him back into view
  useEffect(() => {
    if (!/^\/(all|projects|blog)\/./.test(pathname)) return;
    const t = setTimeout(() => {
      if (!posRef.current) return;
      const p = keepIn(posRef.current);
      posRef.current = p;
      setDuration(0);
      setPos(p);
    }, 120);
    return () => clearTimeout(t);
  }, [pathname, keepIn]);

  // ---------- track the cursor ----------
  useEffect(() => {
    const onMove = (e: PointerEvent) => { mouse.current = { x: e.clientX, y: e.clientY, t: Date.now() }; };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // ---------- roaming ----------
  useEffect(() => {
    if (hidden) return;
    let timer: ReturnType<typeof setTimeout>;
    const loop = async () => {
      const busy = !engaged.current || guide.current || touringRef.current || bubbleStateRef.current || document.hidden || reduced.current;
      if (!busy && posRef.current) {
        const b = bounds();
        const id = runId.current;
        const cursorRecent = Date.now() - mouse.current.t < 8000;
        const { w, h } = size();
        if (cursorRecent && Math.random() < 0.35) {
          // come say hi to the visitor's cursor
          const side = mouse.current.x > window.innerWidth / 2 ? -1 : 1;
          await moveTo({ x: mouse.current.x + side * 70 - w / 2, y: mouse.current.y + 40 - h / 2 + window.scrollY }, id);
          if (id === runId.current && !bubbleStateRef.current) {
            setFacing(mouse.current.x >= (posRef.current?.x ?? 0) ? 1 : -1);
            say({ text: pick(cursorLines), autoHide: 2600 });
          }
        } else {
          await moveTo({ x: b.left + Math.random() * (b.right - b.left), y: b.top + Math.random() * (b.bottom - b.top) }, id);
        }
      }
      timer = setTimeout(loop, 3500 + Math.random() * 4500);
    };
    timer = setTimeout(loop, 6000);
    return () => clearTimeout(timer);
  }, [hidden, bounds, moveTo, say]);

  // the tour only makes sense on the landing page; stop it if the visitor leaves
  useEffect(() => {
    if (touringRef.current && /^\/(all|projects|blog)\/./.test(pathname)) endTour();
  }, [pathname, endTour]);

  // First click: introduce the site, then ask about the tour.
  const introduce = async () => {
    engaged.current = true;
    bubbleSide.current = "below"; // keep the intro text visible
    runId.current += 1;
    const id = runId.current;
    touringRef.current = true; // keeps him from roaming or being interrupted while he talks
    for (const text of intro.lines) {
      say({ text });
      await sleep(text.length * 24 + Math.max(1800, text.length * 40));
      if (id !== runId.current) return;
    }
    touringRef.current = false;
    say({
      text: intro.ask,
      buttons: [
        { label: intro.yes, onClick: () => beginRef.current() },
        { label: intro.no, ghost: true, onClick: () => say({ text: intro.declined, autoHide: 3500 }) },
      ],
    });
  };

  // ---------- pointer interaction ----------
  const onClick = () => {
    const now = Date.now();
    clicks.current = [...clicks.current.filter((t) => now - t < 3000), now];
    setJump((j) => j + 1);
    if (clicks.current.length >= 5) {
      clicks.current = [];
      say({ text: pick(ticklish), autoHide: 2800 });
      return;
    }
    if (touringRef.current) return;
    if (!engaged.current) { introduce(); return; }
    say({
      text: pick(quips),
      buttons: [
        { label: "Start the tour", onClick: () => beginRef.current() },
        { label: "Hide Rizz", ghost: true, onClick: hide },
      ],
      autoHide: 9000,
    });
  };

  const onEnter = () => {
    const now = Date.now();
    if (bubbleStateRef.current || touringRef.current || now - lastHover.current < 15000) return;
    lastHover.current = now;
    say({ text: pick(hoverLines), autoHide: 2200 });
  };

  // look toward the cursor when it's near and the pet is just standing there
  useEffect(() => {
    if (hidden) return;
    const t = setInterval(() => {
      if (moving || touringRef.current || !posRef.current || Date.now() - mouse.current.t > 4000) return;
      const { w } = size();
      const dx = mouse.current.x - (posRef.current.x + w / 2);
      if (Math.abs(dx) > 40 && Math.abs(dx) < 420) setFacing(dx > 0 ? 1 : -1);
    }, 400);
    return () => clearInterval(t);
  }, [hidden, moving]);

  // Esc closes the bubble
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && bubbleStateRef.current && !touringRef.current) close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  if (hidden) {
    return (
      <button className="inky__wake" onClick={wake} aria-label={`Bring ${PET_NAME} back`}>
        🫧 <span>Call {PET_NAME}</span>
      </button>
    );
  }
  if (!pos) return null;

  const dir = SPRITES.facesRight ? facing : -facing;

  const { w, h } = size();
  const shown = bubble ? bubble.text.slice(0, typed) : "";

  return (
    <div
      className="inky"
      style={{
        ["--w" as string]: `${w}px`,
        ["--h" as string]: `${h}px`,
        ["--frames" as string]: SPRITES.run.frames,
        ["--run-dur" as string]: `${SPRITES.run.frames / SPRITES.run.fps}s`,
        ["--run-src" as string]: `url("${SPRITES.run.src}")`,
        ["--idle-src" as string]: `url("${SPRITES.idle.src}")`,
        ["--blink-src" as string]: SPRITES.blink ? `url("${SPRITES.blink.src}")` : "none",
      }}
    >
      <div
        className="inky__mover"
        style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`, transitionDuration: `${duration}ms` }}
      >
        <button
          className={`inky__body${moving ? " is-moving" : ""}${settling ? " is-settling" : ""}${popping ? " is-popping" : ""}`}
          onClick={onClick}
          onPointerEnter={onEnter}
          aria-label={`${PET_NAME}, your portfolio guide. Activate to chat or start a tour.`}
          aria-expanded={!!bubble}
        >
          <span className="inky__shadow" aria-hidden="true" />
          <span ref={softRef} className="inky__soft">
          <span className={`inky__flip${turning ? " is-turning" : ""}`} style={{ transform: `scaleX(${dir})` }}>
            <span className="inky__drops" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /><i /><i /></span>
            <span className="inky__sway">
              <span key={jump} className={`inky__hop${jump ? " go" : ""}`}>
                <span className="inky__bob">
                  <span className="inky__sprite inky__run" />
                  <span className="inky__sprite inky__idle" />
                  {SPRITES.blink && <span className="inky__sprite inky__blink" />}
                  {turning && <span key={facing} className="inky__sprite inky__turn" />}
                </span>
              </span>
            </span>
          </span>
          </span>
        </button>
      </div>

      {bubble && (
        <div
          ref={bubbleRef}
          className={`inky__bubble${bubblePos?.below ? " below" : ""}`}
          style={{
            translate: `${bubblePos?.left ?? -9999}px ${bubblePos?.top ?? -9999}px`,
            ["--tail" as string]: `${bubblePos?.tail ?? 24}px`,
            opacity: bubblePos ? 1 : 0,
          }}
          role="status"
        >
          <div className="inky__name">
            {PET_NAME}
            {bubble.sub && touring && <span>{bubble.sub.replace(/^Stop /, "")}</span>}
          </div>
          <p className="inky__text" aria-hidden="true" onClick={() => setTyped(bubble.text.length)}>
            {shown}
            {!done && <i className="inky__caret" />}
          </p>
          <p className="inky__sr">{bubble.text}</p>
          {done && bubble.sub && !touring && <p className="inky__sub">{bubble.sub}</p>}
          {done && bubble.buttons && (
            <div className="inky__actions">
              {bubble.buttons.map((b) => (
                <button key={b.label} className={b.ghost ? "ghost" : undefined} onClick={b.onClick}>{b.label}</button>
              ))}
            </div>
          )}
          {(touring || bubble.buttons) && <button className="inky__x" aria-label="Close" onClick={() => (touring ? popOut("Okay, bye for now! 👋") : close())}>×</button>}
        </div>
      )}
    </div>
  );
}
