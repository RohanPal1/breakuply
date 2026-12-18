'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bell, Check, Heart, MessageSquare, UserPlus, X } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { apiFetch } from '@/lib/api';

interface PendingRequest {
  id: string;
  message: string | null;
  sender: {
    id: string;
    profile: { displayName: string } | null;
  };
}

interface NotificationItem {
  id: string;
  type: string;
  message: string;
  linkUrl?: string | null;
  isRead: boolean;
  createdAt: string;
}

export default function ActivityPage() {
  const router = useRouter();
  const [requests, setRequests] = useState<PendingRequest[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadActivity = () => {
    setLoading(true);
    Promise.all([
      apiFetch<PendingRequest[]>('/chat/connections/pending').catch(() => []),
      apiFetch<NotificationItem[]>('/notifications').catch(() => []),
    ])
      .then(([reqs, notifs]) => {
        setRequests(reqs);
        setNotifications(notifs);
        apiFetch('/notifications/read-all', { method: 'POST' }).catch(() => {});
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadActivity();
  }, []);

  const respond = async (connectionId: string, accept: boolean) => {
    await apiFetch(`/chat/connections/${connectionId}/respond`, {
      method: 'POST',
      body: JSON.stringify({ accept }),
    });
    if (accept) {
      router.push('/chat');
    } else {
      loadActivity();
    }
  };

  const getIcon = (type: string) => {
    if (type === 'POST_LIKE') return <Heart className="h-4 w-4 text-[#C85A5A]" />;
    if (type === 'POST_COMMENT') return <MessageSquare className="h-4 w-4 text-[#7C6A9A]" />;
    if (type.startsWith('CONNECTION')) return <UserPlus className="h-4 w-4 text-[#6B8E6B]" />;
    return <Bell className="h-4 w-4 text-[#7A7480]" />;
  };

  const getHref = (type: string) => {
    if (type === 'POST_LIKE' || type === 'POST_COMMENT') return '/community';
    if (type === 'CONNECTION_ACCEPTED') return '/chat';
    if (type === 'CONNECTION_REQUEST') return '/requests';
    return '/discover';
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Navbar />
      <main className="mx-auto max-w-2xl space-y-6 px-4 py-8">
        <div>
          <h1 className="text-2xl font-bold text-[#2D2A32]">Activity</h1>
          <p className="text-sm text-[#6B6570]">
            Connection requests, post support, replies, and updates.
          </p>
        </div>

        {loading ? (
          <p className="text-sm text-[#6B6570]">Loading activity...</p>
        ) : (
          <>
            {/* Connection Requests Section */}
            <section className="rounded-3xl border border-[#E8E2D9] bg-white p-5 shadow-xs">
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#7A7480]">
                Connection Requests ({requests.length})
              </h2>
              {requests.length === 0 ? (
                <p className="text-xs text-[#7A7480]">No pending requests.</p>
              ) : (
                <div className="space-y-3">
                  {requests.map((req) => (
                    <div
                      key={req.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl bg-[#FAF8F5] p-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <Link
                          href={`/profile/${req.sender.id}`}
                          className="text-sm font-semibold text-[#2D2A32] hover:underline"
                        >
                          {req.sender.profile?.displayName ?? 'Member'}
                        </Link>
                        {req.message && (
                          <p className="mt-0.5 text-xs text-[#6B6570]">&ldquo;{req.message}&rdquo;</p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => respond(req.id, true)}
                          className="flex items-center gap-1 rounded-xl bg-[#6B8E6B] px-3.5 py-1.5 text-xs font-semibold text-white"
                        >
                          <Check className="h-3.5 w-3.5" /> Accept
                        </button>
                        <button
                          onClick={() => respond(req.id, false)}
                          className="flex items-center gap-1 rounded-xl bg-[#EFECE6] px-3.5 py-1.5 text-xs font-semibold text-[#5A5560]"
                        >
                          <X className="h-3.5 w-3.5" /> Decline
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Recent Activity Section */}
            <section className="rounded-3xl border border-[#E8E2D9] bg-white p-5 shadow-xs">
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#7A7480]">
                Recent Notifications
              </h2>
              {notifications.length === 0 ? (
                <p className="text-xs text-[#7A7480]">No recent activity yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {notifications.map((n) => (
                    <Link
                      key={n.id}
                      href={n.linkUrl || getHref(n.type)}
                      className="flex items-center justify-between rounded-2xl bg-[#FAF8F5] px-4 py-3 transition hover:bg-[#F3EFF8]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-xs">
                          {getIcon(n.type)}
                        </div>
                        <span className="text-sm text-[#2D2A32]">{n.message}</span>
                      </div>
                      <span className="text-[11px] text-[#7A7480]">
                        {new Date(n.createdAt).toLocaleDateString()}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
