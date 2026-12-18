import { Suspense, useEffect, useState } from "react";
import { blogPosts } from "../pages/blog/blogData";
import { projects } from "../pages/projectList";
import { Link, Outlet, useLocation } from "react-router-dom";
import { Briefcase, FileText, FolderKanban, Layers, Mail, PenLine, User } from "lucide-react";
import InkyPet from "./InkyPet";

const links = [
  ["home", "About", User],
  ["portfolio", "Projects", FolderKanban],
  ["services", "Services", Briefcase],
  ["stack", "Stack", Layers],
  ["blog", "Blog", PenLine],
  ["contact", "Contact", Mail],
] as const;

export default function Layout() {
  const { pathname } = useLocation();
  const isLanding = !/^\/(all|projects|blog)\/./.test(pathname);
  const [inView, setInView] = useState("home");

  // Blog posts and project pages keep their parent item highlighted.
  const [, first, second] = pathname.split("/");
  const page = first === "all" ? second : first;
  const active = isLanding ? inView : page === "projects" ? "portfolio" : page;

  // Reloading should start at the top, not wherever the browser last left the page (e.g. mid-tour at Projects).
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  }, []);

  useEffect(() => {
    if (!isLanding) {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    // The current section is the last one to reach the top; at the very bottom, the last one.
    const update = () => {
      const all = [...document.querySelectorAll(".landingSection")];
      const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const current = atBottom ? all.at(-1) : all.filter((el) => el.getBoundingClientRect().top <= 120).at(-1);
      if (current) setInView(current.id);
    };
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [pathname, isLanding]);

  return (
    <>
    {isLanding && <InkyPet />}
    <div className="shell">
      <aside className="side">
        <Link to="/" className="side__brand">Jaimes Work<span className="side__dot">s</span></Link>
        <p className="side__label">Portfolio</p>
        <nav className="side__nav">
          {links.map(([id, label, Icon]) => (
            <Link
              key={id}
              to={id === "home" ? "/" : `/${id}`}
              className={id === active ? "active" : undefined}
              aria-current={id === active ? "location" : undefined}
            >
              <Icon size={16} strokeWidth={1.6} aria-hidden="true" />
              {label}
              {id === "portfolio" && <small>{projects.length}</small>}
              {id === "blog" && <small>{blogPosts.length}</small>}
            </Link>
          ))}
        </nav>
        <div className="side__foot">
          <a href="/resume.pdf" target="_blank" rel="noreferrer"><FileText size={16} strokeWidth={1.6} aria-hidden="true" />Curriculum Vitae</a>
          <p className="side__label">Work &amp; collabs</p>
          <a href="mailto:Jaimescrtz@gmail.com"><Mail size={16} strokeWidth={1.6} aria-hidden="true" />Jaimescrtz@gmail.com</a>
        </div>
      </aside>

      <main className="main">
        <Suspense fallback={null}>
          <Outlet />
        </Suspense>
      </main>

      {/* {!isLanding && (
        <footer className="footer">
          <span>© {new Date().getFullYear()} Sarita • All rights reserved</span>
        </footer>
      )} */}
    </div>
    </>
  );
}