'use client';

import { signOut } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';

export default function LogoutButton() {
  const handleLogout = async () => {
    if (confirm('Are you sure you want to logout?')) {
      await signOut({ callbackUrl: '/login' });
    }
  };

  return (
    <Button
      onClick={handleLogout}
      variant="destructive"
      className="w-full"
    >
      <LogOut className="w-4 h-4 mr-2" />
      Logout
    </Button>
  );
}
