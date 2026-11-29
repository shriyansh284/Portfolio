/**
 * Single source of truth for personal details.
 *
 * Everything on this page comes straight from your résumés.
 */

export const profile = {
  name: "Shriyansh Bansal",
  firstName: "Shriyansh",
  initials: "SB",
  role: "AI/ML Engineer",
  company: "Blu Parrot Ventures",
  companyLegal: "Blu Parrot Ventures Private Limited",
  since: "Jan 2026",
  location: "Gurugram, India",
  timezone: "Asia/Kolkata",
  email: "shriyanshbansal98@gmail.com",

  links: {
    github: "https://github.com/shriyansh284",
    linkedin: "https://www.linkedin.com/in/hey-shriyansh-bansal/",
  },

  resumes: {
    primary: {
      label: "AI/ML Engineer résumé",
      href: "/resume/Shriyansh-Bansal-AI-ML-Engineer-Resume.pdf",
    },
    secondary: {
      label: "Data Analyst résumé",
      href: "/resume/Shriyansh-Bansal-Data-Analyst-Resume.pdf",
    },
  },

  roles: [
    "AI/ML Engineer",
    "Data Analyst",
    "Machine Learning Developer",
    "Data-Driven Problem Solver",
  ],

  headline: ["Building Intelligence.", "Turning Data Into Decisions."],

  intro:
    "I build LLM applications, voice agents and predictive models at Blu Parrot Ventures, along with the SQL pipelines and Power BI dashboards that make them trustworthy.",

  manifesto: "I don't just analyze data. I build intelligence from it.",

  seoDescription:
    "Shriyansh Bansal is an AI/ML Engineer and Data Analyst in Gurugram, India, building LLM applications, agentic RAG systems, voice AI agents, multimodal ML models and Power BI analytics.",
} as const;

/** True while a link still holds its placeholder value. */
export const isPlaceholder = (url: string) => /YOUR_/.test(url);

/** Verified, résumé-backed impact numbers. */
export const impactMetrics = [
  {
    value: 40,
    suffix: "%",
    label: "less email drafting time",
    context: "LLM sales pitch generator · Bajaj Capital",
  },
  {
    value: 50,
    suffix: "%",
    label: "less manual calling effort",
    context: "AI voice calling agents",
  },
  {
    value: 35,
    suffix: "%",
    label: "fewer reporting errors",
    context: "Automated Python + SQL data pipelines",
  },
  {
    value: 85,
    suffix: "%",
    label: "model performance on 50K+ records",
    context: "Multimodal rent prediction",
  },
] as const;

export const aboutStory = [
  "I studied Computer Science & Engineering at Dr. A. P. J. Abdul Kalam Technical University (2022–2026). Coursework in machine learning, NLP and database systems sat alongside hands-on analytics work: SQL Server ETL, Power BI dashboards built on DAX, and predictive models for customer churn. In 2025 I earned NPTEL's Data Analytics with Python certification.",
  "Since January 2026 I've been an AI/ML Engineer at Blu Parrot Ventures. I build LLM and voice AI systems for clients such as Bajaj Capital, multimodal prediction models, and the data pipelines and dashboards behind compliance and ESG reporting.",
  "That combination is the point. I can take a problem from raw tables to a deployed model, then explain the result to the people deciding what to do with it.",
] as const;

export const principles = [
  {
    title: "Data quality first",
    body: "Models are only as good as their inputs. I build ingestion, validation and reconciliation into the pipeline itself; on one engagement this cut reporting errors by 35%.",
  },
  {
    title: "Build into the workflow",
    body: "I put AI where the work already happens: drafting client emails, handling calls, verifying candidates. That's how it saves real time: 40% on drafting and 50% on calling.",
  },
  {
    title: "Guardrails by design",
    body: "Least-privilege database roles, immutable audit logs and explainable assessments. Teams should be able to trust and trace what an AI system decides.",
  },
  {
    title: "Ship end to end",
    body: "Notebooks are a starting point. I deploy with Docker, GitHub Actions, AWS EC2, Azure Container Apps and Azure DevOps so the work reaches users.",
  },
] as const;

export const focusAreas = [
  "Agentic AI & RAG",
  "Conversational voice AI",
  "Multimodal learning",
  "Forecasting & predictive analytics",
  "Decision intelligence & BI",
] as const;
