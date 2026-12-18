import { useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import projects from "../../pages/portfolio/projects/index";

export default function ProjectDetails() {
  const { id = "" } = useParams();
  const [shot, setShot] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const project = Object.hasOwn(projects, id) ? projects[id] : undefined;

  if (!project) {
    return (
      <div className="page sec read">
        <h1>Project not found</h1>
        <Link className="more" to="/all/projects">← All projects</Link>
      </div>
    );
  }

  const shots = project.screenshots;
  const total = shots.length;
  const move = (step: number) => setShot((i) => (i + step + total) % total);
  const openViewer = (i: number) => {
    setShot(i);
    dialog.current?.showModal();
  };
  // Each screenshot shows its own feature (defaults to the same position).
  const featureIndex = project.screenshotFeatures?.[shot] ?? shot;
  const feature = project.features[featureIndex];
  const links = [
    ["Code", project.github],
    ["Live demo", project.liveDemo],
  ].filter(([, url]) => url && url !== "#");

  return (
    <article className="page sec read project">
      <div className="project__grid">
        {/* Left: text */}
        <div className="project__text">
          <Link className="more" to="/portfolio">← Projects</Link>
          <h1>{project.title}</h1>
          <p className="lead">{project.subtitle}</p>
          <p className="meta">
            {[project.status, project.category, project.role, project.platform, project.completionDate]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <p>{project.technologies.join(", ")}</p>
          {links.map(([label, url]) => (
            <a key={label} className="more" href={url} target="_blank" rel="noreferrer">{label} ↗</a>
          ))}

          <h2 className="sec__label">Overview</h2>
          <p>{project.overview}</p>

          <h2 className="sec__label">Challenges &amp; solutions</h2>
          {project.challenges.map((c, i) => (
            <div key={c.title} className="row">
              <h3>{c.title}</h3>
              <p className="row__more">{c.description}</p>
              {project.solutions[i] && (
                <p className="row__more">
                  <strong>{project.solutions[i].title}.</strong> {project.solutions[i].description}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Right: stacked screenshots, with the matching feature below */}
        <div className="project__stage">
          <div className="stack">
            {shots.map((src, i) => {
              const offset = (i - shot + total) % total;
              const front = offset === 0;
              return (
                <div
                  key={src}
                  className={`stack__card${front ? " is-front" : ""}`}
                  role="button"
                  tabIndex={offset > 2 ? -1 : 0}
                  aria-label={front ? `Open screenshot ${i + 1}` : `Show screenshot ${i + 1}`}
                  style={{
                    transform: `translateX(${Math.min(offset, 3) * 44}px) scale(${1 - Math.min(offset, 3) * 0.07})`,
                    opacity: offset > 2 ? 0 : 1,
                    zIndex: total - offset,
                    pointerEvents: offset > 2 ? "none" : "auto",
                  }}
                  onClick={() => (front ? openViewer(i) : setShot(i))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      front ? openViewer(i) : setShot(i);
                    }
                  }}
                >
                  <img src={src} alt="" loading="lazy" decoding="async" draggable={false} />
                </div>
              );
            })}
          </div>

          {feature && (
            <div className="stack__caption" key={shot}>
              <p className="stack__label">Feature · {String(featureIndex + 1).padStart(2, "0")}</p>
              <b>{feature.title}</b>
              <span>{feature.description}</span>
            </div>
          )}

          <div className="stack__bar">
            <button type="button" className="more" onClick={() => move(-1)} aria-label="Previous screenshot">‹</button>
            <span>{String(shot + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
            <button type="button" className="more" onClick={() => move(1)} aria-label="Next screenshot">›</button>
          </div>
        </div>
      </div>

      <dialog
        ref={dialog}
        className="viewer"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") move(-1);
          if (e.key === "ArrowRight") move(1);
        }}
      >
        <img src={shots[shot]} alt={`Screenshot ${shot + 1} of ${total}`} />
        <div>
          <button type="button" className="more" onClick={() => move(-1)} aria-label="Previous">‹</button>
          <button type="button" className="more" onClick={() => dialog.current?.close()}>Close</button>
          <button type="button" className="more" onClick={() => move(1)} aria-label="Next">›</button>
        </div>
      </dialog>
    </article>
  );
}
