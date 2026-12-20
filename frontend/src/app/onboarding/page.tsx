'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { apiFetch } from '@/lib/api';

const REASONS = [
  'Trust issues',
  'Long-distance',
  'Communication problems',
  'Sudden breakup',
  'Mutual separation',
  'Different life goals',
];

const STAGES = [
  'Missing someone',
  'Feeling lonely',
  'Rebuilding confidence',
  'Trying to move on',
  'Ready for new friendships',
];

const HOBBIES = ['Music', 'Travel', 'Fitness', 'Books', 'Cooking', 'Gaming', 'Art', 'Movies'];

export default function OnboardingPage() {
  const router = useRouter();
  const [city, setCity] = useState('');
  const [gender, setGender] = useState('Male');
  const [bio, setBio] = useState('');
  const [selectedHobbies, setSelectedHobbies] = useState<string[]>([]);
  const [duration, setDuration] = useState('1-3 years');
  const [breakupReasons, setBreakupReasons] = useState<string[]>(['Trust issues']);
  const [emotionalStages, setEmotionalStages] = useState<string[]>(['Trying to move on']);
  const [saving, setSaving] = useState(false);

  const toggleItem = (item: string, list: string[], setList: (v: string[]) => void) => {
    setList(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/profile/me', {
        method: 'PUT',
        body: JSON.stringify({
          city,
          gender,
          bio,
          hobbies: selectedHobbies,
          showLocation: Boolean(city),
        }),
      });
      await apiFetch('/profile/me/breakup', {
        method: 'PUT',
        body: JSON.stringify({
          duration,
          breakupReason: breakupReasons.join(', '),
          emotionalStage: emotionalStages.join(', '),
          tags: [...breakupReasons, ...emotionalStages],
        }),
      });
      router.push('/discover');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <div className="rounded-3xl border border-[#E8E2D9] bg-white p-6 sm:p-8">
          <h1 className="text-2xl font-bold text-[#2D2A32]">Your Experience & Interests</h1>
          <p className="mt-1 text-sm text-[#6B6570]">
            Share what you&apos;re comfortable with so we can match you with people who truly
            understand.
          </p>

          <form onSubmit={handleSave} className="mt-6 space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#5A5560]">
                  City (Optional)
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Delhi, Bengaluru"
                  className="w-full rounded-xl border border-[#E2DDD5] bg-[#FAF8F5] px-3.5 py-2 text-sm outline-none focus:border-[#7C6A9A]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#5A5560]">
                  Gender
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full rounded-xl border border-[#E2DDD5] bg-[#FAF8F5] px-3.5 py-2 text-sm outline-none focus:border-[#7C6A9A]"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Non-binary">Non-binary</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#5A5560]">
                  Relationship Duration
                </label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full rounded-xl border border-[#E2DDD5] bg-[#FAF8F5] px-3.5 py-2 text-sm outline-none focus:border-[#7C6A9A]"
                >
                  <option value="< 1 year">Less than 1 year</option>
                  <option value="1-3 years">1–3 years</option>
                  <option value="3+ years">3+ years</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#5A5560]">
                What happened? (Breakup Context — select all that apply)
              </label>
              <div className="flex flex-wrap gap-2">
                {REASONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => toggleItem(r, breakupReasons, setBreakupReasons)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                      breakupReasons.includes(r)
                        ? 'bg-[#7C6A9A] text-white'
                        : 'bg-[#F4F1EA] text-[#5A5560] hover:bg-[#E8E2D9]'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#5A5560]">
                Current Emotional Stage (select all that apply)
              </label>
              <div className="flex flex-wrap gap-2">
                {STAGES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleItem(s, emotionalStages, setEmotionalStages)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                      emotionalStages.includes(s)
                        ? 'bg-[#6B8E6B] text-white'
                        : 'bg-[#F4F1EA] text-[#5A5560] hover:bg-[#E8E2D9]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#5A5560]">
                Hobbies & Interests
              </label>
              <div className="flex flex-wrap gap-2">
                {HOBBIES.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => toggleItem(h, selectedHobbies, setSelectedHobbies)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                      selectedHobbies.includes(h)
                        ? 'bg-[#2D2A32] text-white'
                        : 'bg-[#F4F1EA] text-[#5A5560] hover:bg-[#E8E2D9]'
                    }`}
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#5A5560]">
                A little about you
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Share what you're looking for (e.g. someone to talk to, new friends)..."
                className="w-full rounded-xl border border-[#E2DDD5] bg-[#FAF8F5] px-3.5 py-2 text-sm outline-none focus:border-[#7C6A9A]"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-[#7C6A9A] py-3 text-sm font-semibold text-white transition hover:bg-[#6A5888] disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save & Find Matches'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
