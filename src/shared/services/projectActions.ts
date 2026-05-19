import { ProjectData, NodeData, EdgeData, Proposal, NodeType, ContextSection, DocumentData, SourceData } from '../types';
import { SmartImportResult } from './geminiService';
import { ProjectOperators } from '../lib/projectOperators';
import { Guardian } from '../lib/Guardian';
import { IdentityManager } from '../lib/IdentityManager';

import { normalizeText } from '../lib/utils';
 
 export const normalizeUrl = (url: string | undefined): string => {
  if (!url) return '';
  try {
    let normalized = url.toLowerCase().trim();
    // Remove protocol
    normalized = normalized.replace(/^https?:\/\//, '');
    // Remove www.
    normalized = normalized.replace(/^www\./, '');
    // Remove trailing slash
    normalized = normalized.replace(/\/$/, '');
    return normalized;
  } catch (e) {
    return url.toLowerCase().trim();
  }
};

export const approveProposal = (project: ProjectData, proposal: Proposal): ProjectData => {
  let result = project;

  if (proposal.type === 'create_node') {
    result = ProjectOperators.upsertNode(result, {
      label: proposal.data.label,
      type: proposal.data.type,
      description: proposal.data.description,
      placeholder: proposal.data.placeholder,
      phaseId: proposal.data.phaseId,
      confidence: proposal.confidence
    });
  } else if (proposal.type === 'create_edge') {
    const fromId = proposal.data.fromId || project.nodes.find(n => normalizeText(n.label) === normalizeText(proposal.data.fromLabel))?.id;
    const toId = proposal.data.toId || project.nodes.find(n => normalizeText(n.label) === normalizeText(proposal.data.toLabel))?.id;
    
    if (fromId && toId) {
      result = ProjectOperators.addEdge(result, {
        from: fromId,
        to: toId,
        label: proposal.data.label,
        type: proposal.data.type || 'relation',
        weight: 1,
        confidence: proposal.confidence
      });
    }
  } else if (proposal.type === 'promote_placeholder') {
    const node = result.nodes.find(n => n.id === proposal.data.nodeId);
    if (node) {
      result = ProjectOperators.upsertNode(result, { ...node, id: node.id, placeholder: false });
    }
  } else if (proposal.type === 'merge_nodes') {
    const { nodeAId, nodeBId, mergedLabel, mergedDescription, nodeALabel, nodeBLabel } = proposal.data;
    result = ProjectOperators.mergeNodes(result, nodeAId, nodeBId, {
      label: mergedLabel || nodeALabel,
      description: mergedDescription
    });
  } else if (proposal.type === 'update_node') {
    const { nodeId, label, description, type, phaseId } = proposal.data;
    const node = result.nodes.find(n => n.id === nodeId);
    if (node) {
      result = ProjectOperators.upsertNode(result, {
        ...node,
        id: nodeId,
        label: label || node.label,
        description: description || node.description,
        type: type || node.type,
        phaseId: phaseId || node.phaseId
      });
    }
  } else if (proposal.type === 'create_context') {
    const newSection: ContextSection = {
      id: crypto.randomUUID(),
      heading: proposal.data.heading,
      category: proposal.data.category || 'AI Analysis',
      body: proposal.data.body,
      linkedNodeIds: []
    };
    result = {
      ...result,
      sections: [...result.sections, newSection]
    };
  }

  // Update proposal status (using Guardian.protect to ensure history/references are clean)
  return Guardian.protect({
    ...result,
    proposals: result.proposals.map(p => p.id === proposal.id ? { ...p, status: 'approved' } : p)
  });
};

export const applySmartImport = (
  project: ProjectData, 
  importResult: SmartImportResult,
  importText: string,
  importFile: { name: string, mimeType: string, data: string, blob?: Blob | File } | null,
  options?: { targetType: 'doc' | 'source' }
): ProjectData => {
  const targetType = options?.targetType || 'doc';
  const includedNodes = (importResult.nodes || []).filter(n => n.included !== false);
  const includedEdges = (importResult.edges || []).filter(e => e.included !== false);

  const currentNodes = [...project.nodes];
  const newNodesToAdd: NodeData[] = [];
  const labelToId: Record<string, string> = {};

  includedNodes.forEach((n, i) => {
    // Better duplicate detection: check labels, variants, and fuzzy using IdentityManager
    let existingIndex = -1;
    
    if (n.linkedId === '__FORCE_NEW__') {
       existingIndex = -1;
    } else if (n.linkedId) {
       existingIndex = currentNodes.findIndex(pn => pn.id === n.linkedId);
    } else {
       const match = IdentityManager.resolveCanonical(project, n.label);
       if (match) {
         existingIndex = currentNodes.findIndex(pn => pn.id === match.id);
       }
    }

    if (existingIndex !== -1) {
       const existingMatch = currentNodes[existingIndex];
       labelToId[n.label] = existingMatch.id;
       if (n.description && !(existingMatch.description || "").includes((n.description || "").substring(0, 20))) {
          const currentDesc = existingMatch.description || "";
          currentNodes[existingIndex] = {
            ...existingMatch,
            description: (currentDesc ? currentDesc + "\n\n" : "") + "[Captured Update]: " + n.description,
            tags: n.reasoning ? [...(existingMatch.tags || []), `Captured Reasoning: ${n.reasoning}`] : existingMatch.tags
          };
       }
    } else {
      const newId = crypto.randomUUID();
      labelToId[n.label] = newId;
      newNodesToAdd.push({
        id: newId,
        label: n.label,
        type: n.type as NodeType,
        description: n.description,
        placeholder: n.placeholder,
        confidence: n.confidence || 'medium',
        phaseId: n.phaseId,
        tags: n.reasoning ? [`Reasoning: ${n.reasoning}`] : [],
        sources: [],
        x: Math.random() * 800 - 400,
        y: Math.random() * 600 - 300,
      });
    }
  });

  const newEdges: EdgeData[] = includedEdges.map(e => {
    const fromId = labelToId[e.from] || currentNodes.find(n => n.label === e.from)?.id;
    const toId = labelToId[e.to] || currentNodes.find(n => n.label === e.to)?.id;
    
    return {
      from: fromId || '',
      to: toId || '',
      label: e.label,
      weight: 1,
      type: e.type || 'import',
      confidence: e.confidence || 'medium'
    };
  }).filter(e => {
    if (!e.from || !e.to) return false;
    const isDuplicate = project.edges.some(pe => 
      pe.from === e.from && pe.to === e.to && normalizeText(pe.label) === normalizeText(e.label)
    );
    return !isDuplicate;
  });

  const existingUrls = new Set(project.sources.map(s => normalizeUrl(s.url)).filter(Boolean));
  const existingEmailSubjects = new Set(project.sources.filter(s => s.type === 'email').map(s => normalizeText(s.subject)).filter(Boolean));

  const newSources: SourceData[] = [
    ...(importResult.urls || [])
      .filter(url => !existingUrls.has(normalizeUrl(url)))
      .map((url, i) => ({
        id: crypto.randomUUID(),
        title: `Extracted: ${url.split('/')[2] || 'Source'}`,
        institution: 'AI Extraction',
        date: new Date().toISOString().split('T')[0],
        rg: 'N/A',
        url,
        notes: 'Automatically extracted during smart import.',
        type: 'url' as const
      })),
    ...(importResult.emails || [])
      .filter(email => email.subject && !existingEmailSubjects.has(normalizeText(email.subject)))
      .map((email, i) => ({
        id: crypto.randomUUID(),
        title: `Email: ${email.subject}`,
        institution: 'AI Extraction',
        date: email.date,
        rg: 'N/A',
        url: email.url,
        notes: `From: ${email.sender}\nTo: ${email.recipient}\nSubject: ${email.subject}`,
        type: 'email' as const,
        sender: email.sender,
        recipient: email.recipient,
        subject: email.subject
      }))
  ];

  const finalLinkedNodeIds = Array.from(new Set([
    ...newNodesToAdd.map(n => n.id),
    ...includedNodes.map(n => labelToId[n.label]).filter(Boolean) as string[]
  ]));

  let updatedDocuments = [...project.documents];
  let updatedSources = [...project.sources];

  if (targetType === 'doc') {
    const docId = crypto.randomUUID();
    const newDoc: DocumentData = {
      id: docId,
      title: importFile?.name || (importText ? importText.split('\n')[0].substring(0, 50) : '') || 'Imported Text',
      category: 'RESEARCH',
      status: 'received',
      description: `Imported on ${new Date().toLocaleString()}`,
      originalContent: importText || importResult.fullTranscript || undefined,
      transcript: importResult.fullTranscript || importText || undefined,
      summary: importResult.context,
      nodeIds: finalLinkedNodeIds,
      date: new Date().toISOString().split('T')[0],
      fileName: importFile?.name,
      mimeType: importFile?.mimeType || 'text/plain',
      imageData: importFile?.data,
      blob: importFile?.blob,
      size: (importFile as any)?.size || importText?.length
    };
    updatedDocuments.push(newDoc);

    // CRITICAL: Also create a NODE of type 'document' to represent this file in the registry/table
    const docNodeId = crypto.randomUUID();
    newNodesToAdd.push({
      id: docNodeId,
      label: newDoc.title,
      type: 'document' as NodeType,
      description: importResult.context || newDoc.description,
      confidence: 'high',
      phaseId: 'ph1', // Base phase
      tags: ['AUTOMATIC_IMPORT'],
      sources: [],
      x: Math.random() * 800 - 400,
      y: Math.random() * 600 - 300,
    });
    
    // Link the document record to its own node
    newDoc.nodeIds = [docNodeId];
    
    // We already added newDoc to updatedDocuments, let's make sure it's the right one
    updatedDocuments[updatedDocuments.length - 1] = newDoc;
  } else {
    const sourceId = crypto.randomUUID();
    const newSource: SourceData = {
      id: sourceId,
      title: importFile?.name || (importText ? importText.split('\n')[0].substring(0, 50) : '') || 'Imported Source',
      institution: 'AI Extraction',
      date: new Date().toISOString().split('T')[0],
      rg: 'N/A',
      url: '',
      notes: `Captured on ${new Date().toLocaleString()}\n\nAI Summary: ${importResult.context}`,
      type: 'document',
      provenance: 'Smart Ingestion'
    };
    updatedSources.push(newSource);
  }

  const newSection: ContextSection = {
    id: crypto.randomUUID(),
    heading: `SmartExtract: ${importResult.title || (importResult.context ? `${importResult.context.substring(0, 80)}${importResult.context.length > 80 ? '...' : ''}` : 'Extracted Intelligence')}`,
    category: 'Analysis',
    body: importResult.context,
    linkedNodeIds: finalLinkedNodeIds,
    status: 'draft'
  };

  return Guardian.protect({
    ...project,
    nodes: [...currentNodes, ...newNodesToAdd],
    edges: [...project.edges, ...newEdges],
    sources: [...updatedSources, ...newSources],
    documents: updatedDocuments,
    sections: [...project.sections, newSection]
  });
};
