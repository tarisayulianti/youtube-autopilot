import fs from 'fs';
import path from 'path';
import { StrategicPortfolioDB, StrategicInitiative } from './portfolio-types';

const DATA_DIR = path.join(process.cwd(), 'data');
const PORTFOLIO_DB_FILE = path.join(DATA_DIR, 'portfolio_db.json');

const INITIAL_TIME = Date.now() - 30 * 24 * 60 * 60 * 1000;

export const defaultInitiatives: StrategicInitiative[] = [
  {
    strategyId: "strat-001",
    name: "Tutorial Expansion",
    category: "Structured Content",
    owner: "Learning Brain",
    confidence: 85,
    expectedLift: 25,
    actualLift: 22,
    budgetWeight: 30,
    riskScore: 3,
    strategicAlignment: 92,
    status: 'ACTIVE',
    createdAt: INITIAL_TIME,
    updatedAt: Date.now()
  },
  {
    strategyId: "strat-002",
    name: "Shorts Growth Program",
    category: "Audience Outreach",
    owner: "Trend Hunter",
    confidence: 90,
    expectedLift: 35,
    actualLift: 42,
    budgetWeight: 25,
    riskScore: 6,
    strategicAlignment: 78,
    status: 'SCALED',
    createdAt: INITIAL_TIME,
    updatedAt: Date.now()
  },
  {
    strategyId: "strat-003",
    name: "Subscriber Acceleration Campaign",
    category: "Brand Loyalty",
    owner: "Channel Growth Brain",
    confidence: 75,
    expectedLift: 18,
    actualLift: 12,
    budgetWeight: 15,
    riskScore: 5,
    strategicAlignment: 88,
    status: 'ACTIVE',
    createdAt: INITIAL_TIME,
    updatedAt: Date.now()
  },
  {
    strategyId: "strat-004",
    name: "Evergreen SEO Strategy",
    category: "Organic Discovery",
    owner: "SEO Strategist",
    confidence: 95,
    expectedLift: 15,
    actualLift: 16,
    budgetWeight: 20,
    riskScore: 2,
    strategicAlignment: 95,
    status: 'ACTIVE',
    createdAt: INITIAL_TIME,
    updatedAt: Date.now()
  },
  {
    strategyId: "strat-005",
    name: "Retention Optimization Program",
    category: "Viewer Value",
    owner: "Causal Loop Expert",
    confidence: 80,
    expectedLift: 20,
    actualLift: 8,
    budgetWeight: 10,
    riskScore: 4,
    strategicAlignment: 85,
    status: 'PAUSED',
    createdAt: INITIAL_TIME,
    updatedAt: Date.now()
  }
];

export const defaultPortfolioDB: StrategicPortfolioDB = {
  strategic_portfolios: defaultInitiatives,
  portfolio_allocations: [],
  portfolio_risks: [],
  portfolio_performance: [],
  portfolio_watchdog_events: [],
  portfolio_scores: [],
  lastWatchdogRun: null
};

export function getPortfolioDB(): StrategicPortfolioDB {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (!fs.existsSync(PORTFOLIO_DB_FILE)) {
      fs.writeFileSync(PORTFOLIO_DB_FILE, JSON.stringify(defaultPortfolioDB, null, 2), 'utf-8');
      return defaultPortfolioDB;
    }

    const raw = fs.readFileSync(PORTFOLIO_DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as StrategicPortfolioDB;
    
    // Ensure all required fields exist
    if (!parsed.strategic_portfolios) parsed.strategic_portfolios = defaultInitiatives;
    if (!parsed.portfolio_allocations) parsed.portfolio_allocations = [];
    if (!parsed.portfolio_risks) parsed.portfolio_risks = [];
    if (!parsed.portfolio_performance) parsed.portfolio_performance = [];
    if (!parsed.portfolio_watchdog_events) parsed.portfolio_watchdog_events = [];
    if (!parsed.portfolio_scores) parsed.portfolio_scores = [];
    
    return parsed;
  } catch (err) {
    console.error("Error loading strategic portfolio database, using memory-fallback.", err);
    return defaultPortfolioDB;
  }
}

export function savePortfolioDB(db: StrategicPortfolioDB): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(PORTFOLIO_DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error("Error saving strategic portfolio database:", err);
  }
}
