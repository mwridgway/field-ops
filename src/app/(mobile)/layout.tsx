import { ReactNode } from 'react';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import BottomNav from '@/components/mobile/bottom-nav';

export default async function MobileLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      <main className="h-full">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
