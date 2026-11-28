/**
 * @file hr-manager.ts
 * @description Enterprise HR & Talent Manager for EAOS v2.
 * Manages employee records, internal teams, department assignments, hiring requisitions, skill inventories, and workload capacities.
 *
 * @architecture Enterprise Business Operating Layer
 * @cohesion High - Focused on workforce administration, talent profiles, skill allocation, and employee status telemetry.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface Employee {
  id: string;
  name: string;
  role: string;
  departmentId: string;
  skills: string[];
  workloadCapacityPct: number; // 0 to 100
  status: 'ACTIVE' | 'ON_LEAVE' | 'TERMINATED';
  joinedAt: Date;
}

export class HRManager {
  private static instance: HRManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private employees: Map<string, Employee> = new Map();

  private constructor() {
    this.seedDefaultEmployees();
  }

  public static getInstance(): HRManager {
    if (!HRManager.instance) {
      HRManager.instance = new HRManager();
    }
    return HRManager.instance;
  }

  private seedDefaultEmployees(): void {
    this.employees.set('emp-001', {
      id: 'emp-001',
      name: 'Elena Rostova',
      role: 'Principal Autonomous Systems Architect',
      departmentId: 'dept-eng',
      skills: ['TypeScript', 'Distributed Consensus', 'Compiler Design', 'Event Mesh'],
      workloadCapacityPct: 75,
      status: 'ACTIVE',
      joinedAt: new Date()
    });
  }

  /**
   * Registers a new employee record.
   */
  public async addEmployee(data: Omit<Employee, 'id' | 'status' | 'joinedAt'>): Promise<Employee> {
    const employee: Employee = {
      ...data,
      id: `emp-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
      status: 'ACTIVE',
      joinedAt: new Date()
    };

    this.employees.set(employee.id, employee);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'hr.employee.created',
        source: 'hr-manager',
        payload: { employeeId: employee.id, name: employee.name, role: employee.role, departmentId: employee.departmentId }
      })
    );

    return employee;
  }

  /**
   * Updates employee assignment, workload, or skills inventory.
   */
  public async updateEmployee(id: string, updates: Partial<Pick<Employee, 'role' | 'departmentId' | 'skills' | 'workloadCapacityPct' | 'status'>>): Promise<boolean> {
    const emp = this.employees.get(id);
    if (!emp) return false;

    Object.assign(emp, updates);
    this.employees.set(id, emp);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'hr.employee.updated',
        source: 'hr-manager',
        payload: { employeeId: id, name: emp.name, updates }
      })
    );

    return true;
  }

  public getEmployee(id: string): Employee | null {
    return this.employees.get(id) || null;
  }

  public listEmployees(): Employee[] {
    return Array.from(this.employees.values());
  }
}
