'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';

interface Device {
  id: string;
  deviceName: string | null;
  phoneNumber: string;
  status: string;
  createdAt: string;
  employee: {
    id: string;
    name: string;
    role: string;
  };
}

export default function DevicesPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchDevices = async () => {
    try {
      const response = await fetch('/api/devices');
      const data = await response.json();
      setDevices(data.devices);
    } catch (error) {
      console.error('Error fetching devices:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevices();
  }, []);

  const handleApprove = async (deviceId: string) => {
    setActionLoading(deviceId);
    try {
      const response = await fetch(`/api/devices/${deviceId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'APPROVED' }),
      });

      if (!response.ok) throw new Error('Failed to approve device');

      await fetchDevices();
      alert('Device approved successfully!');
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to approve device');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRevoke = async (deviceId: string) => {
    if (!confirm('Are you sure you want to revoke this device?')) return;

    setActionLoading(deviceId);
    try {
      const response = await fetch(`/api/devices/${deviceId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'REVOKED' }),
      });

      if (!response.ok) throw new Error('Failed to revoke device');

      await fetchDevices();
      alert('Device revoked successfully!');
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to revoke device');
    } finally {
      setActionLoading(null);
    }
  };

  const pendingDevices = devices.filter((d) => d.status === 'PENDING');
  const approvedDevices = devices.filter((d) => d.status === 'APPROVED');
  const revokedDevices = devices.filter((d) => d.status === 'REVOKED');

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  const StatusBadge = ({ status }: { status: string }) => {
    const variants: Record<string, { variant: any; label: string }> = {
      PENDING: { variant: 'secondary', label: 'Pending' },
      APPROVED: { variant: 'default', label: 'Approved' },
      REVOKED: { variant: 'destructive', label: 'Revoked' },
    };

    const config = variants[status] || variants.PENDING;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  return (
    <div className="space-y-6" data-testid="devices-page">
      <div>
        <h1 className="text-2xl font-bold text-gray-900" data-testid="devices-title">Device Management</h1>
        <p className="text-gray-600 mt-1">Approve or revoke employee devices</p>
      </div>

      {pendingDevices.length > 0 && (
        <Card className="border-orange-200 bg-orange-50" data-testid="pending-devices-section">
          <CardHeader>
            <CardTitle className="text-orange-900">
              Pending Approvals ({pendingDevices.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingDevices.map((device) => (
                <div
                  key={device.id}
                  data-testid={`pending-device-${device.id}`}
                  className="bg-white p-4 rounded-lg border border-orange-200"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{device.employee.name}</p>
                      <p className="text-sm text-gray-600">
                        {device.deviceName || 'Unknown Device'} • {device.phoneNumber}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Requested: {new Date(device.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        data-testid={`device-approve-${device.id}`}
                        onClick={() => handleApprove(device.id)}
                        disabled={actionLoading === device.id}
                      >
                        {actionLoading === device.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Approve
                          </>
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        data-testid={`device-deny-${device.id}`}
                        onClick={() => handleRevoke(device.id)}
                        disabled={actionLoading === device.id}
                      >
                        <XCircle className="w-4 h-4 mr-1" />
                        Deny
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>All Devices ({devices.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full" data-testid="devices-table">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Employee
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Device
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Registered
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {devices.map((device) => (
                  <tr key={device.id} className="hover:bg-gray-50" data-testid={`device-row-${device.id}`}>
                    <td className="px-6 py-4">
                      <p className="font-medium">{device.employee.name}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm">{device.deviceName || 'Unknown'}</p>
                      <p className="text-xs text-gray-500">{device.phoneNumber}</p>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={device.status} />
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-600">
                        {new Date(device.createdAt).toLocaleDateString()}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      {device.status === 'APPROVED' && (
                        <Button
                          size="sm"
                          variant="outline"
                          data-testid={`device-revoke-${device.id}`}
                          onClick={() => handleRevoke(device.id)}
                          disabled={actionLoading === device.id}
                        >
                          Revoke
                        </Button>
                      )}
                      {device.status === 'PENDING' && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            data-testid={`device-approve-table-${device.id}`}
                            onClick={() => handleApprove(device.id)}
                            disabled={actionLoading === device.id}
                          >
                            Approve
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
