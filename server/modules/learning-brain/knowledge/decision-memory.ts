import { getCreatorDecisions, saveCreatorDecisions } from '../learning-db.js';
import { CreatorDecision } from '../learning-types.js';

/**
 * DecisionMemoryEngine
 * Models the decisions made by the content generator, saving critical choice milestones
 * and tracking whether the creator's instincts or brain recommendations won.
 */
export function buildDecisionHistory(): CreatorDecision[] {
  let decisions = getCreatorDecisions();

  if (decisions.length === 0) {
    const now = new Date();
    
    decisions = [
      {
        decisionId: 'dec-001',
        recommendationId: 'rec-title-numbers',
        title: 'Title Format Revision',
        creatorChoice: 'Accepted',
        brainSuggestion: 'Append numerical metrics inside titles (e.g., adding +18%)',
        winner: 'brain',
        accuracyDelta: 4.8, // 4.8% CTR improvement
        decidedAt: new Date(now.getTime() - 24 * 60 * 60 * 1000 * 8).toISOString() // 8 days ago
      },
      {
        decisionId: 'dec-002',
        recommendationId: 'rec-thumb-outline',
        title: 'Thumbnail Saturated Outlines',
        creatorChoice: 'Accepted',
        brainSuggestion: 'Highlight portrait elements with neon-cyan glows',
        winner: 'brain',
        accuracyDelta: 5.2, // 5.2% CTR increase
        decidedAt: new Date(now.getTime() - 24 * 60 * 60 * 1000 * 5).toISOString() // 5 days ago
      },
      {
        decisionId: 'dec-003',
        recommendationId: 'rec-intro-length',
        title: 'Intro Script Shortening',
        creatorChoice: 'Rejected',
        brainSuggestion: 'Cut introductory preamble down from 35s to 12s',
        winner: 'creator',
        accuracyDelta: -1.2, // creator's longer personal banter achieved higher retention in this specific case
        decidedAt: new Date(now.getTime() - 24 * 60 * 60 * 1000 * 3).toISOString() // 3 days ago
      },
      {
        decisionId: 'dec-004',
        recommendationId: 'rec-pub-hours',
        title: 'Scheduling Alignment',
        creatorChoice: 'Modified',
        brainSuggestion: 'Schedule upload strictly at 19:00 UTC',
        winner: 'tie',
        accuracyDelta: 0.5, // moderately increased initial views but leveled off
        decidedAt: new Date(now.getTime() - 24 * 60 * 60 * 1000 * 1).toISOString() // 1 day ago
      }
    ];

    saveCreatorDecisions(decisions);
  }

  return decisions;
}

/**
 * Registers a brand-new creator decision event in storage.
 */
export function registerCreatorDecision(decision: Omit<CreatorDecision, 'decidedAt'>): CreatorDecision {
  const decisions = getCreatorDecisions();
  const newDecision: CreatorDecision = {
    ...decision,
    decidedAt: new Date().toISOString()
  };

  decisions.unshift(newDecision);
  saveCreatorDecisions(decisions);
  return newDecision;
}
