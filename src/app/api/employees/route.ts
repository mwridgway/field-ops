import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { createEmployeeSchema } from '@/lib/validations';
import { hasRole, createAuditLog } from '@/lib/auth-helpers';
import { Role } from '@/lib/constants';
import bcrypt from 'bcrypt';

// GET /api/employees - List all employees
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || !hasRole(session.user.role, Role.MANAGER)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';

    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' as const } },
            { phoneNumber: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {};

    const employees = await prisma.employee.findMany({
      where,
      select: {
        id: true,
        name: true,
        phoneNumber: true,
        role: true,
        isActive: true,
        createdAt: true,
        _count: {
          select: {
            devices: true,
            scans: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ employees });
  } catch (error) {
    console.error('Error fetching employees:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/employees - Create a new employee
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || !hasRole(session.user.role, Role.ADMIN)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const parsed = createEmployeeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.issues },
        { status: 400 }
      );
    }

    const { pin, ...data } = parsed.data;

    // Hash the PIN
    const pinHash = await bcrypt.hash(pin, 10);

    const employee = await prisma.employee.create({
      data: {
        ...data,
        pinHash,
      },
      select: {
        id: true,
        name: true,
        phoneNumber: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    // Create audit log
    await createAuditLog(
      session.user.id,
      'EMPLOYEE_CREATED',
      'Employee',
      employee.id,
      { name: employee.name, role: employee.role }
    );

    return NextResponse.json(employee, { status: 201 });
  } catch (error) {
    console.error('Error creating employee:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
