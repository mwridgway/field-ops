import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Package, Users, Clock, TrendingUp } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ACTIVITY_TYPE_LABELS } from '@/lib/constants';

async function getDashboardStats() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [totalScansToday, activeEmployees, openSalesVisits, deliveriesToday] = await Promise.all([
    prisma.scan.count({
      where: {
        timestamp: { gte: today },
      },
    }),
    prisma.employee.count({
      where: { isActive: true, role: 'FIELD_WORKER' },
    }),
    prisma.scan.count({
      where: {
        activityType: 'SALES_VISIT_IN',
        pairedWith: null,
      },
    }),
    prisma.scan.count({
      where: {
        activityType: 'DELIVERY',
        timestamp: { gte: today },
      },
    }),
  ]);

  return {
    totalScansToday,
    activeEmployees,
    openSalesVisits,
    deliveriesToday,
  };
}

async function getRecentScans() {
  return await prisma.scan.findMany({
    take: 10,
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
  });
}

export default async function DashboardPage() {
  const session = await auth();
  const [stats, recentScans] = await Promise.all([getDashboardStats(), getRecentScans()]);

  const statCards = [
    {
      title: 'Total Scans Today',
      value: stats.totalScansToday,
      icon: TrendingUp,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Deliveries Today',
      value: stats.deliveriesToday,
      icon: Package,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Active Field Workers',
      value: stats.activeEmployees,
      icon: Users,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      title: 'Open Sales Visits',
      value: stats.openSalesVisits,
      icon: Clock,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
  ];

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'DELIVERY':
        return 'bg-blue-100 text-blue-800';
      case 'TECHNICAL_CALL':
        return 'bg-purple-100 text-purple-800';
      case 'SALES_VISIT_IN':
        return 'bg-green-100 text-green-800';
      case 'SALES_VISIT_OUT':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6" data-testid="dashboard-page">
      <div>
        <h1 className="text-2xl font-bold text-gray-900" data-testid="dashboard-title">Dashboard Overview</h1>
        <p className="text-gray-600 mt-1">Welcome back, {session?.user.name}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4" data-testid="dashboard-stats">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          const testId = `stat-card-${stat.title.toLowerCase().replace(/\s+/g, '-')}`;
          return (
            <Card key={stat.title} data-testid={testId}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                  </div>
                  <div className={`${stat.bgColor} p-3 rounded-lg`}>
                    <Icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {recentScans.length === 0 ? (
            <p className="text-center text-gray-500 py-8" data-testid="dashboard-empty-activity">No recent activity</p>
          ) : (
            <div className="space-y-4" data-testid="recent-activity">
              {recentScans.map((scan) => (
                <div
                  key={scan.id}
                  data-testid={`activity-item-${scan.id}`}
                  className="flex items-start justify-between py-3 border-b border-gray-100 last:border-0"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge className={getActivityColor(scan.activityType)}>
                        {ACTIVITY_TYPE_LABELS[scan.activityType as keyof typeof ACTIVITY_TYPE_LABELS]}
                      </Badge>
                    </div>
                    <p className="font-medium text-sm">{scan.customer.name}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      by {scan.employee.name} •{' '}
                      {formatDistanceToNow(scan.timestamp, { addSuffix: true })}
                    </p>
                  </div>
                  <div className="text-right text-xs text-gray-600">
                    {scan.timestamp.toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
