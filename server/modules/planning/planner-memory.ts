/**
 * @file planner-memory.ts
 * @description Append-only long-term logic memory storage for historical plans, reasoning steps, successes, and failure mitigation strategies.
 */

export interface MemoryRecord {
  recordId: string;
  type: "PLAN" | "FAILURE_MITIGATION" | "SUCCESS_STRATEGY" | "LESSON" | "REASONING_CHAIN";
  title: string;
  payload: any;
  timestamp: string;
}

export class PlannerMemory {
  private static records: MemoryRecord[] = [
    {
      recordId: "mem-rec-1",
      type: "SUCCESS_STRATEGY",
      title: "High-contrast Yellow Text Overlay on Blue Backgrounds",
      payload: {
        effectivenessRate: 94.2,
        context: "Applying high-contrast primary colors on YouTube feeds improves average CTR by 1.8% compared to muted gray tones.",
        sourceAgentId: "agent-thumbnail"
      },
      timestamp: new Date(Date.now() - 86400000 * 2).toISOString()
    },
    {
      recordId: "mem-rec-2",
      type: "FAILURE_MITIGATION",
      title: "Mitigation for Gemini 2.5 Pro API Timeout Errors",
      payload: {
        mitigationAction: "Failover dynamically to Gemini 2.5 Flash if network request latency exceeds 5000ms.",
        successRate: 98.9,
        sourceAgentId: "agent-executive"
      },
      timestamp: new Date(Date.now() - 86400000).toISOString()
    }
  ];

  /**
   * Appends a new operational memory record.
   */
  public static appendRecord(type: MemoryRecord["type"], title: string, payload: any): MemoryRecord {
    const record: MemoryRecord = {
      recordId: `mem-rec-${Math.random().toString(36).substr(2, 9)}`,
      type,
      title,
      payload,
      timestamp: new Date().toISOString()
    };

    this.records.push(record);
    return record;
  }

  public static listRecords(): MemoryRecord[] {
    return this.records;
  }

  public static getRecordsByType(type: MemoryRecord["type"]): MemoryRecord[] {
    return this.records.filter(r => r.type === type);
  }
}
export default PlannerMemory;
