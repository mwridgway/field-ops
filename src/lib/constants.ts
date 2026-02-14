// Enums matching Prisma schema

export enum Role {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  FIELD_WORKER = 'FIELD_WORKER',
}

export enum ActivityType {
  DELIVERY = 'DELIVERY',
  SALES_VISIT_IN = 'SALES_VISIT_IN',
  SALES_VISIT_OUT = 'SALES_VISIT_OUT',
  TECHNICAL_CALL = 'TECHNICAL_CALL',
}

export enum DeviceStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REVOKED = 'REVOKED',
}

// Activity type labels for UI
export const ACTIVITY_TYPE_LABELS: Record<ActivityType, string> = {
  [ActivityType.DELIVERY]: 'Delivery',
  [ActivityType.SALES_VISIT_IN]: 'Sales Visit - Check In',
  [ActivityType.SALES_VISIT_OUT]: 'Sales Visit - Check Out',
  [ActivityType.TECHNICAL_CALL]: 'Technical Call',
};

// Role labels for UI
export const ROLE_LABELS: Record<Role, string> = {
  [Role.ADMIN]: 'Administrator',
  [Role.MANAGER]: 'Manager',
  [Role.FIELD_WORKER]: 'Field Worker',
};

// Device status labels for UI
export const DEVICE_STATUS_LABELS: Record<DeviceStatus, string> = {
  [DeviceStatus.PENDING]: 'Pending Approval',
  [DeviceStatus.APPROVED]: 'Approved',
  [DeviceStatus.REVOKED]: 'Revoked',
};
