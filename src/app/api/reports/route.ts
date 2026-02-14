import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { hasRole } from '@/lib/auth-helpers';
import { Role } from '@/lib/constants';
import { Prisma } from '@prisma/client';

// GET /api/reports - Get aggregated report data
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || !hasRole(session.user.role, Role.MANAGER)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const employeeId = searchParams.get('employeeId');
    const customerId = searchParams.get('customerId');

    // Build where clause with proper typing
    const where: Prisma.ScanWhereInput = {};

    if (startDate || endDate) {
      where.timestamp = {};
      if (startDate) {
        where.timestamp.gte = new Date(startDate);
      }
      if (endDate) {
        where.timestamp.lte = new Date(endDate);
      }
    }

    if (employeeId) {
      where.employeeId = employeeId;
    }

    if (customerId) {
      where.customerId = customerId;
    }

    // Get summary statistics
    const [
      totalScans,
      scansByType,
      scansByEmployee,
      scansByDay,
      recentScans,
    ] = await Promise.all([
      // Total scans
      prisma.scan.count({ where }),

      // Scans by activity type
      prisma.scan.groupBy({
        by: ['activityType'],
        where,
        _count: true,
      }),

      // Scans by employee
      prisma.scan.groupBy({
        by: ['employeeId'],
        where,
        _count: true,
      }),

      // Scans by day using safe parameterized query
      (async () => {
        const conditions: Prisma.Sql[] = [];
        if (where.timestamp && typeof where.timestamp === 'object') {
          const ts = where.timestamp as { gte?: Date; lte?: Date };
          if (ts.gte) {
            conditions.push(Prisma.sql`"timestamp" >= ${ts.gte}`);
          }
          if (ts.lte) {
            conditions.push(Prisma.sql`"timestamp" <= ${ts.lte}`);
          }
        }

        const whereClause = conditions.length > 0
          ? Prisma.sql`WHERE ${Prisma.join(conditions, ' AND ')}`
          : Prisma.empty;

        return prisma.$queryRaw<{ date: string; count: number }[]>(
          Prisma.sql`
            SELECT
              CAST("timestamp" AS DATE) as date,
              CAST(COUNT(*) AS INTEGER) as count
            FROM "Scan"
            ${whereClause}
            GROUP BY CAST("timestamp" AS DATE)
            ORDER BY date DESC
            LIMIT 30
          `
        );
      })(),

      // Recent scans for detail
      prisma.scan.findMany({
        where,
        take: 50,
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
    ]);

    // Fetch employee names for groupBy results
    const employeeIds = scansByEmployee.map((s) => s.employeeId);
    const employees = await prisma.employee.findMany({
      where: { id: { in: employeeIds } },
      select: { id: true, name: true },
    });

    const employeeMap = new Map(employees.map((e) => [e.id, e.name]));

    // Calculate sales visit durations
    const salesVisitPairs = await prisma.scan.findMany({
      where: {
        ...where,
        activityType: 'SALES_VISIT_OUT',
        pairedScanId: { not: null },
      },
      include: {
        pairedScan: true,
      },
    });

    const visitDurations = salesVisitPairs.map((checkout) => {
      if (!checkout.pairedScan) return null;
      const durationMs = checkout.timestamp.getTime() - checkout.pairedScan.timestamp.getTime();
      return {
        checkInTime: checkout.pairedScan.timestamp,
        checkOutTime: checkout.timestamp,
        durationMinutes: Math.round(durationMs / (1000 * 60)),
      };
    }).filter((v): v is NonNullable<typeof v> => v !== null);

    return NextResponse.json({
      summary: {
        totalScans,
        scansByType: scansByType.reduce((acc, item) => {
          acc[item.activityType] = item._count;
          return acc;
        }, {} as Record<string, number>),
        scansByEmployee: scansByEmployee.map((item) => ({
          employeeId: item.employeeId,
          employeeName: employeeMap.get(item.employeeId) || 'Unknown',
          count: item._count,
        })),
        scansByDay,
        averageVisitDuration: visitDurations.length > 0
          ? Math.round(
              visitDurations.reduce((sum, v) => sum + v.durationMinutes, 0) / visitDurations.length
            )
          : null,
      },
      visitDurations,
      recentScans,
    });
  } catch (error) {
    console.error('Error generating report:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
