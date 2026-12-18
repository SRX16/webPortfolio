import { lazy } from "react";
import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Landing from "./pages/Landing";

const AllPage = lazy(() => import("./pages/AllPage"));
const BlogPost = lazy(() => import("./pages/blog/BlogPost"));
const ProjectDetails = lazy(() => import("./components/mockups/ProjectDetails"));

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Landing />} />
        <Route path="services" element={<Landing />} />
        <Route path="stack" element={<Landing />} />
        <Route path="about" element={<Landing />} />
        <Route path="portfolio" element={<Landing />} />
        <Route path="blog" element={<Landing />} />
        <Route path="contact" element={<Landing />} />
        <Route path="all/:section" element={<AllPage />} />
        <Route path="blog/:slug" element={<BlogPost />} />
        <Route path="projects/:id" element={<ProjectDetails />} />
      </Route>
    </Routes>
  );

  
}