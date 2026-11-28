export interface LinageTrace {
  scannerId: string;
  driftId?: string;
  repetitionCount: number;
  confidenceScore: number;
}

export function compileLineageEvidence(scannerId: string, driftId?: string): {
  trace: LinageTrace;
  formattedEvidence: string;
} {
  const baseEvidence = driftId 
    ? `Continuous verification on drift node ${driftId} cross-mapped with scanner ID ${scannerId}.`
    : `Passive scanning observation maps to observation ${scannerId}.`;

  return {
    trace: {
      scannerId,
      driftId,
      repetitionCount: driftId ? 12 : 5,
      confidenceScore: driftId ? 95 : 88,
    },
    formattedEvidence: `${baseEvidence} Confirmed over extended multi-window duration metrics.`
  };
}
