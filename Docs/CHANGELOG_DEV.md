# Developer Changelog (High-Frequency Internal Engineering Log)

This log records granular engineering actions, modified functions, refactorings, test outputs, and diagnostic findings for every single work turn, per ITIL v4 Release & Deployment Management (ITIL Practice 4.2.5).

---

## [0.6.6-dev.03] - 2026-11-30
### Changed
- **Direct Persistent Footer Routing (`Footer.tsx`, `QuickStart.tsx`)**: Converted the `Kayla Glass (RedLotus)` attribution link in the persistent footer and Quick Start footer bar to open the in-app **Origins & Lineage** view (`#origins`) directly via `onOpenOrigins()`, removing the redundant `Origins & Credit` button.
- **Dedicated Foundational Quotes & Tenets Section (`OriginsHistory.tsx`, `public/origins.html`)**: Added a dedicated Chapter 02 showcase (`#origins-ch-2` / `#tenets`) with three museum-editorial accent-ruled quote plates highlighting Kayla Glass's canonical phrases verbatim: **`"Present, Don't Conclude!"`**, **`"ODEN: Observational Diagnostic Entry Network"`**, and **`"ODEN Investigative Methodology & Computational Framework."`**.
- **Editorial Precision Sweep (`OriginsHistory.tsx`, `public/origins.html`, `MIRROR_REVIEW_REDLINES_AND_CALLOUTS.md`, `BARNESVENTURES_PORTFOLIO_COPY.md`, `PROVENANCE_AND_ATTRIBUTION.md`, `PARTNERSHIP.md`, `01_ATTRIBUTION_IP_BOUNDARY_AND_CONFIDENTIALITY_MOU.md`, `README.md`, `public/llms.txt`, `public/LLMs.txt`)**:
  - Distinguished confirmed independent use in AI industry research from inquiries/expressed interest in human trafficking and OSINT workflows.
  - Explicitly clarified **`"ODEN: Observational Diagnostic Entry Network"`** as Kayla Glass's original name and acronym and **"Nexus"** as the derivative designation, alongside **`"ODEN Investigative Methodology & Computational Framework."`** and **`"Present, Don't Conclude!"`**.
  - Clarified **ODEN-AI (`oden-ai.com`)** already maintains a public-facing platform currently in final stages of development ahead of broader commercial launch, while its underlying nonpublic codebase, specialized implementations, and ongoing development remain independent of ODEN Nexus.
  - Added Cover Story p. 6 Redline (`CS-4`): `"Every venture I've founded..."` → `"Across the ventures I've founded and the platforms I've helped extend, there is a common thread: they exist to serve people who have been overlooked by existing systems."`
- **Confirmation Reply (`Docs/Social/Drafts/RedLotus_Reply_3_Confirmation.md`)**: Drafted follow-up confirmation to Kayla Glass summarizing all refinements folded into `0.6.6`.

## [0.6.6-dev.02] - 2026-11-28
### Added
- **In-App & Static Origins Broadsheets (`src/zones/origins/OriginsHistory.tsx`, `public/origins.html`)**: Implemented `#origins` / `#history` / `#about` hash routing (`useUIState.ts`, `App.tsx`, `Navigation.tsx`, `Footer.tsx`, `QuickStart.tsx`, `SearchResults.tsx`) and standalone `/origins.html` page detailing Kayla Glass (RedLotus)'s authorship, ODEN's March 2026 OSINT/human trafficking traction, and Christopher Barnes's 2025–2026 court-system context.
- **Editorial Redlines, Portfolio Copy & Starter Agreements**: Created `MIRROR_REVIEW_REDLINES_AND_CALLOUTS.md`, `BARNESVENTURES_PORTFOLIO_COPY.md`, `RedLotus_Reply_2_and_Agreements.md`, and the 3-document starter suite in `Docs/Agreements/` (`01_ATTRIBUTION_IP_BOUNDARY_AND_CONFIDENTIALITY_MOU.md`, `02_NON_COMMERCIAL_SHOWCASE_AND_REFERRAL_STARTER.md`, `03_COMMERCIAL_LICENSE_AND_RECIPROCAL_TERM_SHEET.md`).

### Changed
- **Attribution & Terminology Sync**: Updated `PROVENANCE_AND_ATTRIBUTION.md`, `README.md`, `PARTNERSHIP.md`, `public/llms.txt`, and `public/LLMs.txt` to use `"Kayla Glass (RedLotus)"`, `"ODEN investigative methodology and computational framework"`, all three official URLs (`unverifiableonline.com`, `odensystem.com`, `oden-ai.com`), and `2025` (Barnes Ventures) vs. `2026` (ODEN Nexus) timeline separation.

## [0.6.6-dev.01] - 2026-11-28
### Security
- **Dependabot & `npm audit` Remediation (`package.json`, `package-lock.json`)**:
  - Updated direct dependency ranges: `@google/genai` (`^1.52.0`), `fast-xml-parser` (`^5.12.1`), `mammoth` (`^1.13.0`), `vite` (`^6.4.6`), and `tsx` (`^4.23.15`), and removed the redundant `vite` entry from `devDependencies`.
  - Refreshed `package-lock.json` via non-breaking `npm audit fix` without `--force`, bringing `npm audit` from 22 vulnerabilities (2 critical, 9 high, 8 moderate, 3 low) to **0 vulnerabilities** (`@xmldom/xmldom@0.8.15`, `nanoid@3.3.20`, `ws@8.23.1`, `browserslist@4.29.6`, `postcss@8.5.34`, `baseline-browser-mapping@2.11.40`, `esbuild@0.28.2`, `fast-xml-parser@5.12.1`, `@babel/core@7.29.16`, `protobufjs@7.6.6`, `proxy-addr@2.0.8`, `body-parser@1.20.9`, `qs@6.16.2`, `source-map-js@1.2.4`, `vite@6.4.6`).

### Changed
- **Version Alignment (`0.6.6`)**: Updated version references in `package.json`, `README.md`, `public/llms.txt`, and `Docs/CHANGELOG.md` for `v0.6.6` auto-tagging.

### Verified
- `npm audit` reported 0 vulnerabilities across 393 packages.
- `npm run lint` (`tsc --noEmit`) and `npm run build` (`vite build` + `esbuild server.ts`) completed with 0 errors.
- Runtime smoke tests verified `/api/health`, `/api/docs/changelog`, `parseMARCXML`, and `mammoth.extractRawText` against the upgraded packages.

## [0.6.5-dev.05] - 2026-11-28
### Changed
- **Package & App Metadata (`package.json`, `metadata.json`, `index.html`)**:
  - Bumped `package.json` version from `0.6.4-proto` to `0.6.5-proto`, added `description`, `author` (`Christopher Barnes (Barnes Ventures / RapportVerse)`), and `contributors` (`RedLotus (Original ODEN System & Methodology)` — `https://odensystem.com`).
  - Updated `metadata.json` description to credit RedLotus's original ODEN system and methodology while preserving `name` (`"ODEN Nexus"`), permissions, and capabilities.
  - Synced `index.html` meta `description` and `og:description` with `metadata.json`.
- **Web Manifests & Public Error Pages (`public/site.webmanifest`, `public/manifest.json`, `public/400.html`, `public/404.html`, `public/500.html`)**:
  - Updated `short_name` to `ODEN Nexus` and synced `description` in both manifest files.
  - Updated `<title>` tags to `ODEN Nexus Diagnostic Matrix` and aligned footer attribution across `400.html`, `404.html`, and `500.html` to credit both RedLotus (`odensystem.com`) and Barnes Ventures / RapportVerse (`rapprt.space`).

## [0.6.5-dev.04] - 2026-11-28
### Added
- **Provenance & Attribution Audit (`/Docs/Audits/PROVENANCE_AND_ATTRIBUTION.md`)**: Formally separated RedLotus's original ODEN system, Traceability Matrix methodology, and prior/parallel concepts (March FOIA drafting, AI assistant, briefings, methodology auditing) from ODEN Nexus's independent enhancements (`Guardian`, `IdentityManager`, `ODENAI`, BYOK AES-GCM, PII redaction, temporal playback, WCAG/Sensory Calm, `#rapportverse` bridge), and verified `NARA Digital Vaults` is an inactive placeholder card.
- **Collaborator Response & Licensing Draft (`/Docs/Social/Drafts/RedLotus_Reply_and_Licensing_Proposal.md`)**: Drafted transparent response to RedLotus covering Mirror Review pre-publication hold status, attribution fixes, private repo access handling, and 3 commercialization/revenue-share options.

### Changed
- **Public & Internal Attribution Docs**: Updated `README.md`, `public/llms.txt`, `public/LLMs.txt`, `Docs/PublicRelations/PARTNERSHIP.md`, `Docs/Social/Collaborator_Relations.md`, `Docs/INDEX_AUDIT.md`, and `Docs/STRUCTURE.md` to credit RedLotus (`odensystem.com`) as original creator/developer of ODEN and scope Barnes Ventures / RapportVerse to Nexus enhancements.
- **Sandbox Tier Clarity (`PremiumSettings.tsx`)**: Updated Pro/Enterprise UI copy to state explicitly that controls are non-commercial, pre-revenue sandbox preview keys with no live billing.

## [0.6.5-dev.03] - 2026-11-27
### Changed
- **Branding & Attribution Alignment**:
  - Updated `Header.tsx`, `QuickStart.tsx`, and `AIAssistant.tsx` from `ODEN` to `ODEN NEXUS` / `ODEN Nexus` for consistent product naming.
  - Updated `Footer.tsx` and `QuickStart.tsx` bottom copy to explicitly credit **RedLotus (`odensystem.com`)** as the original creator of ODEN and its methodology, while scoping the copyright notice strictly to **ODEN Nexus enhancements © Barnes Ventures / RapportVerse**.
- **Pre-Flight Gate**: Verified with `tsc --noEmit` and `vite build`.

## [0.6.5-dev.02] - 2026-09-21
### Added
- **Governance Framework Suite**: Integrated official governance documents:
  - `/Docs/DELEGATION_AND_CHECKIN.md`: 5-point delegation checklist and 3-5 day badgering/check-in protocol.
  - `/Docs/FSD_SPECIFICATION.md`: Functional Specification Document standard per IEEE 830-1998 and role authority matrix.
  - `/Docs/ITIL_GOVERNANCE.md`: ITIL v4 / ITSM Service Management policy, change enablement gates, RCA protocol.
  - `/Docs/SPRINT_CEREMONIES.md`: Agile sprint lifecycle, poker story point baselines, and Kaizen retrospective engine.
  - `/Docs/PublicRelations/RAPPORTVERSE_INBOUND_INTEGRATION_GUIDE.md`: Inbound ingestion schema and UI mapping handbook for the RapportVerse engineering team.
  - `/Docs/NASAAudits/AUDIT_SUMMARY_SCORECARD.md`: NASA JPL Power of 10 & WCAG AA System-wide compliance scorecard.

### Verified
- `tsc --noEmit` passed with 0 errors and 0 warnings.
- `vite build` completed successfully.

---

## [0.6.5-dev.01] - 2026-09-21
### Added
- **RapportVerse Alignment Zone (`/src/zones/rapportverse/RapportVerseBridge.tsx`)**:
  - Implemented Concentric Trust Orbit visualizer with interactive SVG radar.
  - Implemented David Maister Trust Equation Calculator ($T = \frac{C + R + I}{S}$).
  - Integrated Sensory Calm soft emerald theme overlay (`#0d1611`).
  - Integrated `.json` topology export engine.
- **Routing & Navigation**:
  - Enhanced `useUIState.ts` with URL hash `#rapportverse` and query parameter detection.
  - Updated `App.tsx` tab switch matrix to support `activeTab === 'rapportverse'`.
  - Added secret trigger button in `Footer.tsx` and OmniSearch dispatcher in `SearchResults.tsx`.
- **PR Documentation Suite**:
  - Created `/Docs/PublicRelations/PARTNERSHIP.md`.
  - Created `/Docs/PublicRelations/BRAND_BRIEF.md`.
  - Created `/Docs/PublicRelations/DEVELOPER_GUIDE.md`.
  - Created `/Docs/PublicRelations/HCI_GUIDELINES.md`.
