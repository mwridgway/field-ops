import { z } from 'zod';
import { ActivityType, Role, DeviceStatus } from './constants';

// ─── AUTHENTICATION ───────────────────────────────────────

export const loginSchema = z.object({
  phoneNumber: z.string().min(10, 'Phone number must be at least 10 digits'),
  pin: z.string().min(4).max(6),
});

// ─── EMPLOYEE ─────────────────────────────────────────────

export const createEmployeeSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  phoneNumber: z.string().min(10, 'Phone number must be at least 10 digits'),
  pin: z.string().min(4).max(6),
  role: z.nativeEnum(Role).optional(),
});

export const updateEmployeeSchema = z.object({
  name: z.string().min(1).optional(),
  phoneNumber: z.string().min(10).optional(),
  pin: z.string().min(4).max(6).optional(),
  role: z.nativeEnum(Role).optional(),
  isActive: z.boolean().optional(),
});

// ─── CUSTOMER ─────────────────────────────────────────────

export const createCustomerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
});

export const updateCustomerSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
  isActive: z.boolean().optional(),
});

// ─── SCAN ─────────────────────────────────────────────────

export const createScanSchema = z.object({
  customerQrCode: z.string().min(1, 'Customer QR code is required'),
  activityType: z.nativeEnum(ActivityType),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  notes: z.string().optional(),
  photoUrl: z.string().url().optional(),
});

export const updateScanSchema = z.object({
  notes: z.string().optional(),
  photoUrl: z.string().url().optional(),
});

// ─── DEVICE ───────────────────────────────────────────────

export const updateDeviceSchema = z.object({
  status: z.nativeEnum(DeviceStatus),
});

// ─── FILTERS ──────────────────────────────────────────────

export const scanFilterSchema = z.object({
  employeeId: z.string().optional(),
  customerId: z.string().optional(),
  activityType: z.nativeEnum(ActivityType).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  offset: z.coerce.number().int().nonnegative().optional(),
});
