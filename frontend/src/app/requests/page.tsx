'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, X, UserCheck, Clock } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { apiFetch } from '@/lib/api';

interface PendingRequest {
  id: string;
  message: string | null;
  createdAt: string;
  sender: {
    id: string;
    profile: { displayName: string } | null;
  };
}

interface SentRequest {
  id: string;
  receiverId: string;
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED';
  createdAt: string;
  receiver: {
    id: string;
    profile: { displayName: string } | null;
  };
}

export default function RequestsPage() {
  const router = useRouter();
  const [tab, setTab] = useState<'incoming' | 'sent'>('incoming');
  const [incoming, setIncoming] = useState<PendingRequest[]>([]);
  const [sent, setSent] = useState<SentRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const loadRequests = () => {
    setLoading(true);
    Promise.all([
      apiFetch<PendingRequest[]>('/chat/connections/pending'),
      apiFetch<SentRequest[]>('/chat/connections/sent'),
    ])
      .then(([inc, snt]) => {
        setIncoming(inc);
        setSent(snt);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const respond = async (connectionId: string, accept: boolean) => {
    await apiFetch(`/chat/connections/${connectionId}/respond`, {
      method: 'POST',
      body: JSON.stringify({ accept }),
    });
    if (accept) {
      router.push('/chat');
    } else {
      loadRequests();
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#2D2A32]">Connections & Requests</h1>
          <p className="text-sm text-[#6B6570]">
            Manage incoming requests and track people you&apos;ve reached out to.
          </p>
        </div>

        <div className="mb-6 flex rounded-full bg-[#EFECE6] p-1">
          <button
            onClick={() => setTab('incoming')}
            className={`flex-1 rounded-full py-2 text-xs font-semibold transition ${
              tab === 'incoming' ? 'bg-white text-[#2D2A32] shadow-xs' : 'text-[#6B6570]'
            }`}
          >
            Incoming ({incoming.length})
          </button>
          <button
            onClick={() => setTab('sent')}
            className={`flex-1 rounded-full py-2 text-xs font-semibold transition ${
              tab === 'sent' ? 'bg-white text-[#2D2A32] shadow-xs' : 'text-[#6B6570]'
            }`}
          >
            Sent ({sent.length})
          </button>
        </div>

        {loading ? (
          <p className="text-sm text-[#6B6570]">Loading...</p>
        ) : tab === 'incoming' ? (
          incoming.length === 0 ? (
            <div className="rounded-3xl border border-[#E8E2D9] bg-white p-8 text-center">
              <UserCheck className="mx-auto mb-2 h-8 w-8 text-[#9E98A6]" />
              <p className="text-sm text-[#6B6570]">No pending incoming requests.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {incoming.map((req) => (
                <div
                  key={req.id}
                  className="flex flex-col justify-between gap-4 rounded-3xl border border-[#E8E2D9] bg-white p-6 sm:flex-row sm:items-center"
                >
                  <div>
                    <Link
                      href={`/profile/${req.sender.id}`}
                      className="text-base font-semibold text-[#2D2A32] hover:underline"
                    >
                      {req.sender.profile?.displayName ?? 'Member'}
                    </Link>
                    {req.message && (
                      <p className="mt-1 text-sm text-[#5A5560]">&ldquo;{req.message}&rdquo;</p>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => respond(req.id, true)}
                      className="flex items-center gap-1.5 rounded-xl bg-[#6B8E6B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5A7B5A]"
                    >
                      <Check className="h-4 w-4" /> Accept
                    </button>
                    <button
                      onClick={() => respond(req.id, false)}
                      className="flex items-center gap-1.5 rounded-xl bg-[#EFECE6] px-4 py-2 text-xs font-semibold text-[#5A5560] hover:bg-[#E2DDD5]"
                    >
                      <X className="h-4 w-4" /> Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : sent.length === 0 ? (
          <div className="rounded-3xl border border-[#E8E2D9] bg-white p-8 text-center">
            <Clock className="mx-auto mb-2 h-8 w-8 text-[#9E98A6]" />
            <p className="text-sm text-[#6B6570]">You haven&apos;t sent any requests yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sent.map((req) => (
              <div
                key={req.id}
                className="flex items-center justify-between rounded-3xl border border-[#E8E2D9] bg-white p-5"
              >
                <Link
                  href={`/profile/${req.receiverId}`}
                  className="text-sm font-semibold text-[#2D2A32] hover:underline"
                >
                  {req.receiver?.profile?.displayName ?? 'Member'}
                </Link>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    req.status === 'ACCEPTED'
                      ? 'bg-[#F4F7F4] text-[#4A5A4A]'
                      : req.status === 'DECLINED'
                        ? 'bg-red-50 text-red-600'
                        : 'bg-[#F3EFF8] text-[#7C6A9A]'
                  }`}
                >
                  {req.status === 'PENDING'
                    ? 'Requested'
                    : req.status === 'ACCEPTED'
                      ? 'Connected'
                      : 'Declined'}
                </span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
