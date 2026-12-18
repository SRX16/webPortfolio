import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Cover } from "./sections";
import { projects } from "./projectList";

const total = projects.length;

export default function Carousel() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const startX = useRef<number | null>(null);
  const swiped = useRef(false);
  const current = projects[active];
  const move = (step: number) => setActive((i) => (i + step + total) % total);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setActive((i) => (i + 1) % total);
    }, 5200);
    return () => window.clearInterval(id);
  }, [paused, active]);

  return (
    <div
      className="carousel"
      aria-roledescription="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div
        className="carousel__stage"
        onPointerDown={(e) => {
          startX.current = e.clientX;
          swiped.current = false;
        }}
        onPointerUp={(e) => {
          const diff = startX.current === null ? 0 : e.clientX - startX.current;
          startX.current = null;
          if (Math.abs(diff) > 50) {
            swiped.current = true;
            move(diff > 0 ? -1 : 1);
          }
        }}
        onPointerCancel={() => (startX.current = null)}
        onDragStart={(e) => e.preventDefault()}
      >
        {projects.map((p, i) => {
          // Shortest distance from the active card, so the list loops.
          let offset = (i - active + total) % total;
          if (offset > total / 2) offset -= total;
          const far = Math.abs(offset);
          return (
            <div
              key={p.title}
              className="slide"
              aria-hidden={offset !== 0}
              style={{
                transform: `translateX(calc(-50% + ${offset * 55}%)) scale(${1 - far * 0.16})`,
                opacity: far > 2 ? 0 : 1 - far * 0.3,
                zIndex: 3 - far,
                pointerEvents: far > 2 ? "none" : "auto",
              }}
              onClick={() => !swiped.current && setActive(i)}
            >
              <Cover src={p.image} title={p.title} />
              <div className="slide__shade" />
              <span className="slide__pill"><i />{p.tag}</span>
              <div className="slide__info">
                <h4 className="slide__title">{p.title}</h4>
                <div className="slide__row">
                  <span className="slide__sub">{p.subtitle}</span>
                  <ul className="slide__stats">
                    {p.stats.map(([Icon, value, label]) => (
                      <li key={label}><Icon aria-hidden="true" size={16} /><b>{value}</b><small>{label}</small></li>
                    ))}
                  </ul>
                </div>
                <p className="slide__by">By • <b>Jaimes Cortez</b><span>{p.role}</span></p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="carousel__bar">
        <button type="button" className="more" onClick={() => move(-1)} aria-label="Previous project">‹</button>
        <div className="carousel__text">
          <h3>{current.title}</h3>
          <p>{current.subtitle}</p>
          <p>{String(active + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</p>
        </div>
        <button type="button" className="more" onClick={() => move(1)} aria-label="Next project">›</button>
      </div>

      <div className="carousel__cta">
        {current.link && <Link className="more" to={current.link}>View project →</Link>}
      </div>
    </div>
  );
}
