/**
 * @file organization-manager.ts
 * @description Enterprise Organization Hierarchy Manager for EAOS v2.
 * Administers corporate entities, operational departments, specialized teams, executive roles, and reporting trees.
 *
 * @architecture Enterprise Executive Governance Layer
 * @cohesion High - Strictly focuses on organizational nodes, relationships, reporting lines, and org tree outputs.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface OrgNode {
  id: string;
  name: string;
  type: 'BUSINESS_UNIT' | 'DEPARTMENT' | 'TEAM' | 'ROLE';
  managerId?: string; // Reports to another OrgNode
  parentId?: string;
}

export class OrganizationManager {
  private static instance: OrganizationManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private nodes: Map<string, OrgNode> = new Map();

  private constructor() {
    this.seedDefaultOrganization();
  }

  public static getInstance(): OrganizationManager {
    if (!OrganizationManager.instance) {
      OrganizationManager.instance = new OrganizationManager();
    }
    return OrganizationManager.instance;
  }

  private seedDefaultOrganization(): void {
    // Executive Leadership Board
    this.nodes.set('org-board', { id: 'org-board', name: 'Board of Directors', type: 'BUSINESS_UNIT' });
    this.nodes.set('org-ceo', { id: 'org-ceo', name: 'CEO Office', type: 'ROLE', parentId: 'org-board' });

    // Core Departments
    this.nodes.set('org-dept-eng', { id: 'org-dept-eng', name: 'Engineering & Software Systems', type: 'DEPARTMENT', parentId: 'org-ceo', managerId: 'org-ceo' });
    this.nodes.set('org-dept-cognitive', { id: 'org-dept-cognitive', name: 'Cognitive Science Research', type: 'DEPARTMENT', parentId: 'org-ceo', managerId: 'org-ceo' });
    
    // Sub-Teams
    this.nodes.set('org-team-mesh', { id: 'org-team-mesh', name: 'Platform Service Mesh Team', type: 'TEAM', parentId: 'org-dept-eng', managerId: 'org-dept-eng' });
  }

  /**
   * Registers a new node inside the organizational chart.
   */
  public async addOrgNode(node: OrgNode): Promise<OrgNode> {
    this.nodes.set(node.id, node);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'executive.organization.updated',
        source: 'organization-manager',
        payload: { nodeId: node.id, name: node.name, type: node.type, parentId: node.parentId }
      })
    );

    return node;
  }

  /**
   * Modifies the reporting line relation of an organization node.
   */
  public async updateReportingLine(nodeId: string, parentId?: string, managerId?: string): Promise<boolean> {
    const node = this.nodes.get(nodeId);
    if (!node) return false;

    node.parentId = parentId;
    node.managerId = managerId;
    this.nodes.set(nodeId, node);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'executive.organization.updated',
        source: 'organization-manager',
        payload: { nodeId, action: 'RESTRUCTURE', parentId, managerId }
      })
    );

    return true;
  }

  /**
   * Resolves the ancestral hierarchy tree upwards for a node.
   */
  public getReportingLine(nodeId: string): OrgNode[] {
    const line: OrgNode[] = [];
    let current = this.nodes.get(nodeId);

    while (current) {
      line.push(current);
      if (current.parentId) {
        current = this.nodes.get(current.parentId);
      } else {
        current = undefined;
      }
    }

    return line;
  }

  public listAllNodes(): OrgNode[] {
    return Array.from(this.nodes.values());
  }
}
