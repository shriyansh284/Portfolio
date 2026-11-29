import { education } from "@/content/education";
import { isPlaceholder, profile } from "@/content/profile";

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export const siteTitle = `${profile.name}: AI/ML Engineer & Data Analyst`;

// Built at runtime so the source never contains these invisible line-terminator characters.
const LINE_SEPARATOR = new RegExp(String.fromCharCode(0x2028), "g");
const PARAGRAPH_SEPARATOR = new RegExp(String.fromCharCode(0x2029), "g");

/**
 * JSON for an inline <script> tag. Escapes <, >, & and the U+2028/2029 line separators so the
 * content can never close the script element or break parsing, whatever the data contains.
 */
export function safeJsonForScript(data: unknown) {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(LINE_SEPARATOR, "\\u2028")
    .replace(PARAGRAPH_SEPARATOR, "\\u2029");
}

export function personJsonLd() {
  const sameAs = [profile.links.github, profile.links.linkedin].filter((u) => !isPlaceholder(u));
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    url: siteUrl,
    jobTitle: profile.role,
    email: `mailto:${profile.email}`,
    worksFor: { "@type": "Organization", name: profile.companyLegal },
    address: { "@type": "PostalAddress", addressLocality: "Gurugram", addressCountry: "IN" },
    alumniOf: { "@type": "CollegeOrUniversity", name: education.institution },
    knowsAbout: [
      "Machine Learning",
      "Generative AI",
      "Large Language Models",
      "Retrieval-Augmented Generation",
      "Agentic AI",
      "Natural Language Processing",
      "Computer Vision",
      "Data Analytics",
      "Power BI",
      "SQL",
      "Python",
    ],
    ...(sameAs.length ? { sameAs } : {}),
  };
}
