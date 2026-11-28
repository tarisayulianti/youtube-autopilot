import { CEOObjective } from './executive-db.js';

export function evaluateObjectives(): CEOObjective[] {
  return [
    {
      id: 'obj-1',
      missionId: 'msn-1',
      title: 'Increase Upload Quality & GPU Render Throughput',
      status: 'IN_PROGRESS',
      completionPercentage: 85
    },
    {
      id: 'obj-2',
      missionId: 'msn-1',
      title: 'Expand High-RPM B2B SaaS Topic Coverage',
      status: 'IN_PROGRESS',
      completionPercentage: 70
    },
    {
      id: 'obj-3',
      missionId: 'msn-1',
      title: 'Integrate Premium Sponsorship Outreach Pipeline',
      status: 'IN_PROGRESS',
      completionPercentage: 60
    },
    {
      id: 'obj-4',
      missionId: 'msn-2',
      title: 'Improve Title & Thumbnail CTR Conversion',
      status: 'IN_PROGRESS',
      completionPercentage: 78
    },
    {
      id: 'obj-5',
      missionId: 'msn-2',
      title: 'Optimize Audience Retention via Dynamic Scripting',
      status: 'IN_PROGRESS',
      completionPercentage: 82
    }
  ];
}
