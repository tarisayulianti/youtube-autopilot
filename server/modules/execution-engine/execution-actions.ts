import { ExecutionAction, ActionType } from './execution-types.js';
import { getExecutionDB, saveExecutionDB } from './execution-db.js';

// Seed initial actions if queue is pristine to have rich items to visualize and execute in UI
export function seedMockActionsIfEmpty(): ExecutionAction[] {
  const db = getExecutionDB();
  if (db.execution_actions && db.execution_actions.length > 0) {
    return db.execution_actions;
  }

  const initialActions: ExecutionAction[] = [
    {
      id: 'act-101',
      source: 'Counterfactual Engine',
      actionType: 'title_update',
      reason: 'Simulation scores indicate a 14% improvement in viewer retention by replacing passive inquiry titles with higher engagement hook formats.',
      confidence: 91,
      risk: 15,
      expectedLift: 14.5,
      status: 'pending',
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      payload: {
        originalTitle: 'Learning React in 2026: A Simple Walkthrough',
        recommendedTitle: 'The 2026 React Guide I Wish I Had (Step-by-Step Tutorial)',
        channelId: 'ch-master'
      }
    },
    {
      id: 'act-102',
      source: 'Learning Brain',
      actionType: 'seo_update',
      reason: 'Algorithmic pattern drift analysis reveals search trends shifting from general metadata to high-intent queries.',
      confidence: 88,
      risk: 8,
      expectedLift: 11.2,
      status: 'pending',
      createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
      payload: {
        targetKeywords: ['React Server Components', 'Vite 6 template config', 'TypeScript 5 optimal build'],
        optimizedTags: ['react', 'nextjs', 'vite', 'typescript', 'frontend tutorial']
      }
    },
    {
      id: 'act-103',
      source: 'Channel Twin',
      actionType: 'thumbnail_update',
      reason: 'Creator behavioral preferences match vibrant, high-contrast, face-prominent styles over flat schematic visuals.',
      confidence: 94,
      risk: 24,
      expectedLift: 18.1,
      status: 'pending',
      createdAt: new Date(Date.now() - 3600000 * 8).toISOString(),
      payload: {
        originalThumbnailUrl: '/assets/thumb_old.jpg',
        optimizedPrompt: 'Warm low key neon rim-lit professional studio headshot of creator looking at glowing React overlay',
        paletteSuggestion: 'Neon Green & Deep Charcoal Gray'
      }
    },
    {
      id: 'act-104',
      source: 'Knowledge Graph',
      actionType: 'tag_update',
      reason: 'Graph density check highlights critical semantic relation gaps in active video nodes.',
      confidence: 87,
      risk: 5,
      expectedLift: 6.8,
      status: 'completed',
      createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
      payload: {
        tagsAdded: ['advanced React context', 'React performance audit', 'rerender optimizations'],
        targetVideoId: 'vid-301'
      },
      approvedBy: 'Human Governance Auditor',
      approvedAt: new Date(Date.now() - 3600000 * 23).toISOString(),
      executedAt: new Date(Date.now() - 3600000 * 23).toISOString(),
      completedAt: new Date(Date.now() - 3600000 * 22.9).toISOString(),
      resultNotes: 'Tags successfully updated via simulated secure RPC middleware wrapper. Target video relation score increased by +34%.',
      actualLift: 7.2
    },
    {
      id: 'act-105',
      source: 'CEO Readiness',
      actionType: 'schedule_update',
      reason: 'Publishing model identifies high traffic peak adjustments around Sunday 17:00 UTC.',
      confidence: 96,
      risk: 12,
      expectedLift: 22.3,
      status: 'pending',
      createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
      payload: {
        originalSchedule: '2026-06-21T09:00:00Z',
        recommendedSchedule: '2026-06-21T17:00:00Z'
      }
    }
  ];

  db.execution_actions = initialActions;
  saveExecutionDB(db);
  return initialActions;
}

/**
 * proposeAction
 * Adds an actionable recommendation to the engine actions list.
 */
export function proposeAction(
  source: string,
  actionType: ActionType,
  reason: string,
  confidence: number,
  risk: number,
  expectedLift: number,
  payload: Record<string, any>
): ExecutionAction {
  const db = getExecutionDB();
  const newAction: ExecutionAction = {
    id: 'act-' + Date.now(),
    source,
    actionType,
    reason,
    confidence,
    risk,
    expectedLift,
    status: 'pending',
    createdAt: new Date().toISOString(),
    payload
  };

  db.execution_actions.unshift(newAction);
  saveExecutionDB(db);
  return newAction;
}
