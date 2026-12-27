import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  KeyRound,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export type AuthMode = 'login' | 'signup' | 'forgot-password' | 'reset-password';

interface AuthPageProps {
  mode: AuthMode;
}

export const AuthPage: React.FC<AuthPageProps> = ({ mode }) => {
  const {
    authUser,
    loadingAuth,
    authConfigured,
    profile,
    loadingProfile,
    signInWithEmail,
    signUpWithEmail,
    sendPasswordReset,
    updateUserPassword,
    loadDemoUser,
  } = useApp();

  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = (location.state as { from?: string } | null)?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [alreadyRegistered, setAlreadyRegistered] = useState(false);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    setAlreadyRegistered(false);
    setInfoMessage(null);
  }, [mode]);

  // If already logged in on /login or /signup, route cleanly
  useEffect(() => {
    if (mode === 'reset-password' || mode === 'forgot-password') return;
    if (!loadingAuth && !loadingProfile && authUser) {
      if (mode === 'signup') {
        navigate('/onboarding', { replace: true });
      } else {
        navigate(profile ? fromPath : '/onboarding', { replace: true });
      }
    }
  }, [authUser, loadingAuth, loadingProfile, profile, mode, navigate, fromPath]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setAlreadyRegistered(false);
    setInfoMessage(null);

    try {
      setSubmitting(true);
      if (mode === 'login') {
        await signInWithEmail(email, password);
        navigate(fromPath, { replace: true });
      } else if (mode === 'signup') {
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters long.');
        }
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match.');
        }
        await signUpWithEmail(email, password);
        navigate('/onboarding', { replace: true });
      } else if (mode === 'forgot-password') {
        await sendPasswordReset(email);
        setInfoMessage(
          'Password reset link sent! Open the link in your email to set a new password.'
        );
      } else if (mode === 'reset-password') {
        if (password.length < 6) {
          throw new Error('New password must be at least 6 characters long.');
        }
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match.');
        }
        await updateUserPassword(password);
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Authentication failed. Please try again.';
      const lower = msg.toLowerCase();
      if (
        mode === 'signup' &&
        (lower.includes('already registered') ||
          lower.includes('already exists') ||
          lower.includes('already been registered'))
      ) {
        setAlreadyRegistered(true);
        setError('An account with this email is already registered.');
      } else {
        setError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleTryDemo = async () => {
    await loadDemoUser('demo-ananya');
    navigate('/dashboard');
  };

  const titleMap: Record<AuthMode, string> = {
    login: 'Welcome back to PRERANA',
    signup: 'Create your PRERANA account',
    'forgot-password': 'Reset your password',
    'reset-password': 'Choose a new password',
  };

  const subtitleMap: Record<AuthMode, string> = {
    login: 'Sign in with your email and password to access your saved opportunities and matches from any device.',
    signup: 'Sign up once with email and password to save your student profile, deadlines, and reminders.',
    'forgot-password': 'Enter your registered email address and we will send a password recovery link.',
    'reset-password': 'Enter your new password below to regain access to your account.',
  };

  return (
    <div className="min-h-screen bg-cream py-12 px-4 sm:px-6 lg:px-8 flex flex-col justify-center">
      <div className="max-w-md mx-auto w-full space-y-6">
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-1.5">
            <span className="font-serif text-2xl font-bold tracking-tight text-deep-brown">
              PRERANA
            </span>
            <span className="w-2 h-2 rounded-full bg-warm-brown" />
          </Link>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-deep-brown mt-3">
            {titleMap[mode]}
          </h1>
          <p className="text-xs text-muted-brown mt-1.5 leading-relaxed">
            {subtitleMap[mode]}
          </p>
        </div>

        {!authConfigured && (
          <div className="p-4 rounded-2xl bg-amber-status/10 border border-amber-status/40 text-xs text-deep-brown flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-status-dark flex-shrink-0 mt-0.5" />
            <span>
              Supabase Auth environment variables (<code>VITE_SUPABASE_URL</code>,{' '}
              <code>VITE_SUPABASE_ANON_KEY</code>) are not configured in this build yet.
            </span>
          </div>
        )}

        <div className="bg-surface border border-sand rounded-3xl p-6 sm:p-8 shadow-warm-md space-y-5">
          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-terracotta/10 border border-terracotta/30 text-xs text-terracotta flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span>{error}</span>
                {alreadyRegistered && (
                  <div>
                    <Link
                      to="/login"
                      className="font-bold text-deep-brown underline hover:text-warm-brown"
                    >
                      Log in to your existing account →
                    </Link>
                  </div>
                )}
              </div>
            </div>
          )}

          {infoMessage && (
            <div
              role="status"
              className="p-3.5 rounded-xl bg-sage/15 border border-sage/30 text-xs text-sage-dark flex items-start gap-2"
            >
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{infoMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode !== 'reset-password' && (
              <div>
                <label className="block text-xs font-bold text-deep-brown mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-muted-brown/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@college.edu"
                    className="w-full pl-10 pr-4 py-2.5 bg-cream/60 border border-sand rounded-xl text-sm text-deep-brown placeholder-muted-brown/60 focus:outline-none focus:border-warm-brown focus:ring-1 focus:ring-warm-brown"
                  />
                </div>
              </div>
            )}

            {mode !== 'forgot-password' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-deep-brown">
                    {mode === 'reset-password' ? 'New Password' : 'Password'}
                  </label>
                  {mode === 'login' && (
                    <Link
                      to="/forgot-password"
                      className="text-xs font-semibold text-warm-brown hover:underline"
                    >
                      Forgot password?
                    </Link>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-muted-brown/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full pl-10 pr-10 py-2.5 bg-cream/60 border border-sand rounded-xl text-sm text-deep-brown placeholder-muted-brown/60 focus:outline-none focus:border-warm-brown focus:ring-1 focus:ring-warm-brown"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-brown/70 hover:text-deep-brown"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {(mode === 'signup' || mode === 'reset-password') && (
              <div>
                <label className="block text-xs font-bold text-deep-brown mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-muted-brown/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full pl-10 pr-4 py-2.5 bg-cream/60 border border-sand rounded-xl text-sm text-deep-brown placeholder-muted-brown/60 focus:outline-none focus:border-warm-brown focus:ring-1 focus:ring-warm-brown"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !authConfigured}
              className="w-full py-3 rounded-xl bg-warm-brown text-white text-sm font-bold hover:bg-warm-brown-hover disabled:opacity-50 transition-colors shadow-warm-sm flex items-center justify-center gap-2"
            >
              <span>
                {submitting
                  ? 'Please wait...'
                  : mode === 'login'
                  ? 'Log In'
                  : mode === 'signup'
                  ? 'Create Account'
                  : mode === 'forgot-password'
                  ? 'Send Reset Link'
                  : 'Update Password'}
              </span>
              {!submitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="pt-4 border-t border-sand/70 text-center text-xs text-muted-brown space-y-2">
            {mode === 'login' && (
              <p>
                New to PRERANA?{' '}
                <Link to="/signup" className="font-bold text-warm-brown hover:underline">
                  Sign up with email
                </Link>
              </p>
            )}
            {mode === 'signup' && (
              <p>
                Already have an account?{' '}
                <Link to="/login" className="font-bold text-warm-brown hover:underline">
                  Log in
                </Link>
              </p>
            )}
            {(mode === 'forgot-password' || mode === 'reset-password') && (
              <p>
                Remembered your password?{' '}
                <Link to="/login" className="font-bold text-warm-brown hover:underline">
                  Back to Login
                </Link>
              </p>
            )}
          </div>
        </div>

        {(mode === 'login' || mode === 'signup') && (
          <div className="bg-beige/40 border border-sand/80 rounded-2xl p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-deep-brown">Just browsing?</div>
              <div className="text-[11px] text-muted-brown">
                Explore a separate sample profile without creating an account.
              </div>
            </div>
            <button
              type="button"
              onClick={handleTryDemo}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface border border-sand hover:border-warm-brown text-xs font-bold text-deep-brown flex-shrink-0 shadow-warm-sm"
            >
              <Sparkles className="w-3.5 h-3.5 text-warm-brown" />
              <span>Try Demo Profile</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
