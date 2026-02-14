'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { QrCode, History, User } from 'lucide-react';

export default function BottomNav() {
  const pathname = usePathname();

  const isActive = (path: string) => pathname.startsWith(path);

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
      <div className="flex justify-around items-center h-16">
        <Link
          href="/scan"
          className={`flex flex-col items-center justify-center flex-1 h-full ${
            isActive('/scan') ? 'text-blue-600' : 'text-gray-600'
          }`}
        >
          <QrCode className="w-6 h-6" />
          <span className="text-xs mt-1">Scan</span>
        </Link>

        <Link
          href="/history"
          className={`flex flex-col items-center justify-center flex-1 h-full ${
            isActive('/history') ? 'text-blue-600' : 'text-gray-600'
          }`}
        >
          <History className="w-6 h-6" />
          <span className="text-xs mt-1">History</span>
        </Link>

        <Link
          href="/profile"
          className={`flex flex-col items-center justify-center flex-1 h-full ${
            isActive('/profile') ? 'text-blue-600' : 'text-gray-600'
          }`}
        >
          <User className="w-6 h-6" />
          <span className="text-xs mt-1">Profile</span>
        </Link>
      </div>
    </nav>
  );
}
