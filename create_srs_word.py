import os
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

def set_cell_background(cell, hex_color):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{hex_color}"/>')
    tcPr.append(shd)

def set_cell_margins(cell, top=100, bottom=100, left=150, right=150):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = parse_xml(f'<w:tcMar {nsdecls("w")}><w:top w:w="{top}" w:type="dxa"/><w:bottom w:w="{bottom}" w:type="dxa"/><w:left w:w="{left}" w:type="dxa"/><w:right w:w="{right}" w:type="dxa"/></w:tcMar>')
    tcPr.append(tcMar)

def create_srs_document():
    doc = Document()

    # Page Margins
    for section in doc.sections:
        section.top_margin = Inches(1.0)
        section.bottom_margin = Inches(1.0)
        section.left_margin = Inches(1.0)
        section.right_margin = Inches(1.0)

    # Styles Setup
    normal_style = doc.styles['Normal']
    normal_style.font.name = 'Calibri'
    normal_style.font.size = Pt(11)
    normal_style.font.color.rgb = RGBColor(0x1F, 0x29, 0x37)

    NAVY = RGBColor(0x0F, 0x2C, 0x59)
    BLUE = RGBColor(0x1D, 0x4E, 0xD8)
    DARK = RGBColor(0x11, 0x18, 0x27)
    GRAY = RGBColor(0x4B, 0x55, 0x63)

    # ================= COVER / TITLE BLOCK =================
    title_p = doc.add_paragraph()
    title_p.paragraph_format.space_before = Pt(36)
    title_p.paragraph_format.space_after = Pt(8)
    title_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run_sub = title_p.add_run("SOFTWARE REQUIREMENTS SPECIFICATION (SRS)\n")
    run_sub.font.size = Pt(14)
    run_sub.font.bold = True
    run_sub.font.color.rgb = BLUE

    run_title = title_p.add_run("AI-Driven Standardization and Harmonization of Material Codes Across Central Public Sector Enterprises (CPSEs)")
    run_title.font.size = Pt(20)
    run_title.font.bold = True
    run_title.font.color.rgb = NAVY

    doc.add_paragraph().paragraph_format.space_after = Pt(12)

    # Metadata Box Table
    meta_table = doc.add_table(rows=5, cols=2)
    meta_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    meta_data = [
        ("Course Code & Title", "INT 253: Web Development in Python Using Django"),
        ("Student Name", "Alok Dash"),
        ("Registration Number", "12321734"),
        ("Assessment Component", "Continuous Assessment 3 (CA-3)"),
        ("Academic Session & Date", "Spring 2025 | Date of Submission: 29-Mar-2025")
    ]
    for i, (k, v) in enumerate(meta_data):
        row = meta_table.rows[i]
        c0, c1 = row.cells[0], row.cells[1]
        c0.width = Inches(2.2)
        c1.width = Inches(4.3)
        set_cell_background(c0, "F1F5F9")
        set_cell_background(c1, "FFFFFF")
        set_cell_margins(c0, 100, 100, 140, 140)
        set_cell_margins(c1, 100, 100, 140, 140)
        p0 = c0.paragraphs[0]
        r0 = p0.add_run(k)
        r0.font.bold = True
        r0.font.size = Pt(10.5)
        r0.font.color.rgb = NAVY
        p1 = c1.paragraphs[0]
        r1 = p1.add_run(v)
        r1.font.size = Pt(10.5)
        r1.font.color.rgb = DARK

    doc.add_page_break()

    # ================= TABLE OF CONTENTS & REVISION HISTORY =================
    h_rev = doc.add_paragraph()
    r = h_rev.add_run("Revision History")
    r.font.size = Pt(15)
    r.font.bold = True
    r.font.color.rgb = NAVY

    rev_table = doc.add_table(rows=6, cols=5)
    rev_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    rev_headers = ["Doc Version", "Release Date", "Summary of Revisions", "Author", "Evaluated By"]
    hdr_row = rev_table.rows[0]
    for j, text in enumerate(rev_headers):
        c = hdr_row.cells[j]
        set_cell_background(c, "0F2C59")
        set_cell_margins(c, 100, 100, 100, 100)
        p = c.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = p.add_run(text)
        run.font.bold = True
        run.font.size = Pt(9.5)
        run.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)

    rev_rows = [
        ("v1.0", "18-Jan-2025", "Initial Problem Formulation & CPSE Data Specs", "Alok Dash", "Course Faculty"),
        ("v1.5", "06-Feb-2025", "Django REST API, DB Schema & Multi-Tenancy Scope", "Alok Dash", "Course Faculty"),
        ("v2.0", "25-Feb-2025", "Hybrid AI Matching Engine (TF-IDF + RapidFuzz + Specs)", "Alok Dash", "Course Faculty"),
        ("v2.5", "14-Mar-2025", "React SPA Dashboard, Batch Excel ETL & Governance Queue", "Alok Dash", "Course Faculty"),
        ("v3.0", "29-Mar-2025", "Final Complete IEEE SRS Submission for CA-3", "Alok Dash", "Course Faculty")
    ]
    for i, data in enumerate(rev_rows):
        row = rev_table.rows[i+1]
        bg = "F8FAFC" if i % 2 == 1 else "FFFFFF"
        for j, val in enumerate(data):
            cell = row.cells[j]
            set_cell_background(cell, bg)
            set_cell_margins(cell, 80, 80, 100, 100)
            p = cell.paragraphs[0]
            run = p.add_run(val)
            run.font.size = Pt(9)
            if j == 0:
                run.font.bold = True

    doc.add_paragraph().paragraph_format.space_after = Pt(12)

    # TABLE OF CONTENTS SUMMARY
    toc_head = doc.add_paragraph()
    r = toc_head.add_run("Table of Contents")
    r.font.size = Pt(15)
    r.font.bold = True
    r.font.color.rgb = NAVY

    toc_items = [
        ("1. Introduction", "1"),
        ("   1.1 Purpose", "1"),
        ("   1.2 Scope", "1"),
        ("   1.3 Definitions, Acronyms, and Abbreviations", "1"),
        ("   1.4 References", "2"),
        ("   1.5 Overview", "2"),
        ("2. General Description", "2"),
        ("   2.1 Product Perspective", "2"),
        ("   2.2 Product Functions", "3"),
        ("   2.3 User Characteristics", "3"),
        ("   2.4 General Constraints", "3"),
        ("   2.5 Assumptions and Dependencies", "4"),
        ("3. Specific Requirements", "4"),
        ("   3.1 External Interface Requirements (User, Hardware, Software, Comm)", "4"),
        ("   3.2 Functional Requirements (3.2.1 to 3.2.10)", "5"),
        ("   3.5 Non-Functional Requirements (Performance, Security, Reliability)", "8"),
        ("   3.7 Design Constraints & Other Requirements", "9"),
        ("4. Analysis Models & Data Flow Diagrams (DFD Level 0, 1, 2, ER Model)", "10"),
        ("5. GitHub Repository Link", "12"),
        ("6. Deployed Application Link", "12"),
        ("7–11. Proof Sections (Client, Revenue, GST - Academic Exemption)", "12"),
        ("A. Appendices (API Endpoints & Hybrid Mathematical Formulation)", "13")
    ]
    for title, pg in toc_items:
        p = doc.add_paragraph()
        p.paragraph_format.space_after = Pt(2)
        p.paragraph_format.space_before = Pt(0)
        r1 = p.add_run(title)
        r1.font.size = Pt(10)
        r1.font.color.rgb = DARK if not title.startswith(" ") else GRAY

    doc.add_page_break()

    # ================= 1. INTRODUCTION =================
    def add_h1(text):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(18)
        p.paragraph_format.space_after = Pt(6)
        r = p.add_run(text)
        r.font.size = Pt(14)
        r.font.bold = True
        r.font.color.rgb = NAVY
        return p

    def add_h2(text):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(12)
        p.paragraph_format.space_after = Pt(4)
        r = p.add_run(text)
        r.font.size = Pt(12)
        r.font.bold = True
        r.font.color.rgb = BLUE
        return p

    def add_h3(text):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(8)
        p.paragraph_format.space_after = Pt(2)
        r = p.add_run(text)
        r.font.size = Pt(11)
        r.font.bold = True
        r.font.color.rgb = NAVY
        return p

    def add_body(text):
        p = doc.add_paragraph()
        p.paragraph_format.space_after = Pt(6)
        p.paragraph_format.line_spacing = 1.15
        r = p.add_run(text)
        r.font.size = Pt(10.5)
        return p

    def add_bullet(text, bold_prefix=""):
        p = doc.add_paragraph(style='List Bullet')
        p.paragraph_format.space_after = Pt(3)
        p.paragraph_format.line_spacing = 1.15
        if bold_prefix:
            r_bold = p.add_run(bold_prefix)
            r_bold.font.bold = True
            r_bold.font.size = Pt(10.5)
            r_bold.font.color.rgb = NAVY
        r_text = p.add_run(text)
        r_text.font.size = Pt(10.5)
        return p

    add_h1("1. Introduction")

    add_h2("1.1 Purpose")
    add_body("This Software Requirements Specification (SRS) provides an exhaustive and structured functional and non-functional baseline for the web application: 'AI-Driven Standardization and Harmonization of Material Codes Across Central Public Sector Enterprises (CPSEs)'. The intended audience comprises academic evaluators for course INT 253 (Web Development in Python Using Django), technical project leads, systems architects, and public enterprise procurement administrators.")

    add_h2("1.2 Scope")
    add_body("The software product being produced is the CPSE Material Harmonization Portal. The application resolves persistent nomenclature and codification misalignment across India's Central Public Sector Enterprises (BHEL, ONGC, IOCL, NTPC, SAIL, GAIL, etc.).")
    add_bullet(" Implements multi-enterprise material codification management across distinct public sector units without modifying or overwriting legacy ERP catalogs.", "Central Multi-Enterprise Repository:")
    add_bullet(" Enforces an immutable zero-overwrite guarantee ensuring original CPSE codes and supplier specifications are 100% retained for audit compliance.", "Zero-Overwrite Guarantee:")
    add_bullet(" Ingests heterogeneous Excel and CSV files via a 3-step ETL wizard with automated column mapping, row preview, and duplicate item isolation.", "Batch Catalog Ingestion:")
    add_bullet(" Evaluates semantic TF-IDF embeddings, RapidFuzz lexical similarity, and technical specification parity matrices to detect duplicate or equivalent equipment.", "Hybrid AI Similarity Core:")
    add_bullet(" Maps divergent enterprise item codes to a canonical standard master catalog (e.g., STD-FST-00001) with fully reversible mapping workflows.", "Canonical Standardization:")
    add_bullet(" Senior technical reviewers verify high/medium confidence match pairs, reject incongruities, or request technical specification corrections.", "Human-in-the-Loop Governance:")

    add_h2("1.3 Definitions, Acronyms, and Abbreviations")
    def_table = doc.add_table(rows=8, cols=2)
    def_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    definitions = [
        ("Term / Acronym", "Definition / Clarification"),
        ("CPSE", "Central Public Sector Enterprise (Government of India owned commercial enterprise)."),
        ("SRS", "Software Requirements Specification (IEEE 830-1998 compliant standard)."),
        ("RBAC", "Role-Based Access Control (Granular user roles: Admin, CPSE Manager, Reviewer, Viewer)."),
        ("JWT", "JSON Web Token (Stateless cryptographic token used for API session authentication)."),
        ("TF-IDF", "Term Frequency - Inverse Document Frequency (Vector space text processing)."),
        ("UOM", "Unit of Measurement (Standardized engineering units, e.g., NOS, METERS, KGS)."),
        ("HSN Code", "Harmonized System of Nomenclature (standard 4 to 8 digit goods taxonomy).")
    ]
    for i, (k, v) in enumerate(definitions):
        row = def_table.rows[i]
        c0, c1 = row.cells[0], row.cells[1]
        c0.width = Inches(1.8)
        c1.width = Inches(4.7)
        if i == 0:
            set_cell_background(c0, "0F2C59")
            set_cell_background(c1, "0F2C59")
            for c in (c0, c1):
                p = c.paragraphs[0]
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                r = p.runs[0] if p.runs else p.add_run(k if c == c0 else v)
                r.font.bold = True
                r.font.size = Pt(9.5)
                r.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
        else:
            set_cell_background(c0, "F1F5F9")
            set_cell_background(c1, "FFFFFF" if i % 2 == 0 else "F8FAFC")
            c0.paragraphs[0].add_run(k).font.bold = True
            c0.paragraphs[0].runs[0].font.size = Pt(9.5)
            c1.paragraphs[0].add_run(v).font.size = Pt(9.5)

    add_h2("1.4 References")
    add_bullet("IEEE Std 830-1998: IEEE Recommended Practice for Software Requirements Specifications.")
    add_bullet("Django Documentation (v5.x/6.x): Web Framework for Perfectionists with Deadlines.")
    add_bullet("Django REST Framework (DRF): RESTful APIs for Python Django, Tom Christie et al.")
    add_bullet("Scikit-Learn Documentation: Machine Learning in Python, Pedregosa et al., JMLR 12.")
    add_bullet("Guidelines for Procurement Harmonization across CPSEs, Department of Public Enterprises (DPE), Ministry of Heavy Industries & Public Enterprises, New Delhi.")

    add_h2("1.5 Overview")
    add_body("The remainder of this specification provides the general system context (Section 2), specific functional and non-functional requirements (Section 3), structural analysis models including Level 0, 1, and 2 DFDs and ER diagrams (Section 4), academic links and verification statements (Sections 5 to 11), and mathematical specifications in Appendix A.")

    # ================= 2. GENERAL DESCRIPTION =================
    add_h1("2. General Description")

    add_h2("2.1 Product Perspective")
    add_body("Different CPSEs in India independently procure and store thousands of engineering parts. The identical physical fastener, valve, or pipe is frequently assigned conflicting internal part numbers. For instance:")
    add_bullet(" MAT-101 (Stainless Steel Hex Bolt M10, Grade 304, IS 1364)", "CPSE A (BHEL):")
    add_bullet(" 50021 (SS Bolt, 10mm Hex Head, SS304, IS 1364)", "CPSE B (ONGC):")
    add_bullet(" BOLT-09 (Stainless Steel Fastener M10, AISI 304, ASTM A193)", "CPSE C (IOCL):")
    add_body("The CPSE Material Harmonization Portal acts as an enterprise AI orchestration hub that reads disparate manifests, extracts engineering attributes, computes multidimensional similarity, and binds equivalent materials to a canonical master code (STD-FST-00001).")

    add_h2("2.2 Product Functions")
    add_bullet(" Authenticates users with JWT tokens and enforces granular permission scopes (Administrator, Reviewer, CPSE Manager, Viewer).", "Enterprise User Management & RBAC:")
    add_bullet(" Ingests Excel (.xlsx/.xls) and CSV sheets with automatic column detection, row previews, and duplicate code isolation.", "Batch Material Manifest Ingestion:")
    add_bullet(" Normalizes engineering acronyms, parses dimension metrics, and executes TF-IDF cosine and RapidFuzz token sorting.", "Hybrid AI Similarity Engine:")
    add_bullet(" Provides side-by-side spec comparison highlighting matching attributes, dimensional disparities, and AI rationale.", "Explainable AI Match Inspector:")
    add_bullet(" Promotes matching pairs to canonical records and tracks lineage of harmonized items.", "Canonical Standard Master:")
    add_bullet(" Maintains an authorized queue for reviewers to approve, reject, or reversibly unmap materials.", "Governance & Review Queue:")
    add_bullet(" Displays real-time KPIs, harmonization progress bars, and bar/pie charts.", "Executive Analytics & CSV Export:")
    add_bullet(" Records user ID, IP address, timestamp, and JSON diffs of state modifications.", "Immutable Compliance Audit Ledger:")

    add_h2("2.3 User Characteristics")
    add_bullet(" Full administrative oversight, CPSE organization onboarding, user credential configuration, and audit ledger review.", "System Administrator:")
    add_bullet(" Domain engineers authorized to verify equivalence recommendations, approve canonical mappings, and record formal reversal justifications.", "Senior Technical Reviewer:")
    add_bullet(" Enterprise stores personnel managing CPSE inventory, uploading batch manifests, and viewing organization catalog items.", "CPSE Store Manager:")
    add_bullet(" Read-only access for vigilance and government auditors inspecting cross-CPSE procurement alignment.", "Government Auditor / Viewer:")

    add_h2("2.4 General Constraints")
    add_bullet("Backend developed in Python using the Django web framework and Django REST Framework.")
    add_bullet("Frontend implemented as a responsive Single Page Application (SPA) using React, TypeScript, and Tailwind CSS.")
    add_bullet("Original CPSE local codes and vendor descriptions must strictly never be overwritten.")
    add_bullet("Authentication must be stateless and managed via JWT tokens.")
    add_bullet("Relational database schema must support SQLite for local development and PostgreSQL for enterprise production.")

    add_h2("2.5 Assumptions and Dependencies")
    add_body("The system assumes access to Python 3.10+ and Node.js v18+ execution environments. Ingested spreadsheets are assumed to provide at least a material code and a textual description in tabular format.")

    # ================= 3. SPECIFIC REQUIREMENTS =================
    add_h1("3. Specific Requirements")

    add_h2("3.1 External Interface Requirements")
    add_h3("3.1.1 User Interfaces")
    add_body("The interface features a dark glassmorphism dashboard theme (#090A0F background, semi-transparent frosted cards, high-contrast off-white typography, and color-coded status badges). Screens include: Executive Dashboard, Material Master Catalog, Batch Ingestion Wizard, AI Matching Engine, Standardized Master Catalog, Review Queue, CPSE Directory, and Compliance Audit Ledger.")

    add_h3("3.1.2 Hardware Interfaces")
    add_body("Server: Minimum 2 CPU Cores, 4 GB RAM, 20 GB SSD. Client: Modern terminal device running Chrome, Edge, Firefox, or Safari.")

    add_h3("3.1.3 Software Interfaces")
    add_body("Django REST Framework serializes data over HTTP/JSON. SimpleJWT handles cryptographic access (1 day) and refresh (7 days) tokens. Pandas and OpenPyXL parse uploaded spreadsheets. Scikit-learn executes TF-IDF matrix generation and RapidFuzz executes fast string metrics.")

    add_h3("3.1.4 Communications Interfaces")
    add_body("Standard RESTful communication over HTTP/HTTPS with JSON payloads and Authorization: Bearer <JWT_TOKEN> request headers.")

    add_h2("3.2 Functional Requirements")
    
    fr_list = [
        ("3.2.1 User Authentication and RBAC", 
         "Validates user credentials via PBKDF2 hashing; returns signed HMAC-SHA256 JWT access and refresh tokens. Restricts sensitive API routes based on user roles (Admin, Reviewer, CPSE Manager, Viewer)."),
        ("3.2.2 CPSE Organization Management",
         "Maintains public sector enterprise profiles (BHEL, ONGC, IOCL, etc.), contact details, and enforces organization-level data isolation."),
        ("3.2.3 CPSE Material Master Inventory",
         "Provides full CRUD operations for individual material records, dynamic category-specific JSON technical specifications, and duplicate code prevention within the enterprise."),
        ("3.2.4 Batch Ingestion (Excel/CSV) & Column Mapping",
         "3-step ingestion wizard that parses spreadsheets, auto-maps header columns using fuzzy regex matching, previews records, and bulk ingests items while tracking row-level errors in ImportHistory."),
        ("3.2.5 Hybrid AI Material Matching Engine",
         "Executes multi-stage similarity analysis: acronym expansion (SS -> stainless steel), regex dimension extraction, RapidFuzz token-sort similarity, TF-IDF cosine vector similarity, and compatibility matrix evaluation."),
        ("3.2.6 Side-by-Side Equivalence Verification",
         "Visual modal presenting item A vs. item B attributes, component score breakdown (text, semantic, attribute), verified compatible features, and conflict warnings."),
        ("3.2.7 Canonical Standard Master & Lineage",
         "Maintains central standardized codes (STD-FST-00001) linked to multiple CPSE local codes, tracking versioning and backward traceability."),
        ("3.2.8 Review Queue & Reversible Mapping Workflow",
         "Enables authorized reviewers to approve equivalence, reject candidates, request corrections, or reversibly unmap materials with mandatory audit justification."),
        ("3.2.9 Executive Analytics & CSV Catalog Export",
         "Aggregates enterprise inventory metrics, calculates harmonization velocity percentages, renders visual charts, and exports full harmonized catalog CSVs."),
        ("3.2.10 Compliance Audit Ledger",
         "Automatically records an immutable log of all model state mutations, capturing user ID, IP address, timestamp, action type, and JSON snapshots of old versus new state.")
    ]
    for title, desc in fr_list:
        add_h3(title)
        add_body(desc)

    add_h2("3.5 Non-Functional Requirements")
    add_bullet("Transactional REST queries execute in <= 150 ms; AI similarity matching completes in <= 50 ms per pair; spreadsheet ingestion processes >= 500 rows per second.", "3.5.1 Performance:")
    add_bullet("Zero-loss guarantee for CPSE source records; ACID transactional integrity enforced across all batch mapping operations.", "3.5.2 Reliability:")
    add_bullet("99.9% uptime design target; stateless architecture allowing horizontal scaling behind reverse proxies.", "3.5.3 Availability:")
    add_bullet("PBKDF2 SHA-256 password hashing (720,000+ iterations); HMAC-SHA256 JWT tokens; server-side permission validation on all endpoints.", "3.5.4 Security:")
    add_bullet("Decoupled Django application architecture (accounts, organizations, materials, matching, harmonization, analytics); TypeScript interfaces.", "3.5.5 Maintainability:")
    add_bullet("Platform-agnostic Python/Node codebase; dual SQLite and PostgreSQL support.", "3.5.6 Portability:")

    add_h2("3.7 Design Constraints & 3.9 Other Requirements")
    add_body("Styled using Tailwind CSS v4 design specifications. All tabular data and audit lineage manifests export in RFC 4180 compliant CSV format.")

    # ================= 4. ANALYSIS MODELS =================
    add_h1("4. Analysis Models")

    add_h2("4.1 Data Flow Diagrams (DFD)")

    add_h3("4.1.1 DFD Level 0 (Context Level Diagram)")
    add_body("The Context Diagram illustrates external entities interacting with the CPSE Harmonization Portal:")
    add_bullet("Submit spreadsheet manifests, query material catalog, view review queues, and receive JWT tokens.", "CPSE Store Managers & Reviewers:")
    add_bullet("Export harmonized master catalogs and inspect immutable compliance logs.", "Government Procurement Auditors:")
    add_bullet("Onboard new CPSE enterprises, manage user permissions, and configure system matching thresholds.", "System Administrator:")

    add_h3("4.1.2 DFD Level 1 (High-Level Process Decomposition)")
    add_body("Decomposes the system into four core functional processes: (1.0) Spreadsheet Ingestion & ETL, (2.0) AI Hybrid Matching Engine, (3.0) Review Queue & Governance, and (4.0) Executive Analytics & Reporting.")

    add_h3("4.1.3 DFD Level 2 (AI Matching and Harmonization Process)")
    add_body("Illustrates internal AI matching stages: (2.1) Acronym Expansion & Text Normalization -> (2.2) Regex Specification Extraction -> (2.3) Fuzzy RapidFuzz Token Matcher -> (2.4) Scikit-Learn TF-IDF Cosine Similarity -> (2.5) Compatibility Matrix Verification -> (2.6) Weighted Score Aggregation -> (2.7) Confidence Tiering.")

    add_h2("4.2 Entity-Relationship (ER) Model")
    add_body("The relational schema consists of: ORGANIZATION, USER, CATEGORY, UOM, MATERIAL, STANDARDIZED_MATERIAL, MATERIAL_MAPPING, MATCH_RUN, MATCH_CANDIDATE, and AUDIT_LOG. Crucially, MATERIAL and STANDARDIZED_MATERIAL are decoupled through the MATERIAL_MAPPING junction table, guaranteeing that local CPSE records remain unaltered.")

    # ================= 5. GITHUB, DEPLOYMENT & PROOF SECTIONS =================
    add_h1("5. GitHub Repository Link")
    add_body("The complete project source code, database seeding scripts, test suites, and frontend assets are maintained at:")
    add_bullet("https://github.com/dasha-alok/MaterialHarmonization", "Repository URL:")
    add_bullet("main (Production Release), development (Feature Staging)", "Primary Branches:")

    add_h1("6. Deployed Application Link")
    add_body("The web application is configured for deployment and continuous assessment testing:")
    add_bullet("http://localhost:5173/ (Single Page Application)", "Frontend Application:")
    add_bullet("http://127.0.0.1:8000/api/ (Django REST Framework Root)", "Backend REST API:")
    add_bullet("http://127.0.0.1:8000/admin/ (Django Superuser Portal)", "Administrative Panel:")

    add_h1("7–11. Institutional Verification & Proof Statements")
    add_bullet("This software project is developed for Continuous Assessment 3 in INT 253 (Web Development in Python Using Django). Commercial client revenue, transaction IDs, client GST registration, and customer location proofs are officially waived as per university course guidelines.", "Academic Exemption Notice:")
    add_bullet("Non-commercial academic evaluation.", "Section 7 (Client Approval):")
    add_bullet("School of Computer Science & Engineering, Academic Campus.", "Section 8 (Client Location):")
    add_bullet("Academic Project Prototype (No financial processing).", "Section 9 (Transaction ID):")
    add_bullet("Submission verified through University Learning Management System (LMS).", "Section 10 (Email Acknowledgement):")
    add_bullet("Academic / Non-Commercial Educational Prototype.", "Section 11 (GST Number):")

    # ================= A. APPENDICES =================
    add_h1("A. Appendices")

    add_h2("A.1 Appendix 1: API Endpoint Specifications")
    api_table = doc.add_table(rows=11, cols=4)
    api_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    api_headers = ["HTTP Verb", "Endpoint URI", "Required Role", "Functional Description"]
    h_row = api_table.rows[0]
    for j, text in enumerate(api_headers):
        c = h_row.cells[j]
        set_cell_background(c, "0F2C59")
        set_cell_margins(c, 80, 80, 80, 80)
        p = c.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = p.add_run(text)
        r.font.bold = True
        r.font.size = Pt(9)
        r.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)

    endpoints = [
        ("POST", "/api/accounts/login/", "AllowAny", "Authenticates user; returns JWT access & refresh tokens."),
        ("GET", "/api/accounts/me/", "Authenticated", "Retrieves authenticated user profile, role, and CPSE scope."),
        ("GET, POST", "/api/organizations/", "Admin / Auth", "Lists all CPSE enterprises; onboards new enterprise."),
        ("GET, POST", "/api/materials/", "CPSE Manager", "Lists CPSE materials with filtering; registers new item."),
        ("POST", "/api/materials/upload-preview/", "CPSE Manager", "Uploads Excel/CSV; returns auto-detected column mappings."),
        ("POST", "/api/materials/execute-import/", "CPSE Manager", "Executes bulk database ingestion with duplicate isolation."),
        ("GET", "/api/matching/candidates/", "Authenticated", "Lists AI match candidates with confidence filter."),
        ("POST", "/api/matching/run/", "CPSE Manager", "Executes on-demand hybrid AI matching job."),
        ("POST", "/api/harmonization/mappings/batch/", "Reviewer / Admin", "Promotes equivalent items to canonical standard code."),
        ("GET", "/api/analytics/dashboard-summary/", "Authenticated", "Computes live KPIs, velocity percentages, and charts.")
    ]
    for i, data in enumerate(endpoints):
        row = api_table.rows[i+1]
        bg = "F8FAFC" if i % 2 == 1 else "FFFFFF"
        for j, val in enumerate(data):
            cell = row.cells[j]
            set_cell_background(cell, bg)
            set_cell_margins(cell, 60, 60, 80, 80)
            p = cell.paragraphs[0]
            run = p.add_run(val)
            run.font.size = Pt(8.5)
            if j == 0:
                run.font.bold = True
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER

    add_h2("A.2 Appendix 2: Mathematical Formulation of Hybrid Matching Engine")
    add_body("The hybrid similarity score S_overall(A, B) between Item A and Item B is calculated as:")
    add_body("S_overall = (w_t * S_fuzzy) + (w_s * S_semantic) + (w_a * S_attr)")
    add_body("Where weights satisfy w_t + w_s + w_a = 1.0 (Default: w_t = 0.35, w_s = 0.35, w_a = 0.30).")
    add_bullet("Token sort ratio of normalized descriptions using RapidFuzz.", "S_fuzzy (Lexical Score):")
    add_bullet("Cosine similarity of sublinear TF-IDF character/word n-gram vector embeddings.", "S_semantic (Vector Score):")
    add_bullet("Discrete compatibility score evaluating Unit of Measure (UOM), Material Grade, Category, and Dimensions.", "S_attr (Attribute Score):")
    add_bullet("If critical attributes conflict (e.g. incompatible UOM or conflicting pressure ratings), a mandatory 50% penalty downgrade factor is applied: S_final = S_overall * 0.50.", "Penalty Downgrade:")

    # Output path
    output_path = r"c:\Users\dasha\OneDrive\Desktop\MaterialHarmonization\SRS_Report_INT253_Alok_Dash.docx"
    doc.save(output_path)
    print(f"Document successfully created at: {output_path}")

if __name__ == "__main__":
    create_srs_document()
