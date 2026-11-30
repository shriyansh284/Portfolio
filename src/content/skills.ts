/**
 * Skills are grouped and mapped to *evidence*: the projects where each one was applied.
 * No proficiency percentages. A skill with no project mapping is part of the resume
 * toolkit but isn't tied to a specific project write-up.
 *
 * `usedIn` values are project slugs from ./projects.ts. "blu-parrot" means the
 * Blu Parrot Ventures role in general (see ./experience.ts).
 */

export type SkillCategoryId = "lang" | "ml" | "genai" | "analytics" | "viz" | "eng";

export interface SkillCategory {
  id: SkillCategoryId;
  label: string;
  short: string;
  description: string;
  color: string;
}

export interface Skill {
  name: string;
  category: SkillCategoryId;
  blurb: string;
  usedIn: string[];
}

export const skillCategories: SkillCategory[] = [
  {
    id: "genai",
    label: "Generative & Agentic AI",
    short: "GenAI",
    description: "LLM applications, agents, retrieval and voice AI.",
    color: "#4C8DFF",
  },
  {
    id: "ml",
    label: "Machine Learning",
    short: "ML",
    description: "Predictive, deep learning, vision and language models.",
    color: "#4C8DFF",
  },
  {
    id: "analytics",
    label: "Data Analytics",
    short: "Analytics",
    description: "From messy tables to trustworthy, analysis-ready data.",
    color: "#4C8DFF",
  },
  {
    id: "viz",
    label: "Visualization & BI",
    short: "BI",
    description: "Dashboards and reporting that people act on.",
    color: "#4C8DFF",
  },
  {
    id: "eng",
    label: "Engineering & Cloud",
    short: "Platform",
    description: "APIs, interfaces, databases and deployment.",
    color: "#4C8DFF",
  },
  {
    id: "lang",
    label: "Languages & Querying",
    short: "Core",
    description: "The everyday foundation.",
    color: "#4C8DFF",
  },
];

export const skills: Skill[] = [
  // Languages & Querying
  {
    name: "Python",
    category: "lang",
    blurb: "My primary language for pipelines, models, agents and APIs.",
    usedIn: ["cold-chain-ai-copilot", "sales-ai-forecasting-platform", "customer-churn-analysis", "bank-loan-performance", "data-quality-pipelines"],
  },
  {
    name: "SQL",
    category: "lang",
    blurb: "ETL, validation, reconciliation and secure data layers for AI agents.",
    usedIn: ["data-quality-pipelines", "cold-chain-ai-copilot", "customer-churn-analysis", "bank-loan-performance"],
  },
  {
    name: "MS Excel",
    category: "lang",
    blurb: "Quick analysis and stakeholder-friendly reporting.",
    usedIn: ["bank-loan-performance"],
  },

  // Machine Learning
  {
    name: "Machine Learning",
    category: "ml",
    blurb: "Supervised modeling from feature preparation to evaluation.",
    usedIn: ["multimodal-rent-prediction", "customer-churn-analysis", "sales-ai-forecasting-platform"],
  },
  {
    name: "Deep Learning",
    category: "ml",
    blurb: "Neural networks for unstructured data such as images.",
    usedIn: ["multimodal-rent-prediction"],
  },
  {
    name: "Predictive Modeling",
    category: "ml",
    blurb: "Turning historical data into forward-looking signals.",
    usedIn: ["customer-churn-analysis", "multimodal-rent-prediction", "sales-ai-forecasting-platform"],
  },
  {
    name: "XGBoost",
    category: "ml",
    blurb: "Gradient boosting at the core of the multimodal rent model.",
    usedIn: ["multimodal-rent-prediction"],
  },
  {
    name: "Random Forest",
    category: "ml",
    blurb: "Ensemble classifier for predicting likely churners.",
    usedIn: ["customer-churn-analysis"],
  },
  {
    name: "Time-Series Forecasting",
    category: "ml",
    blurb: "30-day, product-level retail demand forecasts.",
    usedIn: ["sales-ai-forecasting-platform"],
  },
  {
    name: "Computer Vision (CNN)",
    category: "ml",
    blurb: "Extracting signal from property images.",
    usedIn: ["multimodal-rent-prediction"],
  },
  {
    name: "NLP",
    category: "ml",
    blurb: "Text understanding and information extraction.",
    usedIn: ["multimodal-rent-prediction", "multilingual-voice-registration", "llm-sales-pitch-generator"],
  },
  { name: "BERT & Transformers", category: "ml", blurb: "Transformer-based language models.", usedIn: [] },
  { name: "Scikit-learn", category: "ml", blurb: "Classical ML toolkit.", usedIn: [] },
  { name: "PyTorch", category: "ml", blurb: "Deep learning framework.", usedIn: [] },

  // Generative & Agentic AI
  {
    name: "LLMs",
    category: "genai",
    blurb: "Building real applications around large language models.",
    usedIn: ["llm-sales-pitch-generator", "cold-chain-ai-copilot", "sales-ai-forecasting-platform"],
  },
  {
    name: "Generative AI",
    category: "genai",
    blurb: "Generating personalized content and natural-language insight.",
    usedIn: ["llm-sales-pitch-generator", "sales-ai-forecasting-platform"],
  },
  {
    name: "Agentic AI",
    category: "genai",
    blurb: "Autonomous, multi-step reasoning with tools and guardrails.",
    usedIn: ["cold-chain-ai-copilot"],
  },
  {
    name: "RAG",
    category: "genai",
    blurb: "Grounding LLM answers in company documents.",
    usedIn: ["cold-chain-ai-copilot"],
  },
  {
    name: "LangGraph",
    category: "genai",
    blurb: "Orchestrating agent state and multi-step workflows.",
    usedIn: ["cold-chain-ai-copilot"],
  },
  {
    name: "LangChain",
    category: "genai",
    blurb: "LLM tooling, retrieval and integrations.",
    usedIn: ["cold-chain-ai-copilot"],
  },
  {
    name: "Pinecone",
    category: "genai",
    blurb: "Vector index for SOP retrieval.",
    usedIn: ["cold-chain-ai-copilot"],
  },
  {
    name: "Azure OpenAI",
    category: "genai",
    blurb: "Natural-language questions over forecasts.",
    usedIn: ["sales-ai-forecasting-platform"],
  },
  {
    name: "Voice AI & Speech-to-Text",
    category: "genai",
    blurb: "Conversational voice agents and multilingual transcription.",
    usedIn: ["ai-voice-calling-agents", "multilingual-voice-registration"],
  },
  {
    name: "Sarvam AI",
    category: "genai",
    blurb: "Speech and language models for Indian languages, used in voice agents.",
    usedIn: ["ai-voice-calling-agents", "multilingual-voice-registration"],
  },
  {
    name: "OpenAI Whisper",
    category: "genai",
    blurb: "Speech-to-text transcription in voice pipelines.",
    usedIn: ["ai-voice-calling-agents", "multilingual-voice-registration"],
  },
  {
    name: "ElevenLabs",
    category: "genai",
    blurb: "Text-to-speech voices for voice agents.",
    usedIn: ["ai-voice-calling-agents", "multilingual-voice-registration"],
  },
  {
    name: "MCP servers",
    category: "genai",
    blurb: "Model Context Protocol servers that connect agents to tools and data.",
    usedIn: ["ai-voice-calling-agents"],
  },

  // Data Analytics
  {
    name: "Exploratory Data Analysis",
    category: "analytics",
    blurb: "Understanding data before modeling or reporting on it.",
    usedIn: ["sales-ai-forecasting-platform", "blu-parrot"],
  },
  {
    name: "Data Cleaning & Preprocessing",
    category: "analytics",
    blurb: "Fixing nulls, inconsistencies and formats at the source.",
    usedIn: ["customer-churn-analysis", "bank-loan-performance"],
  },
  {
    name: "ETL",
    category: "analytics",
    blurb: "Extract, transform, load in SQL Server, Python and Databricks.",
    usedIn: ["customer-churn-analysis", "bank-loan-performance", "sales-ai-forecasting-platform"],
  },
  {
    name: "Data Validation & Reconciliation",
    category: "analytics",
    blurb: "Quality controls built into the pipeline itself.",
    usedIn: ["data-quality-pipelines"],
  },
  {
    name: "KPI Tracking",
    category: "analytics",
    blurb: "Defining and monitoring the numbers that matter.",
    usedIn: ["bank-loan-performance", "customer-churn-analysis", "blu-parrot"],
  },
  {
    name: "Trend Analysis",
    category: "analytics",
    blurb: "Spotting direction and seasonality in the data.",
    usedIn: ["bank-loan-performance", "sales-ai-forecasting-platform"],
  },
  {
    name: "Churn Analysis",
    category: "analytics",
    blurb: "Who leaves, why, and who is likely to leave next.",
    usedIn: ["customer-churn-analysis"],
  },
  { name: "Statistical Analysis", category: "analytics", blurb: "Statistical reasoning on business data.", usedIn: [] },
  { name: "Feature Engineering", category: "analytics", blurb: "Shaping raw data into model-ready signal.", usedIn: [] },
  { name: "Pandas", category: "analytics", blurb: "Dataframe workhorse.", usedIn: [] },
  { name: "NumPy", category: "analytics", blurb: "Numerical computing.", usedIn: [] },

  // Visualization & BI
  {
    name: "Power BI (DAX)",
    category: "viz",
    blurb: "Interactive dashboards with DAX measures, including MTD/PMTD logic.",
    usedIn: ["customer-churn-analysis", "bank-loan-performance", "blu-parrot"],
  },
  {
    name: "Tableau",
    category: "viz",
    blurb: "Visual analytics for portfolio performance.",
    usedIn: ["bank-loan-performance"],
  },
  {
    name: "Dashboard Development",
    category: "viz",
    blurb: "Power BI and React dashboards for decision-makers.",
    usedIn: ["customer-churn-analysis", "bank-loan-performance", "sales-ai-forecasting-platform", "blu-parrot"],
  },
  {
    name: "BI Reporting & Executive Presentations",
    category: "viz",
    blurb: "Operational, ESG and compliance reporting for leadership.",
    usedIn: ["blu-parrot"],
  },
  { name: "Matplotlib", category: "viz", blurb: "Plotting in Python.", usedIn: [] },
  { name: "Seaborn", category: "viz", blurb: "Statistical visualization.", usedIn: [] },

  // Engineering & Cloud
  {
    name: "FastAPI",
    category: "eng",
    blurb: "Microservices that serve forecasts and analytics.",
    usedIn: ["sales-ai-forecasting-platform"],
  },
  {
    name: "Streamlit",
    category: "eng",
    blurb: "Interface for the cold chain AI copilot.",
    usedIn: ["cold-chain-ai-copilot"],
  },
  {
    name: "React",
    category: "eng",
    blurb: "Forecasting dashboards for the Sales AI platform.",
    usedIn: ["sales-ai-forecasting-platform"],
  },
  {
    name: "Docker",
    category: "eng",
    blurb: "Containerized, reproducible deployments.",
    usedIn: ["cold-chain-ai-copilot"],
  },
  {
    name: "GitHub Actions",
    category: "eng",
    blurb: "CI/CD pipelines to AWS.",
    usedIn: ["cold-chain-ai-copilot"],
  },
  {
    name: "AWS (EC2)",
    category: "eng",
    blurb: "Hosting for the AI copilot.",
    usedIn: ["cold-chain-ai-copilot"],
  },
  {
    name: "Azure (Container Apps · DevOps)",
    category: "eng",
    blurb: "Container hosting and CI/CD for the Sales AI platform.",
    usedIn: ["sales-ai-forecasting-platform"],
  },
  {
    name: "Databricks",
    category: "eng",
    blurb: "Automated ETL and EDA at scale.",
    usedIn: ["sales-ai-forecasting-platform"],
  },
  {
    name: "SQL Server (SSMS)",
    category: "eng",
    blurb: "Schema design and ETL for analytics projects.",
    usedIn: ["customer-churn-analysis", "bank-loan-performance"],
  },
  { name: "PostgreSQL", category: "eng", blurb: "Relational database.", usedIn: [] },
  { name: "MongoDB", category: "eng", blurb: "Document database.", usedIn: [] },
  { name: "Jupyter Notebook", category: "eng", blurb: "Exploration and prototyping.", usedIn: [] },
];

export const categoryById = Object.fromEntries(skillCategories.map((c) => [c.id, c])) as Record<
  SkillCategoryId,
  SkillCategory
>;
