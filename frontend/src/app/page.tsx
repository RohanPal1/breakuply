'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { HeartHandshake, ShieldCheck, Sparkles, MessageCircleHeart, Users } from 'lucide-react';
import { apiFetch, getToken, setToken } from '@/lib/api';

export default function HomePage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [otpPending, setOtpPending] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    if (getToken()) {
      router.replace('/discover');
    }
  }, [router]);
  const [displayName, setDisplayName] = useState('');
  const [isAdultVerified, setIsAdultVerified] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);

    try {
      if (mode === 'forgot') {
        if (!resetSent) {
          const res = await apiFetch<{ message: string }>('/auth/forgot-password', {
            method: 'POST',
            body: JSON.stringify({ email }),
          });
          setInfo(res.message);
          setResetSent(true);
        } else {
          const res = await apiFetch<{ message: string }>('/auth/reset-password', {
            method: 'POST',
            body: JSON.stringify({ email, code: resetCode, newPassword: password }),
          });
          setInfo(res.message);
          setMode('login');
          setResetSent(false);
          setResetCode('');
          setPassword('');
        }
        return;
      }

      if (otpPending) {
        const verified = await apiFetch<{ accessToken: string }>('/auth/verify-email', {
          method: 'POST',
          body: JSON.stringify({ email, code: otpCode }),
        });
        setToken(verified.accessToken);
        router.push(mode === 'register' ? '/onboarding' : '/discover');
        return;
      }

      const endpoint = mode === 'register' ? '/auth/register' : '/auth/login';
      const body =
        mode === 'register'
          ? { email, password, displayName, isAdultVerified }
          : { email, password };

      const data = await apiFetch<{ accessToken?: string; requiresVerification?: boolean; message?: string }>(
        endpoint,
        {
          method: 'POST',
          body: JSON.stringify(body),
        },
      );

      if (data.requiresVerification) {
        setOtpPending(true);
        setInfo(data.message || 'Verification code sent to your email.');
        return;
      }

      if (data.accessToken) {
        setToken(data.accessToken);
        const me = await apiFetch<{ breakupProfile: unknown }>('/profile/me').catch(() => null);
        router.push(!me?.breakupProfile ? '/onboarding' : '/discover');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#14101D] px-4 py-12 text-white">
      {/* 3D Ambient Glowing Orbs */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-[480px] w-[480px] rounded-full bg-gradient-to-br from-[#8E74C4]/45 to-[#5B8266]/20 blur-[110px]" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-[500px] w-[500px] rounded-full bg-gradient-to-tr from-[#5B8266]/40 to-[#C87D65]/25 blur-[120px]" />
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-[#A88BEB]/20 blur-[90px]" />

      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-2">
        {/* Left Hero + 3D Floating Glass Cards */}
        <div className="space-y-7 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-[#E6DCF7] shadow-[inset_0_1px_1px_rgba(255,255,255,0.25)] backdrop-blur-xl">
            <Sparkles className="h-3.5 w-3.5 text-[#C5B0EB]" />
            <span>A safe space to heal &amp; connect</span>
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            You don&apos;t have to figure it all out{' '}
            <span className="bg-gradient-to-r from-[#C8B2F0] via-[#E5C1B5] to-[#9ED0AB] bg-clip-text text-transparent">
              alone.
            </span>
          </h1>

          <p className="mx-auto max-w-lg text-base leading-relaxed text-white/70 lg:mx-0">
            Connect with people who genuinely understand what you&apos;re going through—matched by
            shared experiences, emotional stage, and interests.
          </p>

          {/* 3D Floating Glassmorphic Preview Card */}
          <div className="mx-auto max-w-md pt-2 lg:mx-0 [perspective:1000px]">
            <div className="rounded-3xl border border-white/20 bg-white/10 p-5 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.3)] backdrop-blur-2xl transition duration-500 hover:[transform:rotateX(3deg)_rotateY(-4deg)_translateY(-4px)]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#A88BEB] to-[#6B8E6B] text-base font-bold text-white shadow-lg">
                    A
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-semibold text-white">Aarohi, 24</p>
                    <p className="text-xs text-white/60">Delhi · Trying to move on</p>
                  </div>
                </div>
                <span className="rounded-full border border-white/20 bg-white/15 px-3 py-1 text-xs font-semibold text-[#D9C7F7]">
                  88% Match
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {['Long-distance', 'Travel', 'Music'].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/10 bg-white/10 px-2.5 py-0.5 text-[11px] text-white/80"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-3 pt-1 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/15 bg-white/5 p-3.5 backdrop-blur-md">
              <ShieldCheck className="mx-auto mb-1.5 h-5 w-5 text-[#9ED0AB] lg:mx-0" />
              <p className="text-xs font-semibold text-white">Private by Default</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/5 p-3.5 backdrop-blur-md">
              <MessageCircleHeart className="mx-auto mb-1.5 h-5 w-5 text-[#C8B2F0] lg:mx-0" />
              <p className="text-xs font-semibold text-white">Experience Matching</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/5 p-3.5 backdrop-blur-md">
              <Users className="mx-auto mb-1.5 h-5 w-5 text-[#E5C1B5] lg:mx-0" />
              <p className="text-xs font-semibold text-white">Supportive Feed</p>
            </div>
          </div>
        </div>

        {/* Right 3D Glassmorphic Auth Card (First on mobile for instant access) */}
        <div className="order-first mx-auto w-full max-w-md rounded-3xl border border-white/25 bg-white/10 p-8 shadow-[0_30px_70px_-15px_rgba(0,0,0,0.65),inset_0_1px_1px_rgba(255,255,255,0.35)] backdrop-blur-2xl lg:order-last">
          <div className="mb-6 flex items-center justify-center gap-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#9D82D8] to-[#6B8E6B] text-white shadow-lg shadow-[#9D82D8]/30">
              <HeartHandshake className="h-5 w-5" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-white">Breakuply</span>
          </div>

          <div className="mb-6 flex rounded-full border border-white/15 bg-black/25 p-1">
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`flex-1 rounded-full py-2 text-sm font-semibold transition ${
                mode === 'register'
                  ? 'bg-white text-[#1A1525] shadow-md'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              Create Account
            </button>
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`flex-1 rounded-full py-2 text-sm font-semibold transition ${
                mode === 'login'
                  ? 'bg-white text-[#1A1525] shadow-md'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              Sign In
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-white/80">
                  Display Name
                </label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="How should people call you?"
                  className="w-full rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder-white/40 outline-none transition focus:border-[#C8B2F0] focus:bg-white/15"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-white/80">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder-white/40 outline-none transition focus:border-[#C8B2F0] focus:bg-white/15"
              />
            </div>

            {(mode !== 'forgot' || resetSent) && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-white/80">
                  {mode === 'forgot' ? 'New Password' : 'Password'}
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder-white/40 outline-none transition focus:border-[#C8B2F0] focus:bg-white/15"
                />
              </div>
            )}

            {mode === 'forgot' && resetSent && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-white/80">
                  6-Digit Reset Code
                </label>
                <input
                  type="text"
                  required
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  placeholder="Enter code from backend console"
                  className="w-full rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder-white/40 outline-none transition focus:border-[#C8B2F0] focus:bg-white/15"
                />
              </div>
            )}

            {otpPending && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-white/80">
                  6-Digit Email OTP
                </label>
                <input
                  type="text"
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="Enter 6-digit code"
                  className="w-full rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder-white/40 outline-none transition focus:border-[#C8B2F0] focus:bg-white/15"
                />
              </div>
            )}

            {mode === 'login' && !otpPending && (
              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={async () => {
                    if (!email) {
                      setError('Enter your email first.');
                      return;
                    }
                    setError('');
                    const res = await apiFetch<{ message: string }>('/auth/login-otp', {
                      method: 'POST',
                      body: JSON.stringify({ email }),
                    });
                    setOtpPending(true);
                    setInfo(res.message);
                  }}
                  className="text-xs text-[#9ED0AB] hover:underline"
                >
                  Sign in with Email OTP
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('forgot');
                    setError('');
                    setInfo('');
                  }}
                  className="text-xs text-[#C8B2F0] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
            )}

            {info && (
              <p className="rounded-xl border border-emerald-400/30 bg-emerald-500/20 px-3 py-2 text-xs text-emerald-200">
                {info}
              </p>
            )}

            {mode === 'register' && (
              <label className="flex items-start gap-2.5 rounded-xl border border-white/15 bg-white/5 p-3 text-xs text-white/80">
                <input
                  type="checkbox"
                  checked={isAdultVerified}
                  onChange={(e) => setIsAdultVerified(e.target.checked)}
                  className="mt-0.5 rounded border-white/30"
                />
                <span>
                  I confirm I am <strong>18+ years old</strong> and agree to keep Breakuply a safe,
                  respectful space.
                </span>
              </label>
            )}

            {error && (
              <p className="rounded-xl border border-red-400/30 bg-red-500/20 px-3 py-2 text-xs text-red-200">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-[#9D82D8] via-[#8B6EC9] to-[#6B8E6B] py-3 text-sm font-semibold text-white shadow-lg shadow-[#9D82D8]/30 transition hover:brightness-110 disabled:opacity-60"
            >
              {loading
                ? 'Please wait...'
                : mode === 'register'
                  ? 'Join Breakuply'
                  : mode === 'forgot'
                    ? resetSent
                      ? 'Reset Password'
                      : 'Send Reset Code'
                    : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
