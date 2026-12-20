'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { UserPlus, Check, MapPin, Search } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { apiFetch } from '@/lib/api';

interface MatchRecommendation {
  userId: string;
  displayName: string;
  city: string | null;
  bio: string | null;
  hobbies: string[];
  commonTags: string[];
  score: number;
}

export default function DiscoverPage() {
  const [matches, setMatches] = useState<MatchRecommendation[]>([]);
  const [sentIds, setSentIds] = useState<Set<string>>(new Set());
  const [cityFilter, setCityFilter] = useState('');
  const [genderFilter, setGenderFilter] = useState('');
  const [nameFilter, setNameFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const loadMatches = (city = cityFilter, gender = genderFilter, name = nameFilter) => {
    setLoading(true);
    const params = new URLSearchParams();
    if (city.trim()) params.set('city', city.trim());
    if (gender) params.set('gender', gender);
    if (name.trim()) params.set('name', name.trim());
    const query = params.toString() ? `?${params.toString()}` : '';
    Promise.all([
      apiFetch<MatchRecommendation[]>(`/matching/discover${query}`),
      apiFetch<{ receiverId: string; status: string }[]>('/chat/connections/sent').catch(() => []),
    ])
      .then(([recs, sent]) => {
        setMatches(recs);
        setSentIds(new Set(sent.map((s) => s.receiverId)));
      })
      .catch(() => setMatches([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadMatches();
  }, []);

  const sendRequest = async (receiverId: string) => {
    await apiFetch(`/chat/connect/${receiverId}`, {
      method: 'POST',
      body: JSON.stringify({ message: 'Hi! We share similar experiences. Would love to connect.' }),
    });
    setSentIds((prev) => new Set(prev).add(receiverId));
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadMatches(cityFilter);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#2D2A32]">Discover People</h1>
            <p className="text-sm text-[#6B6570]">
              Surf profiles by shared experience or nearby city.
            </p>
          </div>

          <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={nameFilter}
              onChange={(e) => setNameFilter(e.target.value)}
              placeholder="Search by name"
              className="w-36 rounded-full border border-[#E2DDD5] bg-white px-3.5 py-2 text-xs outline-none focus:border-[#7C6A9A]"
            />
            <select
              value={genderFilter}
              onChange={(e) => {
                setGenderFilter(e.target.value);
                loadMatches(cityFilter, e.target.value);
              }}
              className="rounded-full border border-[#E2DDD5] bg-white px-3 py-2 text-xs text-[#5A5560] outline-none focus:border-[#7C6A9A]"
            >
              <option value="">All Genders</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
            <div className="relative">
              <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-[#7A7480]" />
              <input
                type="text"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                placeholder="Filter by city (e.g. Delhi)"
                className="w-48 rounded-full border border-[#E2DDD5] bg-white py-2 pl-9 pr-3 text-xs outline-none focus:border-[#7C6A9A]"
              />
            </div>
            <button
              type="submit"
              className="rounded-full bg-[#2D2A32] p-2 text-white hover:bg-[#423E48]"
              title="Search"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>
        </div>

        {loading ? (
          <p className="text-sm text-[#6B6570]">Finding people near you...</p>
        ) : matches.length === 0 ? (
          <div className="rounded-3xl border border-[#E8E2D9] bg-white p-8 text-center">
            <p className="text-sm text-[#6B6570]">
              No profiles found{cityFilter ? ` in "${cityFilter}"` : ''}. Try clearing the filter!
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {matches.map((m) => {
              const sent = sentIds.has(m.userId);
              return (
                <article
                  key={m.userId}
                  className="flex flex-col overflow-hidden rounded-3xl border border-[#E8E2D9] bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="h-2 shrink-0 bg-gradient-to-r from-[#7C6A9A] via-[#9D8BB8] to-[#6B8E6B]" />
                  <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between">
                    <Link href={`/profile/${m.userId}`} className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F3EFF8] to-[#E6EEF8] text-base font-bold text-[#7C6A9A] ring-2 ring-[#7C6A9A]/15">
                        {m.displayName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h2 className="text-base font-semibold text-[#2D2A32] hover:underline">
                          {m.displayName}
                        </h2>
                        {m.city && (
                          <p className="flex items-center gap-1 text-xs text-[#7A7480]">
                            <MapPin className="h-3 w-3" /> {m.city}
                          </p>
                        )}
                      </div>
                    </Link>

                    <span className="rounded-full bg-[#F3EFF8] px-3 py-1 text-xs font-semibold text-[#7C6A9A]">
                      {m.score}% Match
                    </span>
                  </div>

                  {m.bio && (
                    <p className="mt-4 text-sm leading-relaxed text-[#3D3944]">{m.bio}</p>
                  )}

                  {m.commonTags.length > 0 && (
                    <div className="mb-4 mt-4 flex flex-wrap gap-1.5">
                      {m.commonTags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-[#F4F7F4] px-2.5 py-1 text-xs text-[#4A5A4A]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto flex gap-2 border-t border-[#EFECE6] pt-4">
                    <Link
                      href={`/profile/${m.userId}`}
                      className="flex-1 rounded-xl border border-[#E2DDD5] py-2 text-center text-xs font-semibold text-[#5A5560] hover:bg-[#FAF8F5]"
                    >
                      View Profile
                    </Link>
                    <button
                      onClick={() => sendRequest(m.userId)}
                      disabled={sent}
                      className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
                        sent
                          ? 'bg-[#F4F7F4] text-[#4A5A4A]'
                          : 'bg-[#7C6A9A] text-white hover:bg-[#6A5888]'
                      }`}
                    >
                      {sent ? (
                        <>
                          <Check className="h-4 w-4" /> Requested
                        </>
                      ) : (
                        <>
                          <UserPlus className="h-4 w-4" /> Connect
                        </>
                      )}
                    </button>
                  </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
