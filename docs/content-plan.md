# Content Plan — Shriyansh Bansal Portfolio

Source of truth: two résumés (AI/ML Engineer version and Data Analyst version), merged.
Every fact on the site traces back to one of them. Anything not in the résumés is either
left out or marked as a placeholder in `src/content/profile.ts`.

## 1. Identity

| Field | Value | Source |
|---|---|---|
| Name | Shriyansh Bansal | both |
| Current role | AI/ML Engineer, Blu Parrot Ventures Private Limited (Jan 2026 – Present, Gurugram) | both |
| Location | Gurgaon / Gurugram, India | both |
| Email | shriyanshbansal98@gmail.com | both |
| Phone | Kept off the website on purpose (spam); still in the résumé PDFs | both |
| LinkedIn / GitHub | **PLACEHOLDER**: the résumés show the labels but not the URLs | — |

## 2. Positioning

**An AI/ML engineer who thinks like an analyst.** He builds LLM apps, voice agents and
multimodal models, and he also builds the SQL pipelines, data-quality checks and Power BI
reporting that make those systems trustworthy and useful to decision-makers.

Tagline: *"I don't just analyze data. I build intelligence from it."*

## 3. Verified headline metrics (hero + experience)

| Metric | Context |
|---|---|
| 40% less email drafting time | LLM Sales Pitch Generator for Bajaj Capital |
| 50% less manual calling effort | AI voice calling agents (inbound + outbound) |
| 35% fewer reporting errors | Automated Python/SQL pipelines with quality controls |
| 85% model performance on 50K+ records | Multimodal house rent prediction (XGBoost + CNN + NLP) |
| 3 languages | Voice registration workflows (Hindi, English, Hinglish) |

"85% model performance" is kept word for word because the résumé doesn't name the metric
(accuracy, R² and so on). Don't relabel it.

## 4. Projects → categories

| Project | Type | Categories |
|---|---|---|
| Cold Chain Logistics AI Copilot | Personal | GenAI & LLM, Automation |
| Sales AI: Retail Forecasting & GenAI Platform | Personal | GenAI & LLM, AI & ML |
| LLM Sales Pitch Generator (Bajaj Capital) | Client work | GenAI & LLM |
| Multimodal House Rent Prediction | Client work | AI & ML |
| AI Voice Calling Agents | Client work | Automation, GenAI & LLM |
| Multilingual Voice Registration & Assessment (Sanatan Swayamvar) | Client work | Automation, AI & ML |
| AI-Powered HR Background Verification | Client work | Automation |
| Automated Data Quality Pipelines | Client work | Automation, Analytics & BI |
| Customer Churn Analysis & Prediction | Personal | Analytics & BI, AI & ML |
| Bank Loan Performance Analysis | Personal | Analytics & BI |

Client work has no repo link (proprietary). Personal projects link to the GitHub profile
until per-repo URLs are added.

Case-study sections that the résumés don't support (for example personal "learnings")
are not invented. The "Challenges & decisions" sections only describe design choices
the résumés document (least-privilege DB roles, audit log, RAG grounding, and so on).

## 5. Skills (merged, evidence-mapped)

- **Languages & Querying**: Python, SQL, MS Excel
- **Machine Learning**: ML, Deep Learning, Predictive Modeling, XGBoost, Random Forest,
  Time-Series Forecasting, Computer Vision (CNN), NLP, BERT & Transformers, Scikit-learn, PyTorch
- **Generative & Agentic AI**: LLMs, Generative AI, Agentic AI, RAG, LangChain, LangGraph,
  Azure OpenAI, Pinecone, Voice AI & Speech-to-Text
- **Data Analytics**: EDA, Data Cleaning & Preprocessing, ETL, Statistical Analysis,
  Feature Engineering, KPI Tracking, Trend Analysis, Churn Analysis, Pandas, NumPy
- **Visualization & BI**: Power BI (DAX), Tableau, Matplotlib, Seaborn, Dashboard Development, BI Reporting
- **Engineering & Cloud**: FastAPI, Streamlit, React, Docker, GitHub Actions, AWS EC2, Azure
  (Container Apps, DevOps), Databricks, PostgreSQL, MongoDB, SQL Server (SSMS), Jupyter

Not shown because the résumés don't list them: TensorFlow, MySQL, JavaScript, Git.
No proficiency percentages. Each skill shows **where it was applied** instead.

## 6. Education, certification, leadership

- B.Tech, Computer Science & Engineering, Dr. A. P. J. Abdul Kalam Technical University,
  Lucknow, Aug 2022 – May 2026, CGPA 8.1
- Coursework: Machine Learning, NLP, Database Management Systems, Data Structures & Algorithms
- NPTEL: Data Analytics with Python (2025)
- Placement Cell President: led a 50-member team, managed a 4K+ student database,
  ran campus drives for 400+ students, onboarded recruiters
- Organized a Sports Fest (10K+ audience) and a Techno-Cultural Fest (25K+ crowd)

## 7. Section map

1. Loader: SB monogram, short, once per session
2. Hero: headline, rotating roles, intro, CTAs, interactive 3D neural globe, verified metrics strip
3. About: scroll-lit manifesto, story, animated profile card, working principles
4. Skills: interactive constellation, with evidence instead of percentages
5. Projects: filterable case-study cards, each opening a full case study (modal + standalone page)
6. AI Lab: a **real** in-browser neural net that trains live, plus a labeled agentic-RAG
   simulation and a labeled multimodal-fusion diagram
7. Analytics: dashboards on **clearly labeled sample data** that mirror the KPI structure
   of the churn and bank-loan projects
8. Experience: animated timeline
9. Education & leadership
10. Contact: email, links, form (mailto fallback; optional form endpoint via env)

## 8. Visual direction

- Dark, cinematic: `#080B12` base, `#101522` surfaces, electric blue `#4C8DFF`,
  violet `#9B7BFF`, cyan `#3DD9EB`; soft white `#E8ECF4`, muted `#8B93A7`
- Type: Geist (UI), Geist Mono (technical labels), Instrument Serif italic (editorial accents)
- Motion: expo-out easing, 0.6–1.0s reveals, small staggers, springs for magnetic and tilt
  effects. Everything respects `prefers-reduced-motion`, and mobile gets lighter effects.
