import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';
import { ACTIVITY_TYPE_LABELS } from '@/lib/constants';
import { Package, PhoneCall, LogIn, LogOut } from 'lucide-react';

async function getScans(employeeId: string) {
  return await prisma.scan.findMany({
    where: { employeeId },
    include: {
      customer: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: { timestamp: 'desc' },
    take: 50,
  });
}

export default async function HistoryPage() {
  const session = await auth();

  if (!session?.user) {
    return null;
  }

  const scans = await getScans(session.user.id);

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'DELIVERY':
        return <Package className="w-4 h-4" />;
      case 'TECHNICAL_CALL':
        return <PhoneCall className="w-4 h-4" />;
      case 'SALES_VISIT_IN':
        return <LogIn className="w-4 h-4" />;
      case 'SALES_VISIT_OUT':
        return <LogOut className="w-4 h-4" />;
      default:
        return null;
    }
  };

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

  // Group scans by date
  const groupedScans = scans.reduce((acc, scan) => {
    const date = scan.timestamp.toLocaleDateString();
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(scan);
    return acc;
  }, {} as Record<string, typeof scans>);

  return (
    <div className="p-4 space-y-4" data-testid="history-page">
      <Card>
        <CardHeader>
          <CardTitle data-testid="history-title">Your Scan History</CardTitle>
        </CardHeader>
      </Card>

      {Object.entries(groupedScans).length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-gray-500" data-testid="history-empty-state">No scans yet. Start scanning to see your history here!</p>
          </CardContent>
        </Card>
      ) : (
        <div data-testid="history-list">
          {Object.entries(groupedScans).map(([date, dateScans]) => (
            <div key={date} className="space-y-2">
              <h3 className="text-sm font-medium text-gray-700 px-1">{date}</h3>
              <div className="space-y-2">
                {dateScans.map((scan) => (
                  <Card key={scan.id} data-testid={`scan-record-${scan.id}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge className={getActivityColor(scan.activityType)}>
                            <span className="flex items-center gap-1">
                              {getActivityIcon(scan.activityType)}
                              {ACTIVITY_TYPE_LABELS[scan.activityType as keyof typeof ACTIVITY_TYPE_LABELS]}
                            </span>
                          </Badge>
                        </div>
                        <p className="font-medium">{scan.customer.name}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {formatDistanceToNow(scan.timestamp, { addSuffix: true })}
                        </p>
                        {scan.notes && (
                          <p className="text-sm text-gray-600 mt-2 italic">
                            "{scan.notes}"
                          </p>
                        )}
                        {scan.photoUrl && (
                          <div className="mt-2">
                            <span className="text-xs text-blue-600">📷 Photo attached</span>
                          </div>
                        )}
                        {scan.latitude && scan.longitude && (
                          <div className="mt-1">
                            <span className="text-xs text-gray-500">
                              📍 {scan.latitude.toFixed(4)}, {scan.longitude.toFixed(4)}
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="text-right text-sm text-gray-600">
                        {scan.timestamp.toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
          ))}
        </div>
      )}
    </div>
  );
}
