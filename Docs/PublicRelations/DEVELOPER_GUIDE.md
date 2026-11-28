# RapportVerse Developer & Topology Integration Guide

## 1. Integration Scope
This specification describes the data interchange format between ODEN Nexus and the RapportVerse contact visualizer.

## 2. JSON Interchange Schema (`oden-rapportverse-sync.json`)

```json
{
  "$schema": "https://rapprt.space/schemas/v1/topology.json",
  "source": "ODEN Nexus",
  "version": "1.0.0",
  "exportDate": "2026-09-21T16:00:00.000Z",
  "partner": "RapportVerse (https://rapprt.space)",
  "topology": {
    "totalEntities": 12,
    "totalRelationships": 8,
    "contacts": [
      {
        "id": "node-101",
        "name": "Jane Doe",
        "category": "witness",
        "description": "Primary eyewitness to 2024 transaction log",
        "trustMetrics": {
          "credibilityScore": 8,
          "reliabilityScore": 9,
          "intimacyScore": 7,
          "selfOrientation": 2,
          "calculatedTrustQuotient": "8.50"
        },
        "tags": ["witness", "ODEN-Bridge"],
        "connectedEntities": ["node-102", "node-105"]
      }
    ]
  }
}
```

## 3. Integration Points in ODEN Codebase
- **Zone Component**: `/src/zones/rapportverse/RapportVerseBridge.tsx`
- **UI State Router**: `/src/shared/hooks/useUIState.ts` (`tab=rapportverse` or `#rapportverse`)
- **Global Footer Trigger**: `/src/shared/components/layout/Footer.tsx`
- **Search Dispatcher**: `/src/shared/components/workbench/SearchResults.tsx`
