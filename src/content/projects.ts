import { profile } from "./profile";

export type ProjectCategory = "genai" | "ai-ml" | "analytics" | "automation";
export type Accent = "blue";
export type Glyph =
  | "agent-graph"
  | "forecast"
  | "pitch"
  | "multimodal"
  | "voice"
  | "languages"
  | "verify"
  | "pipeline"
  | "churn"
  | "loan";

export interface ArchStage {
  label: string;
  nodes: string[];
}

export interface Project {
  slug: string;
  title: string;
  tagline: string;
  categories: ProjectCategory[];
  kind: "personal" | "client";
  org?: string;
  client?: string;
  featured?: boolean;
  accent: Accent;
  glyph: Glyph;
  overview: string;
  problem: string;
  solution: string;
  contribution: string;
  stack: string[];
  architecture: { caption?: string; stages: ArchStage[] };
  dataFlow: string[];
  implementation: string[];
  results: { metric?: string; label: string }[];
  challenges: { title: string; body: string }[];
  links: { repo?: string; demo?: string };
}

export const projectCategories: { id: ProjectCategory | "all"; label: string }[] = [
  { id: "all", label: "All work" },
  { id: "genai", label: "GenAI & LLM" },
  { id: "ai-ml", label: "AI & Machine Learning" },
  { id: "analytics", label: "Analytics & BI" },
  { id: "automation", label: "Automation & Intelligent Systems" },
];

export const categoryLabel: Record<ProjectCategory, string> = {
  genai: "GenAI & LLM",
  "ai-ml": "AI & ML",
  analytics: "Analytics & BI",
  automation: "Automation",
};

const BLU = "Blu Parrot Ventures";
// Personal projects without a matching public repo link to the GitHub profile.
const GITHUB = profile.links.github;

export const projects: Project[] = [
  {
    slug: "cold-chain-ai-copilot",
    title: "Cold Chain Logistics AI Copilot",
    tagline:
      "An autonomous LangGraph agent that reasons over live telemetry, compliance SOPs and environmental data, so nobody has to read a static dashboard.",
    categories: ["genai", "automation"],
    kind: "personal",
    featured: true,
    accent: "blue",
    glyph: "agent-graph",
    overview:
      "An autonomous AI copilot for cold chain logistics. Instead of analysts reading static dashboards, a LangGraph agent runs multi-step reasoning over real-time supply chain telemetry, company compliance documents and external environmental data, then answers in plain language.",
    problem:
      "Static dashboards display cold chain telemetry but leave the reasoning to people: connecting sensor readings with compliance SOPs and outside conditions. An AI agent with database access is only acceptable if its access is tightly controlled and every decision can be traced.",
    solution:
      "A LangGraph-orchestrated agent with tools for SQL telemetry queries and RAG over company SOPs in Pinecone. It runs behind strict database roles and an immutable SQL audit log, is served through Streamlit and deploys automatically to AWS.",
    contribution:
      "Designed and built the whole system: agent orchestration, RAG pipeline, secure data layer, interface and CI/CD.",
    stack: [
      "Python",
      "LangGraph",
      "LangChain",
      "RAG",
      "Pinecone",
      "SQL",
      "Streamlit",
      "Docker",
      "GitHub Actions",
      "AWS EC2",
    ],
    architecture: {
      caption: "Simplified system view",
      stages: [
        { label: "Sources", nodes: ["Supply chain telemetry", "Company SOPs", "Environmental data"] },
        { label: "Knowledge", nodes: ["SQL database", "Pinecone vector index"] },
        { label: "Agent · LangGraph", nodes: ["Multi-step reasoning", "SQL tool", "RAG retrieval"] },
        { label: "Guardrails", nodes: ["Least-privilege roles", "Immutable audit log"] },
        { label: "Delivery", nodes: ["Streamlit UI", "Docker → GitHub Actions → EC2"] },
      ],
    },
    dataFlow: [
      "A user asks a question in plain language in the Streamlit app.",
      "The LangGraph agent plans the steps needed to answer it.",
      "Telemetry is queried through a restricted database role, and the relevant SOP passages are retrieved from Pinecone.",
      "External environmental data adds context to the reasoning.",
      "The agent writes a grounded answer and records the decision in an immutable SQL audit log.",
    ],
    implementation: [
      "Orchestrated multi-step reasoning with LangGraph to replace static dashboard analysis.",
      "Built a RAG pipeline that loads company SOPs into Pinecone and answers compliance questions in plain language.",
      "Engineered a secure data layer: strict database roles and permissions for the agent, plus an immutable SQL audit log for transparent, traceable decisions.",
      "Shipped a Streamlit interface with automated CI/CD to AWS EC2 using Docker and GitHub Actions.",
    ],
    results: [
      { label: "Plain-language answers to compliance questions, grounded in company SOPs" },
      { label: "Every agent decision traceable through an immutable audit log" },
      { label: "Automated container deployment to AWS EC2 on every change" },
    ],
    challenges: [
      {
        title: "Letting an agent touch data safely",
        body: "An autonomous agent querying operational data needs hard limits. It runs under a dedicated database role with strict permissions, and each decision lands in an immutable SQL audit log.",
      },
      {
        title: "Grounding answers in policy, not model memory",
        body: "Compliance answers have to come from company procedure. RAG over Pinecone retrieves the relevant SOP passages so answers rest on documented rules.",
      },
      {
        title: "Reasoning across mixed sources",
        body: "Telemetry, documents and environmental data each need a different tool. LangGraph coordinates the multi-step flow between them.",
      },
    ],
    links: { repo: `${GITHUB}/Cold-Chain-Logistics-FDE` },
  },
  {
    slug: "sales-ai-forecasting-platform",
    title: "Sales AI: Retail Forecasting & GenAI Platform",
    tagline:
      "A hybrid ML + GenAI platform: 30-day, product-level demand forecasts that business users can question in plain English.",
    categories: ["genai", "ai-ml"],
    kind: "personal",
    featured: true,
    accent: "blue",
    glyph: "forecast",
    overview:
      "An end-to-end hybrid machine learning and generative AI platform that automates retail demand forecasting and business intelligence. Time-series models produce product-level forecasts, and Azure OpenAI lets people ask about them in plain language.",
    problem:
      "Demand forecasting and BI reporting involve repetitive manual work, and business users struggle to explore forecast outputs without an analyst.",
    solution:
      "Automated ETL and EDA on Databricks feed time-series pipelines that produce 30-day product-level forecasts. FastAPI microservices serve them to React dashboards, and an Azure OpenAI layer answers questions about forecasts, demand trends, risks and opportunities.",
    contribution:
      "Built the platform end to end: data pipelines, forecasting, GenAI query layer, APIs, dashboards and deployment.",
    stack: [
      "Python",
      "Databricks",
      "Time-series forecasting",
      "Azure OpenAI",
      "FastAPI",
      "React",
      "Azure Container Apps",
      "Azure DevOps",
    ],
    architecture: {
      caption: "Simplified system view",
      stages: [
        { label: "Data", nodes: ["Retail sales data"] },
        { label: "Databricks", nodes: ["Automated ETL", "Exploratory analysis"] },
        { label: "Forecasting", nodes: ["Time-series pipelines", "30-day product forecasts"] },
        { label: "Services", nodes: ["FastAPI microservices", "Azure OpenAI NL queries"] },
        { label: "Experience", nodes: ["React dashboards", "Container Apps + DevOps CI/CD"] },
      ],
    },
    dataFlow: [
      "Raw retail sales data lands on Databricks, where automated ETL and EDA prepare it.",
      "Time-series pipelines generate a 30-day forecast for each product.",
      "FastAPI microservices expose forecasts and analytics to the front end.",
      "React dashboards visualize demand, and Azure OpenAI answers plain-language questions about trends, risks and opportunities.",
      "Azure DevOps CI/CD ships the services to Azure Container Apps.",
    ],
    implementation: [
      "Built time-series pipelines that produce 30-day product-level sales forecasts.",
      "Automated ETL and exploratory data analysis on Databricks.",
      "Integrated Azure OpenAI for plain-language queries about forecasts, demand trends, risks and opportunities.",
      "Built FastAPI microservices and React dashboards, deployed with CI/CD to Azure Container Apps via Azure DevOps.",
    ],
    results: [
      { metric: "30-day", label: "product-level demand forecasts, generated automatically" },
      { label: "Plain-English questions about forecasts, risks and opportunities" },
      { label: "Containerized microservices with CI/CD on Azure" },
    ],
    challenges: [
      {
        title: "Making forecasts usable by non-analysts",
        body: "A table of numbers rarely drives a decision. Pairing the forecasts with an Azure OpenAI query layer lets business users ask about demand, risks and opportunities directly.",
      },
      {
        title: "One product, two kinds of AI",
        body: "Forecasting and LLM features have different runtime needs. Splitting them into FastAPI microservices on Azure Container Apps keeps each one independently deployable.",
      },
    ],
    links: { repo: GITHUB },
  },
  {
    slug: "multimodal-rent-prediction",
    title: "Multimodal House Rent Prediction",
    tagline:
      "Property images, listing text and tabular features in one model: 85% model performance across 50K+ records.",
    categories: ["ai-ml"],
    kind: "client",
    org: BLU,
    featured: true,
    accent: "blue",
    glyph: "multimodal",
    overview:
      "Multimodal models that predict house rent by combining three kinds of signal: property images, listing descriptions and structured tabular features.",
    problem:
      "Rent depends on more than structured fields. How a property looks and how it is described carry signal that tabular-only models miss.",
    solution:
      "Models built with XGBoost, convolutional neural networks and NLP that learn from images, descriptions and tabular features together.",
    contribution: `Built the multimodal models as an AI/ML Engineer at ${BLU}.`,
    stack: ["XGBoost", "CNN", "Computer Vision", "NLP", "Multimodal learning"],
    architecture: {
      caption: "Simplified view: each modality adds its own signal",
      stages: [
        { label: "Inputs", nodes: ["Property images", "Listing descriptions", "Tabular features"] },
        { label: "Encoders", nodes: ["CNN · image signal", "NLP · text signal", "Structured features"] },
        { label: "Model", nodes: ["Multimodal fusion", "XGBoost"] },
        { label: "Output", nodes: ["Rent prediction"] },
      ],
    },
    dataFlow: [
      "Each listing contributes images, a text description and structured attributes.",
      "A CNN extracts visual signal from the images; NLP extracts signal from the description.",
      "The visual and text signals are combined with the tabular features.",
      "XGBoost models the combined signal and predicts rent.",
    ],
    implementation: [
      "Built multimodal rent prediction models with XGBoost, CNNs and NLP.",
      "Combined property images, descriptions and tabular features across 50K+ records.",
      "Reached 85% model performance.",
    ],
    results: [
      { metric: "85%", label: "model performance" },
      { metric: "50K+", label: "records across three modalities" },
    ],
    challenges: [
      {
        title: "Three data types, one prediction",
        body: "Images, free text and structured fields each need their own technique: CNNs for images, NLP for descriptions and gradient boosting for tabular signal. The model has to bring all three together.",
      },
    ],
    links: {},
  },
  {
    slug: "llm-sales-pitch-generator",
    title: "LLM Sales Pitch Generator",
    tagline:
      "Personalized wealth-advisory emails drafted by an LLM for Bajaj Capital, cutting drafting time by 40%.",
    categories: ["genai"],
    kind: "client",
    org: BLU,
    client: "Bajaj Capital",
    featured: true,
    accent: "blue",
    glyph: "pitch",
    overview:
      "An LLM-based sales pitch generator built for Bajaj Capital to streamline personalized wealth-advisory communication.",
    problem: "Personalized wealth-advisory emails took a lot of manual drafting time.",
    solution:
      "An LLM application that generates personalized sales pitches, so advisory teams start from a tailored draft instead of writing every email from scratch.",
    contribution: `Developed the generator for Bajaj Capital as an AI/ML Engineer at ${BLU}.`,
    stack: ["LLMs", "Generative AI", "NLP"],
    architecture: {
      caption: "Simplified view",
      stages: [
        { label: "Inputs", nodes: ["Client & advisory context"] },
        { label: "Generation", nodes: ["LLM pitch generation", "Personalization"] },
        { label: "Output", nodes: ["Personalized email draft"] },
      ],
    },
    dataFlow: [
      "Client and advisory context goes into the generator.",
      "The LLM produces a personalized sales pitch.",
      "The team gets a tailored email draft, ready to review and send.",
    ],
    implementation: [
      "Developed an LLM-based sales pitch generator for Bajaj Capital's wealth-advisory communication.",
      "Generated personalized pitches to streamline client outreach.",
    ],
    results: [{ metric: "40%", label: "less email drafting time" }],
    challenges: [
      {
        title: "Personalization at scale",
        body: "Wealth-advisory messages have to feel individual. The generator produces a personalized pitch for each client instead of one generic template, which is where the drafting time is saved.",
      },
    ],
    links: {},
  },
  {
    slug: "ai-voice-calling-agents",
    title: "AI Voice Calling Agents",
    tagline:
      "Conversational AI agents that handle inbound and outbound calls, cutting manual calling effort by 50%.",
    categories: ["automation", "genai"],
    kind: "client",
    org: BLU,
    accent: "blue",
    glyph: "voice",
    overview:
      "AI voice agents that handle inbound and outbound calls automatically, built on conversational AI workflows.",
    problem: "Inbound and outbound calls took significant manual effort.",
    solution:
      "Voice agents that run conversational AI workflows to automate calls in both directions.",
    contribution: `Engineered the voice agents as an AI/ML Engineer at ${BLU}.`,
    stack: ["Conversational AI", "Voice AI", "Sarvam AI", "OpenAI Whisper", "ElevenLabs", "MCP servers", "Workflow automation"],
    architecture: {
      caption: "Simplified voice-agent loop",
      stages: [
        { label: "Calls", nodes: ["Inbound", "Outbound"] },
        { label: "Voice agent", nodes: ["Speech in", "Conversational AI workflow", "Voice out"] },
        { label: "Outcome", nodes: ["Automated call handling"] },
      ],
    },
    dataFlow: [
      "A call starts, either inbound from a customer or outbound from the agent.",
      "The agent listens, follows a conversational AI workflow and replies by voice.",
      "Calls that used to need a person are handled automatically.",
    ],
    implementation: [
      "Engineered AI voice calling agents for automated inbound and outbound communication.",
      "Built the agents on conversational AI workflows.",
    ],
    results: [{ metric: "50%", label: "less manual calling effort" }],
    challenges: [
      {
        title: "Automating both directions",
        body: "The agents cover inbound and outbound communication, so automation takes load off the whole calling workflow, not just half of it.",
      },
    ],
    links: {},
  },
  {
    slug: "customer-churn-analysis",
    title: "Customer Churn Analysis & Prediction",
    tagline:
      "From SQL Server ETL to a Power BI dashboard and a Random Forest model that flags likely churners.",
    categories: ["analytics", "ai-ml"],
    kind: "personal",
    featured: true,
    accent: "blue",
    glyph: "churn",
    overview:
      "An end-to-end churn project spanning data engineering in SQL Server, monitoring in Power BI and prediction in Python. The model's output is surfaced back in the dashboard so high-risk segments can be targeted.",
    problem:
      "Churn is expensive when you only see it after customers leave. Teams need one place to monitor it and an early signal of who is likely to leave next.",
    solution:
      "SQL Server ETL produces analysis-ready data. An interactive Power BI dashboard built on DAX centralizes churn monitoring, and a Random Forest model predicts likely churners for a dedicated “Predicted Churner Profile” page.",
    contribution: "Built every layer: ETL, data model, dashboard, predictive model and the profile page.",
    stack: ["SQL Server", "Power BI", "DAX", "Python", "Random Forest"],
    architecture: {
      caption: "End-to-end pipeline",
      stages: [
        { label: "Raw data", nodes: ["Customer records"] },
        { label: "SQL Server ETL", nodes: ["Schema design", "Ingestion", "Null & inconsistency cleanup"] },
        { label: "Analytics", nodes: ["Power BI + DAX", "Churn KPIs & breakdowns"] },
        { label: "Prediction", nodes: ["Python · Random Forest"] },
        { label: "Action", nodes: ["Predicted Churner Profile", "High-risk segments"] },
      ],
    },
    dataFlow: [
      "Customer data is ingested into a designed SQL Server schema and cleaned of nulls and inconsistencies.",
      "Power BI DAX measures calculate total churn, churn rate and breakdowns by gender, age and subscription status.",
      "A Random Forest model in Python predicts which customers are likely to churn.",
      "Predictions feed a “Predicted Churner Profile” page that highlights high-risk segments.",
    ],
    implementation: [
      "Performed end-to-end ETL in SQL Server: schema design, ingestion and cleaning of nulls and inconsistencies.",
      "Built an interactive Power BI dashboard (DAX) tracking total churn, churn rate and breakdowns by gender, age and subscription status.",
      "Trained a Random Forest model in Python to predict likely churners.",
      "Surfaced predictions in a Power BI “Predicted Churner Profile” page to target high-risk segments.",
    ],
    results: [
      { label: "Churn monitoring in one place: totals, rate and breakdowns by gender, age and subscription" },
      { label: "Likely churners flagged by a Random Forest model" },
      { label: "High-risk segments surfaced for proactive retention" },
    ],
    challenges: [
      {
        title: "Closing the loop from model to action",
        body: "A prediction left in a notebook changes nothing. The model's output feeds a dedicated Power BI page, so high-risk segments show up where churn is already being watched.",
      },
      {
        title: "Analysis-ready before anything else",
        body: "The schema was designed and nulls and inconsistencies were cleaned in SQL Server before any dashboard or model touched the data.",
      },
    ],
    links: { repo: GITHUB },
  },
  {
    slug: "bank-loan-performance",
    title: "Bank Loan Performance Analysis",
    tagline:
      "Portfolio-health dashboards with MTD vs PMTD tracking, DAX-driven KPIs and risk segmentation.",
    categories: ["analytics"],
    kind: "personal",
    accent: "blue",
    glyph: "loan",
    overview:
      "A loan-portfolio analytics project that gives stakeholders a clear view of portfolio health, from applications to repayment, across regions, borrower profiles and loan purposes.",
    problem:
      "Stakeholders need a reliable, current view of loan portfolio health, and a way to see which segments carry the most risk.",
    solution:
      "Data extraction, cleaning and transformation in SQL Server and Python, followed by interactive Power BI dashboards with DAX measures for MTD and PMTD performance and segment analysis by region, employment length, purpose and status.",
    contribution: "Built the full pipeline, from data preparation to DAX measures and dashboards.",
    stack: ["SQL Server", "Python", "Power BI", "DAX", "Excel", "Tableau"],
    architecture: {
      caption: "Analytics pipeline",
      stages: [
        { label: "Raw data", nodes: ["Loan application data"] },
        { label: "Preparation", nodes: ["SQL Server", "Python cleaning & transformation"] },
        { label: "Semantic model", nodes: ["DAX measures", "MTD / PMTD logic"] },
        { label: "Dashboards", nodes: ["Power BI", "Tableau", "Excel"] },
        { label: "Insight", nodes: ["Portfolio KPIs", "High-risk segments"] },
      ],
    },
    dataFlow: [
      "Loan data is extracted, cleaned and transformed in SQL Server and Python.",
      "DAX measures calculate portfolio KPIs and month-to-date vs previous-month-to-date comparisons.",
      "Interactive dashboards track applications, funded amount, amount received, average interest rate and debt-to-income ratio.",
      "Segment views by region, employment length, purpose and status surface trends and high-risk pockets.",
    ],
    implementation: [
      "Performed data extraction, cleaning and transformation with SQL Server and Python.",
      "Tracked total loan applications, funded amount, amount received, average interest rate and debt-to-income ratio.",
      "Built interactive Power BI dashboards with DAX measures for MTD and PMTD performance.",
      "Evaluated loans by region, employment length, purpose and status to find trends and high-risk segments.",
    ],
    results: [
      { label: "Portfolio health visible at a glance: applications, funded, received, interest rate, DTI" },
      { label: "MTD vs PMTD performance monitoring" },
      { label: "Trends and high-risk segments by region, employment length, purpose and status" },
    ],
    challenges: [
      {
        title: "Time intelligence in DAX",
        body: "Comparing month-to-date with previous-month-to-date needs careful DAX measures so every KPI is compared like for like.",
      },
      {
        title: "Finding risk, not just totals",
        body: "Segmenting by region, employment length, purpose and status turns portfolio totals into specific trends and high-risk segments.",
      },
    ],
    links: { repo: GITHUB },
  },
  {
    slug: "multilingual-voice-registration",
    title: "Multilingual Voice Registration & Assessment",
    tagline:
      "Voice-first registration and situational assessment in Hindi, English and Hinglish, with explainable results.",
    categories: ["automation", "ai-ml"],
    kind: "client",
    org: BLU,
    client: "Sanatan Swayamvar",
    accent: "blue",
    glyph: "languages",
    overview:
      "AI voice registration and situational assessment workflows for Sanatan Swayamvar, working across three languages: Hindi, English and Hinglish.",
    problem:
      "Registration and assessment had to work by voice in the languages users actually speak, including code-mixed Hinglish, and assessment results had to be explainable.",
    solution:
      "A pipeline of speech-to-text, NLP information extraction and explainable assessment that turns spoken answers into structured registration data and transparent assessments.",
    contribution: `Developed the voice registration and assessment workflows as an AI/ML Engineer at ${BLU}.`,
    stack: ["Speech-to-text", "Sarvam AI", "OpenAI Whisper", "ElevenLabs", "NLP", "Information extraction", "Explainable AI"],
    architecture: {
      caption: "Simplified pipeline",
      stages: [
        { label: "Voice input", nodes: ["Hindi", "English", "Hinglish"] },
        { label: "Understanding", nodes: ["Speech-to-text", "NLP information extraction"] },
        { label: "Workflows", nodes: ["Voice registration", "Situational assessment"] },
        { label: "Output", nodes: ["Structured profile", "Explainable assessment"] },
      ],
    },
    dataFlow: [
      "Users answer by voice in Hindi, English or Hinglish.",
      "Speech-to-text transcribes the audio.",
      "NLP information extraction turns the transcript into structured registration fields.",
      "Situational assessment produces an explainable result.",
    ],
    implementation: [
      "Developed AI voice registration and situational assessment workflows in three languages.",
      "Used speech-to-text, NLP information extraction and explainable assessment.",
    ],
    results: [
      { metric: "3", label: "languages: Hindi, English and Hinglish" },
      { label: "Explainable assessment outcomes" },
    ],
    challenges: [
      {
        title: "Code-mixed speech",
        body: "Hinglish mixes Hindi and English within a single sentence. The workflows support all three language modes, so users can answer naturally.",
      },
      {
        title: "Explainability",
        body: "An assessment that affects people should show its reasoning. The workflow produces explainable assessments instead of opaque scores.",
      },
    ],
    links: {},
  },
  {
    slug: "hr-background-verification",
    title: "AI-Powered HR Background Verification",
    tagline: "Automating employer contact discovery to speed up candidate verification.",
    categories: ["automation"],
    kind: "client",
    org: BLU,
    accent: "blue",
    glyph: "verify",
    overview:
      "An AI-powered system that automates a slow step in background checks: finding the right employer contacts to verify a candidate's history.",
    problem: "Background verification slows down when someone has to find employer contacts by hand.",
    solution:
      "An AI-powered system that automates employer contact discovery and speeds up candidate verification.",
    contribution: `Implemented the system as an AI/ML Engineer at ${BLU}.`,
    stack: ["AI automation", "Contact discovery", "Verification workflow"],
    architecture: {
      caption: "Simplified flow",
      stages: [
        { label: "Input", nodes: ["Candidate employment history"] },
        { label: "AI discovery", nodes: ["Employer contact discovery"] },
        { label: "Outcome", nodes: ["Faster verification"] },
      ],
    },
    dataFlow: [
      "A candidate's employment history enters the system.",
      "AI automatically discovers employer contacts.",
      "Verification moves ahead without the manual search step.",
    ],
    implementation: [
      "Implemented an AI-powered HR background verification system.",
      "Automated employer contact discovery to accelerate candidate verification.",
    ],
    results: [
      { label: "Employer contact discovery automated" },
      { label: "Faster candidate verification" },
    ],
    challenges: [
      {
        title: "Removing the manual search step",
        body: "Working out whom to contact at a past employer is usually manual research. Automating that discovery step speeds up the whole verification process.",
      },
    ],
    links: {},
  },
  {
    slug: "data-quality-pipelines",
    title: "Automated Data Quality Pipelines",
    tagline:
      "Python + SQL pipelines for ingestion, validation and reconciliation that cut reporting errors by 35%.",
    categories: ["automation", "analytics"],
    kind: "client",
    org: BLU,
    accent: "blue",
    glyph: "pipeline",
    overview:
      "Automated Python and SQL pipelines that ingest, validate and reconcile data, with quality controls built in, feeding the reporting that business decisions rely on.",
    problem:
      "Reporting errors creep in when ingestion and reconciliation are manual and data quality isn't checked systematically.",
    solution:
      "Automated Python and SQL pipelines with quality controls built into ingestion, validation and reconciliation.",
    contribution: `Automated the pipelines as an AI/ML Engineer at ${BLU}.`,
    stack: ["Python", "SQL", "Data validation", "Reconciliation"],
    architecture: {
      caption: "Pipeline stages",
      stages: [
        { label: "Sources", nodes: ["Raw source data"] },
        { label: "Ingestion", nodes: ["Python + SQL ingestion"] },
        { label: "Quality", nodes: ["Validation", "Reconciliation", "Quality controls"] },
        { label: "Reporting", nodes: ["Reliable reports"] },
      ],
    },
    dataFlow: [
      "Source data is ingested automatically with Python and SQL.",
      "Validation rules check it as it arrives.",
      "Reconciliation confirms it matches across sources.",
      "Clean, reconciled data feeds reporting.",
    ],
    implementation: [
      "Automated Python and SQL data pipelines for ingestion, validation and reconciliation.",
      "Built quality controls into the pipelines themselves.",
    ],
    results: [{ metric: "35%", label: "fewer reporting errors" }],
    challenges: [
      {
        title: "Catching errors before they reach a report",
        body: "Quality controls sit inside the pipeline, at validation and reconciliation, so problems are caught upstream instead of being found in a dashboard.",
      },
    ],
    links: {},
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
