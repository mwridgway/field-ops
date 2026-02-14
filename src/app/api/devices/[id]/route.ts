import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { updateDeviceSchema } from '@/lib/validations';
import { hasRole, createAuditLog } from '@/lib/auth-helpers';
import { Role } from '@/lib/constants';

// PATCH /api/devices/[id] - Approve or revoke a device
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user || !hasRole(session.user.role, Role.ADMIN)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const parsed = updateDeviceSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.issues },
        { status: 400 }
      );
    }

    const { status } = parsed.data;

    const device = await prisma.device.update({
      where: { id },
      data: {
        status,
        approvedBy: status === 'APPROVED' ? session.user.id : null,
        approvedAt: status === 'APPROVED' ? new Date() : null,
      },
      include: {
        employee: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    // Create audit log
    await createAuditLog(
      session.user.id,
      `DEVICE_${status}`,
      'Device',
      device.id,
      {
        employeeId: device.employeeId,
        employeeName: device.employee.name,
        deviceName: device.deviceName,
      }
    );

    return NextResponse.json(device);
  } catch (error) {
    console.error('Error updating device:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
