import methodologyRaw from "../../prompts/methodology.md?raw";

export class PromptBuilder {
  private static extractInstructions(rawContent: string): string {
    if (!rawContent) return "";
    const instructionMatch = rawContent.match(/## Instructions\n([\s\S]+)/);
    return instructionMatch ? instructionMatch[1].trim() : rawContent.trim();
  }

  static build(template: string, values: Record<string, any>, includeMethodology: boolean = true): string {
    let prompt = this.extractInstructions(template);
    
    const allValues = {
      ...values,
      ...(includeMethodology ? { methodology: methodologyRaw } : {})
    };

    return prompt.replace(/\{\{(\w+)\}\}/g, (match, key) => {
      return allValues[key] !== undefined ? String(allValues[key]) : match;
    });
  }

  static summarizeContext(project: any, limit: number = 40): string {
    let nodesToProcess = project.nodes;
    if (nodesToProcess.length > limit) {
      nodesToProcess = [...nodesToProcess].sort((a, b) => {
        const aConns = project.edges.filter((e: any) => e.from === a.id || e.to === a.id).length;
        const bConns = project.edges.filter((e: any) => e.from === b.id || e.to === b.id).length;
        return bConns - aConns;
      }).slice(0, limit);
    }

    return `
      EXISTING ENTITIES:
      ${nodesToProcess.map((n: any) => `- ${n.label} (${n.type})`).join('\n      ')}
      
      TOTAL NODES: ${project.nodes.length}
      TOTAL EDGES: ${project.edges.length}
      DOCUMENTS: ${project.documents.map((d: any) => d.title).join(', ')}
    `;
  }
}
