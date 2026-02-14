import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { createCustomerSchema } from '@/lib/validations';
import { hasRole } from '@/lib/auth-helpers';
import { Role } from '@/lib/constants';

// GET /api/customers - List all customers
// FIELD_WORKER can look up by QR code (read-only, limited fields) for scanning
// MANAGER+ can list/search all customers with full details
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const qrCode = searchParams.get('qrCode');

    // FIELD_WORKER: allow QR code lookup only (limited fields)
    if (session.user.role === 'FIELD_WORKER') {
      if (!qrCode && !search) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }

      const lookupValue = qrCode || search;
      const customer = await prisma.customer.findFirst({
        where: {
          qrCode: lookupValue,
          isActive: true,
        },
        select: {
          id: true,
          name: true,
          qrCode: true,
        },
      });

      return NextResponse.json({
        customers: customer ? [customer] : [],
        total: customer ? 1 : 0,
        limit: 1,
        offset: 0,
      });
    }

    // MANAGER+: full customer list/search
    if (!hasRole(session.user.role, Role.MANAGER)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' as const } },
            { email: { contains: search, mode: 'insensitive' as const } },
            { phone: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {};

    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        take: limit,
        skip: offset,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.customer.count({ where }),
    ]);

    return NextResponse.json({
      customers,
      total,
      limit,
      offset,
    });
  } catch (error) {
    console.error('Error fetching customers:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/customers - Create a new customer
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || !hasRole(session.user.role, Role.MANAGER)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const parsed = createCustomerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.issues },
        { status: 400 }
      );
    }

    const customer = await prisma.customer.create({
      data: parsed.data,
    });

    return NextResponse.json(customer, { status: 201 });
  } catch (error) {
    console.error('Error creating customer:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
