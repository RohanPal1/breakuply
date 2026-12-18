'use client';

import { useEffect, useState } from 'react';
import { MessageSquarePlus, Send } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { apiFetch } from '@/lib/api';

interface FeedbackItem {
  id: string;
  category: string;
  message: string;
  createdAt: string;
}

export default function FeedbackPage() {
  const [category, setCategory] = useState<'FEEDBACK' | 'COMPLAINT'>('FEEDBACK');
  const [message, setMessage] = useState('');
  const [items, setItems] = useState<FeedbackItem[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const loadFeedback = () => {
    apiFetch<FeedbackItem[]>('/safety/feedback')
      .then(setItems)
      .catch(() => setItems([]));
  };

  useEffect(() => {
    loadFeedback();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSubmitting(true);
    try {
      await apiFetch('/safety/feedback', {
        method: 'POST',
        body: JSON.stringify({ category, message: message.trim() }),
      });
      setMessage('');
      loadFeedback();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Navbar />
      <main className="mx-auto max-w-2xl space-y-6 px-4 py-8">
        <div>
          <h1 className="text-2xl font-bold text-[#2D2A32]">Feedback &amp; Complaints</h1>
          <p className="text-sm text-[#6B6570]">
            Share suggestions to improve Breakuply or report any issue you faced.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-[#E8E2D9] bg-white p-6 shadow-xs"
        >
          <div className="mb-4 flex gap-2">
            {(['FEEDBACK', 'COMPLAINT'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  category === cat
                    ? 'bg-[#7C6A9A] text-white'
                    : 'bg-[#F4F1EA] text-[#5A5560] hover:bg-[#E8E2D9]'
                }`}
              >
                {cat === 'FEEDBACK' ? 'Suggestion / Feedback' : 'Complaint / Issue'}
              </button>
            ))}
          </div>

          <textarea
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell us what we can improve or what went wrong..."
            className="w-full rounded-2xl border border-[#E2DDD5] bg-[#FAF8F5] p-3.5 text-sm outline-none focus:border-[#7C6A9A]"
          />

          <div className="mt-3 flex justify-end">
            <button
              type="submit"
              disabled={submitting || !message.trim()}
              className="flex items-center gap-1.5 rounded-xl bg-[#7C6A9A] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#6A5888] disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              {submitting ? 'Submitting...' : 'Submit'}
            </button>
          </div>
        </form>

        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#7A7480]">
            <MessageSquarePlus className="h-4 w-4 text-[#7C6A9A]" /> Your Submissions
          </h2>
          {items.length === 0 ? (
            <p className="text-xs text-[#7A7480]">No feedback submitted yet.</p>
          ) : (
            items.map((item) => (
              <div key={item.id} className="rounded-2xl border border-[#E8E2D9] bg-white p-4">
                <div className="flex items-center justify-between text-xs">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold ${
                      item.category === 'COMPLAINT'
                        ? 'bg-red-50 text-red-600'
                        : 'bg-[#F3EFF8] text-[#7C6A9A]'
                    }`}
                  >
                    {item.category}
                  </span>
                  <span className="text-[#7A7480]">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="mt-2 text-sm text-[#2D2A32]">{item.message}</p>
              </div>
            ))
          )}
        </section>
      </main>
    </div>
  );
}
