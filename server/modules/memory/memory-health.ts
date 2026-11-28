import { 
  getDecisionMemories, 
  getExperienceMemories, 
  getKnowledgeMemories, 
  getPatternMemories, 
  getPublishingMemories,
  getMemoryHealthLogs,
  saveMemoryHealthLog,
  MemoryHealthLog
} from './memory-db.js';

export interface MemoryEngineTelemetry {
  engineStatus: 'HEALTHY' | 'WARNING';
  decisionMemoryCount: number;
  experienceMemoryCount: number;
  knowledgeObjectCount: number;
  patternMemoryCount: number;
  publishingMemoryCount: number;
  totalMemoryEntries: number;
  searchIndexStatus: 'READY' | 'BUILDING';
  databaseStatus: 'CONNECTED' | 'DISCONNECTED';
  lastRebuildAt: string;
  version: string;
}

export function getMemoryEngineHealth(): MemoryEngineTelemetry {
  const decs = getDecisionMemories().length;
  const exps = getExperienceMemories().length;
  const knws = getKnowledgeMemories().length;
  const ptns = getPatternMemories().length;
  const pubs = getPublishingMemories().length;

  const total = decs + exps + knws + ptns + pubs;

  const healthLog: MemoryHealthLog = {
    id: `mem-hlth-${Date.now()}`,
    timestamp: new Date().toISOString(),
    engineStatus: 'HEALTHY',
    memoryCount: total,
    knowledgeCount: knws,
    patternCount: ptns,
    searchIndexStatus: 'READY',
    version: '1.0.0-C5.6'
  };

  saveMemoryHealthLog(healthLog);

  return {
    engineStatus: 'HEALTHY',
    decisionMemoryCount: decs,
    experienceMemoryCount: exps,
    knowledgeObjectCount: knws,
    patternMemoryCount: ptns,
    publishingMemoryCount: pubs,
    totalMemoryEntries: total,
    searchIndexStatus: 'READY',
    databaseStatus: 'CONNECTED',
    lastRebuildAt: healthLog.timestamp,
    version: '1.0.0-C5.6'
  };
}
