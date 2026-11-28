import { CapitalAllocationProposal } from './capital-authority-types.js';

class CapitalAuthorityStore {
  private proposals: CapitalAllocationProposal[] = [];

  constructor() {
    this.seedDefaultProposals();
  }

  private seedDefaultProposals() {
    this.proposals = [
      {
        id: 'cap-prop-01',
        sourceNiche: 'News AI Broadcasters',
        targetNiche: 'Tutorial DevOps AI Engineers',
        recommendedShiftPercent: 15,
        actionType: 'INCREASE',
        roiMetric: 4.2,
        rpmMetric: 12.80,
        retentionMetric: 88,
        status: 'EXECUTED',
        justification: 'DevOps tutorial CPM is 4.2x higher than News AI CTR streams with high self-sponsored affiliate yields.',
        createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
        updatedAt: new Date(Date.now() - 3600000 * 24).toISOString()
      },
      {
        id: 'cap-prop-02',
        sourceNiche: 'Broad Gadget Vlogs',
        targetNiche: 'Dedicated Cloud-Native Labs',
        recommendedShiftPercent: 10,
        actionType: 'REDUCE',
        roiMetric: 1.8,
        rpmMetric: 4.50,
        retentionMetric: 62,
        status: 'COUNCIL_REVIEW',
        justification: 'High sponsorship reliance triggers single contract cancelation risks. Reduce broad media vlogs by 10%.',
        createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];
  }

  public getProposals(): CapitalAllocationProposal[] {
    return this.proposals;
  }

  public addProposal(prop: Omit<CapitalAllocationProposal, 'id' | 'createdAt' | 'updatedAt'>): CapitalAllocationProposal {
    const newProp: CapitalAllocationProposal = {
      ...prop,
      id: `cap-prop-0${this.proposals.length + 1}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.proposals.push(newProp);
    return newProp;
  }

  public updateProposalStatus(id: string, status: CapitalAllocationProposal['status']): boolean {
    const prop = this.proposals.find(p => p.id === id);
    if (prop) {
      prop.status = status;
      prop.updatedAt = new Date().toISOString();
      return true;
    }
    return false;
  }
}

export const capitalAuthorityDB = new CapitalAuthorityStore();
