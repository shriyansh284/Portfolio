/**
 * Regenerates the two resume PDFs in public/resume/ from the text below, using headless
 * Chrome or Edge. Run:  node scripts/build-resumes.mjs
 *
 * If you have your original resume PDFs, just drop them into public/resume/ with the same
 * file names instead. They'll be served as-is.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

// Keep in sync with src/content/profile.ts
const LINKS = {
  linkedin: "https://www.linkedin.com/in/hey-shriyansh-bansal/",
  github: "https://github.com/shriyansh284",
};
const link = (label, url) => (/YOUR_/.test(url) ? label : `<a href="${url}">${label}</a>`);

const header = `
  <h1>SHRIYANSH BANSAL</h1>
  <p class="contact">Gurgaon, India | +91 8218454265 | <a href="mailto:shriyanshbansal98@gmail.com">shriyanshbansal98@gmail.com</a> | ${link("LinkedIn", LINKS.linkedin)} | ${link("GitHub", LINKS.github)}</p>`;

const education = `
  <h2>Education</h2>
  <div class="row"><strong>B.Tech, Computer Science and Engineering</strong><span>Aug 2022 – May 2026</span></div>
  <div class="row"><span>Dr. A. P. J. Abdul Kalam Technical University, Lucknow</span><span>CGPA: 8.1</span></div>`;

const leadership = `
  <h2>Leadership &amp; Extracurricular</h2>
  <ul>
    <li><strong>Placement Cell President:</strong> led a 50-member team, managed a 4K+ student database, ran campus drives for 400+ students and onboarded recruiters.</li>
    <li><strong>Events &amp; Certification:</strong> organized a Sports Fest (10K+ audience) and Techno-Cultural Fest (25K+ crowd); NPTEL Data Analytics with Python (2025).</li>
  </ul>`;

const job = `
  <div class="row"><strong>Blu Parrot Ventures Private Limited</strong><span>Jan 2026 – Present</span></div>
  <div class="row"><em>AI/ML Engineer</em><span>Gurugram, India</span></div>`;

const aiml = `
  ${header}
  <h2>Professional Summary</h2>
  <p>AI/ML Engineer skilled in LLMs, Generative AI, NLP and data analytics, delivering business impact: 40% faster drafting, 50% less manual calling effort, 35% fewer reporting errors.</p>
  <h2>Experience</h2>
  ${job}
  <ul>
    <li>Developed an LLM-based Sales Pitch Generator for Bajaj Capital, streamlining personalized wealth advisory communication and reducing email drafting time by 40%.</li>
    <li>Engineered AI voice calling agents for automated inbound and outbound communication, reducing manual calling effort by 50% using conversational AI workflows.</li>
    <li>Built multimodal house rent prediction models using XGBoost, CNN and NLP on property images, descriptions and tabular features across 50K+ records, achieving 85% model performance.</li>
    <li>Automated Python and SQL data pipelines for ingestion, validation and reconciliation, adding quality controls that reduced reporting errors by 35%.</li>
    <li>Implemented an AI-powered HR Background Verification System to automate employer contact discovery and accelerate candidate verification.</li>
    <li>Developed AI voice registration and situational assessment workflows for Sanatan Swayamvar in 3 languages (Hindi, English, Hinglish) using speech-to-text, NLP information extraction and explainable assessment.</li>
    <li>Delivered Power BI dashboards, executive presentations, EDA and data quality analysis supporting operational reporting, ESG metrics, compliance monitoring and business decisions.</li>
  </ul>
  <h2>Projects</h2>
  <div class="row"><strong>Cold Chain Logistics AI Copilot</strong><span class="stack">Python, LangGraph, LangChain, RAG, Pinecone, SQL</span></div>
  <ul>
    <li>Developed an autonomous AI copilot using LangGraph to replace static dashboard analysis, orchestrating multi-step reasoning over real-time supply chain telemetry, compliance documents and external environmental data.</li>
    <li>Implemented a RAG pipeline using Pinecone to ingest company SOPs and answer compliance queries in natural language.</li>
    <li>Engineered a secure data layer with strict database roles and permissions for the AI agent and an immutable SQL audit log for transparent, traceable decisions.</li>
    <li>Built a Streamlit interface and automated CI/CD deployment to AWS EC2 using Docker and GitHub Actions.</li>
  </ul>
  <div class="row"><strong>Sales AI – Retail Sales Forecasting &amp; GenAI Platform</strong><span class="stack">Python, Databricks, Azure OpenAI, FastAPI, React, Azure DevOps</span></div>
  <ul>
    <li>Developed an end-to-end hybrid Machine Learning and Generative AI platform to automate retail demand forecasting and business intelligence.</li>
    <li>Implemented time-series pipelines producing 30-day product-level sales forecasts, with EDA and automated ETL on Databricks.</li>
    <li>Integrated Azure OpenAI for natural-language queries on forecasts, demand trends, risks and opportunities.</li>
    <li>Built FastAPI microservices and React dashboards, deployed with CI/CD on Azure Container Apps and Azure DevOps.</li>
  </ul>
  <h2>Technical Skills</h2>
  <ul class="skills">
    <li><strong>Programming &amp; Querying:</strong> Python, SQL, MS Excel</li>
    <li><strong>AI &amp; Machine Learning:</strong> Machine Learning, Deep Learning, NLP, Computer Vision (CNN), Generative AI, LLMs, Agentic AI, RAG, BERT, Transformers</li>
    <li><strong>Frameworks &amp; Libraries:</strong> Pandas, NumPy, Scikit-learn, PyTorch, LangChain, LangGraph</li>
    <li><strong>Tools &amp; Platforms:</strong> Power BI, FastAPI, AWS, Docker, Pinecone, PostgreSQL, MongoDB</li>
    <li><strong>Data Science &amp; Analytics:</strong> EDA, Predictive Modeling, Statistical Analysis, Feature Engineering, Data Cleaning, KPI Tracking</li>
    <li><strong>Professional:</strong> Analytical Thinking, Problem-Solving, Requirement Gathering, Decision Support</li>
    <li><strong>Relevant Coursework:</strong> Machine Learning, Data Structures, Database Management Systems, Natural Language Processing</li>
  </ul>
  ${education}
  ${leadership}`;

const analyst = `
  ${header}
  <h2>Professional Summary</h2>
  <p>Data Analyst with a machine learning background, skilled in Python, SQL, Power BI and Excel, with experience in data cleaning, exploratory data analysis, dashboard development and business intelligence. Turns complex datasets into actionable insights through KPI tracking, predictive modeling and data-driven reporting.</p>
  <h2>Experience</h2>
  ${job}
  <ul>
    <li>Reduced reporting errors by 35% by automating Python and SQL data pipelines for ingestion, validation and reconciliation with built-in quality controls.</li>
    <li>Supported ESG, compliance and operational decisions by delivering Power BI dashboards, KPI reporting, EDA, data quality analysis and executive presentations.</li>
    <li>Achieved 85% model performance on 50K+ records by building multimodal house rent prediction models (XGBoost, CNN, NLP) that combine property images, descriptions and tabular features.</li>
    <li>Cut email drafting time by 40% and manual calling effort by 50% by building an LLM-based sales pitch generator and AI voice agents for Bajaj Capital and automated calling.</li>
  </ul>
  <h2>Projects</h2>
  <div class="row"><strong>End-to-End Customer Churn Analysis &amp; Prediction</strong><span class="stack">SQL Server, Power BI (DAX), Python, Random Forest</span></div>
  <ul>
    <li>Prepared analysis-ready data by performing end-to-end ETL in SQL Server: schema design, ingestion and cleaning of nulls and inconsistencies.</li>
    <li>Centralized churn monitoring by building an interactive Power BI dashboard (DAX) tracking total churn, churn rate and breakdowns by gender, age and subscription status.</li>
    <li>Enabled proactive retention by training a Random Forest model in Python to predict likely churners and surfacing results in a Power BI "Predicted Churner Profile" page to target high-risk segments.</li>
  </ul>
  <div class="row"><strong>Bank Loan Performance Analysis &amp; Dashboard</strong><span class="stack">SQL Server, Power BI (DAX), Python, Excel, Tableau</span></div>
  <ul>
    <li>Gave stakeholders visibility into portfolio health by tracking total loan applications, funded amount, amount received, average interest rate and debt-to-income ratio.</li>
    <li>Prepared loan data for reporting by performing extraction, cleaning and transformation with SQL Server and Python.</li>
    <li>Monitored MTD and PMTD performance by building interactive Power BI dashboards with DAX measures.</li>
    <li>Identified portfolio trends and high-risk segments by evaluating loans by region, employment length, purpose and status.</li>
  </ul>
  <h2>Technical Skills</h2>
  <ul class="skills">
    <li><strong>Programming &amp; Querying:</strong> Python, SQL, MS Excel</li>
    <li><strong>Data Analysis:</strong> Exploratory Data Analysis (EDA), Data Cleaning, Data Preprocessing, ETL, Statistical Analysis, Predictive Modeling, Churn Analysis, Trend Analysis, KPI Tracking</li>
    <li><strong>Data Visualization:</strong> Power BI (DAX), Tableau, Matplotlib, Seaborn, Dashboard Development, Business Intelligence Reporting</li>
    <li><strong>Libraries &amp; Tools:</strong> Pandas, NumPy, Scikit-learn, SQL Server (SSMS), Jupyter Notebook</li>
    <li><strong>Soft Skills:</strong> Analytical Thinking, Problem-Solving, Critical Thinking, Requirement Gathering, Decision Support</li>
    <li><strong>Relevant Coursework:</strong> Database Management Systems, Machine Learning, Data Structures &amp; Algorithms</li>
  </ul>
  ${education}
  ${leadership}`;

const page = (title, body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title>
<style>
  @page { size: A4; margin: 9mm 12mm; }
  * { box-sizing: border-box; }
  body { font-family: "Segoe UI", Calibri, Arial, sans-serif; font-size: 9.1pt; line-height: 1.3; color: #111; margin: 0; }
  h1 { font-size: 18pt; letter-spacing: 0.06em; text-align: center; margin: 0 0 2pt; }
  .contact { text-align: center; margin: 0 0 6pt; color: #333; }
  a { color: #1a4fb3; text-decoration: none; }
  h2 { font-size: 10.5pt; text-transform: uppercase; letter-spacing: 0.08em; border-bottom: 1px solid #222; padding-bottom: 1.5pt; margin: 7pt 0 3pt; }
  p { margin: 0 0 3pt; }
  .row { display: flex; justify-content: space-between; gap: 12pt; }
  .stack { color: #444; font-style: italic; text-align: right; }
  ul { margin: 1.5pt 0 4pt; padding-left: 13pt; }
  li { margin-bottom: 1pt; }
  ul.skills { list-style: none; padding-left: 0; }
</style></head><body>${body}</body></html>`;

const browsers = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
];
const browser = browsers.find((b) => existsSync(b));
if (!browser) {
  console.error("No Chrome/Edge found. Install one, or drop your own PDFs into public/resume/.");
  process.exit(1);
}

const outDir = resolve("public/resume");
mkdirSync(outDir, { recursive: true });
const tmp = join(tmpdir(), `sb-resume-${Date.now()}`);
mkdirSync(tmp, { recursive: true });

for (const [file, title, body] of [
  ["Shriyansh-Bansal-AI-ML-Engineer-Resume.pdf", "Shriyansh Bansal – AI/ML Engineer", aiml],
  ["Shriyansh-Bansal-Data-Analyst-Resume.pdf", "Shriyansh Bansal – Data Analyst", analyst],
]) {
  const html = join(tmp, file.replace(".pdf", ".html"));
  writeFileSync(html, page(title, body), "utf8");
  const out = join(outDir, file);
  execFileSync(browser, [
    "--headless=new",
    "--disable-gpu",
    "--no-pdf-header-footer",
    `--user-data-dir=${join(tmp, "profile")}`,
    `--print-to-pdf=${out}`,
    pathToFileURL(html).href,
  ]);
  console.log("wrote", out);
}
