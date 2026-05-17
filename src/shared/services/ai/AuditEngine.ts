import { ProjectData } from "../../types";
import { PROPOSAL_SCHEMA, CONTRADICTION_SCHEMA, SYNTHESIS_SCHEMA, RECOVERY_SCHEMA } from "./schemas";
import { PromptBuilder } from "./PromptBuilder";
import { BaseAIProvider } from "./BaseAIProvider";
import proposalRaw from "../../prompts/proposals.md?raw";
import duplicationRaw from "../../prompts/duplication.md?raw";
import validationRaw from "../../prompts/validation.md?raw";
import synthesisRaw from "../../prompts/synthesis.md?raw";
import contradictionRaw from "../../prompts/contradictions.md?raw";
import recoveryRaw from "../../prompts/recovery.md?raw";

export class AuditEngine extends BaseAIProvider {
  async generateProposals(contextText?: string, methodologyFocus?: string): Promise<any[]> {
    let rawPrompt = proposalRaw;
    const isDuplication = (methodologyFocus || "").toLowerCase().includes('duplicate') || (methodologyFocus || "").toUpperCase().includes('DUPLICATION');
    const isValidation = (methodologyFocus || "").toLowerCase().includes('validation') || (methodologyFocus || "").toLowerCase().includes('purity');
    const isRecovery = (methodologyFocus || "").toLowerCase().includes('recovery') || (methodologyFocus || "").toLowerCase().includes('healed');

    if (isDuplication) rawPrompt = duplicationRaw;
    if (isValidation) rawPrompt = validationRaw;
    if (isRecovery) rawPrompt = recoveryRaw;

    let nodesToProcess = this.project.nodes;
    if (nodesToProcess.length > 40) {
      nodesToProcess = [...nodesToProcess].sort((a, b) => {
        const aConns = this.project.edges.filter(e => e.from === a.id || e.to === a.id).length;
        const bConns = this.project.edges.filter(e => e.from === b.id || e.to === b.id).length;
        if (a.placeholder && !b.placeholder) return -1;
        if (!a.placeholder && b.placeholder) return 1;
        // Prioritize recovered nodes if they exist
        if (a.tags?.includes('recovered') && !b.tags?.includes('recovered')) return -1;
        if (!a.tags?.includes('recovered') && b.tags?.includes('recovered')) return 1;
        return aConns - bConns;
      }).slice(0, 40);
    }

    const optimizedNodes = nodesToProcess.map(n => ({
      id: n.id,
      label: n.label,
      type: n.type,
      phaseId: n.phaseId,
      tags: n.tags,
      description: (n.description || "").substring(0, 80)
    }));

    const recoveryNodes = optimizedNodes.filter(n => n.tags?.includes('recovered'));
    const evidenceTrace = recoveryNodes.map(rn => {
      const docs = this.project.documents.filter(d => d.nodeIds.includes(rn.id));
      const edges = this.project.edges.filter(e => e.from === rn.id || e.to === rn.id);
      return {
        nodeId: rn.id,
        label: rn.label,
        evidenceCount: docs.length,
        connections: edges.map(e => `${e.from === rn.id ? '->' : '<-'} ${e.label} ${e.from === rn.id ? e.to : e.from}`)
      };
    });

    const prompt = PromptBuilder.build(rawPrompt, {
      nodes: optimizedNodes.map(n => `- [${n.id}] ${n.label} (${n.type}, Phase: ${n.phaseId || 'none'})`).join('\n'),
      recoveryNodes: JSON.stringify(recoveryNodes, null, 2),
      networkContext: optimizedNodes.filter(n => !n.tags?.includes('recovered')).map(n => `- ${n.label} [${n.id}]`).join('\n'),
      evidenceTrace: JSON.stringify(evidenceTrace, null, 2),
      edgeCount: this.project.edges.length,
      blueprint: Object.entries(this.project.blueprint || {}).map(([id, label]) => `- ${id}: ${label}`).join('\n'),
      variants: JSON.stringify(this.project.nameVariants || {}),
      focus: methodologyFocus || 'General structural analysis',
      text: (contextText || '').substring(0, 3000),
      limit: this.project.settings?.aiExtractionLimit || 8
    });

    const result = await this.executeAI<any>('audit:generateProposals', prompt, {
      type: 'json',
      schema: isRecovery ? RECOVERY_SCHEMA : PROPOSAL_SCHEMA
    });

    return (result as any).proposals || [];
  }

  async runRecoveryAudit(): Promise<any[]> {
    return this.generateProposals(undefined, 'RECOVERY: Identification of Structural Nexus counterparts for recovered entities.');
  }

  async detectContradictions(): Promise<any[]> {
    const optimizedNodes = this.project.nodes.map(n => ({
      id: n.id,
      label: n.label,
      description: (n.description || "").substring(0, 300)
    }));

    const optimizedDocs = this.project.documents.map(d => ({
      id: d.id,
      title: d.title,
      description: (d.description || "").substring(0, 300),
      originalContentPreview: (d.originalContent || "").substring(0, 1000)
    }));

    const prompt = PromptBuilder.build(contradictionRaw, {
      nodes: optimizedNodes.map(n => `- ${n.label} (${n.id}): ${n.description}`).join('\n'),
      docs: optimizedDocs.map(d => `- ${d.title} (${d.id}): ${d.description} (Content Preview: ${d.originalContentPreview})`).join('\n'),
      sources: this.project.sources.map(s => `- ${s.title}: ${s.notes}`).join('\n')
    });

    const result = await this.executeAI<any>('audit:detectContradictions', prompt, {
      type: 'json',
      schema: CONTRADICTION_SCHEMA
    });

    const contradictions = (result as any).contradictions || [];
    return contradictions.map((c: any) => ({ ...c, id: crypto.randomUUID() }));
  }

  async structuralSynthesis(): Promise<{ themes: any[], overview: string }> {
    const prompt = PromptBuilder.build(synthesisRaw, {
      nodes: this.project.nodes.map(n => `- ${n.label} (${n.type}): ${n.description}`).join('\n'),
      edges: this.project.edges.map(e => {
        const from = this.project.nodes.find(node => node.id === e.from)?.label;
        const to = this.project.nodes.find(node => node.id === e.to)?.label;
        return `- ${from} -> ${e.label} -> ${to}`;
      }).join('\n')
    });

    const result = await this.executeAI<any>('synthesis:structuralSynthesis', prompt, {
      type: 'json',
      schema: SYNTHESIS_SCHEMA
    });

    return result as { themes: any[], overview: string };
  }

  async resynthesizeNodeDescription(nodeId: string): Promise<string> {
    const node = this.project.nodes.find(n => n.id === nodeId);
    if (!node) return "Node not found.";

    const connectedEdges = this.project.edges.filter(e => e.from === nodeId || e.to === nodeId);
    const connections = connectedEdges.map(e => {
      const otherId = e.from === nodeId ? e.to : e.from;
      const otherNode = this.project.nodes.find(n => n.id === otherId);
      return `- ${e.from === nodeId ? 'Points to' : 'Points from'} ${otherNode?.label || 'Unknown'} (${e.label})`;
    }).join('\n');

    const relatedDocs = this.project.documents.filter(d => d.nodeIds.includes(nodeId));
    const docsText = relatedDocs.map(d => `- ${d.title}: ${d.description}`).join('\n');

    const prompt = `
      TASK: Resynthesize a highly accurate, factual, and professional description for an entity in a complex investigation.
      
      ENTITY: ${node.label} (${node.type})
      CURRENT DESCRIPTION: ${node.description}
      
      RELATIONAL CONTEXT (Connections to other nodes):
      ${connections || "No direct connections mapped."}
      
      EVIDENCE CONTEXT (Linked documents & snippets):
      ${docsText || "No evidence snippets linked."}
      
      PROJECT BRIEFING CONTEXT:
      ${(this.project.briefing || "").substring(0, 500)}
      
      INSTRUCTIONS:
      1. Write a single, dense, professional paragraph (Max 40 words).
      2. Focus ONLY on verified facts derived from the relational and evidence context.
      3. Do NOT include phrases like "Based on...", "According to...", or "This node represents...".
      4. Maintain the tone of a high-level intelligence briefing.
      5. If there are contradictions, prioritize the most recent or evidence-backed information.
    `;

    const result = await this.executeAI<string>('audit:resynthesizeNodeDescription', prompt);
    return result as string;
  }
}
