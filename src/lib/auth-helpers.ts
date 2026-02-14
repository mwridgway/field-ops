import { auth } from './auth';
import { prisma } from './prisma';
import { Role } from './constants';

// Get current session
export async function getSession() {
  return await auth();
}

// Check if user has required role
export function hasRole(userRole: string, requiredRole: Role): boolean {
  const roleHierarchy = {
    [Role.ADMIN]: 3,
    [Role.MANAGER]: 2,
    [Role.FIELD_WORKER]: 1,
  };

  return roleHierarchy[userRole as Role] >= roleHierarchy[requiredRole];
}

// Create audit log entry
export async function createAuditLog(
  actorId: string,
  action: string,
  entityType: string,
  entityId: string,
  details?: Record<string, unknown>
) {
  return await prisma.auditLog.create({
    data: {
      actorId,
      action,
      entityType,
      entityId,
      details: details ? JSON.stringify(details) : undefined,
    },
  });
}

// Register or get device for employee
export async function registerDevice(
  employeeId: string,
  userAgent: string,
  phoneNumber: string
) {
  // Check if device already exists
  const existingDevice = await prisma.device.findFirst({
    where: {
      employeeId,
      userAgent,
    },
  });

  if (existingDevice) {
    return existingDevice;
  }

  // Extract device name from user agent (basic implementation)
  const deviceName = extractDeviceName(userAgent);

  // Create new device with PENDING status
  return await prisma.device.create({
    data: {
      employeeId,
      userAgent,
      phoneNumber,
      deviceName,
      status: 'PENDING',
    },
  });
}

// Check if employee has an approved device
export async function hasApprovedDevice(employeeId: string): Promise<boolean> {
  const approvedDevice = await prisma.device.findFirst({
    where: {
      employeeId,
      status: 'APPROVED',
    },
  });

  return !!approvedDevice;
}

// Extract device name from user agent
function extractDeviceName(userAgent: string): string {
  // Simple extraction - can be improved with a library
  if (userAgent.includes('iPhone')) return 'iPhone';
  if (userAgent.includes('iPad')) return 'iPad';
  if (userAgent.includes('Android')) return 'Android Device';
  if (userAgent.includes('Windows')) return 'Windows PC';
  if (userAgent.includes('Macintosh')) return 'Mac';
  return 'Unknown Device';
}
