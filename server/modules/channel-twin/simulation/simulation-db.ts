import { getDB, saveDB } from '../../../db.js';
import { 
  SimulatedScenario, 
  TwinCounterfactualSimulation, 
  TwinStrategyTest,
  CounterfactualDB
} from './simulation-types.js';

export function getCounterfactualDB(): CounterfactualDB {
  const db = getDB() as any;
  if (!db.twin_simulations) {
    db.twin_simulations = [];
  }
  if (!db.twin_scenarios) {
    db.twin_scenarios = [];
  }
  if (!db.twin_strategy_tests) {
    db.twin_strategy_tests = [];
  }
  return {
    twin_simulations: db.twin_simulations,
    twin_scenarios: db.twin_scenarios,
    twin_strategy_tests: db.twin_strategy_tests
  };
}

export function saveCounterfactualDB(data: Partial<CounterfactualDB>): void {
  const db = getDB() as any;
  if (data.twin_simulations) db.twin_simulations = data.twin_simulations;
  if (data.twin_scenarios) db.twin_scenarios = data.twin_scenarios;
  if (data.twin_strategy_tests) db.twin_strategy_tests = data.twin_strategy_tests;
  saveDB(db);
}

export function getTwinSimulations(): TwinCounterfactualSimulation[] {
  return getCounterfactualDB().twin_simulations;
}

export function saveTwinSimulations(sims: TwinCounterfactualSimulation[]): void {
  const db = getCounterfactualDB();
  db.twin_simulations = sims;
  saveCounterfactualDB(db);
}

export function getTwinScenarios(): SimulatedScenario[] {
  return getCounterfactualDB().twin_scenarios;
}

export function saveTwinScenarios(scenarios: SimulatedScenario[]): void {
  const db = getCounterfactualDB();
  db.twin_scenarios = scenarios;
  saveCounterfactualDB(db);
}

export function getTwinStrategyTests(): TwinStrategyTest[] {
  return getCounterfactualDB().twin_strategy_tests;
}

export function saveTwinStrategyTests(tests: TwinStrategyTest[]): void {
  const db = getCounterfactualDB();
  db.twin_strategy_tests = tests;
  saveCounterfactualDB(db);
}
