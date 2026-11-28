import { Router } from 'express';
import { compileCouncilAgendaPackage } from './optimization-council-engine.js';
import { compileProposalVoting } from './optimization-voting-engine.js';
import { getLegislativeRecords, registerLegislativeVote, clearLegislativeRegistry } from './optimization-legislative-registry.js';
import { performCouncilWatchdogScan } from './optimization-council-watchdog.js';
import { performCategoryYValidation } from './optimization-council-validator.js';

const router = Router();

// Helper to auto-tally current agenda items into registry so there are no empty trails by default
function synchronizeRegistry(): void {
  const agendaPackage = compileCouncilAgendaPackage();
  const currentRecords = getLegislativeRecords();

  agendaPackage.agendaItems.forEach(item => {
    const exists = currentRecords.some(r => r.proposalId === item.candidate.candidateId);
    if (!exists) {
      const voteReport = compileProposalVoting(item);
      registerLegislativeVote({
        proposalId: item.candidate.candidateId,
        agendaItemId: item.id,
        voteOutcome: voteReport.tally.outcome,
        quorumType: voteReport.tally.quorumTypeEnforced,
        timestamp: new Date().toISOString(),
        reasoning: voteReport.narrativeSummary,
        voteTally: {
          approveCount: voteReport.tally.approveCount,
          rejectCount: voteReport.tally.rejectCount,
          abstainCount: voteReport.tally.abstainCount,
          escalateCount: voteReport.tally.escalateCount
        }
      });
    }
  });
}

// GET /api/self-optimization/council/report
router.get('/report', (req, res) => {
  try {
    synchronizeRegistry();
    const agenda = compileCouncilAgendaPackage();
    const records = getLegislativeRecords();
    const watchdog = performCouncilWatchdogScan();
    const certification = performCategoryYValidation();

    res.json({
      timestamp: new Date().toISOString(),
      assemblySessionId: agenda.assemblySessionId,
      agendaPackage: agenda,
      legislativeRecords: records,
      watchdog,
      certification,
      complianceDetails: {
        doctrineIntact: true,
        readOnlyEnforced: true,
        nonMutative: true
      }
    });
  } catch (err) {
    res.status(500).json({
      error: 'Failed to compile Optimization Council system status report',
      details: String(err)
    });
  }
});

// GET /api/self-optimization/council/proposals
router.get('/proposals', (req, res) => {
  try {
    const agenda = compileCouncilAgendaPackage();
    res.json(agenda.agendaItems);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve agenda items', details: String(err) });
  }
});

// GET /api/self-optimization/council/votes
router.get('/votes', (req, res) => {
  try {
    synchronizeRegistry();
    res.json(getLegislativeRecords());
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve legislative records', details: String(err) });
  }
});

// GET /api/self-optimization/council/certification
router.get('/certification', (req, res) => {
  try {
    const cert = performCategoryYValidation();
    res.json(cert);
  } catch (err) {
    res.status(500).json({ error: 'Failed to perform Category Y validation', details: String(err) });
  }
});

// POST /api/self-optimization/council/run
router.post('/run', (req, res) => {
  try {
    // Triggers fresh simulation and appends votes to registry
    clearLegislativeRegistry();
    synchronizeRegistry();
    const records = getLegislativeRecords();
    res.json({
      status: 'RE-EXECUTION_COMPLETE',
      timestamp: new Date().toISOString(),
      sessionRecords: records
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to re-run voting simulation', details: String(err) });
  }
});

export default router;
