import { prisma } from '@/lib/prisma';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Download } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ACTIVITY_TYPE_LABELS } from '@/lib/constants';
import { formatDistanceToNow } from 'date-fns';

async function getCustomer(id: string) {
  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      scans: {
        take: 20,
        orderBy: { timestamp: 'desc' },
        include: {
          employee: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  });

  if (!customer) {
    notFound();
  }

  return customer;
}

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const customer = await getCustomer(id);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/customers">
          <Button variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{customer.name}</h1>
          <Badge variant={customer.isActive ? 'default' : 'secondary'} className="mt-1">
            {customer.isActive ? 'Active' : 'Inactive'}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Customer Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {customer.email && (
              <div>
                <label className="text-xs text-gray-500">Email</label>
                <p>{customer.email}</p>
              </div>
            )}
            {customer.phone && (
              <div>
                <label className="text-xs text-gray-500">Phone</label>
                <p>{customer.phone}</p>
              </div>
            )}
            {customer.address && (
              <div>
                <label className="text-xs text-gray-500">Address</label>
                <p>{customer.address}</p>
              </div>
            )}
            {customer.notes && (
              <div>
                <label className="text-xs text-gray-500">Notes</label>
                <p className="text-gray-600">{customer.notes}</p>
              </div>
            )}
            <div>
              <label className="text-xs text-gray-500">Total Scans</label>
              <p className="font-medium">{customer.scans.length}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>QR Code</CardTitle>
              <a
                href={`/api/customers/${customer.id}/qrcode`}
                download={`${customer.name}_qr.png`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
              </a>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex justify-center">
              <img
                src={`/api/customers/${customer.id}/qrcode`}
                alt={`QR Code for ${customer.name}`}
                className="w-64 h-64 border rounded"
              />
            </div>
            <p className="text-xs text-center text-gray-500 mt-4">
              Print and place this QR code at customer location
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {customer.scans.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No activity yet</p>
          ) : (
            <div className="space-y-3">
              {customer.scans.map((scan) => (
                <div
                  key={scan.id}
                  className="flex items-center justify-between py-3 border-b last:border-0"
                >
                  <div>
                    <p className="font-medium text-sm">
                      {ACTIVITY_TYPE_LABELS[scan.activityType as keyof typeof ACTIVITY_TYPE_LABELS]}
                    </p>
                    <p className="text-xs text-gray-500">
                      by {scan.employee.name} •{' '}
                      {formatDistanceToNow(scan.timestamp, { addSuffix: true })}
                    </p>
                  </div>
                  <div className="text-xs text-gray-600">
                    {scan.timestamp.toLocaleString()}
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
