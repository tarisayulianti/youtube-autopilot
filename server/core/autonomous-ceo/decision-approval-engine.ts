export interface DecisionRequest {
  id: string;
  title: string;
  description: string;
  impact: string;
  strategyId: string;
  problemContext: Record<string, any>;
  status: "PENDING" | "APPROVED" | "REJECTED";
  timestamp: string;
}

export class DecisionApprovalEngine {
  private static requests: DecisionRequest[] = [];

  public static submitDecision(
    title: string, 
    description: string, 
    impact: string,
    strategyId: string = "strat_default",
    problemContext: Record<string, any> = {}
  ) {
    this.requests.push({
      id: `dec_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      title,
      description,
      impact,
      strategyId,
      problemContext,
      status: "PENDING",
      timestamp: new Date().toISOString()
    });
  }

  public static getPendingDecisions(): DecisionRequest[] {
    return this.requests.filter(r => r.status === "PENDING");
  }

  public static getDecision(id: string): DecisionRequest | undefined {
    return this.requests.find(r => r.id === id);
  }

  public static approve(id: string) {
    const dec = this.requests.find(r => r.id === id);
    if (dec) dec.status = "APPROVED";
  }

  public static reject(id: string) {
    const dec = this.requests.find(r => r.id === id);
    if (dec) dec.status = "REJECTED";
  }
}
