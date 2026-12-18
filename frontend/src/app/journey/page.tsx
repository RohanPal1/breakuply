'use client';

import { useEffect, useState } from 'react';
import { BookOpen, Lock } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { apiFetch } from '@/lib/api';

const MOODS = [
  { label: 'Good', emoji: '😊' },
  { label: 'Okay', emoji: '😐' },
  { label: 'Low', emoji: '😔' },
  { label: 'Sad', emoji: '😢' },
  { label: 'Strong', emoji: '💪' },
];

interface MoodEntry {
  id: string;
  mood: string;
  createdAt: string;
}

interface JournalEntry {
  id: string;
  title: string | null;
  content: string;
  createdAt: string;
}

export default function JourneyPage() {
  const [moods, setMoods] = useState<MoodEntry[]>([]);
  const [journals, setJournals] = useState<JournalEntry[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [noContactDays, setNoContactDays] = useState<number>(0);

  useEffect(() => {
    const saved = localStorage.getItem('breakuply_nocontact_days');
    if (saved) setNoContactDays(Number(saved) || 0);
  }, []);

  const incrementStreak = () => {
    const next = noContactDays + 1;
    setNoContactDays(next);
    localStorage.setItem('breakuply_nocontact_days', String(next));
  };

  const loadJourney = () => {
    Promise.all([
      apiFetch<MoodEntry[]>('/journey/mood'),
      apiFetch<JournalEntry[]>('/journey/journal'),
    ])
      .then(([m, j]) => {
        setMoods(m);
        setJournals(j);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadJourney();
  }, []);

  const logMood = async (mood: string) => {
    await apiFetch('/journey/mood', {
      method: 'POST',
      body: JSON.stringify({ mood }),
    });
    loadJourney();
  };

  const saveJournal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSaving(true);
    try {
      await apiFetch('/journey/journal', {
        method: 'POST',
        body: JSON.stringify({ title: title || undefined, content }),
      });
      setTitle('');
      setContent('');
      loadJourney();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Navbar />
      <main className="mx-auto max-w-3xl space-y-6 px-4 py-8">
        <div>
          <h1 className="text-2xl font-bold text-[#2D2A32]">My Journey</h1>
          <p className="flex items-center gap-1.5 text-sm text-[#6B6570]">
            <Lock className="h-3.5 w-3.5 text-[#6B8E6B]" /> Strictly private — only you can see
            your mood check-ins and journal.
          </p>
        </div>

        {/* No-Contact Challenge */}
        <section className="flex flex-col justify-between gap-4 rounded-3xl border border-[#E8E2D9] bg-white p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-semibold text-[#2D2A32]">No-Contact Challenge</h2>
            <p className="mt-0.5 text-xs text-[#6B6570]">
              Current streak: <strong className="text-[#7C6A9A]">{noContactDays} days</strong>
            </p>
          </div>
          <button
            onClick={incrementStreak}
            className="rounded-xl bg-[#6B8E6B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5A7B5A]"
          >
            +1 Day Strong
          </button>
        </section>

        {/* Daily Mood Check-in */}
        <section className="rounded-3xl border border-[#E8E2D9] bg-white p-6">
          <h2 className="text-sm font-semibold text-[#2D2A32]">How are you feeling today?</h2>
          <div className="mt-4 grid grid-cols-5 gap-2">
            {MOODS.map((m) => (
              <button
                key={m.label}
                onClick={() => logMood(m.label)}
                className="flex flex-col items-center gap-1 rounded-2xl border border-[#EFECE6] bg-[#FAF8F5] py-3 transition hover:border-[#7C6A9A] hover:bg-[#F3EFF8]"
              >
                <span className="text-2xl">{m.emoji}</span>
                <span className="text-xs font-medium text-[#5A5560]">{m.label}</span>
              </button>
            ))}
          </div>

          {moods.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2 border-t border-[#EFECE6] pt-4">
              {Object.values(
                moods.reduce<Record<string, MoodEntry>>((acc, m) => {
                  const day = new Date(m.createdAt).toLocaleDateString();
                  if (!acc[day]) acc[day] = m;
                  return acc;
                }, {}),
              )
                .slice(0, 7)
                .map((m) => (
                  <span
                    key={m.id}
                    className="rounded-full bg-[#F4F1EA] px-3 py-1 text-xs font-medium text-[#5A5560]"
                  >
                    {m.mood} · {new Date(m.createdAt).toLocaleDateString()}
                  </span>
                ))}
            </div>
          )}
        </section>

        {/* Private Journal */}
        <section className="rounded-3xl border border-[#E8E2D9] bg-white p-6">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#2D2A32]">
            <BookOpen className="h-4 w-4 text-[#7C6A9A]" /> Private Journal
          </h2>
          <form onSubmit={saveJournal} className="space-y-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title (optional)"
              className="w-full rounded-xl border border-[#E2DDD5] bg-[#FAF8F5] px-3.5 py-2 text-sm outline-none focus:border-[#7C6A9A]"
            />
            <textarea
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write freely about how you're feeling..."
              className="w-full rounded-xl border border-[#E2DDD5] bg-[#FAF8F5] p-3.5 text-sm outline-none focus:border-[#7C6A9A]"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving || !content.trim()}
                className="rounded-xl bg-[#7C6A9A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#6A5888] disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Entry'}
              </button>
            </div>
          </form>

          {journals.length > 0 && (
            <div className="mt-6 space-y-3 border-t border-[#EFECE6] pt-5">
              {journals.map((j) => (
                <div key={j.id} className="rounded-2xl bg-[#FAF8F5] p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[#2D2A32]">
                      {j.title || 'Journal Entry'}
                    </h3>
                    <span className="text-xs text-[#7A7480]">
                      {new Date(j.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="mt-1.5 whitespace-pre-wrap text-sm text-[#3D3944]">{j.content}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
