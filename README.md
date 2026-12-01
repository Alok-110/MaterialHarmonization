# CPSE Material Harmonization Portal
### AI-Driven Standardization and Harmonization of Material Codes Across Central Public Sector Enterprises (CPSEs)

![CPSE Material Harmonization](https://img.shields.io/badge/Enterprise-Govt%20of%20India%20PSU-0b2046?style=for-the-badge)
![Django](https://img.shields.io/badge/Django-5.0+-092e20?style=for-the-badge&logo=django)
![React](https://img.shields.io/badge/React-19-61dafb?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178c6?style=for-the-badge&logo=typescript)
![TailwindCSS](https://img.shields.io/badge/Tailwind-CSS-38bdf8?style=for-the-badge&logo=tailwindcss)

---

## 1. Executive Summary & Problem Solved

Different Central Public Sector Enterprises (such as **BHEL**, **ONGC**, **IOCL**, **NTPC**, **SAIL**, **GAIL**) historically maintain disjointed material catalogs, nomenclature conventions, and coding schemas.
For instance, the identical physical item may be coded as:
* **CPSE A (BHEL):** `MAT-101` — *Stainless Steel Hex Bolt M10*
* **CPSE B (ONGC):** `50021` — *SS Bolt, 10mm Hex Head*
* **CPSE C (IOCL):** `BOLT-09` — *Stainless Steel Fastener M10*

The **CPSE Material Harmonization Portal** unifies these heterogeneous repositories into a canonical **Standardized Material Master** (`STD-FST-00001`) via a **hybrid AI matching engine** combining text normalization, semantic TF-IDF embeddings, and technical attribute compatibility (dimensions, standards, grades, units).

Original CPSE item codes and descriptions are **never overwritten**, maintaining full source traceability while establishing unified procurement and interoperability.

---

## 2. System Architecture

```
                                 ┌─────────────────────────────────────────────────────┐
                                 │       React + TypeScript + Tailwind CSS Frontend    │
                                 │   (Executive Dashboard, Matching UI, Review Queue)  │
                                 └──────────────────────────┬──────────────────────────┘
                                                            │ REST / JSON (JWT Auth)
                                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                   Django REST Framework Backend Core                                   │
├──────────────────┬──────────────────┬──────────────────┬──────────────────┬────────────────────────────┤
│  accounts App    │ organizations    │  materials App   │   matching App   │    harmonization App       │
│  - RBAC Security │  - CPSE Registry │  - Master Store  │  - Hybrid Engine │    - Standard Master       │
│  - JWT Bearer    │  - Org Isolation │  - Excel/CSV ETL │  - Semantic TFIDF│    - Cross-CPSE Mappings   │
│  - Auth Ledger   │  - PSU Profiling │  - Dynamic Specs │  - Fuzzy & Grade │    - Reversible Mappings   │
└──────────────────┴──────────────────┴──────────────────┴──────────────────┴────────────────────────────┘
                                                            │
                                                            ▼
                                   ┌───────────────────────────────────────────────────┐
                                   │  Relational Database (SQLite / PostgreSQL Switch) │
                                   │   - Transactional Integrity & Immutable Audit Logs│
                                   └───────────────────────────────────────────────────┘
```

### Hybrid AI Matching Strategy:
1. **Text Normalization & Abbreviation Expansion:** Expands engineering acronyms (`SS` -> `stainless steel`, `M10` -> `10mm`, `CS` -> `carbon steel`, `WCB`, `Sch 40`, `NB`, `API 600`).
2. **Technical Attribute Extraction:** Regular-expression regex parsers extract dimension metrics (diameters, lengths, threads) and material standards (ASTM, IS, DIN, AISI).
3. **Fuzzy String Similarity:** RapidFuzz token-sort and token-set algorithms evaluate character-level correspondence.
4. **Semantic Embedding Similarity:** TF-IDF n-gram vectorization with cosine similarity evaluates contextual proximity.
5. **Specification Compatibility Check:** Compares category, UOM, material grade, dimensions, and manufacturer. Critical mismatches automatically downgrade confidence tiers.
6. **Explainability & Governance:** Outputs human-readable rationales highlighting exact matching features and conflicting attributes.

---

## 3. Technology Stack

* **Backend:** Python 3.14+, Django 6.1+, Django REST Framework, SimpleJWT, Pandas, OpenPyXL, Scikit-learn, RapidFuzz.
* **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Lucide React, Recharts.
* **Database:** SQLite (default local) or PostgreSQL (configured via `.env`).
* **Authentication:** Role-Based Access Control (RBAC): `admin`, `cpse_manager`, `reviewer`, `viewer`.

---

## 4. Quick Start & Execution Instructions

### Prerequisites
* Python 3.10+ installed
* Node.js v18+ and npm installed

### Step 1: Start Backend (Django API)
Open a terminal in the project directory:
```bash
# Activate existing virtual environment
.\venv\Scripts\Activate.ps1    # On Windows PowerShell
# source venv/bin/activate     # On Linux / macOS

# (Optional) Seed demo CPSE records, users, and initial AI matches
python manage.py seed_data

# Run development server on port 8000
python manage.py runserver 127.0.0.1:8000
```
Backend API will be live at: **`http://127.0.0.1:8000/`**
Django Admin panel: **`http://127.0.0.1:8000/admin/`**

### Step 2: Start Frontend (Vite Dev Server)
Open a second terminal in the project directory:
```bash
cd frontend
npm run dev
```
Frontend web application will be live at: **`http://localhost:5173/`**

---

## 5. Demo Accounts & Credentials

All demo accounts share the password: **`Admin@1234`**

| Role | Username | Password | Access Level & Scope |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin` | `Admin@1234` | Full root access across all CPSEs, user approvals, audit log ledger |
| **Senior Reviewer** | `reviewer` | `Admin@1234` | Authority to approve, reject, promote, and reverse standard mappings |
| **CPSE Manager (BHEL)** | `bhel_mgr` | `Admin@1234` | Manages BHEL inventory, uploads spreadsheets, reviews BHEL items |
| **CPSE Manager (ONGC)** | `ongc_mgr` | `Admin@1234` | Manages ONGC inventory, uploads spreadsheets, reviews ONGC items |
| **Government Auditor** | `viewer` | `Admin@1234` | Read-only inspection of standardized master and compliance metrics |

> **Tip:** The Login Page includes 1-click demo account switcher buttons for rapid testing of different role permissions.

---

## 6. Implemented Core Modules

### 1. Executive Analytics Dashboard
* Live KPIs: Total CPSEs Onboarded, Total Imported Records, Standardized Master count, Potential Duplicates, Pending Reviews.
* Harmonization velocity progress bar showing real percentage of CPSE inventory unified.
* Enterprise-wise breakdown bar charts and Category distribution charts (backed by real database queries).
* Downloadable CSV reports: Harmonized Master Catalog & Mapping Audit Report.

### 2. CPSE Material Master Catalog
* Real-time search by code, description, grade, size, or manufacturer.
* Multi-select filters for CPSE Enterprise and Category.
* Detail inspection modal displaying category-specific JSON technical specifications.
* Add Material modal with client & server-side validation and duplicate code detection.

### 3. Excel & CSV Batch Ingestion Workflow
* 3-step ingestion wizard:
  1. Target CPSE selection & file upload dropzone (.csv, .xlsx, .xls).
  2. Automated column mapping with preview of the first 20 records.
  3. Validation engine checking required fields and isolating duplicate material codes within the organization.
* Ingestion history log with row-level error breakdown.

### 4. AI Matching Engine & Side-by-Side Comparison
* On-demand matching run launcher with tunable similarity weights and confidence threshold.
* Deduplicated candidate pairs with confidence tiers (**High**, **Medium**, **Low**, **Incompatible**).
* Deep side-by-side comparison modal displaying CPSE A vs CPSE B attributes, score breakdown, matching features, and potential conflict alerts.
* Instant action: **Promote to Standard Material** or record reviewer decisions.

### 5. Standardized Material Master & Lineage
* Central canonical records (`STD-FST-00001`, `STD-VAL-00001`, etc.).
* Inspect Lineage view displaying all CPSE source codes harmonized under that standard.
* **Reversible mappings:** Authorized reviewers can unmap/reverse any link with mandatory audit justification.
* Version tracking preserving immutable history.

### 6. Review & Approvals Governance Queue
* Dedicated queue for pending AI recommendations and standard mapping proposals.
* Three distinct governance actions: **Approve Equivalence**, **Reject Equivalence**, **Request Correction**.
* Mandatory reviewer notes recorded in the permanent audit trail.

### 7. CPSE Enterprises Directory & Audit Ledger
* Directory of onboarded Public Sector Enterprises with contact metadata and inventory metrics.
* Immutable audit trail logging user, timestamp, IP address, and old vs. new values for all actions.

---

## 7. Sample Data Manifests

Ready-to-use spreadsheet manifests are located in the [`sample_data/`](sample_data/) directory:
* [`sample_data/bhel_electrical_manifest.csv`](sample_data/bhel_electrical_manifest.csv) — BHEL Electrical cables, fasteners, valves.
* [`sample_data/ongc_piping_valves.csv`](sample_data/ongc_piping_valves.csv) — ONGC Piping, valves, flanges, gaskets.

---

## 8. Automated Testing Suite

To execute the test suite:
```bash
python manage.py test
```
**Test coverage includes:**
* JWT Authentication & Token rotation
* Role-based permissions (Admin vs Reviewer vs Manager vs Viewer)
* Material model CRUD & duplicate material code prevention within CPSEs
* AI Matching Engine logic: text normalization, dimensional canonicalization, and canonical prompt example validation (`MAT-101` vs `50021`)
* Transactional mapping creation, review approval, and reversal audit trail
