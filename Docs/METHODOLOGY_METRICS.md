# ODEN Structural Intelligence Methodology

This document defines the metrics used to quantify the "rigidity" and "integrity" of an investigation within the Nexus environment.

## 📊 Core Metrics

### 1. Structural Health
*   **Definition**: The compliance rate of the investigation against methodology audit rules.
*   **Formula**: `(Passed Audit Rules / Total Audit Rules) * 100`
*   **Significance**: A high health score indicates that the system has successfully passed checks for duplicate entities, orphaned references, and temporal consistency.

### 2. Structural Integrity (Groundedness)
*   **Definition**: The ratio of entities anchored to physical evidence or high-confidence verification.
*   **Formula**: `(Nodes with Sources OR High Confidence / Total Active Nodes) * 100`
*   **Significance**: Measures the "receipts per claim" ratio. Vital for distinguishing between speculative narrative and archived fact.

### 3. Network Density
*   **Definition**: The ratio of actual relational links to the total possible number of links within the current entity pool.
*   **Formula**: `E / (N * (N-1) / 2)` (where E = Edges, N = Nodes)
*   **Significance**: 
    *   **Low Density (0-15%)**: Indicates an early-stage or "needle-in-a-haystack" investigation.
    *   **High Density (>40%)**: Indicates a highly collaborative cell, a tightly-coupled institutional network, or advanced case maturity.

### 4. Network Gravity (Centralization)
*   **Definition**: The concentration of "relational mass" within the top tier of connectors.
*   **Formula**: `(Total Connections of Top 20% of Nodes) / (Total Connections in System)`
*   **Significance**: 
    *   **High Gravity**: The system relies on a few "Key Nodes" or gatekeepers. 
    *   **Low Gravity**: The system is distributed; no single actor dominates the relational landscape.

### 5. Blueprint Progress
*   **Definition**: The sequential advancement through the tactical investigation phases.
*   **Formula**: `(Nodes mapped to Phase ID / Total Phases in Blueprint) * 1.0` (weighted by completion status).
*   **Significance**: Tracks the transition from "Ingestion" to "Validation" to "Synthesis".

---

## 🛡️ The Guardian Philosophy

ODEN is a **Research Platform**, not a data cleaner. 

### "Looping In" vs "Eradication"
Unlike standard graph databases that purge orphaned data, the ODEN Guardian **flags** discrepancies for the approval queue. 
*   **Orphaned Edges**: Seen as "Broken Leads" that require a missing node to be surfaced or an existing link to be refined.
*   **Ghost References**: Identified as "Relational Gaps" rather than software bugs.
*   **Resolution Protocol**: All discrepancies are surfaced in the **Integrity Workbench** for user-controlled remediation.
