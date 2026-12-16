# Phase 2 — Skills Matrix (IT, Management, Economics)

Every skill below is shared across fields (`skills` catalog) and mapped to target jobs (`job_skills`) with:
- **Required Level (`1–5`):** `1` Awareness · `2` Guided Junior · `3` Internship-Ready · `4` Autonomous Junior · `5` Strong Pro
- **Weight (`1–10`):** Importance inside the deterministic Readiness % formula.

---

## 1. Fields & Target Jobs (15 Launch Roles)

| Field | Job Slug | Role (EN / FR) | Salary Band (TND/mo) | Demand | Work Mode | Backup Roles |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| **IT** | `frontend-developer` | Frontend Developer / Développeur Frontend | 1,200 – 2,200 | 88 | Hybrid | `qa-engineer`, `it-business-analyst` |
| **IT** | `fullstack-js-developer` | Fullstack JS Developer / Développeur Fullstack JS | 1,500 – 2,800 | 92 | Hybrid | `frontend-developer`, `qa-engineer` |
| **IT** | `data-bi-analyst` | Data & BI Analyst / Analyste Data & BI | 1,300 – 2,400 | 85 | Hybrid | `it-business-analyst`, `market-research-analyst` |
| **IT** | `qa-engineer` | QA & Test Engineer / Ingénieur QA & Tests | 1,100 – 2,000 | 79 | Remote | `frontend-developer`, `it-business-analyst` |
| **IT** | `it-business-analyst` | IT Business Analyst / Business Analyst IT | 1,300 – 2,300 | 84 | Hybrid | `project-coordinator`, `erp-consultant` |
| **Management** | `project-coordinator` | Junior Project Coordinator / Chargé de Projet Junior | 1,000 – 1,800 | 80 | Hybrid | `operations-analyst`, `it-business-analyst` |
| **Management** | `digital-marketing-specialist` | Digital Marketing Specialist / Chargé Marketing Digital | 900 – 1,700 | 82 | Hybrid | `market-research-analyst`, `project-coordinator` |
| **Management** | `hr-talent-coordinator` | HR & Talent Coordinator / Chargé RH & Recrutement | 950 – 1,650 | 74 | Onsite | `project-coordinator` |
| **Management** | `operations-analyst` | Operations & Supply Analyst / Analyste Opérations | 1,100 – 1,900 | 76 | Onsite | `project-coordinator`, `erp-consultant` |
| **Management** | `erp-consultant` | ERP / Odoo Functional Consultant / Consultant ERP | 1,400 – 2,500 | 87 | Hybrid | `it-business-analyst`, `operations-analyst` |
| **Economics** | `financial-credit-analyst` | Junior Financial Analyst / Analyste Financier Junior | 1,200 – 2,200 | 81 | Onsite | `risk-compliance-analyst`, `pricing-analyst` |
| **Economics** | `market-research-analyst` | Market & Economic Analyst / Chargé d'Études Économiques | 1,050 – 1,850 | 75 | Hybrid | `data-bi-analyst`, `digital-marketing-specialist` |
| **Economics** | `pricing-analyst` | Pricing & Revenue Analyst / Analyste Pricing & Revenus | 1,250 – 2,150 | 77 | Hybrid | `financial-credit-analyst`, `data-bi-analyst` |
| **Economics** | `risk-compliance-analyst` | Risk & Compliance Analyst / Analyste Risques & Conformité | 1,200 – 2,100 | 78 | Onsite | `financial-credit-analyst` |
| **Economics** | `strategy-consulting-analyst` | Junior Strategy Analyst / Analyste Stratégie Junior | 1,300 – 2,400 | 80 | Hybrid | `it-business-analyst`, `market-research-analyst` |

---

## 2. Core Skills Catalog (24 Shared & Specialized Skills)

| Category | Skill Slug | Skill Name | Practical Assessment Format |
| :--- | :--- | :--- | :--- |
| **Technical** | `html-css-js` | HTML, CSS & Modern JavaScript | Fix broken DOM/async snippet (`code_debug`) |
| **Technical** | `react-ts` | React & TypeScript | Debug state/props typing bug (`code_debug`) |
| **Technical** | `nextjs-backend` | Node / Next.js APIs & Databases | Trace API auth/validation bug (`code_debug`) |
| **Technical** | `sql-data` | SQL & Relational Modeling | Write/fix aggregation query (`code_debug`) |
| **Technical** | `python-data` | Python for Data Analysis | Fix Pandas filtering/null bug (`code_debug`) |
| **Technical** | `qa-testing` | QA Testing & Bug Reporting | Write edge-case test suite & bug report (`case_study`) |
| **Technical** | `micro-macro-econ` | Micro & Macroeconomic Reasoning | Interpret inflation/elasticity shift (`case_study`) |
| **Technical** | `econometrics` | Statistics & Econometrics | Interpret regression/p-value table (`case_study`) |
| **Technical** | `financial-analysis` | Financial Statement & Ratio Analysis | Spot liquidity/margin issue (`spreadsheet`) |
| **Tool** | `git-workflow` | Git, PRs & Collaboration Workflow | Resolve branching/merge scenario (`case_study`) |
| **Tool** | `ai-assisted-dev` | AI-Assisted Workflows & Prompting | Critique flawed AI output (`short_answer`) |
| **Tool** | `excel-modeling` | Excel / Google Sheets Modeling | Fix broken lookup/margin formula (`spreadsheet`) |
| **Tool** | `power-bi` | Power BI & KPI Dashboards | Choose right metric/chart for KPI (`case_study`) |
| **Tool** | `erp-odoo` | ERP & Business Process Mapping (Odoo) | Map order-to-cash workflow gap (`case_study`) |
| **Tool** | `digital-marketing` | Acquisition, SEO & Campaign Analytics | Diagnose falling ROAS/CTR funnel (`case_study`) |
| **Soft / Core** | `problem-solving` | Structured Problem Solving | Root-cause breakdown under constraints (`case_study`) |
| **Soft / Core** | `project-management` | Project Planning & Agile Delivery | Prioritize backlog under deadline cut (`case_study`) |
| **Soft / Core** | `kpi-analytics` | Business KPIs & Decision Framing | Pick 3 actionable KPIs for SME (`short_answer`) |
| **Soft / Core** | `market-research` | Market Research & Competitive Analysis | Synthesize survey + market sizing (`case_study`) |
| **Soft / Core** | `business-strategy` | Business Model & Pricing Strategy | Evaluate B2B vs B2C pricing trade-off (`case_study`) |
| **Soft / Core** | `hr-recruitment` | Talent Screening & People Ops | Structure interview scorecard (`case_study`) |
| **Soft / Core** | `communication-present` | Stakeholder Communication | Handle scope-creep / delay update (`short_answer`) |
| **Language** | `fr-comm` | Professional French (B2+) | Rewrite/answer client email in French (`language`) |
| **Language** | `en-comm` | Professional English (B2+) | Explain technical/business summary in EN (`language`) |

---

## 3. Sample Job-to-Skill Mapping (Level / Weight)
- **Frontend Developer:** `html-css-js` (4/10), `react-ts` (4/10), `git-workflow` (3/7), `ai-assisted-dev` (3/6), `qa-testing` (2/5), `problem-solving` (3/7), `fr-comm` (3/6), `en-comm` (3/7)
- **IT Business Analyst:** `sql-data` (3/8), `excel-modeling` (4/8), `power-bi` (3/7), `project-management` (3/8), `erp-odoo` (3/7), `problem-solving` (4/8), `communication-present` (4/8), `fr-comm` (4/8), `en-comm` (3/6)
- **Junior Financial Analyst:** `financial-analysis` (4/10), `excel-modeling` (4/10), `micro-macro-econ` (3/7), `econometrics` (3/6), `power-bi` (2/5), `problem-solving` (3/7), `fr-comm` (4/8), `en-comm` (3/6)
- **Junior Project Coordinator:** `project-management` (4/10), `excel-modeling` (3/7), `kpi-analytics` (3/7), `communication-present` (4/9), `problem-solving` (3/8), `ai-assisted-dev` (2/5), `fr-comm` (4/8), `en-comm` (3/6)
