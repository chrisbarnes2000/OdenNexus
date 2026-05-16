import nlp from 'compromise';
import { IExtractionEngine, VerificationBatch, SmartImportResult } from './types';

export class LocalExtractionEngine implements IExtractionEngine {
  async extract(text: string, options: any): Promise<SmartImportResult> {
    const doc = nlp(text);
    
    // 1. Entities from NLP
    const people = doc.people().out('array');
    const orgs = doc.organizations().out('array');
    const places = doc.places().out('array');
    
    // 2. Regex Patterns
    const emailPattern = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    const urlPattern = /https?:\/\/[^\s$.?#].[^\s]*/g;
    const datePattern = /\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/\d{2,4}/g;

    const emails = Array.from(new Set(text.match(emailPattern) || []));
    const urls = Array.from(new Set(text.match(urlPattern) || []));
    const dates = Array.from(new Set(text.match(datePattern) || []));

    const nodes: any[] = [];
    
    // Deduplicate and process people
    Array.from(new Set(people)).slice(0, 10).forEach(name => {
      nodes.push({
        label: name as string,
        type: 'actor',
        description: `Identified actor in record. (Local Extraction)`,
        confidence: 'low',
        placeholder: true,
        reasoning: 'Extracted via local NLP pattern matching.',
        phaseId: 'ph2'
      });
    });

    // Deduplicate and process orgs
    Array.from(new Set(orgs)).slice(0, 10).forEach(org => {
      nodes.push({
        label: org as string,
        type: 'institution',
        description: `Identified institution in record. (Local Extraction)`,
        confidence: 'low',
        placeholder: true,
        reasoning: 'Extracted via local NLP pattern matching.',
        phaseId: 'ph2'
      });
    });

    // Process dates as events or metadata
    dates.slice(0, 5).forEach(date => {
      nodes.push({
        label: `Event at ${date}`,
        type: 'event',
        description: `Temporal event anchor found in text.`,
        date: date,
        confidence: 'low',
        placeholder: true,
        reasoning: 'Extracted via regex date pattern.',
        phaseId: 'ph4'
      });
    });

    return {
      nodes,
      edges: [],
      context: 'Local structural analysis of provided text.',
      fullTranscript: text,
      urls,
      emails: emails.map(e => ({ sender: e, recipient: 'unknown', subject: 'Captured record', date: 'unknown', url: '' }))
    };
  }

  async verify(batch: VerificationBatch, customKey?: string): Promise<SmartImportResult> {
    // This is handled by the orchestrator which delegates to Gemini
    throw new Error('Local engine cannot perform verification, use Gemini orchestrator.');
  }
}

export const localExtractionEngine = new LocalExtractionEngine();
