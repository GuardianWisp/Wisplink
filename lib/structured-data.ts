import { siteUrl } from "./site";
import { social, email } from "@/data/social";
import type { Project } from "./projects";

const personName = "Nikita Isaev";

export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: personName,
    alternateName: "Никита Исаев",
    url: siteUrl,
    email: `mailto:${email}`,
    jobTitle: "AI-дизайнер",
    sameAs: social.map((item) => item.href),
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Nikita Isaev",
    alternateName: "Wisplink",
    url: siteUrl,
  };
}

export function projectJsonLd(project: Project) {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.summary,
    url: `${siteUrl}/work/${project.slug}`,
    creator: { "@type": "Person", name: personName },
    ...(project.cover ? { image: `${siteUrl}${project.cover}` } : {}),
    ...(project.year ? { datePublished: project.year } : {}),
  };
}
