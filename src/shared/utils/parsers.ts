
import { XMLParser } from 'fast-xml-parser';

export interface ParsedRecord {
  title: string;
  author?: string;
  date?: string;
  description?: string;
  type?: string;
  raw?: any;
}

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_"
});

export const parseMARCXML = (xmlData: string): ParsedRecord[] => {
  const jsonObj = parser.parse(xmlData);
  const collection = jsonObj.collection || jsonObj;
  const records = Array.isArray(collection.record) ? collection.record : [collection.record];

  return records.map((record: any) => {
    const datafields = Array.isArray(record.datafield) ? record.datafield : [record.datafield];
    
    // Simple mapping logic for MARC fields
    // 245 is Title
    // 100 is main author
    // 260/264 is publication
    
    const getField = (tag: string) => datafields.find((df: any) => df["@_tag"] === tag);
    const getSubfield = (df: any, code: string) => {
      if (!df) return null;
      const subfields = Array.isArray(df.subfield) ? df.subfield : [df.subfield];
      const match = subfields.find((sf: any) => sf["@_code"] === code);
      return match ? (typeof match === 'string' ? match : match['#text'] || match) : null;
    };

    const titleField = getField("245");
    const authorField = getField("100");
    const pubField = getField("260") || getField("264");

    return {
      title: titleField ? `${getSubfield(titleField, 'a') || ''} ${getSubfield(titleField, 'b') || ''}`.trim() : 'Unknown Title',
      author: authorField ? getSubfield(authorField, 'a') : undefined,
      date: pubField ? getSubfield(pubField, 'c') : undefined,
      description: datafields.map((df: any) => {
        const sf = Array.isArray(df.subfield) ? df.subfield : [df.subfield];
        return `${df["@_tag"]}: ${sf.map((s: any) => s['#text'] || s).join(' ')}`;
      }).join('\n'),
      raw: record
    };
  });
};

export const parseCSV = (csvData: string): ParsedRecord[] => {
  const lines = csvData.split(/\r?\n/);
  if (lines.length < 2) return [];
  
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  return lines.slice(1).filter(l => l.trim()).map(line => {
    const values = line.split(',');
    const record: any = {};
    headers.forEach((h, i) => {
      record[h] = values[i]?.trim();
    });
    
    return {
      title: record.title || record.name || 'Untitled',
      author: record.author || record.creator,
      date: record.date || record.year,
      description: Object.entries(record).map(([k, v]) => `${k}: ${v}`).join('\n'),
      raw: record
    };
  });
};

export const parseJSON = (jsonData: string): ParsedRecord[] => {
  try {
    const data = JSON.parse(jsonData);
    const items = Array.isArray(data) ? data : [data];
    return items.map(item => ({
      title: item.title || item.name || 'Untitled',
      author: item.author || item.creator,
      date: item.date || item.year,
      description: typeof item === 'object' ? JSON.stringify(item, null, 2) : String(item),
      raw: item
    }));
  } catch (e) {
    console.error("JSON parse error:", e);
    return [];
  }
};
