import React from 'react';
import { ExternalLink, ArrowUpRight, BookOpen } from 'lucide-react';

interface OriginsHistoryProps {
  onBackToGuide?: () => void;
}

export const OriginsHistory: React.FC<OriginsHistoryProps> = ({ onBackToGuide }) => {
  const scrollToChapter = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div
      id="origins-history-view"
      className="h-full w-full overflow-y-auto bg-bg text-text selection:bg-accent/25 selection:text-text"
    >
      <div className="max-w-6xl mx-auto px-6 sm:px-10 py-10 sm:py-16 space-y-14">
        {/* Editorial Masthead & Chapter Rail */}
        <header className="border-b border-border pb-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 text-[12px] font-mono text-muted tracking-wide">
            <div className="flex flex-wrap items-center gap-2">
              <span>Provenance &amp; Lineage Monograph</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">October 2025 – November 2026</span>
              <span aria-hidden="true">·</span>
              <span>Open Attribution Record</span>
            </div>
            <div className="flex items-center gap-4">
              <a
                href="/origins.html"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[12px] font-sans font-medium text-accent hover:underline whitespace-nowrap shrink-0"
              >
                <span>Standalone Broadsheet</span>
                <ArrowUpRight size={14} />
              </a>
              {onBackToGuide && (
                <button
                  type="button"
                  onClick={onBackToGuide}
                  className="px-4 py-2 border border-border text-text hover:border-accent hover:text-accent transition-colors text-[12px] font-sans font-medium whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Return to Quick Start
                </button>
              )}
            </div>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl text-text font-normal leading-[1.15] max-w-4xl [text-wrap:balance]">
            Origins, Attribution &amp; the Shared Architecture for Overlooked Investigations
          </h1>

          <p className="font-serif text-[16px] sm:text-[18px] text-muted leading-relaxed max-w-2xl">
            A transparent public record separating the foundational <strong className="text-text font-semibold">&ldquo;ODEN: Observational Diagnostic Entry Network&rdquo;</strong> system, <strong className="text-text font-semibold">&ldquo;ODEN Investigative Methodology &amp; Computational Framework.&rdquo;</strong>, and <strong className="text-text font-semibold">ODEN-AI</strong> platform created by <strong className="text-text font-semibold">Kayla Glass (RedLotus)</strong> from the independent structural, judicial, and accessibility enhancements engineered under the derivative <strong className="text-text font-semibold">Nexus</strong> designation in <strong className="text-text font-semibold">ODEN Nexus</strong> by <strong className="text-text font-semibold">Christopher Barnes (Barnes Ventures)</strong>.
          </p>

          {/* Horizontal Chapter Index */}
          <nav
            aria-label="Origins monograph chapters"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-[13px] font-sans"
          >
            <button
              type="button"
              onClick={() => scrollToChapter('origins-ch-1')}
              className="text-muted hover:text-accent transition-colors underline-offset-4 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              01. Origins &amp; Chronology
            </button>
            <button
              type="button"
              onClick={() => scrollToChapter('origins-ch-2')}
              className="text-muted hover:text-accent transition-colors underline-offset-4 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              02. Foundational Quotes &amp; Tenets
            </button>
            <button
              type="button"
              onClick={() => scrollToChapter('origins-ch-3')}
              className="text-muted hover:text-accent transition-colors underline-offset-4 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              03. Serving Overlooked Cases
            </button>
            <button
              type="button"
              onClick={() => scrollToChapter('origins-ch-4')}
              className="text-muted hover:text-accent transition-colors underline-offset-4 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              04. Methodological &amp; Engineering Lineage
            </button>
            <button
              type="button"
              onClick={() => scrollToChapter('origins-ch-5')}
              className="text-muted hover:text-accent transition-colors underline-offset-4 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              05. Official Platform Directory
            </button>
          </nav>
        </header>

        {/* Chapter 01 & Margin Rail (70/30 Asymmetric Reading Layout) */}
        <section id="origins-ch-1" className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <article className="lg:col-span-8 space-y-6 max-w-2xl font-serif text-[15px] sm:text-[16px] leading-[1.8] text-text/90">
            <div className="text-[12px] font-sans font-semibold text-accent tracking-wide">
              01. Origins &amp; Chronology
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif text-text font-normal [text-wrap:balance]">
              From Historical Research at Unverifiable Online to ODEN, ODEN-AI, and the Nexus Derivative
            </h2>
            <p className="first-letter:text-5xl first-letter:font-serif first-letter:font-bold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-accent">
              <strong className="text-text font-semibold">&ldquo;ODEN: Observational Diagnostic Entry Network&rdquo;</strong> did not begin as a generic software template. Both the original <strong className="text-text font-semibold">ODEN</strong> name and acronym—along with the <strong className="text-text font-semibold">&ldquo;ODEN Investigative Methodology &amp; Computational Framework.&rdquo;</strong> and original software—were conceived, designed, and developed by independent researcher and developer <strong className="text-text font-semibold">Kayla Glass (RedLotus)</strong>. <strong className="text-text font-semibold">&ldquo;Nexus&rdquo;</strong> is the derivative designation later applied by Christopher Barnes to his enhancement wrapper.
            </p>
            <p>
              Development of the underlying investigative methodology began around <strong className="text-text font-semibold">October 2025</strong> during Kayla Glass&apos;s independent historical research into the 1909 <em>Arizona Gazette</em> Grand Canyon account at <strong className="text-text font-semibold">Unverifiable Online</strong>. Rather than treating scattered archival clues like rows in a passive filing cabinet, she established a structured way to map evidentiary relationships, preserve uncertainty, and surface institutional or documentary silences.
            </p>
            <p>
              By <strong className="text-text font-semibold">early 2026</strong>, she translated that working methodology into the original <strong className="text-text font-semibold">ODEN System</strong> software platform—a standalone, local-first web workspace featuring spatial evidence mapping, temporal filtering, chronological analysis, deterministic methodological validation, and human-approved AI proposals. In parallel, she independently built <strong className="text-text font-semibold">ODEN-AI</strong>, which already has a public-facing platform and is currently in the final stages of development ahead of its broader commercial launch—advancing archival discovery, NARA workflows, automated FOIA/archival drafting, confidence assessment, and research documentation while keeping its underlying nonpublic codebase, specialized implementations, and ongoing development independent of ODEN Nexus.
            </p>
            <p>
              Following conversations in <strong className="text-text font-semibold">May 2026</strong> around Kayla&apos;s published ODEN system, <strong className="text-text font-semibold">Christopher Barnes</strong>—whose broader <strong className="text-text font-semibold">Barnes Ventures</strong> portfolio was founded in <strong className="text-text font-semibold">2025</strong>—created <strong className="text-text font-semibold">ODEN Nexus (2026–Present)</strong> as an independent open-source derivative engineering wrapper built atop the original ODEN foundation.
            </p>
          </article>

          {/* Margin Rail: Chronological Accession Table */}
          <aside className="lg:col-span-4 bg-panel border border-border p-6 space-y-6">
            <div className="space-y-1 border-b border-border pb-4">
              <div className="text-[12px] font-sans font-semibold text-accent">Chronological Record</div>
              <p className="text-[12px] font-sans text-muted leading-relaxed">
                Verified milestones separating original ODEN authorship from Barnes Ventures and the 2026 Nexus derivative.
              </p>
            </div>
            <dl className="space-y-4 text-[13px] font-sans">
              <div className="pb-3 border-b border-border/60">
                <dt className="font-mono text-[12px] text-accent tabular-nums">2025 (Barnes Ventures)</dt>
                <dd className="text-muted mt-1 leading-relaxed">
                  Christopher Barnes begins building the six-platform Barnes Ventures portfolio across NeuroDiverse Support, Family Ventures, and later Legal/Educational.
                </dd>
              </div>
              <div className="pb-3 border-b border-border/60">
                <dt className="font-mono text-[12px] text-accent tabular-nums">Oct 2025 (Unverifiable Online)</dt>
                <dd className="text-muted mt-1 leading-relaxed">
                  Kayla Glass (RedLotus) initiates the ODEN investigative methodology through historical research into the 1909 Grand Canyon account.
                </dd>
              </div>
              <div className="pb-3 border-b border-border/60">
                <dt className="font-mono text-[12px] text-accent tabular-nums">Early – Mar 2026 (ODEN &amp; ODEN-AI)</dt>
                <dd className="text-muted mt-1 leading-relaxed">
                  Kayla releases the original ODEN System, issues the March 6 AI Helper specification (normalization, duplicate prevention, merge suggestions), gains confirmed independent use in AI industry research alongside inquiries regarding potential human trafficking and OSINT applications, and develops ODEN-AI independently.
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[12px] text-accent tabular-nums">May 2026 – Present (ODEN Nexus)</dt>
                <dd className="text-muted mt-1 leading-relaxed">
                  Christopher develops ODEN Nexus as a derivative engineering layer adding Guardian graph-healing, IdentityManager, judicial node roles, BYOK encryption, PII redaction, and WCAG AA ergonomics.
                </dd>
              </div>
            </dl>
          </aside>
        </section>

        <hr className="border-border" />

        {/* Chapter 02: Dedicated Curatorial Section for Kayla Glass's Foundational Quotes & Designations */}
        <section id="origins-ch-2" aria-labelledby="origins-tenets-heading" className="space-y-8 py-2">
          <div className="max-w-2xl space-y-3">
            <div className="text-[12px] font-sans font-semibold text-accent tracking-wide">
              02. Foundational Quotes &amp; Tenets — Kayla Glass (RedLotus)
            </div>
            <h2 id="origins-tenets-heading" className="text-2xl sm:text-3xl font-serif text-text font-normal [text-wrap:balance]">
              The Canonical Language &amp; Guiding Principle Originating ODEN
            </h2>
            <p className="font-serif text-[15px] text-muted leading-relaxed">
              Every structural safeguard in ODEN Nexus rests upon three foundational designations and principles authored by <strong className="text-text font-semibold">Kayla Glass (RedLotus)</strong>. They are presented below verbatim in their canonical form.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            <figure className="bg-panel border border-border border-t-2 border-t-accent p-7 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="text-[11px] font-mono text-accent tracking-wide">
                  01 · Human-First AI Rule
                </div>
                <blockquote className="font-serif italic text-2xl sm:text-[26px] text-text leading-snug font-normal [text-wrap:balance]">
                  &ldquo;Present, Don&apos;t Conclude!&rdquo;
                </blockquote>
              </div>
              <figcaption className="pt-4 border-t border-border/70 text-[13px] font-sans text-muted leading-relaxed">
                Established in Kayla Glass&apos;s ODEN Reference and Research Agent Specification: AI proposes patterns and connections, deterministic rules validate structure, and the human investigator holds sole analytical authority.
              </figcaption>
            </figure>

            <figure className="bg-panel border border-border border-t-2 border-t-accent p-7 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="text-[11px] font-mono text-accent tracking-wide">
                  02 · Original Name &amp; Acronym
                </div>
                <blockquote className="font-serif text-xl sm:text-2xl text-text leading-snug font-normal [text-wrap:balance]">
                  &ldquo;ODEN: Observational Diagnostic Entry Network&rdquo;
                </blockquote>
              </div>
              <figcaption className="pt-4 border-t border-border/70 text-[13px] font-sans text-muted leading-relaxed">
                Conceived and named by Kayla Glass (RedLotus) as the original platform identity; <strong className="text-text font-medium">&ldquo;Nexus&rdquo;</strong> is Christopher Barnes&apos;s derivative designation for his independent engineering wrapper.
              </figcaption>
            </figure>

            <figure className="bg-panel border border-border border-t-2 border-t-accent p-7 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="text-[11px] font-mono text-accent tracking-wide">
                  03 · Methodological Architecture
                </div>
                <blockquote className="font-serif text-xl sm:text-2xl text-text leading-snug font-normal [text-wrap:balance]">
                  &ldquo;ODEN Investigative Methodology &amp; Computational Framework.&rdquo;
                </blockquote>
              </div>
              <figcaption className="pt-4 border-t border-border/70 text-[13px] font-sans text-muted leading-relaxed">
                Encompasses Kayla&apos;s October 2025 Unverifiable Online foundation, structural silence and documentary gap analysis, temporal filtering, deterministic validation, and local-first evidence mapping.
              </figcaption>
            </figure>
          </div>
        </section>

        <hr className="border-border" />

        {/* Chapter 03: Shared Mission for High-Stakes & Overlooked Cases */}
        <section id="origins-ch-3" className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <article className="lg:col-span-8 space-y-6 max-w-2xl font-serif text-[15px] sm:text-[16px] leading-[1.8] text-text/90">
            <div className="text-[12px] font-sans font-semibold text-accent tracking-wide">
              03. Shared Mission: Serving the Overlooked &amp; High-Stakes Cases
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif text-text font-normal [text-wrap:balance]">
              Why Methodological Integrity Matters When Cases Involve Harm, Trafficking, or Court Accountability
            </h2>
            <p>
              As early as <strong className="text-text font-semibold">March 2026</strong>, Kayla Glass&apos;s original ODEN platform was already attracting attention beyond historical research. Independent users were applying the platform to <strong className="text-text font-semibold">AI industry research</strong>, building extensive investigative networks, adapting its functionality, and providing technical feedback; she was also approached with inquiries regarding its potential application in <strong className="text-text font-semibold">human trafficking investigations</strong> and <strong className="text-text font-semibold">OSINT workflows</strong>.
            </p>
            <p>
              That same urgency is what drew Christopher Barnes to ODEN. While navigating the justice system and court proceedings during <strong className="text-text font-semibold">2025 and 2026</strong>, he experienced firsthand how easily vital documents, chronological context, and institutional accountability get buried inside fragmented folders and linear filing systems—especially for people who have gone unnoticed or unsupported by traditional institutions.
            </p>
            <p>
              Whether applied in confirmed AI industry mapping or evaluated for sensitive domains—such as <strong className="text-text font-semibold">OSINT, human trafficking inquiries, child safety and CSAM-adjacent accountability, abuse, harm, neglect, and contested court records</strong>—a careless software shortcut is never neutral. Merging two distinct people under aggressive automation can distort an evidentiary record, and hiding a missing document can erase a pattern of institutional silence.
            </p>
            <p>
              That is why both builders converge on strict guardrails: AI remains strictly advisory (<strong className="text-text font-semibold">&ldquo;Present, Don&apos;t Conclude!&rdquo;</strong>), every graph change demands explicit human sign-off, PII can be redacted with one click when sharing findings, and structural gaps remain visible rather than quietly discarded.
            </p>
          </article>

          {/* Architectural Distinction Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-panel border border-border p-6 space-y-4">
              <div className="text-[12px] font-sans font-semibold text-accent">Original Design Principle</div>
              <blockquote className="font-serif italic text-xl sm:text-2xl text-text leading-snug py-3 border-y border-border/70">
                &ldquo;Present, Don&apos;t Conclude!&rdquo;
              </blockquote>
              <p className="text-[13px] font-sans text-muted leading-relaxed">
                Established in Kayla Glass&apos;s original ODEN architecture and Research Agent Specification: AI surfaces patterns and drafts proposals, deterministic rules validate structure, and the human investigator remains the sole authority.
              </p>
            </div>

            <div className="bg-surface/60 border border-border p-6 space-y-3">
              <div className="text-[12px] font-sans font-semibold text-text">Critical Distinction on Gaps</div>
              <p className="text-[13px] font-sans text-muted leading-relaxed">
                <strong className="text-text">Structural silence &amp; documentary gap analysis</strong>—identifying absent institutional or mandated records as an investigative finding—originates in Kayla Glass&apos;s <strong className="text-text">&ldquo;ODEN Investigative Methodology &amp; Computational Framework.&rdquo;</strong> It remains distinct from <strong className="text-text">Guardian&apos;s</strong> write-time technical handling of orphaned graph edges and missing parent records.
              </p>
            </div>
          </aside>
        </section>

        <hr className="border-border" />

        {/* Chapter 04: Methodological & Engineering Lineage Matrix */}
        <section id="origins-ch-4" className="space-y-8">
          <div className="max-w-2xl space-y-3">
            <div className="text-[12px] font-sans font-semibold text-accent tracking-wide">
              04. Methodological &amp; Engineering Lineage
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif text-text font-normal [text-wrap:balance]">
              Transparent Attribution Boundary Across Foundations, Independent Products &amp; Nexus Extensions
            </h2>
            <p className="font-serif text-[15px] text-muted leading-relaxed">
              Every capability inside this ecosystem belongs to a documented lineage. Prior concepts and separate platforms remain solely credited to their originator, while Nexus additions are scoped strictly to engineering extensions built atop the original fork.
            </p>
          </div>

          <div className="overflow-x-auto border border-border bg-panel">
            <table className="w-full text-left border-collapse font-sans text-[13px]">
              <thead>
                <tr className="border-b border-border bg-surface/60 text-muted text-[12px]">
                  <th className="py-3.5 px-5 font-semibold">Domain / Capability</th>
                  <th className="py-3.5 px-5 font-semibold">Originating Author &amp; Scope</th>
                  <th className="py-3.5 px-5 font-semibold">Technical &amp; Methodological Distinction</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                <tr>
                  <td className="py-4 px-5 font-medium text-text align-top">
                    &ldquo;ODEN Investigative Methodology &amp; Computational Framework.&rdquo;
                  </td>
                  <td className="py-4 px-5 text-accent align-top whitespace-nowrap">
                    Kayla Glass (RedLotus) · <span className="tabular-nums">Oct 2025 – Early 2026</span>
                  </td>
                  <td className="py-4 px-5 text-muted leading-relaxed align-top">
                    Conceived <strong className="text-text">&ldquo;ODEN: Observational Diagnostic Entry Network&rdquo;</strong> (original name and acronym), spatial evidence-mapping paradigm, <strong className="text-text">&ldquo;Present, Don&apos;t Conclude!&rdquo;</strong> human-first AI rule, structural silence / documentary gap analysis, temporal filtering, deterministic validation, local-first standalone HTML persistence/exports, and the March 6 AI Helper specification (node normalization, duplicate prevention, merge suggestions). &ldquo;Nexus&rdquo; is the derivative designation.
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-5 font-medium text-text align-top">
                    ODEN-AI Research System &amp; Archival / FOIA Platform
                  </td>
                  <td className="py-4 px-5 text-accent align-top whitespace-nowrap">
                    Kayla Glass (RedLotus) · Independent Product
                  </td>
                  <td className="py-4 px-5 text-muted leading-relaxed align-top">
                    Separately developed and owned by Kayla Glass (<a href="https://oden-ai.com" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">oden-ai.com</a>), already operating a public-facing platform currently in the final stages of development ahead of its broader commercial launch. Its underlying nonpublic codebase, specialized implementations (archival discovery, NARA integration, automated FOIA/archival workflows, confidence assessment), and ongoing development remain independent of ODEN Nexus.
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-5 font-medium text-text align-top">
                    Guardian Write-Time Middleware &amp; Integrity Healing
                  </td>
                  <td className="py-4 px-5 text-text align-top whitespace-nowrap">
                    Christopher Barnes · ODEN Nexus (<span className="tabular-nums">2026–Present</span>)
                  </td>
                  <td className="py-4 px-5 text-muted leading-relaxed align-top">
                    Write-time schema enforcement, lock protection, and technical recovery of orphaned graph connections into traceable &ldquo;Investigative Breadcrumbs&rdquo;—complementary to, but distinct from, ODEN&apos;s institutional silence methodology.
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-5 font-medium text-text align-top">
                    IdentityManager, Judicial Classifications &amp; Temporal Playback
                  </td>
                  <td className="py-4 px-5 text-text align-top whitespace-nowrap">
                    Christopher Barnes · ODEN Nexus (<span className="tabular-nums">2026–Present</span>)
                  </td>
                  <td className="py-4 px-5 text-muted leading-relaxed align-top">
                    Extends Kayla&apos;s March 6 normalization/merge concepts and temporal filtering with fuzzy alias cohesion, Hard Merge / Soft Alias / SAME_AS user-gated workflows, legal/judicial node roles (defendant, prosecution, defense, judge, authority), and bounded timeline animation.
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-5 font-medium text-text align-top">
                    BYOK AES-GCM Encryption, PII Redaction &amp; Accessibility
                  </td>
                  <td className="py-4 px-5 text-text align-top whitespace-nowrap">
                    Christopher Barnes · ODEN Nexus (<span className="tabular-nums">2026–Present</span>)
                  </td>
                  <td className="py-4 px-5 text-muted leading-relaxed align-top">
                    Browser-local WebCrypto key encryption, token-cost budgeting, global one-click PII/entity redaction views with redacted PNG export, WCAG 2.1/2.2 AA compliance, &ldquo;Sensory Calm&rdquo; filter, and the RapportVerse trust-orbit bridge.
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-5 font-medium text-text align-top">
                    NARA Digital Vaults / PACER Cards
                  </td>
                  <td className="py-4 px-5 text-muted align-top whitespace-nowrap">
                    Inactive UI Placeholders Only
                  </td>
                  <td className="py-4 px-5 text-muted leading-relaxed align-top">
                    Disabled &ldquo;Coming Soon&rdquo; placeholder cards in the ODEN Nexus capture tab with zero live NARA API integration or backend code.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <hr className="border-border" />

        {/* Chapter 05: Official Platform Directory */}
        <section id="origins-ch-5" className="space-y-8 pb-8">
          <div className="max-w-2xl space-y-2">
            <div className="text-[12px] font-sans font-semibold text-accent tracking-wide">
              05. Official Platform Directory
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif text-text font-normal [text-wrap:balance]">
              Where to Follow &amp; Support the Originating Research and Derivative Ecosystem
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <a
              href="https://unverifiableonline.com"
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-panel border border-border p-6 hover:border-accent transition-colors flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="text-[12px] font-mono text-muted">Kayla Glass (RedLotus) · Oct 2025 Foundation</div>
                <h3 className="font-serif text-xl text-text group-hover:text-accent transition-colors flex items-center justify-between gap-2">
                  <span>Unverifiable Online</span>
                  <ExternalLink size={16} className="shrink-0 opacity-70" />
                </h3>
                <p className="text-[13px] font-sans text-muted leading-relaxed">
                  Independent historical research platform where the ODEN investigative methodology originated in October 2025.
                </p>
              </div>
              <div className="text-[12px] font-mono text-accent">unverifiableonline.com</div>
            </a>

            <a
              href="https://odensystem.com"
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-panel border border-border p-6 hover:border-accent transition-colors flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="text-[12px] font-mono text-muted">Kayla Glass (RedLotus) · Original Platform</div>
                <h3 className="font-serif text-xl text-text group-hover:text-accent transition-colors flex items-center justify-between gap-2">
                  <span>Original ODEN System</span>
                  <ExternalLink size={16} className="shrink-0 opacity-70" />
                </h3>
                <p className="text-[13px] font-sans text-muted leading-relaxed">
                  The original computational implementation of the ODEN investigative methodology and framework, under active development by Kayla Glass.
                </p>
              </div>
              <div className="text-[12px] font-mono text-accent">odensystem.com</div>
            </a>

            <a
              href="https://oden-ai.com"
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-panel border border-border p-6 hover:border-accent transition-colors flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="text-[12px] font-mono text-muted">Kayla Glass (RedLotus) · Independent AI Platform</div>
                <h3 className="font-serif text-xl text-text group-hover:text-accent transition-colors flex items-center justify-between gap-2">
                  <span>ODEN-AI Research System</span>
                  <ExternalLink size={16} className="shrink-0 opacity-70" />
                </h3>
                <p className="text-[13px] font-sans text-muted leading-relaxed">
                  Kayla Glass&apos;s separately developed AI-assisted research platform, already live with a public-facing platform and in final development ahead of broader commercial launch; its nonpublic codebase, NARA/archival pipelines, and ongoing development remain independent of ODEN Nexus.
                </p>
              </div>
              <div className="text-[12px] font-mono text-accent">oden-ai.com</div>
            </a>

            <a
              href="https://rapprt.space"
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-panel border border-border p-6 hover:border-accent transition-colors flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="text-[12px] font-mono text-muted">Christopher Barnes · Barnes Ventures (2025–Present)</div>
                <h3 className="font-serif text-xl text-text group-hover:text-accent transition-colors flex items-center justify-between gap-2">
                  <span>Barnes Ventures / RapportVerse &amp; ODEN Nexus</span>
                  <ExternalLink size={16} className="shrink-0 opacity-70" />
                </h3>
                <p className="text-[13px] font-sans text-muted leading-relaxed">
                  Open-source ODEN Nexus derivative enhancements (2026–Present) and neurodivergent trust-mapping architecture under Barnes Ventures.
                </p>
              </div>
              <div className="text-[12px] font-mono text-accent">rapprt.space</div>
            </a>
          </div>

          <div className="pt-4 border-t border-border flex flex-wrap items-center justify-between gap-4 text-[12px] font-sans text-muted">
            <div className="flex items-center gap-2">
              <BookOpen size={14} className="text-accent" />
              <span>
                Shareable canonical link for readers &amp; citations:{' '}
                <a href="/origins.html" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline font-mono">
                  /origins.html
                </a>
              </span>
            </div>
            <span>ODEN Nexus remains pre-commercial and open-source pending formal agreement with Kayla Glass (RedLotus).</span>
          </div>
        </section>
      </div>
    </div>
  );
};

export default OriginsHistory;
