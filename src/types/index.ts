import { Employee, Device, Customer, Scan, AuditLog } from '@prisma/client';

// Re-export Prisma types
export type { Employee, Device, Customer, Scan, AuditLog };

// API Response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

// Scan with relations
export interface ScanWithRelations extends Scan {
  employee: Employee;
  customer: Customer;
  pairedScan?: Scan | null;
}

// Employee with relations
export interface EmployeeWithRelations extends Employee {
  devices: Device[];
  scans: Scan[];
}

// Customer with relations
export interface CustomerWithRelations extends Customer {
  scans: Scan[];
}

// Session types (will be used with NextAuth)
export interface SessionUser {
  id: string;
  name: string;
  phoneNumber: string;
  role: string;
  deviceId?: string;
}

// Dashboard statistics
export interface DashboardStats {
  totalScansToday: number;
  activeEmployees: number;
  openSalesVisits: number;
  deliveriesToday: number;
}

// Visit duration calculation
export interface VisitDuration {
  checkIn: Scan;
  checkOut: Scan | null;
  durationMinutes: number | null;
}
