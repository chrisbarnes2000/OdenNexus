# ODEN Nexus → RapportVerse: Inbound Integration & Bridge Guide
**Document Version:** 1.0.0  
**Target Platform:** RapportVerse (`https://rapprt.space`)  
**Source Platform:** ODEN Nexus (Observational Diagnostic Entry Network)  
**Lead Architect:** Chris Barnes (`Chris.Barnes.2000@me.com`)  

---

## 1. Executive Summary & Objective
This guide provides the **RapportVerse** engineering and product team with everything needed to complete the bidirectional trust bridge between **ODEN Nexus** and **RapportVerse**.

When an investigator, civic researcher, or systems analyst exports an evidentiary topology from ODEN (`oden-rapportverse-sync.json`), this guide defines:
1. **Schema Parsing & Validation**: How RapportVerse ingests ODEN graph nodes, edges, and qualitative Maister trust metrics.
2. **Radial Orbit Mapping**: How ODEN node categories and Trust Quotients ($T$) map directly to RapportVerse’s 4 concentric visualizer orbits (Intimates, Allies, Network, Periphery).
3. **UI/UX & Reciprocal Badging**: How RapportVerse displays ODEN evidentiary provenance tags and provides a reciprocal link/import trigger back to ODEN.

---

## 2. Ingestion Schema Specification (`oden-rapportverse-sync.json`)

### A. TypeScript Interface Definition
To implement the parser in RapportVerse's `/src/lib/importEngine.ts` (or equivalent contact importer), use the following TypeScript interface:

```typescript
export interface OdenSyncPayload {
  $schema?: string;
  source: "ODEN Nexus";
  version: string;
  exportDate: string;
  partner: "RapportVerse (https://rapprt.space)";
  topology: {
    totalEntities: number;
    totalRelationships: number;
    contacts: OdenSyncContact[];
  };
}

export interface OdenSyncContact {
  id: string;
  name: string;
  category: 
    | "actor" | "suspect" | "victim" | "witness" 
    | "institution" | "document" | "event" | "financial" 
    | "concept" | "family" | "prosecution" | "defense" | "judge" | string;
  description: string;
  trustMetrics: {
    credibilityScore: number;       // 1 - 10 (C)
    reliabilityScore: number;       // 1 - 10 (R)
    intimacyScore: number;          // 1 - 10 (I)
    selfOrientation: number;        // 1 - 10 (S, Denominator)
    calculatedTrustQuotient: string; // T = (C + R + I) / S
  };
  tags: string[];                   // e.g. ["witness", "ODEN-Bridge"]
  connectedEntities: string[];      // Array of target entity IDs
}
```

---

## 3. Orbit Placement & Trust Equation Mapping

In ODEN, the Maister Trust Equation is normalized as:
$$T = \frac{\text{Credibility } (C) + \text{Reliability } (R) + \text{Intimacy } (I)}{\text{Self-Orientation } (S)}$$

### A. Dynamic Orbit Assignment Algorithm
When importing ODEN nodes into RapportVerse’s D3/SVG concentric radar visualizer:

| Calculated Trust Quotient ($T$) | RapportVerse Trust Orbit | Visual Radius ($r$) | Suggested Color Accent |
| :--- | :--- | :--- | :--- |
| **$T \ge 6.50$** | **Intimates / Core Allies** | $r \le 0.25$ | `#f59e0b` (Amber Gold) |
| **$4.00 \le T < 6.50$** | **Close Partners / Collaborators** | $0.25 < r \le 0.50$ | `#10b981` (Emerald) |
| **$2.00 \le T < 4.00$** | **Extended Network / Active** | $0.50 < r \le 0.75$ | `#38bdf8` (Sky Blue) |
| **$T < 2.00$** | **Periphery / High Friction** | $0.75 < r \le 1.00$ | `#f43f5e` (Rose / Muted) |

### B. Suggested Category Translation Matrix
If RapportVerse categorizes contacts by domain role, map ODEN types as follows:

```typescript
export function mapOdenCategoryToRapportVerse(odenType: string): string {
  switch (odenType) {
    case 'victim':
    case 'witness':
    case 'family':
      return 'Personal / Trusted';
    case 'institution':
    case 'prosecution':
    case 'defense':
    case 'judge':
      return 'Institutional / Professional';
    case 'financial':
      return 'Transactional / Sponsor';
    case 'suspect':
      return 'Caution / High Friction';
    default:
      return 'General Network';
  }
}
```

---

## 4. UI Implementation Checklist for RapportVerse

### 1. Ingestion / Import Modal
Add an **"Import from ODEN Nexus"** option inside RapportVerse's contact import suite (alongside CSV, vCard, and LinkedIn Takeout):
- **File Input**: Accept `.json` files matching `source: "ODEN Nexus"`.
- **Fuzzy Deduplication**: Match `contact.name` against existing RapportVerse contacts. If an overlap exists, offer:
  - *Option A: Update Trust Scores with ODEN Provenance*.
  - *Option B: Merge Relationship Bridges*.
  - *Option C: Keep as Distinct Evidentiary Profile*.

### 2. Contact Detail Badge & Provenance
On the contact profile drawer (`DrawerProfileCard.tsx` / `ContactDetailDrawer.tsx`):
- Display a small pill: `🛡️ ODEN Verified Bridge`.
- Show breakdown of Maister sliders:
  - **Credibility**: $C/10$
  - **Reliability**: $R/10$
  - **Intimacy**: $I/10$
  - **Self-Orientation**: $S/10$
- Display connected nodes as mutual allies/links in the D3 Graph or Tree view.

### 3. Reciprocal Link & Footer Reference
In RapportVerse's footer (`Footer.tsx` or `AboutPage.tsx`), provide a reciprocal partner link:
```tsx
<a 
  href="https://ais-dev-i6isxlngvcml7cwxt7iust-154621295711.us-east5.run.app/#rapportverse" 
  target="_blank" 
  rel="noopener noreferrer"
  className="text-accent hover:underline flex items-center gap-1 font-mono text-xs"
>
  <span>Connected to ODEN Nexus</span>
  <ExternalLink size={12} />
</a>
```

---

## 5. Sample Import Code Snippet (for RapportVerse `/src/lib/importEngine.ts`)

```typescript
import { OdenSyncPayload } from '../types';

export function parseOdenJson(jsonString: string) {
  try {
    const data: OdenSyncPayload = JSON.parse(jsonString);
    if (data.source !== "ODEN Nexus" || !data.topology?.contacts) {
      throw new Error("Invalid ODEN synchronization payload structure.");
    }

    return data.topology.contacts.map(item => ({
      name: item.name,
      notes: `[ODEN Import - ${item.category.toUpperCase()}] ${item.description}`,
      trustScore: parseFloat(item.trustMetrics.calculatedTrustQuotient) || 5.0,
      tags: [...item.tags, "ODEN-Sync"],
      sourceRef: "ODEN Nexus",
      rawMetrics: item.trustMetrics
    }));
  } catch (err) {
    console.error("ODEN Import Error:", err);
    throw err;
  }
}
```

---

## 6. Support & Bilateral Coordination
For questions, schema enhancements, or webhook automation inquiries:
- **Lead Architect**: Chris Barnes (`Chris.Barnes.2000@me.com`)
- **ODEN Nexus Sandbox**: `#rapportverse` alignment zone active in current build.
