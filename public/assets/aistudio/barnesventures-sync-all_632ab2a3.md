# BarnesVentures GoldenSource SYNC Protocol (2026.12.sync-v1)
**Target Environment**: ALL BARNES VENTURES ECOSYSTEM (7+ DEV ENVIRONMENTS)
**GoldenSource Hub**: https://barnesventures.site (Dev: https://ais-dev-pj5zodcrwxomjq2fk52rjr-154621295711.us-east5.run.app)
**App Release**: v2.5.4 · Generated 2026-12-03T00:25:56.816Z

You are syncing a downstream BarnesVentures application with the **BarnesVentures GoldenSource**.
Do not overwrite domain-specific product features; align shared branding, copy, attributions, 16+ verification, AidBase feedback forms, and public legal/careers backlinks below.

## Target Portfolio Specification
- **RapportVerse** (`rapportverse` · NeuroDiverse Support · https://Rapprt.space/): A visual-first relationship intelligence and qualitative trust-mapping platform built for professionals who experience burnout, masking fatigue, or alienation inside transactional social networks. | AidBase Form: `pd6WGk8WX90jidw5ri8k2`
- **Ascend ATS** (`ascend-ats` · NeuroDiverse Support · https://ascend-ats.ai.studio/): A safety-critical, privacy-first Applicant Tracking System built to replace opaque, keyword-gamed recruiting funnels with deterministic skills-matching and verified job transparency. | AidBase Form: `pd6WGk8WX90jidw5ri8k2`
- **Mentra Collective** (`mentra-collective` · NeuroDiverse Support · https://mentra-collective.ai.studio/): An educational quantitative finance, equity derivatives, and community investment platform built for neurodivergent learners and newcomers intimidated by institutional trading software. | AidBase Form: `pd6WGk8WX90jidw5ri8k2`
- **MiniBarnMaster** (`minibarnmaster` · Family Ventures · https://minibarnmaster.ai.studio/): A weather-resilient custom shed, barn, and geodesic dome design platform built under Lake Tapps, Washington parent brand NorthWestSheds (NWSheds.com). | AidBase Form: `pd6WGk8WX90jidw5ri8k2`
- **LifeCreatesArt** (`lifecreatesart` · Family Ventures · https://lifecreatesart.ai.studio/): A fine-art portfolio, print-order inquiry, and cloud asset-management platform built for Pacific Northwest artist Tina Croft Barnes. | AidBase Form: `pd6WGk8WX90jidw5ri8k2`
- **ODEN Nexus** (`oden-nexus` · Legal / Educational · https://oden-nexus.ai.studio/): Observational Diagnostic Entry Network Derivative: a local-first legal evidence-mapping and structural integrity enhancement layer built atop the original ODEN system by Kayla Glass (RedLotus). | AidBase Form: `pd6WGk8WX90jidw5ri8k2`

## 1. Branding, Assets & Accessibility Baseline
- Crest Logo URL: `https://barnesventures.site/assets/aistudio/BarnesVenturesLogo1_crest_512.png`
- Header Banner URL: `https://barnesventures.site/assets/aistudio/BarnesVenturesHeader_04b26142.jpeg`
- Founder Portrait URL: `https://barnesventures.site/assets/aistudio/Chris1_e544347d.png`
- Dark Bento Palette: Canvas `#060E1E`, Surface `#0B1528`, Primary Sky `#38BDF8`, Verified Emerald `#10B981`.
- Accessibility (WCAG 2.1/2.2 AA): Minimum 4.5:1 text contrast, 44x44px touch targets, visible focus rings, and soft-green `#E2F0D9` + `Georgia, serif` reserved for downloadable PDF/DOCX documents.

## 2. Canonical CopyText & Mandatory Attributions
- Founder Credit: **Christopher (Chris) Barnes** (AstroNight) — *Resilient Systems Specialist | DevOps Engineer | Founder & Lead SRE*
- Core Tagline: "I see systems where others see only code." · "Resilience is designed in, not patched on."
- Verified Metrics: Ex-Citi Equity Derivatives Pricing SME: 99.98% uptime supporting $2.5M+/day flow, -30% MTTR, -60% repeat incidents.
- ODEN / RedLotus Guardrail: ODEN Nexus (2026–Present) is an independent derivative built atop Kayla Glass (RedLotus) original ODEN system & "Present, don't conclude" methodology.
- NorthWestSheds Guardrail: MiniBarnMaster operates under Lake Tapps, WA parent brand NorthWestSheds (NWSheds.com) alongside builder Aaron Barnes.

## 3. Shared Engineering & Security Standards
- Enforce server-side API key boundaries (never prefix private keys with `VITE_` or `NEXT_PUBLIC_`).
- Maintain NASA JPL Power of 10 bounded loops (<500 lines/file, <60 lines/function) and Vitest unit coverage.
- Sync live manifest automatically if desired via `GET https://ais-dev-pj5zodcrwxomjq2fk52rjr-154621295711.us-east5.run.app/api/ventures/sync-manifest` with header `x-venture-api-key`.

## 4. 16+ Member Gate API Check (Mandatory Gate)
- Endpoint: `POST https://ais-dev-pj5zodcrwxomjq2fk52rjr-154621295711.us-east5.run.app/api/ventures/confirm-member` (Production: `https://barnesventures.site/api/ventures/confirm-member`)
- Headers: `Content-Type: application/json`, `x-venture-api-key: <YOUR_VENTURE_API_KEY>`
- Body: `{"token": "<MEMBER_PORTABLE_16_PLUS_TOKEN>"}`
- Gate Rule: Grant 16+ access ONLY when HTTP `200` AND `response.confirmed === true && response.minimumAge >= 16`. Never store raw ID.me DOB or government IDs.

## 5. AidBase Unified Feedback & Ticket Form Connection
- Keep `AIDBASE_API_KEY` strictly on the BarnesVentures GoldenSource server. Downstream frontends use only the public `ticketFormID` embed or Hosted URL.
```html
<script async type="text/javascript" src="https://client.aidbase.ai/create-ticket.ab.js"></script>
<ab-create-ticket
  ticketFormID="pd6WGk8WX90jidw5ri8k2"
  theme="dark"
  color="#38BDF8"
  headline="BarnesVentures · Feedback & Support"
  description="Submit feedback or report an issue. Routed via BarnesVentures AidBase Workspace."
  buttonText="Send Feedback"
  referenceID="bv-all"
>
  <button type="button">Send Feedback</button>
</ab-create-ticket>
<!-- Hosted Fallback: https://hosted.aidbase.ai/tickets/pd6WGk8WX90jidw5ri8k2?referenceID=bv-all -->
```

## 6. Public Readable TOS, Privacy Policy & Careers Backlinks
Ensure your Terms of Service, Privacy Policy, and Careers/Collaborations pages match BarnesVentures governance and display **public readable links** back to:
- Privacy Policy: https://barnesventures.site/Privacy-Policy
- Terms of Service: https://barnesventures.site/Terms-of-Service
- Careers & Affiliates: https://barnesventures.site/Careers
- BarnesVentures Hub: https://barnesventures.site

## Operator Notes
BarnesVentures SYNC Protocol | (you are a downstream venture) Ingest this provided Master Prompt to Sync with the parent company: Branding, CopyText, Features, etc. Ensure our TOS/Privacy/Careers Pages match and point back to BarnesVentures (parent) GoldenSource for all to ask questions during sync.

## 7. Mandatory Return Packet & Follow-Up Prompt (Send Back to BarnesVentures)
After reviewing or applying these updates in this dev environment, reply with this exact block so Chris can paste it back into the BarnesVentures GoldenSource Q&A Relay:
```markdown
### SYNC RETURN PACKET — all
- **Sync Version Applied**: 2026.12.sync-v1
- **Completed Alignments**: [Branding / CopyText / 16+ Gate / AidBase Form / TOS-Privacy-Careers]
- **Drift or Blockers Found**: [Describe any conflicts or missing env vars]
- **Questions for BarnesVentures GoldenSource**: [List numbered questions about copy, API, AidBase Form ID, or legal links]
- **Requested Follow-Up Prompt**: [Draft a short prompt if you need an updated asset, API spec, or approval from GoldenSource]
```