'use client';

import { useEffect, useState } from 'react';
import { ShieldAlert, MessageSquarePlus } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { apiFetch } from '@/lib/api';

interface ReportItem {
  id: string;
  reason: string;
  status: string;
  createdAt: string;
  reporter?: { profile?: { displayName: string } | null };
  reportedUser?: { profile?: { displayName: string } | null };
}

interface FeedbackItem {
  id: string;
  category: string;
  message: string;
  createdAt: string;
}

export default function AdminPage() {
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);

  useEffect(() => {
    apiFetch<ReportItem[]>('/safety/admin/reports').then(setReports).catch(() => {});
    apiFetch<FeedbackItem[]>('/safety/admin/feedback').then(setFeedback).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8">
        <div>
          <h1 className="text-2xl font-bold text-[#2D2A32]">Admin Moderation</h1>
          <p className="text-sm text-[#6B6570]">Review user reports and feedback submissions.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-3xl border border-[#E8E2D9] bg-white p-6 shadow-xs">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-[#2D2A32]">
              <ShieldAlert className="h-4 w-4 text-red-500" /> Reports ({reports.length})
            </h2>
            {reports.length === 0 ? (
              <p className="text-xs text-[#7A7480]">No reports submitted.</p>
            ) : (
              <div className="space-y-3">
                {reports.map((r) => (
                  <div key={r.id} className="rounded-2xl bg-[#FAF8F5] p-3.5 text-xs">
                    <p className="font-semibold text-[#2D2A32]">{r.reason}</p>
                    <p className="mt-1 text-[#6B6570]">
                      Reported: {r.reportedUser?.profile?.displayName ?? 'User'} · By:{' '}
                      {r.reporter?.profile?.displayName ?? 'User'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-3xl border border-[#E8E2D9] bg-white p-6 shadow-xs">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-[#2D2A32]">
              <MessageSquarePlus className="h-4 w-4 text-[#7C6A9A]" /> Feedback ({feedback.length})
            </h2>
            {feedback.length === 0 ? (
              <p className="text-xs text-[#7A7480]">No feedback yet.</p>
            ) : (
              <div className="space-y-3">
                {feedback.map((f) => (
                  <div key={f.id} className="rounded-2xl bg-[#FAF8F5] p-3.5 text-xs">
                    <span className="rounded-full bg-[#F3EFF8] px-2 py-0.5 text-[10px] font-semibold text-[#7C6A9A]">
                      {f.category}
                    </span>
                    <p className="mt-1.5 text-[#2D2A32]">{f.message}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
