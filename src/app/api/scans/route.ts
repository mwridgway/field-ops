import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { createScanSchema, scanFilterSchema } from '@/lib/validations';
import { hasRole } from '@/lib/auth-helpers';
import { Role } from '@/lib/constants';
import { Prisma } from '@prisma/client';

// POST /api/scans - Create a new scan
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const parsed = createScanSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.issues },
        { status: 400 }
      );
    }

    const { customerQrCode, activityType, latitude, longitude, notes, photoUrl } = parsed.data;

    // Find customer by QR code
    const customer = await prisma.customer.findUnique({
      where: { qrCode: customerQrCode },
    });

    if (!customer || !customer.isActive) {
      return NextResponse.json({ error: 'Invalid or inactive customer' }, { status: 404 });
    }

    // Handle sales visit pairing
    let pairedScanId: string | undefined;
    if (activityType === 'SALES_VISIT_OUT') {
      // Find the most recent unmatched SALES_VISIT_IN for this employee and customer
      const unmatchedCheckIn = await prisma.scan.findFirst({
        where: {
          employeeId: session.user.id,
          customerId: customer.id,
          activityType: 'SALES_VISIT_IN',
          pairedWith: null, // Not yet matched
        },
        orderBy: { timestamp: 'desc' },
      });

      if (unmatchedCheckIn) {
        pairedScanId = unmatchedCheckIn.id;
      }
    }

    // Create the scan
    const scan = await prisma.scan.create({
      data: {
        employeeId: session.user.id,
        customerId: customer.id,
        activityType,
        latitude,
        longitude,
        notes,
        photoUrl,
        pairedScanId,
      },
      include: {
        employee: {
          select: {
            id: true,
            name: true,
          },
        },
        customer: {
          select: {
            id: true,
            name: true,
          },
        },
        pairedScan: true,
      },
    });

    return NextResponse.json(scan, { status: 201 });
  } catch (error) {
    console.error('Error creating scan:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// GET /api/scans - List scans with filters
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const filters = {
      employeeId: searchParams.get('employeeId'),
      customerId: searchParams.get('customerId'),
      activityType: searchParams.get('activityType'),
      startDate: searchParams.get('startDate'),
      endDate: searchParams.get('endDate'),
      limit: searchParams.get('limit'),
      offset: searchParams.get('offset'),
    };

    const parsed = scanFilterSchema.safeParse(filters);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid filters', details: parsed.error.issues },
        { status: 400 }
      );
    }

    const { employeeId, customerId, activityType, startDate, endDate, limit = 50, offset = 0 } = parsed.data;

    // Build where clause
    const where: Prisma.ScanWhereInput = {};

    // Field workers can only see their own scans
    if (session.user.role === 'FIELD_WORKER') {
      where.employeeId = session.user.id;
    } else if (employeeId) {
      where.employeeId = employeeId;
    }

    if (customerId) {
      where.customerId = customerId;
    }

    if (activityType) {
      where.activityType = activityType;
    }

    if (startDate || endDate) {
      where.timestamp = {};
      if (startDate) {
        where.timestamp.gte = new Date(startDate);
      }
      if (endDate) {
        where.timestamp.lte = new Date(endDate);
      }
    }

    const [scans, total] = await Promise.all([
      prisma.scan.findMany({
        where,
        take: limit,
        skip: offset,
        orderBy: { timestamp: 'desc' },
        include: {
          employee: {
            select: {
              id: true,
              name: true,
            },
          },
          customer: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
      prisma.scan.count({ where }),
    ]);

    return NextResponse.json({
      scans,
      total,
      limit,
      offset,
    });
  } catch (error) {
    console.error('Error fetching scans:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
