import { Link, Navigate, useParams } from "react-router-dom";
import { Posts, Projects, Services, Stack } from "./sections";

const pages = {
  projects: { title: "All projects", back: "/portfolio", List: Projects },
  services: { title: "All services", back: "/services", List: Services },
  stack: { title: "Full stack", back: "/stack", List: Stack },
  blog: { title: "All articles", back: "/blog", List: Posts },
};

export default function AllPage() {
  const { section = "" } = useParams();
  if (!Object.hasOwn(pages, section)) return <Navigate to="/" replace />;
  const { title, back, List } = pages[section as keyof typeof pages];

  return (
    <div className="page sec">
      <Link className="more" to={back}>← Back</Link>
      <h1>{title}</h1>
      <List full />
    </div>
  );
}
