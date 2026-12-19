'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2, ShieldAlert } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { apiFetch, clearToken } from '@/lib/api';

export default function SettingsPage() {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await apiFetch('/auth/account', { method: 'DELETE' });
      clearToken();
      router.push('/');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-2xl space-y-6 px-4 py-8">
        <div>
          <h1 className="text-2xl font-bold text-[#2D2A32]">Account Settings</h1>
          <p className="text-sm text-[#6B6570]">Manage your Breakuply account and privacy.</p>
        </div>

        <section className="rounded-3xl border border-red-200 bg-white p-6 shadow-xs">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 text-red-500" />
            <div>
              <h2 className="text-sm font-semibold text-[#2D2A32]">Delete Account</h2>
              <p className="mt-1 text-xs text-[#6B6570]">
                Permanently delete your account, profile, posts, connections, and messages. This
                cannot be undone.
              </p>

              {!confirming ? (
                <button
                  onClick={() => setConfirming(true)}
                  className="mt-4 flex items-center gap-1.5 rounded-xl border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete My Account
                </button>
              ) : (
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={handleDeleteAccount}
                    disabled={deleting}
                    className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    {deleting ? 'Deleting...' : 'Yes, Permanently Delete'}
                  </button>
                  <button
                    onClick={() => setConfirming(false)}
                    className="rounded-xl bg-[#EFECE6] px-4 py-2 text-xs font-medium text-[#5A5560]"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
