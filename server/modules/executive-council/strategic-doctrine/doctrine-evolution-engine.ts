import { StrategicDoctrine, DoctrineEvolutionHistory } from './strategic-types';

export interface EvolutionDecision {
  doctrineId: string;
  title: string;
  oldStatus: "active" | "candidate" | "deprecated" | "rejected";
  newStatus: "active" | "candidate" | "deprecated" | "rejected";
  confidenceChange: number;
  reason: string;
  evolutionHappened: boolean;
}

export function evolveStrategicDoctrines(
  doctrines: StrategicDoctrine[],
  history: DoctrineEvolutionHistory[]
): { evolvedDoctrines: StrategicDoctrine[]; transitions: DoctrineEvolutionHistory[] } {
  
  const evolvedDoctrines = [...doctrines];
  const newTransitions: DoctrineEvolutionHistory[] = [];

  evolvedDoctrines.forEach((doc, idx) => {
    // HONESTY (Worker 8): drift confidence dulu diacak -2.5..+2.5
    // (Math.random) seolah ada "fresh market evidence". Tanpa bukti
    // nyata, confidence tidak berubah.
    const driftValue = 0;
    const originalConfidence = doc.confidence;
    let updatedConfidence = Math.max(0, Math.min(100, Math.round((doc.confidence + driftValue) * 10) / 10));

    // Decaying support factors based on time
    const ageDays = (Date.now() - doc.createdAt) / (1000 * 60 * 60 * 24);
    if (ageDays > 60) {
      // Very old doctrine - decays slightly if evidence is not refreshed
      doc.realitySupport = Math.max(0, Math.min(100, Math.round((doc.realitySupport - 1) * 10) / 10));
    }

    doc.confidence = updatedConfidence;
    doc.updatedAt = Date.now();

    // Lifecycle transition logic
    let oldStatus = doc.status;
    let newStatus = doc.status;
    let triggerReason = "";

    if (doc.status === "active") {
      // Degradation rule: if confidence drops below 80% or reality support drops below 80%
      if (doc.confidence < 80 || doc.realitySupport < 82 || doc.causalSupport < 82) {
        newStatus = "candidate";
        triggerReason = `Downgraded Active to Candidate: Confidence (${doc.confidence}%) or Support indicators dropped below active tolerances.`;
      }
    } else if (doc.status === "candidate") {
      // Promotion/Downgrade: If it's candidate, and drops further below 70%, deprecate it
      if (doc.confidence < 70) {
        newStatus = "deprecated";
        triggerReason = `Downgraded Candidate to Deprecated: Absolute confidence fell below 70%.`;
      }
    } else if (doc.status === "deprecated") {
      // If it decays below 50, reject completely
      if (doc.confidence < 50) {
        newStatus = "rejected";
        triggerReason = `Rejected: Confidence decayed past critical 50% boundary under fresh benchmark evidence.`;
      }
    }

    if (newStatus !== oldStatus) {
      doc.status = newStatus;
      const transitionNode: DoctrineEvolutionHistory = {
        id: `evol-${Date.now()}-${idx}`,
        doctrineId: doc.id,
        oldStatus,
        newStatus,
        oldConfidence: originalConfidence,
        newConfidence: updatedConfidence,
        triggerReason,
        timestamp: Date.now()
      };
      
      newTransitions.push(transitionNode);
    }
  });

  return {
    evolvedDoctrines,
    transitions: newTransitions
  };
}
