# Software Requirements Specification (SRS)
## AI-Driven Standardization and Harmonization of Material Codes Across Central Public Sector Enterprises (CPSEs)

---

**Course Code:** INT 253  
**Course Name:** WEB DEVELOPMENT IN PYTHON USING DJANGO  
**Student Name:** Alok Dash  
**Registration Number:** 12321734  
**Prepared for:** Continuous Assessment 3 (CA-3)  
**Academic Session:** Spring 2025  
**Submission Date:** 29-Mar-2025  

---

## Table of Contents

- [Revision History](#revision-history)
- [1. Introduction](#1-introduction)
  - [1.1 Purpose](#11-purpose)
  - [1.2 Scope](#12-scope)
  - [1.3 Definitions, Acronyms, and Abbreviations](#13-definitions-acronyms-and-abbreviations)
  - [1.4 References](#14-references)
  - [1.5 Overview](#15-overview)
- [2. General Description](#2-general-description)
  - [2.1 Product Perspective](#21-product-perspective)
  - [2.2 Product Functions](#22-product-functions)
  - [2.3 User Characteristics](#23-user-characteristics)
  - [2.4 General Constraints](#24-general-constraints)
  - [2.5 Assumptions and Dependencies](#25-assumptions-and-dependencies)
- [3. Specific Requirements](#3-specific-requirements)
  - [3.1 External Interface Requirements](#31-external-interface-requirements)
    - [3.1.1 User Interfaces](#311-user-interfaces)
    - [3.1.2 Hardware Interfaces](#312-hardware-interfaces)
    - [3.1.3 Software Interfaces](#313-software-interfaces)
    - [3.1.4 Communications Interfaces](#314-communications-interfaces)
  - [3.2 Functional Requirements](#32-functional-requirements)
    - [3.2.1 User Authentication and Role-Based Access Control (RBAC)](#321-user-authentication-and-role-based-access-control-rbac)
    - [3.2.2 CPSE Organization Management & Multi-Tenancy Scope](#322-cpse-organization-management--multi-tenancy-scope)
    - [3.2.3 CPSE Material Master Inventory Management](#323-cpse-material-master-inventory-management)
    - [3.2.4 Batch Ingestion (Excel/CSV) & Automated Column Mapping](#324-batch-ingestion-excelcsv--automated-column-mapping)
    - [3.2.5 Hybrid AI Material Matching & Equivalence Engine](#325-hybrid-ai-material-matching--equivalence-engine)
    - [3.2.6 Side-by-Side Equivalence Verification & Explainable AI](#326-side-by-side-equivalence-verification--explainable-ai)
    - [3.2.7 Central Standardized Material Master & Lineage Mapping](#327-central-standardized-material-master--lineage-mapping)
    - [3.2.8 Governance Review Queue & Reversible Mapping Workflow](#328-governance-review-queue--reversible-mapping-workflow)
    - [3.2.9 Executive Analytics, KPIs & Catalog Export](#329-executive-analytics-kpis--catalog-export)
    - [3.2.10 Immutable Compliance Audit Logging Ledger](#3210-immutable-compliance-audit-logging-ledger)
  - [3.3 Non-Functional Requirements](#33-non-functional-requirements)
    - [3.3.1 Performance](#331-performance)
    - [3.3.2 Reliability](#332-reliability)
    - [3.3.3 Availability](#333-availability)
    - [3.3.4 Security](#334-security)
    - [3.3.5 Maintainability](#335-maintainability)
    - [3.3.6 Portability](#336-portability)
  - [3.4 Design Constraints](#34-design-constraints)
  - [3.5 Other Requirements](#35-other-requirements)
- [4. Analysis Models](#4-analysis-models)
  - [4.1 Data Flow Diagrams (DFD)](#41-data-flow-diagrams-dfd)
    - [4.1.1 DFD Level 0 (Context Level Diagram)](#411-dfd-level-0-context-level-diagram)
    - [4.1.2 DFD Level 1 (High-Level Process Decomposition)](#412-dfd-level-1-high-level-process-decomposition)
    - [4.1.3 DFD Level 2 (AI Matching and Harmonization Process)](#413-dfd-level-2-ai-matching-and-harmonization-process)
  - [4.2 Entity-Relationship (ER) Model](#42-entity-relationship-er-model)
- [5. GitHub Link](#5-github-link)
- [6. Deployed Link](#6-deployed-link)
- [7. Client Approval Proof](#7-client-approval-proof)
- [8. Client Location Proof](#8-client-location-proof)
- [9. Transaction ID Proof](#9-transaction-id-proof)
- [10. Email Acknowledgement](#10-email-acknowledgement)
- [11. GST Number](#11-gst-number)
- [A. Appendices](#a-appendices)
  - [A.1 Appendix 1: API Endpoint Specifications](#a1-appendix-1-api-endpoint-specifications)
  - [A.2 Appendix 2: Mathematical Formulation of Hybrid Matching Engine](#a2-appendix-2-mathematical-formulation-of-hybrid-matching-engine)

---

## Revision History

| Document Version | Release Date | Summary of Changes | Author | Supervised / Evaluated By |
| :--- | :--- | :--- | :--- | :--- |
| **v1.0** | 18-Jan-2025 | Initial Project Requirement Analysis & CPSE Problem Identification | Alok Dash | Course Faculty (INT 253) |
| **v1.5** | 06-Feb-2025 | Django REST API Architecture, Database Schema, and RBAC Definitions | Alok Dash | Course Faculty (INT 253) |
| **v2.0** | 25-Feb-2025 | Hybrid AI Matching Engine Integration (TF-IDF + RapidFuzz + Specs) | Alok Dash | Course Faculty (INT 253) |
| **v2.5** | 14-Mar-2025 | React Single Page Application (SPA), Batch Excel ETL, & Recharts | Alok Dash | Course Faculty (INT 253) |
| **v3.0** | 29-Mar-2025 | Comprehensive Final SRS Submission for Continuous Assessment 3 | Alok Dash | Department of Computer Science & Engineering |

---

## 1. Introduction

### 1.1 Purpose
The purpose of this Software Requirements Specification (SRS) document is to provide a complete, formal, and unambiguous definition of the functional, non-functional, interface, and behavioral requirements for the **AI-Driven Standardization and Harmonization of Material Codes Across Central Public Sector Enterprises (CPSEs)** web platform.

This specification is addressed to:
1. **Academic Evaluators and Examiners:** Assessing compliance with Django enterprise architecture standards, RESTful API practices, software engineering design patterns, and full-stack development methodologies for course **INT 253 (Web Development in Python Using Django)**.
2. **Software Engineers and Maintainers:** Guiding maintenance, horizontal scaling, microservice extraction, and algorithmic refinement of the matching pipeline.
3. **CPSE Enterprise Stakeholders:** Providing operational specifications for store managers, inventory controllers, and government procurement auditors across Indian Central Public Sector Enterprises (BHEL, ONGC, IOCL, NTPC, SAIL, GAIL, etc.).

### 1.2 Scope
The software system being specified is titled the **CPSE Material Harmonization Portal**.

#### 1.2.1 Product Inclusions:
- **Centralized Multi-Enterprise Master:** Ingestion and management of heterogeneous material codes, dimensional specifications, grades, categories, and technical parameters across individual CPSEs.
- **Data Protection & Immutability:** **Zero-overwrite policy** guaranteeing that original CPSE catalog codes, naming conventions, and local enterprise metadata remain strictly unmodified.
- **Batch Processing & ETL Engine:** Automated ingestion of Microsoft Excel (`.xlsx`, `.xls`) and CSV files with intelligent column mapping and duplicate item detection.
- **Hybrid AI Equivalence Engine:** Multi-stage similarity pipeline integrating engineering abbreviation normalization, regular-expression attribute extraction, RapidFuzz token sorting, scikit-learn TF-IDF sublinear vectorization, and dimensional constraint matrix verification.
- **Standardized Master Catalog (Canonical Lineage):** Establishing single-source-of-truth standard codes (`STD-XXX-00000`) linked dynamically to CPSE local codes.
- **Human-in-the-Loop Governance:** Dedicated approval queue enabling authorized technical reviewers to approve matches, request corrections, or reverse erroneous mappings with mandatory justification.
- **Compliance Audit Ledger:** Immutable audit trail logging user identity, IP address, timestamp, action type, entity identifier, and JSON diffs of previous versus updated state.
- **Executive Analytics:** High-level dashboards visualizing cross-enterprise catalog overlap, category distribution, and harmonization velocity metrics via interactive visual charts.

#### 1.2.2 Product Exclusions:
- The system does not directly process financial purchasing transactions, currency escrow, bank wire transfers, or commercial vendor billing (handled externally by GeM - Government e-Marketplace).
- Physical warehouse robotics, automated shelf RFID tracking, and barcode scanner firmware are external to this web platform.

### 1.3 Definitions, Acronyms, and Abbreviations

| Term / Acronym | Definition |
| :--- | :--- |
| **CPSE** | Central Public Sector Enterprise (Government of India owned commercial corporation). |
| **SRS** | Software Requirements Specification. |
| **RBAC** | Role-Based Access Control. |
| **JWT** | JSON Web Token (RFC 7519 cryptographic token for stateless authentication). |
| **API** | Application Programming Interface (HTTP/REST endpoints exchanging JSON). |
| **TF-IDF** | Term Frequency - Inverse Document Frequency (numerical statistic for information retrieval). |
| **UOM** | Unit of Measurement (e.g., NOS, METERS, KGS, SETS). |
| **HSN Code** | Harmonized System of Nomenclature (multipurpose international goods classification). |
| **ETL** | Extract, Transform, Load (data integration workflow for spreadsheet ingestion). |
| **DFD** | Data Flow Diagram. |
| **ERD** | Entity-Relationship Diagram. |
| **ASTM / IS / DIN** | Standard engineering specifications (American Society for Testing and Materials, Indian Standards, Deutsches Institut für Normung). |
| **SPA** | Single Page Application (client-side rendered user interface). |
| **CRUD** | Create, Read, Update, Delete operations on persistent databases. |

### 1.4 References
1. **IEEE Std 830-1998:** *IEEE Recommended Practice for Software Requirements Specifications*.
2. **Django Documentation (v5.x/6.x):** Official Django Software Foundation Web Framework Reference.
3. **Django REST Framework (DRF):** Web APIs for Django, Tom Christie et al.
4. **Scikit-Learn Reference Manual:** *Machine Learning in Python*, Pedregosa et al., JMLR 12, pp. 2825-2830.
5. **Department of Public Enterprises (DPE), Ministry of Heavy Industries & Public Enterprises, Govt. of India:** Guidelines for procurement harmonization and inventory codification.
6. **RFC 7519:** *JSON Web Token (JWT) Architecture and Security Standards*.

### 1.5 Overview
The remainder of this document is organized into the following major chapters:
- **Section 2 (General Description):** Covers high-level system context, product perspective, functional summary, user profiles, constraints, and operational dependencies.
- **Section 3 (Specific Requirements):** Detailed functional specifications, external interfaces (User, Hardware, Software, Communications), and non-functional requirements (Performance, Security, Reliability, Portability).
- **Section 4 (Analysis Models):** High-level architectural diagrams, Data Flow Diagrams (DFD Level 0, 1, and 2), and Entity-Relationship models.
- **Sections 5 & 6:** GitHub Repository and Deployed Application Links.
- **Sections 7 – 11:** Institutional / Academic CA verification statements.
- **Appendices:** REST API endpoint tables and mathematical matching formulations.

---

## 2. General Description

### 2.1 Product Perspective
In the current public enterprise ecosystem in India, different Maharatna and Navratna CPSEs operate decentralized ERP systems (SAP, Oracle, custom legacy databases). Consequently, identical physical items are cataloged under disparate naming patterns and internal item codes:
- **BHEL (Bharat Heavy Electricals Ltd.):** `MAT-101` (*Stainless Steel Hex Bolt M10*, Grade 304, IS 1364)
- **ONGC (Oil and Natural Gas Corp.):** `50021` (*SS Bolt, 10mm Hex Head*, SS304, IS 1364)
- **IOCL (Indian Oil Corp Ltd.):** `BOLT-09` (*Stainless Steel Fastener M10*, AISI 304, ASTM A193)

Because these nomenclatures vary wildly, inter-enterprise material sharing, bulk procurement discounts, inventory surplus identification, and emergency part reallocation remain virtually impossible.

The **CPSE Material Harmonization Portal** serves as an intelligent, non-invasive mediation layer sitting between enterprise inventory systems. It ingests catalog manifests, parses engineering descriptions using natural language processing and domain-specific heuristics, executes semantic embedding comparisons, and maps equivalent items to a unified **Standardized Material Master** without disturbing legacy ERP operations.

```
┌────────────────────────────────────────────────────────────────────────┐
│                      Heterogeneous CPSE ERPs                           │
│  [BHEL SAP ECC]       [ONGC Oracle ERP]       [IOCL Legacy DB]         │
└──────────┬───────────────────┬───────────────────────┬─────────────────┘
           │                   │                       │
           ▼                   ▼                       ▼
┌────────────────────────────────────────────────────────────────────────┐
│                   CPSE Material Harmonization Portal                   │
│                                                                        │
│  ┌────────────────────┐   ┌────────────────────┐   ┌────────────────┐  │
│  │ Batch Excel Ingest │   │  Hybrid AI Matcher │   │ Review Queue   │  │
│  └────────────────────┘   └────────────────────┘   └────────────────┘  │
│                                      │                                 │
│                                      ▼                                 │
│                   ┌───────────────────────────────────┐                │
│                   │   Standardized Material Master    │                │
│                   │        (Canonical Lineage)        │                │
│                   └───────────────────────────────────┘                │
└────────────────────────────────────────────────────────────────────────┘
```

### 2.2 Product Functions
1. **Enterprise Profile Management:** Multi-tenant organization isolation and catalog tracking across CPSEs.
2. **Material Catalog Ingestion:** Manual record entry and 3-step bulk spreadsheet ingestion (Excel/CSV) with auto-column detection and duplicate detection.
3. **Engineering Attribute Extraction:** Regular expression parsing of diameter, length, thread pitch, schedule, pressure class, and standard codes.
4. **Hybrid AI Similarity Analysis:** Multi-dimensional similarity scoring incorporating lexical RapidFuzz matching, scikit-learn TF-IDF semantic vector similarity, and compatibility matrix evaluation.
5. **Human-in-the-Loop Governance:** Authorized reviewer workflow permitting approval, rejection, correction request, and reversible unmapping.
6. **Unified Catalog Publication:** Generation and maintenance of canonical standard records (`STD-XXX-00000`).
7. **Audit & Traceability:** Immutable logging of all state mutations, catalog modifications, and approval decisions.
8. **Executive BI Reporting:** Visual KPI metrics, velocity tracking, and automated export of harmonized inventories in standard formats.

### 2.3 User Characteristics

| User Role | Technical Expertise | Primary Responsibilities | Access Scope |
| :--- | :--- | :--- | :--- |
| **System Administrator** | High (IT / Database Ops) | User account provisioning, enterprise onboarding, system configuration, audit ledger monitoring. | Global (All CPSEs, All Data) |
| **Senior Reviewer / Standardizer** | High (Domain Engineering) | Verification of AI match recommendations, standard code generation, approval/rejection decisions, mapping reversals. | Cross-Enterprise Governance Scope |
| **CPSE Store Manager** | Moderate (Inventory / Stores) | Material catalog uploading, manual item registration, inspection of organization-specific inventory. | Isolated to Assigned CPSE Organization |
| **Government Auditor / Viewer** | Moderate (Compliance & Vigilance) | Inspection of harmonization metrics, audit trail verification, export of compliance reports. | Read-Only Across All Records |

### 2.4 General Constraints
1. **Framework & Language:** Must be developed using Python (v3.10+) with the Django web framework and Django REST Framework for backend services.
2. **Client-Side Framework:** Frontend must be implemented as a responsive Single Page Application (SPA) utilizing React, TypeScript, and Tailwind CSS.
3. **Zero-Overwrite Policy:** CPSE source records, local material codes, and vendor descriptions must remain immutable in their source format.
4. **Stateless Authentication:** User sessions must authenticate through JWT tokens; backend must not store server-side HTTP session state.
5. **Database Agnosticism:** Schema migrations must support standard SQLite for local development and PostgreSQL for production deployment.
6. **Computational Efficiency:** Pairwise AI matching must execute within acceptable limits (< 500ms per pair comparison) without requiring dedicated multi-GPU clusters.

### 2.5 Assumptions and Dependencies
1. **Operating Environment:** Runs on standard Linux (Ubuntu 22.04 LTS), macOS, or Windows 11 host systems with Python 3.10+ and Node.js v18+ runtime environments.
2. **Data Consistency:** Input spreadsheets are assumed to provide at least a material code and a textual description in tabular format.
3. **Network Protocol:** Communication occurs over standard HTTP/HTTPS protocols using JSON data serialization.

---

## 3. Specific Requirements

### 3.1 External Interface Requirements

#### 3.1.1 User Interfaces
- **Visual Design Standard:** Dark glassmorphism enterprise dashboard design system (`#090A0F` canvas, semi-transparent frosted panels, high-contrast off-white typography, and color-coded status badges).
- **Executive Dashboard Screen:** Interactive KPI metric cards, harmonization velocity progress bars, Recharts bar charts for enterprise breakdown, and category distribution pie charts.
- **Catalog Management Screen:** Searchable and filterable data tables with real-time text query debouncing, enterprise dropdown filter, category selector, and modal view for JSON technical specifications.
- **Import Wizard Screen:** 3-step workflow (File Dropzone & CPSE selection -> Auto Column Mapping & First 20 Rows Preview -> Validation & Ingestion Summary).
- **AI Matching & Comparison Screen:** Side-by-side comparative inspection modal contrasting CPSE Item A against CPSE Item B, featuring score breakdowns (Text, Semantic, Attribute), matching attributes, and conflict warnings.
- **Review Queue Screen:** Tabbed interface separating AI Candidate pairs and Pending Standard Mappings with action buttons (Approve, Reject, Request Correction).

#### 3.1.2 Hardware Interfaces
- **Server:** Minimum 2 CPU cores, 4 GB RAM, 20 GB SSD storage.
- **Client Terminal:** Standard desktop, laptop, or tablet device running modern web browsers (Chrome 100+, Firefox 90+, Edge 100+, Safari 15+).

#### 3.1.3 Software Interfaces
- **Django REST Framework (DRF):** Serializes models into JSON structures over HTTP endpoints.
- **SimpleJWT Library:** Manages token pair generation (`access` token with 1-day validity, `refresh` token with 7-day validity).
- **Pandas & OpenPyXL:** Server-side parsing and memory streaming of `.xlsx`, `.xls`, and `.csv` files.
- **Scikit-Learn:** TfidfVectorizer executing n-gram tokenization and sparse matrix cosine similarity computations.
- **RapidFuzz:** High-performance C++ accelerated string metric calculations.

#### 3.1.4 Communications Interfaces
- **RESTful HTTP/HTTPS:** Standard verbs (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`).
- **Headers:** `Authorization: Bearer <JWT_ACCESS_TOKEN>`, `Content-Type: application/json`, `multipart/form-data` for file uploads.

---

### 3.2 Functional Requirements

#### 3.2.1 User Authentication and Role-Based Access Control (RBAC)
- **3.2.1.1 Introduction:** Manages user identity verification, credential hashing (PBKDF2), and permission scope authorization across all portal subsystems.
- **3.2.1.2 Inputs:** Username, password.
- **3.2.1.3 Processing:** Validates credentials; checks `is_active`; generates signed HMAC-SHA256 JWT access and refresh tokens embedding `user_id`, `username`, `role`, and `organization_id`.
- **3.2.1.4 Outputs:** HTTP 200 OK with access token, refresh token, user display name, role string, and organization metadata.
- **3.2.1.5 Error Handling:** Returns HTTP 401 Unauthorized for invalid credentials; returns HTTP 403 Forbidden when unauthorized users attempt write operations.

#### 3.2.2 CPSE Organization Management & Multi-Tenancy Scope
- **3.2.2.1 Introduction:** Maintains the official registry of participating public sector enterprises.
- **3.2.2.2 Inputs:** Organization name, acronym/code (e.g., `BHEL`), contact email, phone, physical address.
- **3.2.2.3 Processing:** Enforces unique constraint on organization code; associates users and materials with their parent enterprise.
- **3.2.2.4 Outputs:** Organization records with computed statistics (total items, active user count).
- **3.2.2.5 Error Handling:** HTTP 400 Bad Request on duplicate organization codes.

#### 3.2.3 CPSE Material Master Inventory Management
- **3.2.3.1 Introduction:** CRUD capabilities for storing individual material manifests.
- **3.2.3.2 Inputs:** Organization ID, material code, description, category ID, UOM ID, grade, dimensions, manufacturer, brand, HSN code, custom specs JSON.
- **3.2.3.3 Processing:** Validates that `material_code` is unique within the given enterprise; indexes text fields for search.
- **3.2.3.4 Outputs:** Serialized material object with relational names (category, enterprise, unit).
- **3.2.3.5 Error Handling:** Prevents creation of duplicate material codes within the same CPSE organization.

#### 3.2.4 Batch Ingestion (Excel/CSV) & Automated Column Mapping
- **3.2.4.1 Introduction:** Bulk upload processor allowing CPSE managers to import enterprise spreadsheets.
- **3.2.4.2 Inputs:** Multipart file (`.xlsx`, `.xls`, `.csv`), target organization ID.
- **3.2.4.3 Processing:** 
  1. Inspects headers and extracts sample rows (first 20 rows preview).
  2. Applies fuzzy regex heuristics to auto-map columns (e.g., `Part_No` -> `material_code`, `Item_Desc` -> `description`).
  3. Bulk creates records; detects row-level errors; saves unmapped columns in `specifications` JSON.
  4. Records import metrics in `ImportHistory` model.
- **3.2.4.4 Outputs:** Summary report with counts of total rows, successful ingestions, and row-by-row error logs.
- **3.2.4.5 Error Handling:** Rejects non-spreadsheet file extensions; catches encoding discrepancies (UTF-8, Latin-1); isolates corrupt rows without failing the entire batch.

#### 3.2.5 Hybrid AI Material Matching & Equivalence Engine
- **3.2.5.1 Introduction:** Core algorithmic engine identifying duplicate and equivalent materials across enterprises.
- **3.2.5.2 Inputs:** Source organization ID, target organization ID, minimum confidence threshold, weights:
  $$\text{Text Weight } (w_t), \text{ Semantic Weight } (w_s), \text{ Attribute Weight } (w_a)$$
- **3.2.5.3 Processing:**
  1. **Acronym Expansion:** Normalizes terms (e.g., `SS` -> `stainless steel`, `M10` -> `10mm`).
  2. **Attribute Extraction:** Parses numeric dimensions, bolt standards, pipe schedules via regex.
  3. **Fuzzy String Scoring:** Calculates token sort ratio using RapidFuzz.
  4. **Semantic TF-IDF Scoring:** Computes cosine similarity of sublinear TF-IDF vector embeddings.
  5. **Attribute Compatibility:** Verifies unit of measure, category consistency, and dimensional parity.
  6. **Combined Score:**
     $$S_{\text{overall}} = w_t \cdot S_{\text{fuzzy}} + w_s \cdot S_{\text{semantic}} + w_a \cdot S_{\text{attr}}$$
  7. **Confidence Tiering:** Categorizes into **High** ($\ge 0.80$), **Medium** ($0.60 - 0.79$), **Low** ($0.40 - 0.59$), or **Incompatible** ($< 0.40$).
- **3.2.5.4 Outputs:** Saved `MatchCandidate` records with explainability narratives and compatibility vectors.
- **3.2.5.5 Error Handling:** Graceful fallback if scikit-learn corpus vocabulary is insufficient; logs computational execution errors in `MatchRun`.

#### 3.2.6 Side-by-Side Equivalence Verification & Explainable AI
- **3.2.6.1 Introduction:** Detailed comparison interface for domain engineers.
- **3.2.6.2 Inputs:** Candidate Pair ID.
- **3.2.6.3 Processing:** Retrieves complete material entities for Item A and Item B; compares JSON attribute keys; generates lists of verified identical attributes and potential dimensional conflicts.
- **3.2.6.4 Outputs:** Deep comparison payload containing side-by-side technical specs, overall similarity score, component similarity scores, and human-readable justification.
- **3.2.6.5 Error Handling:** Returns HTTP 404 if candidate ID does not exist.

#### 3.2.7 Central Standardized Material Master & Lineage Mapping
- **3.2.7.1 Introduction:** Canonical master registry linking disparate CPSE items to a single unified standard code.
- **3.2.7.2 Inputs:** Standard code (or auto-generated sequence `STD-CAT-00001`), canonical description, category, grade, dimensions, HSN code, array of material IDs to link.
- **3.2.7.3 Processing:** Creates `StandardizedMaterial` entry; generates `MaterialMapping` junction records; tracks version number.
- **3.2.7.4 Outputs:** Standardized material profile with full backward traceability to all linked CPSE items.
- **3.2.7.5 Error Handling:** Ensures standard codes remain globally unique.

#### 3.2.8 Governance Review Queue & Reversible Mapping Workflow
- **3.2.8.1 Introduction:** Review queue for senior technical reviewers to sanction or reject mappings.
- **3.2.8.2 Inputs:** Mapping ID or Candidate ID, action string (`approved`, `rejected`, `needs_correction`, `reversed`), reviewer notes.
- **3.2.8.3 Processing:** Checks user approval permissions; updates mapping state; logs action in immutable audit trail. If `reversed` is invoked, unlinks material from standard master without deleting historical trace.
- **3.2.8.4 Outputs:** Updated status object and feedback confirmation.
- **3.2.8.5 Error Handling:** Rejects review submissions missing mandatory justification notes.

#### 3.2.9 Executive Analytics, KPIs & Catalog Export
- **3.2.9.1 Introduction:** Business intelligence module for government stakeholders.
- **3.2.9.2 Inputs:** Filter query parameters.
- **3.2.9.3 Processing:** Executes database aggregations: total CPSEs, total imported materials, total standardized codes, harmonization percentage:
  $$\text{Harmonization Rate} = \frac{\text{Mapped Unique Materials}}{\text{Total Materials}} \times 100\%$$
- **3.2.9.4 Outputs:** JSON summary of KPIs, chart datasets, and streaming CSV downloads of the entire harmonized master catalog.
- **3.2.9.5 Error Handling:** Handles zero-division when database contains zero material records.

#### 3.2.10 Immutable Compliance Audit Logging Ledger
- **3.2.10.1 Introduction:** Complete governance trail recording all system state mutations.
- **3.2.10.2 Inputs:** Automatically triggered by signals/services upon model modifications.
- **3.2.10.3 Processing:** Captures authenticated user, IP address, timestamp, action type (`create`, `update`, `approve`, `reject`, `unmap`), affected model name, and JSON snapshots of old versus new state.
- **3.2.10.4 Outputs:** Searchable, filterable audit log table with modal diff inspector.
- **3.2.10.5 Error Handling:** Audit log write failures raise critical exceptions to prevent untracked state mutations.

---

### 3.3 Non-Functional Requirements

#### 3.3.1 Performance
1. **API Response Latency:** Standard transactional queries (CRUD operations, pagination) shall complete within **$\le 150 \text{ ms}$** under normal operating loads.
2. **AI Similarity Execution:** Evaluation of a candidate pair across all 5 matching stages shall execute in **$\le 50 \text{ ms}$**.
3. **Batch Ingestion Throughput:** Spreadsheet ingestion shall parse and validate records at a rate of at least **500 rows per second**.

#### 3.3.2 Reliability
1. **Data Preservation:** Zero-loss guarantee for CPSE source records; source records are strictly read-only during matching and standardization workflows.
2. **Transaction Atomicity:** All batch mapping and database migrations must execute inside ACID-compliant database transaction blocks (`transaction.atomic()`).

#### 3.3.3 Availability
1. **System Uptime:** Designed to meet **99.9% availability** during enterprise operating hours.
2. **Stateless Scalability:** Web workers can be horizontally scaled behind standard load balancers (Nginx / Gunicorn) without session sticky routing.

#### 3.3.4 Security
1. **Password Hashing:** Passwords hashed with Django's PBKDF2 algorithm with a SHA-256 hash and 720,000+ iterations.
2. **JWT Signature:** Signed with HMAC-SHA256 utilizing a secure server-side secret key.
3. **Cross-Origin Resource Sharing (CORS):** Restricted to explicitly whitelisted origin domains in production.
4. **Role Enforcement:** Server-side decorators enforce RBAC on every endpoint; client-side UI restrictions are reinforced by backend checks.

#### 3.3.5 Maintainability
1. **Modular Django Apps:** Codebase split into decoupled applications (`accounts`, `organizations`, `materials`, `matching`, `harmonization`, `analytics`).
2. **Self-Documenting Code:** Fully typed TypeScript interfaces and documented Django serializer schemas.

#### 3.3.6 Portability
1. **OS Independence:** Runs on Linux, Windows 10/11, and macOS without codebase modification.
2. **Database Portability:** Relational model fully compatible with SQLite (development) and PostgreSQL (production).

---

### 3.4 Design Constraints
- **Tailwind CSS v4:** Frontend utilizes modern `@theme` styling specifications.
- **Browser Standards:** Compatible with modern HTML5/ES6+ standards without requiring legacy ActiveX or NPAPI plugins.

### 3.5 Other Requirements
- **Data Export Formats:** Reports and catalog lineage manifests must be exportable in RFC 4180 compliant Comma-Separated Values (CSV).

---

## 4. Analysis Models

### 4.1 Data Flow Diagrams (DFD)

#### 4.1.1 DFD Level 0 (Context Level Diagram)

```mermaid
flowchart TD
    User([CPSE Users & Reviewers]) -->|1. Credentials & Ingestion Spreadsheets| System[CPSE Material Harmonization Portal]
    System -->|2. Authentication Tokens & Dashboards| User
    System -->|3. Harmonized Catalogs & Audit Reports| Auditor([Government Procurement Auditor])
    Admin([System Administrator]) -->|4. CPSE Onboarding & User Roles| System
    System -->|5. Compliance Audit Logs| Admin
```

#### 4.1.2 DFD Level 1 (High-Level Process Decomposition)

```mermaid
flowchart TD
    User([CPSE Manager]) -->|Upload File| P1[1.0 Ingestion & ETL]
    P1 -->|Raw Items| D1[(Materials Master DB)]
    
    D1 -->|Material Pairs| P2[2.0 AI Matching Engine]
    P2 -->|Candidate Pairs & Scores| D2[(Match Candidates DB)]
    
    D2 -->|Pending Candidates| P3[3.0 Review & Governance]
    Reviewer([Senior Reviewer]) -->|Decisions & Notes| P3
    
    P3 -->|Approved Mappings| D3[(Standardized Master DB)]
    P3 -->|Action Logs| D4[(Compliance Audit Log DB)]
    
    D3 -->|Master Catalog Data| P4[4.0 Analytics & Reporting]
    D1 -->|Inventory Totals| P4
    P4 -->|Visual Charts & CSV Exports| User
    P4 -->|Executive Insights| Auditor([Govt Auditor])
```

#### 4.1.3 DFD Level 2 (AI Matching and Harmonization Process)

```mermaid
flowchart TD
    M1[(Material Item A)] --> P21[2.1 Text Normalization & Acronym Expansion]
    M2[(Material Item B)] --> P21
    P21 --> P22[2.2 Regex Attribute & Spec Extraction]
    P22 --> P23[2.3 Fuzzy RapidFuzz Lexical Similarity]
    P22 --> P24[2.4 Scikit-Learn TF-IDF Cosine Similarity]
    P22 --> P25[2.5 Specification Compatibility Verification]
    P23 --> P26[2.6 Weighted Hybrid Score Aggregator]
    P24 --> P26
    P25 --> P26
    P26 --> P27[2.7 Confidence Tiering & Rationale Generator]
    P27 --> D2[(Match Candidate Record)]
```

---

### 4.2 Entity-Relationship (ER) Model

```mermaid
erDiagram
    ORGANIZATION ||--o{ USER : employs
    ORGANIZATION ||--o{ MATERIAL : catalogs
    ORGANIZATION ||--o{ IMPORT_HISTORY : uploads
    CATEGORY ||--o{ MATERIAL : classifies
    CATEGORY ||--o{ STANDARDIZED_MATERIAL : categorizes
    UOM ||--o{ MATERIAL : measures
    
    MATERIAL ||--o{ MATERIAL_MAPPING : maps_to
    STANDARDIZED_MATERIAL ||--o{ MATERIAL_MAPPING : standardizes
    
    MATERIAL ||--o{ MATCH_CANDIDATE : "item_a"
    MATERIAL ||--o{ MATCH_CANDIDATE : "item_b"
    MATCH_RUN ||--o{ MATCH_CANDIDATE : generates
    
    USER ||--o{ AUDIT_LOG : executes
    USER ||--o{ MATERIAL_MAPPING : approves

    ORGANIZATION {
        int id PK
        string name
        string code UK
        string contact_email
        string contact_phone
    }

    USER {
        int id PK
        string username UK
        string email
        string role
        int organization_id FK
    }

    MATERIAL {
        int id PK
        int organization_id FK
        string material_code
        string description
        int category_id FK
        int uom_id FK
        string material_grade
        string dimensions
        string manufacturer
        json specifications
    }

    STANDARDIZED_MATERIAL {
        int id PK
        string standard_code UK
        string standard_description
        int category_id FK
        string material_grade
        string dimensions
        int version
    }

    MATERIAL_MAPPING {
        int id PK
        int standard_material_id FK
        int material_id FK
        string status
        float confidence_score
        string mapping_type
        int approved_by_id FK
        text reviewer_notes
    }

    MATCH_CANDIDATE {
        int id PK
        int run_id FK
        int material_a_id FK
        int material_b_id FK
        float overall_score
        float text_similarity
        float semantic_similarity
        float attribute_similarity
        string confidence_level
        string status
        text explanation
    }

    AUDIT_LOG {
        int id PK
        int user_id FK
        string action
        string entity_type
        int entity_id
        text description
        json old_values
        json new_values
        datetime created_at
    }
```

---

## 5. GitHub Link

The complete source code repository containing both the Django REST Framework backend and the React TypeScript frontend application is maintained at:

- **Repository URL:** `https://github.com/dasha-alok/MaterialHarmonization` *(Or designated academic course repository)*
- **Primary Branches:** `main` (Production Release), `development` (Feature Integration)
- **Included Assets:** Complete source tree, database seed management command (`seed_data.py`), automated test suites (`tests.py`), frontend Vite setup, and sample CPSE CSV/Excel manifests (`sample_data/`).

---

## 6. Deployed Link

- **Production / Staging Application URL:** `http://localhost:5173/` *(Local Development & Assessment Evaluation Port)*
- **Backend API Root:** `http://127.0.0.1:8000/api/`
- **Django Admin Interface:** `http://127.0.0.1:8000/admin/`
- **Interactive API Documentation:** Available via standard DRF Browsable API interface.

---

## 7. Client Approval Proof
*(Section omitted / designated as Academic Project Scope)*  
> **Note:** As specified in project instructions, commercial revenue and external client proofs are waived for this academic engineering project under course **INT 253: Web Development in Python Using Django**. The project simulates official operational parameters established by the Department of Public Enterprises (DPE), Government of India.

---

## 8. Client Location Proof
*(Section omitted / designated as Academic Project Scope)*  
> **Note:** Institutional laboratory evaluation — School of Computer Science & Engineering.

---

## 9. Transaction ID Proof
*(Section omitted / designated as Academic Project Scope)*  
> **Note:** Non-commercial educational prototype developed for Continuous Assessment 3.

---

## 10. Email Acknowledgement
*(Section omitted / designated as Academic Project Scope)*  
> **Note:** Academic submission through University Learning Management System (LMS).

---

## 11. GST Number
*(Section omitted / designated as Academic Project Scope)*  
> **Note:** Non-commercial software development project.

---

## A. Appendices

### A.1 Appendix 1: API Endpoint Specifications

| HTTP Verb | Endpoint URI | Permissions | Functional Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/accounts/login/` | AllowAny | Authenticates user; returns JWT token pair (`access`, `refresh`). |
| `POST` | `/api/accounts/refresh/` | AllowAny | Exchanges valid refresh token for a new access token. |
| `GET` | `/api/accounts/me/` | IsAuthenticated | Retrieves authenticated user profile, role, and organization scope. |
| `GET, POST` | `/api/organizations/` | IsAuthenticated / Admin | Lists all CPSE enterprises; onboards new organization. |
| `GET, POST` | `/api/materials/` | IsAuthenticated / Manager | Lists CPSE materials with filtering; registers new material. |
| `GET` | `/api/materials/{id}/` | IsAuthenticated | Retrieves complete material specifications and JSON attributes. |
| `POST` | `/api/materials/upload-preview/`| Manager | Parses uploaded spreadsheet and returns auto-detected column mappings. |
| `POST` | `/api/materials/execute-import/`| Manager | Ingests spreadsheet rows into database with duplicate code isolation. |
| `GET` | `/api/materials/import-history/`| IsAuthenticated | Returns historical spreadsheet ingestion audit records. |
| `GET` | `/api/matching/candidates/` | IsAuthenticated | Queries candidate match pairs with confidence and status filters. |
| `POST` | `/api/matching/run/` | Manager / Admin | Executes on-demand hybrid similarity matching job. |
| `POST` | `/api/matching/candidates/{id}/review/` | Reviewer / Admin | Submits approval, rejection, or correction request for a candidate pair. |
| `GET, POST` | `/api/harmonization/standards/` | IsAuthenticated / Manager | Lists canonical standards; creates new standardized material code. |
| `POST` | `/api/harmonization/mappings/batch/` | Reviewer / Admin | Promotes equivalent items or batch maps materials to a standard code. |
| `POST` | `/api/harmonization/mappings/{id}/review/` | Reviewer / Admin | Reviews mapping or executes reversible unmap with audit rationale. |
| `GET` | `/api/analytics/dashboard-summary/` | IsAuthenticated | Returns system-wide KPI counts, charts, and activity feeds. |
| `GET` | `/api/analytics/export-catalog-csv/` | IsAuthenticated | Generates streaming downloadable CSV of harmonized master catalog. |
| `GET` | `/api/materials/audit-logs/` | IsAuthenticated | Queries immutable governance ledger entries. |

---

### A.2 Appendix 2: Mathematical Formulation of Hybrid Matching Engine

The hybrid matching score $S_{\text{overall}}(A, B)$ between Material Item $A$ and Material Item $B$ is determined as follows:

#### 1. Fuzzy Lexical Similarity ($S_{\text{fuzzy}}$)
Calculated using the token sort ratio $R_{\text{ts}}$ over normalized technical descriptions $D'_A$ and $D'_B$:
$$S_{\text{fuzzy}} = \frac{R_{\text{ts}}(D'_A, D'_B)}{100} \in [0, 1]$$
where tokens are sorted alphabetically after removing engineering noise words and standardizing acronyms.

#### 2. Semantic Vector Proximity ($S_{\text{semantic}}$)
Sublinear TF-IDF vector embeddings $\vec{v}_A, \vec{v}_B \in \mathbb{R}^V$ are constructed using character $n$-grams ($n \in [2, 4]$) and word unigrams:
$$S_{\text{semantic}} = \cos(\vec{v}_A, \vec{v}_B) = \frac{\vec{v}_A \cdot \vec{v}_B}{\|\vec{v}_A\|_2 \|\vec{v}_B\|_2} \in [0, 1]$$

#### 3. Engineering Attribute Score ($S_{\text{attr}}$)
Evaluated across $K$ discrete technical dimensions (Category $C$, Unit of Measurement $U$, Material Grade $G$, Physical Dimensions $D$):
$$S_{\text{attr}} = \sum_{k=1}^{K} \lambda_k \cdot \delta_k(A, B)$$
where $\sum \lambda_k = 1$, and $\delta_k(A, B) = 1$ if attributes match or are compatible, and $0$ otherwise.

#### 4. Final Aggregated Hybrid Score
$$S_{\text{overall}} = w_t \cdot S_{\text{fuzzy}} + w_s \cdot S_{\text{semantic}} + w_a \cdot S_{\text{attr}}$$
subject to $w_t + w_s + w_a = 1$. By default:
$$w_t = 0.35, \quad w_s = 0.35, \quad w_a = 0.30$$

If critical attribute conflicts occur (e.g., incompatible Units of Measurement or conflicting pressure ratings), the system applies a mandatory penalty downgrade factor $P_{\text{conflict}} = 0.50$:
$$S_{\text{final}} = S_{\text{overall}} \times (1 - P_{\text{conflict}})$$

---
**End of Software Requirements Specification**
