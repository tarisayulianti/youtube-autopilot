export interface OperationalPriority {
  id: string;
  title: string;
  priorityLevel: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  category: 'PRICING' | 'SANDBOX' | 'COMPLIANCE' | 'GOVERNANCE' | 'INFRASTRUCTURE';
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'BLOCKED';
  assignedRole: string;
  dueDate: string;
  impactScore: number; // 0 - 100
}

export interface ExecutiveAgenda {
  today: OperationalPriority[];
  thisWeek: OperationalPriority[];
  thisMonth: OperationalPriority[];
}

const operationalPriorities: OperationalPriority[] = [
  // Today's priorities
  {
    id: 'OP-BGT-01',
    title: 'Resolve M.30 Budget allocation discrepancies on pricing loops',
    priorityLevel: 'CRITICAL',
    category: 'GOVERNANCE',
    status: 'PENDING',
    assignedRole: 'Chief Executive Officer (AI Advisory)',
    dueDate: '2026-06-28',
    impactScore: 95
  },
  {
    id: 'OP-SEC-02',
    title: 'Audit Coupon Abuse staging sandbox triggers',
    priorityLevel: 'HIGH',
    category: 'SANDBOX',
    status: 'IN_PROGRESS',
    assignedRole: 'VP of Security / DevSecOps',
    dueDate: '2026-06-28',
    impactScore: 88
  },
  {
    id: 'OP-LTV-03',
    title: 'Initialize LTV Decision Intelligence predictor calibration',
    priorityLevel: 'MEDIUM',
    category: 'PRICING',
    status: 'PENDING',
    assignedRole: 'Chief Technology Officer',
    dueDate: '2026-06-28',
    impactScore: 78
  },
  // This Week's priorities
  {
    id: 'OP-PRC-04',
    title: 'Verify multi-objective pricing boundary simulation stability',
    priorityLevel: 'HIGH',
    category: 'PRICING',
    status: 'PENDING',
    assignedRole: 'Chief Revenue Officer',
    dueDate: '2026-07-02',
    impactScore: 84
  },
  {
    id: 'OP-GOV-05',
    title: 'Conduct Category AQ operational coverage audit',
    priorityLevel: 'MEDIUM',
    category: 'COMPLIANCE',
    status: 'PENDING',
    assignedRole: 'Compliance Officer',
    dueDate: '2026-07-03',
    impactScore: 75
  },
  {
    id: 'OP-INF-06',
    title: 'Scale edge static payload server compressions',
    priorityLevel: 'LOW',
    category: 'INFRASTRUCTURE',
    status: 'COMPLETED',
    assignedRole: 'Lead SRE',
    dueDate: '2026-07-04',
    impactScore: 62
  },
  // This Month's priorities
  {
    id: 'OP-STR-07',
    title: 'Formulate Q3 self-optimizing roadmap milestones',
    priorityLevel: 'HIGH',
    category: 'GOVERNANCE',
    status: 'PENDING',
    assignedRole: 'Chief Executive Officer',
    dueDate: '2026-07-25',
    impactScore: 90
  },
  {
    id: 'OP-SYS-08',
    title: 'Reconciliation of master database sync with Cloud SQL clusters',
    priorityLevel: 'MEDIUM',
    category: 'INFRASTRUCTURE',
    status: 'PENDING',
    assignedRole: 'Lead DB Architect',
    dueDate: '2026-07-28',
    impactScore: 80
  }
];

export function getDailyAgenda(): ExecutiveAgenda {
  const todayDateStr = '2026-06-28';
  const today: OperationalPriority[] = [];
  const thisWeek: OperationalPriority[] = [];
  const thisMonth: OperationalPriority[] = [];

  operationalPriorities.forEach(p => {
    const pDate = new Date(p.dueDate);
    const todayDate = new Date(todayDateStr);
    const diffTime = pDate.getTime() - todayDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays <= 0) {
      today.push(p);
    } else if (diffDays <= 7) {
      thisWeek.push(p);
    } else {
      thisMonth.push(p);
    }
  });

  // Sort by impact score descending
  const sortByImpact = (a: OperationalPriority, b: OperationalPriority) => b.impactScore - a.impactScore;
  
  return {
    today: today.sort(sortByImpact),
    thisWeek: thisWeek.sort(sortByImpact),
    thisMonth: thisMonth.sort(sortByImpact)
  };
}

export function getAllOperationalPriorities(): OperationalPriority[] {
  return [...operationalPriorities].sort((a, b) => b.impactScore - a.impactScore);
}
