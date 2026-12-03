import { useState, type FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from 'lucide-react';
import { BrandMark } from './BrandMark';

interface LoginPageProps {
  onLogin: (email: string, password: string, rememberMe: boolean) => Promise<void>;
  onSignUp: (email: string, password: string, fullName: string) => Promise<void>;
  onPasswordReset: (email: string) => Promise<void>;
  onResendConfirmation: (email: string) => Promise<void>;
  authError: string;
  showResendConfirmation: boolean;
  configured: boolean;
}

export function LoginPage({
  onLogin,
  onSignUp,
  onPasswordReset,
  onResendConfirmation,
  authError,
  showResendConfirmation,
  configured,
}: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'login' | 'signup'>('login');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setNotice('');

    const normalizedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (mode === 'signup' && !fullName.trim()) {
      setError('Enter your name to create an account.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signup') {
        await onSignUp(normalizedEmail, password, fullName.trim());
        setNotice('Account created. Check your email if confirmation is required by your workspace.');
      } else {
        await onLogin(normalizedEmail, password, rememberMe);
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Authentication failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    setError('');
    setNotice('');
    const normalizedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Enter your email address first so we can send a reset link.');
      return;
    }
    setLoading(true);
    try {
      await onPasswordReset(normalizedEmail);
      setNotice('If an account exists for this email, a password reset link is on its way.');
    } catch (resetError) {
      setError(resetError instanceof Error ? resetError.message : 'Unable to send a password reset email.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendConfirmation = async () => {
    setError('');
    setNotice('');
    const normalizedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Enter your email address first so we can send a fresh confirmation link.');
      return;
    }
    setLoading(true);
    try {
      await onResendConfirmation(normalizedEmail);
      setNotice('A fresh confirmation link is on its way. Open the newest email to confirm your account.');
    } catch (resendError) {
      setError(resendError instanceof Error ? resendError.message : 'Unable to resend the confirmation email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAFAFC] flex">
      <section className="hidden lg:flex lg:w-[54%] relative overflow-hidden bg-[#17151F] text-white flex-col justify-between px-12 xl:px-16 py-10">
        <div className="absolute -left-32 bottom-[-220px] w-[520px] h-[520px] rounded-full bg-[#7C5CE6]/20 blur-3xl" />
        <div className="absolute right-[-180px] top-[-160px] w-[480px] h-[480px] rounded-full bg-[#A797E8]/10 blur-3xl" />

        <div className="relative z-10 [&_*]:!text-white [&_span:last-child]:!text-white">
          <BrandMark />
        </div>

        <div className="relative z-10 max-w-[560px] pb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/[0.06] text-[12px] font-medium text-[#DDD6F8] mb-7">
            <ShieldCheck className="w-3.5 h-3.5" />
            Private, local similarity analysis
          </div>
          <h1 className="text-[46px] xl:text-[54px] leading-[1.08] font-extrabold tracking-[-0.045em] text-white">
            A clearer perspective on academic integrity.
          </h1>
          <p className="mt-6 max-w-[500px] text-[16px] leading-7 text-[#BDBAC7]">
            Review assignments side by side, find shared passages, and make thoughtful decisions
            with your class context intact.
          </p>

          <div className="mt-10 grid grid-cols-3 gap-3">
            {[
              ['Files stay local', 'No uploads'],
              ['Exact highlights', 'Clear evidence'],
              ['Fairer review', 'Human judgment'],
            ].map(([title, subtitle]) => (
              <div key={title} className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5">
                <div className="text-[13px] font-semibold text-white">{title}</div>
                <div className="mt-1 text-[11.5px] text-[#AFAABC]">{subtitle}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-[11.5px] text-[#918D9E]">
          <span>Built for integrity. Designed for educators.</span>
          <span>overlap.</span>
        </div>
      </section>

      <section className="w-full lg:w-[46%] min-h-screen flex flex-col px-5 sm:px-10 xl:px-16">
        <header className="h-20 flex items-center justify-between lg:justify-end">
          <div className="lg:hidden [&_span:last-child]:!text-[#18181B]">
            <BrandMark />
          </div>
          <span className="hidden sm:inline text-[12.5px] text-[#71717A]">Educator workspace</span>
        </header>

        <div className="flex-1 flex items-center justify-center pb-10">
          <div className="w-full max-w-[420px]">
            <div className="mb-8">
              <div className="w-11 h-11 rounded-xl bg-[#F1EDFC] border border-[#E8E1F7] flex items-center justify-center mb-5">
                <LockKeyhole className="w-5 h-5 text-[#7452DA]" />
              </div>
              <h2 className="text-[30px] leading-tight font-bold tracking-[-0.035em] text-[#18181B]">
                Welcome back
              </h2>
              <p className="mt-2 text-[14.5px] text-[#71717A]">
                {mode === 'login'
                  ? 'Sign in to open your similarity workspace.'
                  : 'Create an educator account to get started.'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#F1F1F6] p-1 mb-6">
              {(['login', 'signup'] as const).map((nextMode) => (
                <button
                  key={nextMode}
                  type="button"
                  onClick={() => {
                    setMode(nextMode);
                    setError('');
                    setNotice('');
                  }}
                  className={`h-9 rounded-lg text-[12.5px] font-semibold transition-colors ${
                    mode === nextMode
                      ? 'bg-white text-[#27272A] shadow-sm'
                      : 'text-[#71717A] hover:text-[#27272A]'
                  }`}
                >
                  {nextMode === 'login' ? 'Sign in' : 'Create account'}
                </button>
              ))}
            </div>

            {!configured && (
              <div role="alert" className="mb-5 rounded-xl border border-[#F1D7D7] bg-[#FFF8F8] px-3.5 py-3 text-[12.5px] leading-relaxed text-[#A63D3D]">
                Supabase is not configured. Add <code>VITE_SUPABASE_URL</code> and{' '}
                <code>VITE_SUPABASE_ANON_KEY</code> to your local environment, then restart the app.
              </div>
            )}
            {authError && (
              <div role="alert" className="mb-5 rounded-xl border border-[#F1D7D7] bg-[#FFF8F8] px-3.5 py-3 text-[12.5px] text-[#A63D3D]">
                {authError}
              </div>
            )}
            {showResendConfirmation && (
              <button
                type="button"
                onClick={handleResendConfirmation}
                disabled={loading || !configured}
                className="mb-5 text-[12.5px] font-semibold text-[#7150CF] hover:text-[#5638B3] disabled:opacity-50"
              >
                Resend confirmation email
              </button>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="space-y-5">
                {mode === 'signup' && (
                  <div>
                    <label htmlFor="full-name" className="block text-[12.5px] font-semibold text-[#3F3F46] mb-2">
                      Full name
                    </label>
                    <input
                      id="full-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      placeholder="Your name"
                      className="w-full h-12 rounded-xl border border-[#DFE1EA] bg-white px-4 text-[14px] text-[#18181B] placeholder:text-[#A1A1AA] outline-none transition-shadow focus:border-[#8B72DE] focus:ring-4 focus:ring-[#7C5CE6]/10"
                    />
                  </div>
                )}
                <div>
                  <label htmlFor="email" className="block text-[12.5px] font-semibold text-[#3F3F46] mb-2">
                    Email address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[17px] h-[17px] text-[#A1A1AA]" />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@school.edu"
                      className="w-full h-12 rounded-xl border border-[#DFE1EA] bg-white pl-10 pr-4 text-[14px] text-[#18181B] placeholder:text-[#A1A1AA] outline-none transition-shadow focus:border-[#8B72DE] focus:ring-4 focus:ring-[#7C5CE6]/10"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="password" className="block text-[12.5px] font-semibold text-[#3F3F46] mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <LockKeyhole className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[17px] h-[17px] text-[#A1A1AA]" />
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Enter your password"
                      className="w-full h-12 rounded-xl border border-[#DFE1EA] bg-white pl-10 pr-11 text-[14px] text-[#18181B] placeholder:text-[#A1A1AA] outline-none transition-shadow focus:border-[#8B72DE] focus:ring-4 focus:ring-[#7C5CE6]/10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((current) => !current)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-2 rounded-lg text-[#71717A] hover:text-[#18181B] hover:bg-[#F4F4F8]"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {mode === 'login' && (
                <div className="mt-4 flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer text-[12.5px] text-[#52525B]">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(event) => setRememberMe(event.target.checked)}
                      className="w-4 h-4 rounded border-[#C7C9D3] accent-[#7C5CE6]"
                    />
                    Remember me
                  </label>
                  <button
                    type="button"
                    onClick={handlePasswordReset}
                    disabled={loading || !configured}
                    className="text-[12.5px] font-medium text-[#7150CF] hover:text-[#5638B3] disabled:opacity-50"
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              {error && (
                <div role="alert" className="mt-4 rounded-xl border border-[#F1D7D7] bg-[#FFF8F8] px-3.5 py-3 text-[12.5px] text-[#A63D3D]">
                  {error}
                </div>
              )}
              {notice && (
                <div role="status" className="mt-4 rounded-xl border border-[#D7EBDD] bg-[#F5FBF6] px-3.5 py-3 text-[12.5px] text-[#327143]">
                  {notice}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !configured}
                className="mt-6 w-full h-12 rounded-xl bg-[#7C5CE6] hover:bg-[#6945D1] disabled:opacity-55 disabled:cursor-not-allowed text-white text-[14px] font-semibold flex items-center justify-center gap-2 shadow-sm shadow-[#7C5CE6]/15 transition-colors"
              >
                {loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            <p className="mt-7 text-center text-[12px] leading-5 text-[#A1A1AA]">
              By continuing, you agree to use this workspace responsibly and in line with your
              institution&apos;s academic integrity policies.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
