import { useState, type ComponentType, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { Code, Coffee, Globe, Megaphone, MessageSquare, PencilRuler, PenTool, Plug, Sparkles, TrendingUp, UserRound } from "lucide-react";
import { FaCss3Alt, FaDatabase, FaGitAlt, FaHtml5, FaJava, FaJs, FaNodeJs, FaReact } from "react-icons/fa6";
import { SiCplusplus, SiExpress, SiFigma, SiFramer, SiNextdotjs, SiNpm, SiSketch, SiTypescript, SiVite } from "react-icons/si";
import { TbBrandCSharp } from "react-icons/tb";
import { VscVscode } from "react-icons/vsc";
import { blogPosts } from "./blog/blogData";
import { projects } from "./projectList";

const services = [
  ["UI / UX Design", "Modern interface design with clean layouts and professional visual hierarchy."],
  ["Web Design", "Responsive, modern, and polished website design that feels premium."],
  ["Web Development", "Frontend development using clean structure and interactive user experiences."],
];

// One icon per service, in the same order as the list above.
const serviceIcons = [PenTool, Globe, Code];

type Icon = ComponentType<{ size?: number | string; strokeWidth?: number }>;
// [name, icon, icon colour]
type Tech = [string, Icon, string];

// Order here is the order on the full page. `home` marks the two shown on the home page.
const stack: { name: string; level: string; items: Tech[]; home?: boolean }[] = [
  {
    name: "Frontend", level: "2+ years", home: true,
    items: [["React", FaReact, "#149eca"], ["TypeScript", SiTypescript, "#3178c6"], ["JavaScript", FaJs, "#d4b100"], ["HTML5", FaHtml5, "#e34f26"], ["CSS3", FaCss3Alt, "#1572b6"]],
  },
  {
    name: "Backend", level: "learning",
    items: [["Node.js", FaNodeJs, "#5fa04e"], ["Express.js", SiExpress, "#444444"], ["Next.js", SiNextdotjs, "#111111"], ["REST API", Plug, "#5b6a80"], ["Java", FaJava, "#e76f00"], ["C++", SiCplusplus, "#00599c"], ["C#", TbBrandCSharp, "#68217a"]],
  },
  {
    name: "Database", level: "learning",
    items: [["Oracle DB", FaDatabase, "#f80000"]],
  },
  {
    name: "UI / UX", level: "2+ years", home: true,
    items: [["Figma", SiFigma, "#a259ff"], ["Sketch", SiSketch, "#f7b500"], ["Wireframing", PencilRuler, "#5b6a80"], ["Framer Motion", SiFramer, "#0055ff"], ["CSS Animation", Sparkles, "#d6336c"]],
  },
  {
    name: "Tools", level: "daily",
    items: [["Git", FaGitAlt, "#f05032"], ["Vite", SiVite, "#646cff"], ["VS Code", VscVscode, "#007acc"], ["npm", SiNpm, "#cb3837"]],
  },
];



// Each blog tile gets its own tab colour and icon, repeating every six posts.
const tileStyles = [
  { color: "#f2b01e", Icon: MessageSquare },
  { color: "#ee6b45", Icon: Megaphone },
  { color: "#7a6354", Icon: UserRound },
  { color: "#43a047", Icon: TrendingUp },
  { color: "#29a9c9", Icon: Globe },
  { color: "#2b6cb0", Icon: Coffee },
];

// Shows a plain tile when a project image is missing.
export function Cover({ src, title }: { src: string; title: string }) {
  const [missing, setMissing] = useState(false);
  return missing ? (
    <div className="cover cover--empty">{title}</div>
  ) : (
    <img className="cover" src={src} alt={title} loading="lazy" onError={() => setMissing(true)} />
  );
}

export function Projects({ full = false }) {
  return (
    <div className="grid">
      {projects.slice(0, full ? undefined : 3).map((p) => {
        const card = (
          <>
            <Cover src={p.image} title={p.title} />
            <h3>{p.title}</h3>
            <p>{p.subtitle}</p>
          </>
        );
        return p.link ? (
          <Link key={p.title} to={p.link} className="card">{card}</Link>
        ) : (
          <article key={p.title} className="card">{card}</article>
        );
      })}
    </div>
  );
}

export function Services({ full = false }) {
  if (!full) {
    return (
      <div className="grid">
        {services.slice(0, 2).map(([title, desc]) => (
          <article key={title} className="card card--text"><h3>{title}</h3><p>{desc}</p></article>
        ))}
      </div>
    );
  }
  return (
    <div className="notes">
      {services.map(([title, desc], i) => {
        const { color } = tileStyles[i % tileStyles.length];
        const Icon = serviceIcons[i % serviceIcons.length];
        return (
          <article key={title} className="note" style={{ "--note": color } as CSSProperties}>
            <span className="note__tab" aria-hidden="true" />
            <div className="note__head">
              <h3>{title}</h3>
              <Icon className="note__icon" size={22} strokeWidth={1.6} aria-hidden="true" />
            </div>
            <p>{desc}</p>
          </article>
        );
      })}
    </div>
  );
}

export function Stack({ full = false }) {
  if (!full) {
    return (
      <>
        {stack.filter((t) => t.home).map((t) => (
          <div key={t.name} className="row">
            <h3>{t.name} · {t.level}</h3>
            <p>{t.items.map(([label]) => label).join(", ")}</p>
          </div>
        ))}
      </>
    );
  }
  return (
    <div className="flow">
      {stack.map(({ name, level, items }) => (
        <section key={name} className="flow__group">
          <h3>{name} <span>{level}</span></h3>
          <ul className="flow__tech">
            {items.map(([label, TechIcon, color]) => (
              <li key={label}>
                <span style={{ color }} aria-hidden="true"><TechIcon size={24} /></span>
                {label}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function Posts({ full = false }) {
  // Home: minimal list. "All articles" page: cards.
  if (!full) {
    return (
      <div className="postList">
        {blogPosts.slice(0, 3).map((post) => (
          <Link key={post.slug} to={`/blog/${post.slug}`} className="postList__item">
            <h3>{post.title}</h3>
            <span>{post.date}</span>
          </Link>
        ))}
      </div>
    );
  }
  return (
    <div className="tiles">
      {blogPosts.map((post, i) => {
        const { color, Icon } = tileStyles[i % tileStyles.length];
        return (
          <Link
            key={post.slug}
            to={`/blog/${post.slug}`}
            className="tile"
            style={{ "--tile": color } as CSSProperties}
          >
            <span className="tile__back" aria-hidden="true" />
            <span className="tile__tab" aria-hidden="true" />
            <div className="tile__papers">
              <span className="tile__paper tile__paper--3" aria-hidden="true" />
              <span className="tile__paper tile__paper--2" aria-hidden="true" />
              <div className="tile__paper tile__paper--1">
                <span className="tile__bar" aria-hidden="true" />
                <span className="tile__bar tile__bar--short" aria-hidden="true" />
                <p className="tile__excerpt">{post.excerpt}</p>
              </div>
            </div>
            <div className="tile__front">
              <Icon className="tile__icon" size={20} strokeWidth={1.6} aria-hidden="true" />
              <h3>{post.title}</h3>
              <p className="tile__meta">{post.date} · {post.tags.join(", ")}</p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
