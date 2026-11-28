import { getExperimentDB, saveExperimentDB } from './experiment-db.js';
import { StrategicHypothesis } from './experiment-types.js';

const CANDIDATE_TEMPLATES = [
  {
    title: 'Bright Contrast Graphic Overlay',
    statement: 'If thumbnail border overlay brightness scales by 40%, CTR on target videos will rise by at least 15%.',
    tags: ['Thumbnail', 'Aesthetic', 'Graphic']
  },
  {
    title: 'Short Chapter Narrative Spacing',
    statement: 'If video intro chapters are condensed to exactly 45 seconds, early viewer retention dips will reduce by 20%.',
    tags: ['Retention', 'Structure', 'Clips']
  },
  {
    title: 'SEO Title Keywords Double-Stack',
    statement: 'If strategic search metadata pairs high intent keyphrases first, SEO-driven impressions scale up by 35%.',
    tags: ['Metadata', 'SEO', 'Search']
  },
  {
    title: 'Dynamic Playlist Loop Endscreens',
    statement: 'If endscreens automatically route to a relevant sequential video rather than static recommendations, conversion raises by 22%.',
    tags: ['Funnel', 'Endscreen', 'Redirection']
  }
];

export function generateStrategicHypothesis(origin?: 'Reality Validation' | 'Causal Intelligence' | 'Executive Memory' | 'Portfolio Governance' | 'Autonomous Planner'): StrategicHypothesis {
  const db = getExperimentDB();
  const source = origin || (['Reality Validation', 'Causal Intelligence', 'Executive Memory', 'Portfolio Governance', 'Autonomous Planner'][Math.floor(Math.random() * 5)] as any);
  
  const template = CANDIDATE_TEMPLATES[Math.floor(Math.random() * CANDIDATE_TEMPLATES.length)];
  const id = `hyp-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  
  const newHypothesis: StrategicHypothesis = {
    id,
    title: `[AUTONOMOUS] ${template.title}`,
    statement: template.statement,
    originSource: source,
    // HONESTY (Worker 8): priority/confidence dulu diacak 70-95/65-95.
    // Tanpa data pendukung, null. (Pemilihan template/sumber acak di
    // atas adalah sampling internal, bukan metrik — dibiarkan.)
    priorityScore: null,
    confidenceScore: null,
    status: 'Backlog',
    createdAt: new Date().toISOString(),
    tags: template.tags
  };

  db.hypotheses.push(newHypothesis);
  saveExperimentDB(db);

  return newHypothesis;
}
