import { SOCIALS } from "../socials";
import { useEffect, type FormEvent, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaCss3Alt, FaFacebookF, FaGitAlt, FaGithub, FaHtml5, FaInstagram, FaJava, FaJs, FaNodeJs, FaReact } from "react-icons/fa6";
import { SiCplusplus, SiDotnet, SiExpress, SiFigma, SiNextdotjs, SiSketch, SiTypescript, SiVite } from "react-icons/si";
import { blogPosts } from "./blog/blogData";
import { projects } from "./projectList";
import Carousel from "./Carousel";
import { Posts, Services, Stack } from "./sections";

const tools = [
  ["React", FaReact, "#61DAFB"], ["TypeScript", SiTypescript, "#3178C6"], ["JavaScript", FaJs, "#F0C800"], ["HTML5", FaHtml5, "#E34F26"],
  ["CSS3", FaCss3Alt, "#1572B6"], ["Figma", SiFigma, "#F24E1E"], ["Sketch", SiSketch, "#F7B500"], ["Node.js", FaNodeJs, "#339933"],
  ["Express", SiExpress, "#111111"], ["Next.js", SiNextdotjs, "#111111"], ["Java", FaJava, "#E76F00"], ["C++", SiCplusplus, "#00599C"],
  ["C#", SiDotnet, "#512BD4"], ["Git", FaGitAlt, "#F05032"], ["Vite", SiVite, "#646CFF"],
] as const;

const socials = [
  ["facebook", SOCIALS.facebook, FaFacebookF],
  ["instagram", SOCIALS.instagram, FaInstagram],
  ["github", SOCIALS.github, FaGithub],
] as const;

function Section({ id, label, all, children }: { id: string; label: string; all?: string; children: ReactNode }) {
  return (
    <section id={id} className="landingSection sec">
      <div className="sec__head">
        <h2 className="sec__label">{label}</h2>
        {all && <Link className="more" to={`/all/${all}`}>See all →</Link>}
      </div>
      {children}
    </section>
  );
}

// Paste your free key from https://web3forms.com here (sign up with Jaimescrtz@gmail.com).
// While it is empty, the form opens a draft in the visitor's email app instead.
const WEB3FORMS_KEY = "154b8db0-10b3-4d74-a4de-538cdfa33375";

async function sendMail(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  const form = e.currentTarget;
  const data = new FormData(form);
  const subject = String(data.get("subject") || "Project inquiry");

  if (!WEB3FORMS_KEY) {
    const body = `${data.get("message")}\n\n${data.get("name")} (${data.get("email")})`;
    window.location.href = `mailto:Jaimescrtz@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    return;
  }

  const button = form.querySelector("button")!;
  data.set("access_key", WEB3FORMS_KEY);
  data.set("subject", subject);
  button.disabled = true;
  button.textContent = "Sending…";
  try {
    const res = await fetch("https://api.web3forms.com/submit", { method: "POST", body: data });
    if (!(await res.json()).success) throw new Error("not sent");
    form.reset();
    button.textContent = "Message sent ✓";
  } catch {
    button.textContent = "Not sent. Try again";
  }
  button.disabled = false;
}

export default function Landing() {
  const { pathname, key } = useLocation();

  useEffect(() => {
    const path = pathname.slice(1).toLowerCase();
    const id = !path || path === "about" ? "home" : path;
    document.getElementById(id)?.scrollIntoView();
  }, [pathname, key]);

  return (
    <div className="page">
      <section id="home" className="landingSection intro">
        <img className="intro__photo" src="/hero.webp" alt="Jaimes Cortez" width={960} height={919} />
        <div>
          <p className="eyebrow">Animator &amp; developer · Philippines</p>
          <h1>Jaimes Cortez</h1>
          <p className="intro__bio">
            I build digital experiences with clarity, motion, and structured visual design. I’m open
            to freelance work, collaborations, and creative frontend opportunities.
          </p>
          <div className="socials">
            {socials.map(([name, href, Icon]) => (
              <a key={name} href={href} target="_blank" rel="noreferrer"><Icon /> {name} ↗</a>
            ))}
            <a href="/resume.pdf" target="_blank" rel="noreferrer">cv ↗</a>
          </div>
        </div>
      </section>

      <div className="marquee" aria-label="Tools I use">
        {[0, 1].map((copy) => (
          <ul key={copy} className="marquee__track" aria-hidden={copy === 1 || undefined}>
            {tools.map(([name, Icon, color]) => (
              <li key={name}><Icon aria-hidden="true" style={{ color }} /> {name}</li>
            ))}
          </ul>
        ))}
      </div>

      <div className="stats">
        <Link to="/portfolio"><b>{projects.length}</b><span>Projects</span></Link>
        <Link to="/blog"><b>{blogPosts.length}</b><span>Articles</span></Link>
        <Link to="/stack"><b>2+</b><span>Years in frontend</span></Link>
      </div>

      <Section id="portfolio" label="01 · Projects" all="projects">
        <Carousel />
      </Section>

      <Section id="services" label="02 · Services" all="services">
        <Services />
      </Section>

      <Section id="stack" label="03 · Stack" all="stack">
        <Stack />
      </Section>

      <Section id="blog" label="04 · Blog" all="blog">
        <Posts />
      </Section>

      <section id="contact" className="landingSection sec contact">
        <div className="contact__info">
          <h2>Contact</h2>
          <p className="contact__text">
            Have a project in mind or just want to say hello? I’m open to freelance work,
            collaborations, and creative frontend opportunities. Send me a message and I’ll get back to you.
          </p>
          <dl>
            <dt>Address</dt>
            <dd>Philippines</dd>
            <dt>Phone</dt>
            <dd>+63 992 737 5782</dd>
            <dt>Email</dt>
            <dd><a href="mailto:Jaimescrtz@gmail.com">Jaimescrtz@gmail.com</a></dd>
          </dl>
        </div>

        <form className="contact__form" onSubmit={sendMail}>
          <h2>Contact form</h2>
          <input name="name" placeholder="Your name" aria-label="Your name" required />
          <input name="email" type="email" placeholder="Your email" aria-label="Your email" required />
          <input name="subject" placeholder="Subject" aria-label="Subject" />
          <textarea name="message" rows={3} placeholder="Message" aria-label="Message" required />
          <button type="submit">Send message ›</button>
        </form>
      </section>
    </div>
  );
}
