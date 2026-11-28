import { getPortfolioDB, savePortfolioDB } from './portfolio-db';
import { StrategicInitiative } from './portfolio-types';

/**
 * Register a new strategic initiative or update an existing one in the system.
 */
export function registerInitiative(initiative: Omit<StrategicInitiative, 'createdAt' | 'updatedAt'>): StrategicInitiative {
  const db = getPortfolioDB();
  const existingIndex = db.strategic_portfolios.findIndex(s => s.strategyId === initiative.strategyId);
  const now = Date.now();

  let finalInitiative: StrategicInitiative;

  if (existingIndex > -1) {
    const existing = db.strategic_portfolios[existingIndex];
    finalInitiative = {
      ...initiative,
      createdAt: existing.createdAt,
      updatedAt: now
    };
    db.strategic_portfolios[existingIndex] = finalInitiative;
  } else {
    finalInitiative = {
      ...initiative,
      createdAt: now,
      updatedAt: now
    };
    db.strategic_portfolios.push(finalInitiative);
  }

  savePortfolioDB(db);
  return finalInitiative;
}

/**
 * Retrieve all registered initiatives.
 */
export function getInitiatives(): StrategicInitiative[] {
  const db = getPortfolioDB();
  return db.strategic_portfolios;
}

/**
 * Transition the status of a specific initiative.
 */
export function transitionInitiativeStatus(strategyId: string, status: StrategicInitiative['status']): boolean {
  const db = getPortfolioDB();
  const index = db.strategic_portfolios.findIndex(s => s.strategyId === strategyId);

  if (index === -1) return false;

  db.strategic_portfolios[index].status = status;
  db.strategic_portfolios[index].updatedAt = Date.now();
  savePortfolioDB(db);
  return true;
}

/**
 * Remove an initiative from the portfolio.
 */
export function retireInitiative(strategyId: string): boolean {
  return transitionInitiativeStatus(strategyId, 'RETIRED');
}
