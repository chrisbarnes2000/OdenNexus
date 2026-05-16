import * as idb from 'idb-keyval';
import { AILog } from '../../types';

const LOG_STORAGE_KEY = 'oden_ai_logs';
let aiLogs: AILog[] = [];

// Initialize logs from persistence
idb.get<AILog[]>(LOG_STORAGE_KEY).then(val => {
  if (val) aiLogs = val;
});

const persistLogs = async (logs: AILog[]) => {
  try {
    await idb.set(LOG_STORAGE_KEY, logs);
  } catch (err) {
    console.error("LogService: IDB Persist Error:", err);
  }
};

export const LogService = {
  getLogs() {
    return aiLogs;
  },

  addLog(log: Omit<AILog, 'timestamp' | 'id'>): string {
    const newLog: AILog = { 
      id: crypto.randomUUID(),
      ...log, 
      timestamp: Date.now() 
    };
    aiLogs = [newLog, ...aiLogs].slice(0, 50);
    persistLogs(aiLogs);
    return newLog.id;
  },

  updateLog(id: string, updates: Partial<AILog>) {
    aiLogs = aiLogs.map(l => l.id === id ? { ...l, ...updates } : l);
    persistLogs(aiLogs);
  },

  addSystemLog(service: string, prompt: string, response?: string, error?: string) {
    return this.addLog({ service, prompt, response, error });
  },

  clearLogs() {
    aiLogs = [];
    persistLogs(aiLogs);
  }
};
