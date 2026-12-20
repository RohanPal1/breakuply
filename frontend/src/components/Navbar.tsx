'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  HeartHandshake,
  Compass,
  MessageCircle,
  Users,
  UserCircle,
  UserPlus,
  BookHeart,
  Bell,
  LogOut,
} from 'lucide-react';
import { apiFetch, clearToken } from '@/lib/api';

const navItems = [
  { href: '/discover', label: 'Discover', icon: Compass },
  { href: '/requests', label: 'Requests', icon: UserPlus },
  { href: '/community', label: 'Feed', icon: Users },
  { href: '/circles', label: 'Circles', icon: HeartHandshake },
  { href: '/chat', label: 'Chat', icon: MessageCircle },
  { href: '/profile', label: 'My Profile', icon: UserCircle },
  { href: '/feedback', label: 'Feedback', icon: BookHeart },
];

interface NotificationItem {
  id: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadMessages, setUnreadMessages] = useState(0);

  useEffect(() => {
    const fetchCounts = () => {
      apiFetch<NotificationItem[]>('/notifications')
        .then(setNotifications)
        .catch(() => {});
      apiFetch<{ count: number }>('/chat/unread-count')
        .then((d) => setUnreadMessages(d.count))
        .catch(() => {});
    };
    fetchCounts();
    const interval = setInterval(fetchCounts, 15000);
    return () => clearInterval(interval);
  }, [pathname]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleLogout = () => {
    clearToken();
    router.push('/');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-white/60 bg-white/70 shadow-xs backdrop-blur-xl">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-3 sm:px-4">
        <Link href="/discover" className="flex shrink-0 items-center gap-2 text-base font-bold text-[#231F29] sm:text-lg">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#7C6A9A] to-[#5B8266] text-white shadow-xs">
            <HeartHandshake className="h-4 w-4" />
          </div>
          <span className="hidden xs:inline sm:inline">Breakuply</span>
        </Link>

        <nav className="flex items-center gap-0.5 overflow-x-auto sm:gap-1.5">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`relative flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1.5 text-sm font-medium transition sm:px-3 ${
                  active ? 'bg-[#7C6A9A] text-white' : 'text-[#5A5560] hover:bg-[#EFECE6]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden md:inline">{label}</span>
                {href === '/chat' && unreadMessages > 0 && (
                  <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C85A5A] px-1 text-[10px] font-bold text-white">
                    {unreadMessages}
                  </span>
                )}
              </Link>
            );
          })}

          <Link
            href="/activity"
            title="Activity & Notifications"
            className="relative flex items-center rounded-full p-2 text-[#5A5560] hover:bg-[#EFECE6]"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute right-1 top-1 flex h-2 w-2 rounded-full bg-[#C85A5A]" />
            )}
          </Link>

          <button
            onClick={handleLogout}
            title="Sign out"
            className="flex items-center gap-1 rounded-full px-2.5 py-1.5 text-sm text-[#7A7480] hover:bg-[#EFECE6]"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </nav>
      </div>
    </header>
  );
}
