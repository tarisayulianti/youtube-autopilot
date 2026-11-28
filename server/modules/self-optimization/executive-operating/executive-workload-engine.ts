export interface DepartmentWorkload {
  department: 'ENGINEERING' | 'MARKETING' | 'OPERATIONS' | 'FINANCE' | 'EXECUTIVE';
  allocatedCapacityFTE: number;
  totalCapacityFTE: number;
  loadPercentage: number;
  status: 'OVERLOAD' | 'UNDER_UTILIZATION' | 'BALANCED';
  activeInitiativesCount: number;
  primaryBlocker: string;
}

const departmentWorkloads: DepartmentWorkload[] = [
  {
    department: 'ENGINEERING',
    allocatedCapacityFTE: 11.5,
    totalCapacityFTE: 12.0,
    loadPercentage: 95.8,
    status: 'OVERLOAD',
    activeInitiativesCount: 4,
    primaryBlocker: 'Senior Core Systems engineering pool fully saturated on staging sandbox pipelines.'
  },
  {
    department: 'MARKETING',
    allocatedCapacityFTE: 3.0,
    totalCapacityFTE: 6.0,
    loadPercentage: 50.0,
    status: 'UNDER_UTILIZATION',
    activeInitiativesCount: 1,
    primaryBlocker: 'Awaiting completion of multi-objective pricing boundary loops deployment.'
  },
  {
    department: 'OPERATIONS',
    allocatedCapacityFTE: 7.0,
    totalCapacityFTE: 8.0,
    loadPercentage: 87.5,
    status: 'BALANCED',
    activeInitiativesCount: 3,
    primaryBlocker: 'High SRE hours allocated to staging test runs.'
  },
  {
    department: 'FINANCE',
    allocatedCapacityFTE: 2.5,
    totalCapacityFTE: 4.0,
    loadPercentage: 62.5,
    status: 'BALANCED',
    activeInitiativesCount: 2,
    primaryBlocker: 'None.'
  },
  {
    department: 'EXECUTIVE',
    allocatedCapacityFTE: 4.5,
    totalCapacityFTE: 5.0,
    loadPercentage: 90.0,
    status: 'OVERLOAD',
    activeInitiativesCount: 5,
    primaryBlocker: 'High decision frequency and critical watchdog escalations pending.'
  }
];

export function getDepartmentWorkloads(): DepartmentWorkload[] {
  return departmentWorkloads;
}
