import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { updateScanSchema } from '@/lib/validations';
import { hasRole } from '@/lib/auth-helpers';
import { Role } from '@/lib/constants';

// GET /api/scans/[id] - Get scan by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const scan = await prisma.scan.findUnique({
      where: { id },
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
        pairedWith: true,
      },
    });

    if (!scan) {
      return NextResponse.json({ error: 'Scan not found' }, { status: 404 });
    }

    // Field workers can only see their own scans
    if (session.user.role === 'FIELD_WORKER' && scan.employeeId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json(scan);
  } catch (error) {
    console.error('Error fetching scan:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PATCH /api/scans/[id] - Update scan (limited fields: notes, photoUrl)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const parsed = updateScanSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.issues },
        { status: 400 }
      );
    }

    // Check if scan exists and belongs to the user
    const existingScan = await prisma.scan.findUnique({
      where: { id },
    });

    if (!existingScan) {
      return NextResponse.json({ error: 'Scan not found' }, { status: 404 });
    }

    // Only the scan owner can update it
    if (existingScan.employeeId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Only allow updates within 24 hours of creation
    const hoursSinceCreation = (Date.now() - existingScan.timestamp.getTime()) / (1000 * 60 * 60);
    if (hoursSinceCreation > 24) {
      return NextResponse.json(
        { error: 'Scans can only be updated within 24 hours of creation' },
        { status: 403 }
      );
    }

    const scan = await prisma.scan.update({
      where: { id },
      data: parsed.data,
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
    });

    return NextResponse.json(scan);
  } catch (error) {
    console.error('Error updating scan:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
