/**
 * @file workflow-template.ts
 * @description Catalog and instantiation manager for Enterprise Workflow Templates.
 */

import { workflowDb, WorkflowTemplateRecord, WorkflowDefinition } from "./workflow-db";

export class WorkflowTemplateCatalog {
  private static instance: WorkflowTemplateCatalog;

  private constructor() {
    this.seedAdditionalTemplates();
  }

  public static getInstance(): WorkflowTemplateCatalog {
    if (!WorkflowTemplateCatalog.instance) {
      WorkflowTemplateCatalog.instance = new WorkflowTemplateCatalog();
    }
    return WorkflowTemplateCatalog.instance;
  }

  private seedAdditionalTemplates() {
    const templates: WorkflowTemplateRecord[] = [
      {
        templateId: "tmpl-content-factory-batch",
        name: "Content Factory Multi-Niche Batch Automation",
        category: "CONTENT_PIPELINE",
        description: "Automated batch script generation, asset downloading, parallel voiceover synthesis, & render queue dispatching.",
        isSystemTemplate: true,
        createdAt: new Date().toISOString(),
        steps: [
          { stepId: "batch-1", name: "Fetch Trend Keywords from BI Engine", type: "ACTION", handler: "biEngine.getTrends", config: {} },
          { stepId: "batch-2", name: "Generate Parallel Scripts", type: "PARALLEL", handler: "decisionEngine.batchScripts", config: {} },
          { stepId: "batch-3", name: "Dispatch Render Queue", type: "ACTION", handler: "renderEngine.dispatchQueue", config: {} }
        ]
      },
      {
        templateId: "tmpl-analytics-reconciliation",
        name: "YouTube Revenue & RPM Reconciliation",
        category: "ANALYTICS_RECON",
        description: "Hourly revenue telemetry polling, CPM/RPM anomaly detection, & executive alert dispatching.",
        isSystemTemplate: true,
        createdAt: new Date().toISOString(),
        steps: [
          { stepId: "recon-1", name: "Pull Analytics API", type: "ACTION", handler: "youtubeApi.getRevenue", config: {} },
          { stepId: "recon-2", name: "Check RPM Anomaly", type: "CONDITIONAL", handler: "biEngine.checkAnomaly", config: { minRpmUsd: 2.5 } },
          { stepId: "recon-3", name: "Notify Autonomous CEO", type: "ACTION", handler: "notificationEngine.sendAlert", config: {} }
        ]
      }
    ];

    templates.forEach(t => workflowDb.templates.set(t.templateId, t));
  }

  public getTemplates(): WorkflowTemplateRecord[] {
    return Array.from(workflowDb.templates.values());
  }

  public createWorkflowFromTemplate(
    templateId: string,
    organizationId: string = "org-default-001",
    workspaceId: string = "ws-default-prod",
    channelId: string = "chan-master-001",
    customName?: string
  ): WorkflowDefinition | null {
    const tmpl = workflowDb.templates.get(templateId);
    if (!tmpl) return null;

    const workflowId = `wf-inst-${Date.now()}`;
    const workflow: WorkflowDefinition = {
      workflowId,
      organizationId,
      workspaceId,
      channelId,
      name: customName || `Instance of ${tmpl.name}`,
      description: tmpl.description,
      version: 1,
      triggerType: "MANUAL",
      triggerConfig: {},
      steps: tmpl.steps,
      status: "ACTIVE",
      createdById: "user-iyusyusup_a_gmail_com",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    workflowDb.workflows.set(workflowId, workflow);
    return workflow;
  }
}

export const workflowTemplateCatalog = WorkflowTemplateCatalog.getInstance();
