import { getDependencyGraph, ModuleNode } from "./dependency-mapper.js";

export interface OrphanAudit {
  id: string;
  name: string;
  moduleCode: string;
  reason: string;
  severity: "LOW" | "MEDIUM" | "HIGH";
  remediation: string;
}

export function auditOrphans(): OrphanAudit[] {
  const nodes = getDependencyGraph();
  const orphans: OrphanAudit[] = [];

  // Check nodes with no upstream and no downstream
  nodes.forEach((node) => {
    if (node.status === "ORPHAN_WARNING") {
      orphans.push({
        id: node.id,
        name: node.name,
        moduleCode: node.moduleCode,
        reason: "Module has no upstream triggers and no downstream consumers. It represents static legacy architecture from earlier patches.",
        severity: "MEDIUM",
        remediation: "Integrate as a sub-audit module under the unified CEO Certification Engine or fully deprecate."
      });
    } else if (node.upstream.length === 0 && node.id !== "youtube-connector") {
      orphans.push({
        id: node.id,
        name: node.name,
        moduleCode: node.moduleCode,
        reason: "The module lacks any input upstream dependencies inside the core closed loop data workflow.",
        severity: "HIGH",
        remediation: "Bind output streams from preceding layers directly into this node's initialization call."
      });
    } else if (node.downstream.length === 0 && node.id !== "ceo-certification") {
      orphans.push({
        id: node.id,
        name: node.name,
        moduleCode: node.moduleCode,
        reason: "The module has no active downstream nodes. It acts as an isolated sink for information flows.",
        severity: "LOW",
        remediation: "Verify if dashboard components hook directly to its local database for manual administrative oversight."
      });
    }
  });

  return orphans;
}
