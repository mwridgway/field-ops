import { auth } from '@/lib/auth';
import { signOut } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ROLE_LABELS } from '@/lib/constants';
import LogoutButton from '@/components/mobile/logout-button';

export default async function ProfilePage() {
  const session = await auth();

  if (!session?.user) {
    return null;
  }

  return (
    <div className="p-4 space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-xs text-gray-500">Name</label>
            <p className="font-medium">{session.user.name}</p>
          </div>

          <div>
            <label className="text-xs text-gray-500">Phone Number</label>
            <p className="font-medium">{session.user.phoneNumber}</p>
          </div>

          <div>
            <label className="text-xs text-gray-500">Role</label>
            <div className="mt-1">
              <Badge>{ROLE_LABELS[session.user.role as keyof typeof ROLE_LABELS]}</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">App Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-gray-600">
          <p>Field Operations Tracker v1.0</p>
          <p>QR code-based workforce management</p>
        </CardContent>
      </Card>

      <LogoutButton />
    </div>
  );
}
