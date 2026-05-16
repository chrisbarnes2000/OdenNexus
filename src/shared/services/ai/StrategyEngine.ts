import { ProjectData } from "../../types";
import { PromptBuilder } from "./PromptBuilder";
import { BaseAIProvider } from "./BaseAIProvider";
import briefingRaw from "../../prompts/briefing.md?raw";
import chatAssistantRaw from "../../prompts/chat_assistant.md?raw";
import foiaGeneratorRaw from "../../prompts/foia_generator.md?raw";

export class StrategyEngine extends BaseAIProvider {
  async generateCaseNarrative(): Promise<string> {
    const prompt = PromptBuilder.build(briefingRaw, {
      caseName: this.project.caseName,
      blueprint: Object.entries(this.project.blueprint).map(([id, label]) => `- ${id}: ${label}`).join('\n'),
      summaryStats: `Total Entities: ${this.project.nodes.length}, Total Connections: ${this.project.edges.length}, Gaps Identified: ${this.project.nodes.filter(n => n.type === 'gap').length}, Unverified Leads: ${this.project.nodes.filter(n => n.placeholder).length}`,
      sections: this.project.sections.map(s => `- ${s.heading} (${s.category})`).join('\n'),
      sources: `${this.project.documents.map(d => `- Document: ${d.title} (${d.category})`).join('\n')}\n${this.project.sources.map(s => `- Source: ${s.title} (${s.institution})`).join('\n')}`,
      network: `${this.project.nodes.map(n => `- ${n.label} (${n.type}): ${n.description}`).join('\n')}\n${this.project.edges.map(e => {
        const from = this.project.nodes.find(n => n.id === e.from)?.label;
        const to = this.project.nodes.find(n => n.id === e.to)?.label;
        return `- ${from} -> ${to} (${e.label})`;
      }).join('\n')}`
    }, true);

    const result = await this.executeAI<string>('briefing:generateCaseNarrative', prompt);
    return result as string;
  }

  async chatInvestigation(message: string, history: any[]): Promise<string> {
    // Note: BaseAIProvider currently wraps single generateContent. 
    // For Chat, we can either use history in strings or extend BaseAIProvider to support chat sessions.
    // For now, simpler to pass as prompt with context.
    const systemInstruction = PromptBuilder.build(chatAssistantRaw, {
      caseName: this.project.caseName,
      nodes: this.project.nodes.map(n => n.label).join(', '),
      edgeCount: this.project.edges.length
    });

    const fullPrompt = `${systemInstruction}\n\nUser: ${message}`;

    const result = await this.executeAI<string>('chat:investigation', fullPrompt);
    return result as string;
  }

  async generateFOIARequest(target: string, recordType: string): Promise<string> {
    const prompt = PromptBuilder.build(foiaGeneratorRaw, {
      caseName: this.project.caseName,
      target,
      recordType,
      context: this.project.sections.map(s => `- ${s.heading}: ${(s.body || "").substring(0, 200)}...`).join('\n'),
      nodes: this.project.nodes.map(n => `- ${n.label} (${n.type})`).join('\n')
    });

    const result = await this.executeAI<string>('foia:generateFOIARequest', prompt);
    return result as string;
  }
}
