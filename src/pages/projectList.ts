import { Clock, Globe, Smartphone } from "lucide-react";

// Info shown on each carousel card: tag (top-left pill), two stats, and a footer line.
const info = (tag: string, stats: [typeof Globe, string, string][], role = "Frontend Developer") => ({ tag, stats, role });

const soon = (title: string, subtitle: string, image: string) => ({
  title, subtitle, image, link: "",
  ...info("Coming soon", [[Globe, "Web", "Platform"], [Clock, "Soon", "Status"]]),
});

export const projects = [
  {
    title: "Business Management App",
    subtitle: "Professional company management system",
    image: "/ProjectImages/water-station/waterstationImage.webp",
    link: "/projects/water-station",
    ...info("Featured", [[Smartphone, "Mobile", "Platform"], [Clock, "Ongoing", "Status"]], "Full-Stack Developer"),
  },
  soon("Modern Portfolio", "Interactive developer portfolio experience", "/images/project1.jpg"),
  soon("Creative Landing Page", "Minimal cinematic website layout", "/images/project2.jpg"),
  soon("Interactive Web App", "Frontend interface with smooth UX", "/images/project3.jpg"),
  soon("Showcase Experience", "Visual-first project presentation", "/images/project5.jpg"),
  soon("Motion UI Project", "Smooth transitions and interactive motion", "/images/project6.jpg"),
  soon("Premium Web Concept", "Dark editorial interface design", "/images/project7.jpg"),
];
