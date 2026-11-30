export interface ExperienceItem {
  text: string;
  metric?: string;
  project?: string; // slug in ./projects.ts
}

export interface ExperienceGroup {
  title: string;
  items: ExperienceItem[];
}

export interface Experience {
  id: string;
  org: string;
  orgShort: string;
  role: string;
  period: string;
  location?: string;
  type: "role" | "leadership";
  summary: string;
  groups: ExperienceGroup[];
  stack: string[];
}

export const experience: Experience[] = [
  {
    id: "blu-parrot",
    org: "Blu Parrot Ventures Private Limited",
    orgShort: "Blu Parrot Ventures",
    role: "AI/ML Engineer",
    period: "Jan 2026 – Present",
    location: "Gurugram, India",
    type: "role",
    summary:
      "I build production AI for clients: LLM applications and voice agents, multimodal prediction models, and the data pipelines and dashboards that support operational, ESG and compliance decisions.",
    groups: [
      {
        title: "Generative & voice AI",
        items: [
          {
            text: "Developed an LLM-based sales pitch generator for Bajaj Capital, streamlining personalized wealth-advisory communication.",
            metric: "−40% drafting time",
            project: "llm-sales-pitch-generator",
          },
          {
            text: "Engineered AI voice calling agents for automated inbound and outbound communication using conversational AI workflows.",
            metric: "−50% manual calling",
            project: "ai-voice-calling-agents",
          },
          {
            text: "Developed AI voice registration and situational assessment workflows for Sanatan Swayamvar using speech-to-text, NLP information extraction and explainable assessment.",
            metric: "3 languages",
            project: "multilingual-voice-registration",
          },
        ],
      },
      {
        title: "Machine learning",
        items: [
          {
            text: "Built multimodal house rent prediction models using XGBoost, CNN and NLP on property images, descriptions and tabular features across 50K+ records.",
            metric: "85% model performance",
            project: "multimodal-rent-prediction",
          },
        ],
      },
      {
        title: "Data engineering, automation & BI",
        items: [
          {
            text: "Automated Python and SQL data pipelines for ingestion, validation and reconciliation, with built-in quality controls.",
            metric: "−35% reporting errors",
            project: "data-quality-pipelines",
          },
          {
            text: "Implemented an AI-powered HR background verification system that automates employer contact discovery and speeds up candidate verification.",
            project: "hr-background-verification",
          },
          {
            text: "Delivered Power BI dashboards, KPI reporting, EDA, data quality analysis and executive presentations supporting operational reporting, ESG metrics and compliance monitoring.",
          },
        ],
      },
    ],
    stack: ["Python", "SQL", "LLMs", "Conversational AI", "Speech-to-text", "Sarvam AI", "OpenAI Whisper", "ElevenLabs", "MCP servers", "NLP", "XGBoost", "CNN", "Power BI"],
  },
  {
    id: "placement-cell",
    org: "Campus Placement Cell",
    orgShort: "Placement Cell",
    role: "Placement Cell President",
    period: "During B.Tech",
    type: "leadership",
    summary:
      "I led the student placement team, which meant people management, recruiter relationships and a lot of data.",
    groups: [
      {
        title: "Leadership",
        items: [
          { text: "Led a 50-member team.", metric: "50 members" },
          { text: "Managed a student database of 4,000+ records.", metric: "4K+ students" },
          { text: "Ran campus recruitment drives for 400+ students and onboarded recruiters.", metric: "400+ students" },
        ],
      },
    ],
    stack: ["Team leadership", "Stakeholder management", "Data management"],
  },
];
