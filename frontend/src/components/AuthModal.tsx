import { useState } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from '../hooks/useTranslation';
import { authService } from '../services/authService';
import { useAuthStore } from '../stores/authStore';
import { getErrorMessage } from '../services/api';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  adminOnly?: boolean;
}

export function AuthModal({ isOpen, onClose, adminOnly = false }: AuthModalProps) {
  const { t } = useTranslation();
  const { setUser } = useAuthStore();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingNotice, setPendingNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      if (mode === 'signin') {
        const result = await authService.login({ email, password });
        if (adminOnly && !result.user.roles.includes('admin')) {
          throw new Error('Administrator access required');
        }
        authService.storeSession(result);
        setUser(result.user);
        onClose();
      } else {
        const result = await authService.register({ email, password, displayName });
        if (result.status === 'pending') {
          setPendingNotice(t('auth.pendingApprovalNotice'));
          setPassword('');
          return;
        }
        if (result.user && result.accessToken) {
          authService.storeSession({ user: result.user, accessToken: result.accessToken });
          setUser(result.user);
        }
        onClose();
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal */}
      <div className="relative card max-w-md w-full p-6 animate-slide-in" role="dialog" aria-modal="true" aria-labelledby="auth-modal-title">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-md hover:bg-surface-sunken"
          aria-label={t('common.close')}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <h2 id="auth-modal-title" className="text-2xl font-bold text-text-primary mb-2">
          {mode === 'signin' ? t('auth.welcomeBack') : t('auth.createAccount')}
        </h2>
        <p className="text-sm text-text-secondary mb-6">
          {adminOnly
            ? 'Local administrator sign-in'
            : mode === 'signin'
            ? 'Sign in to access your account'
            : 'Create an account to get started'}
        </p>

        {/* Pending approval notice */}
        {pendingNotice && (
          <div className="mb-4 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-md space-y-2">
            <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">{t('auth.pendingApprovalTitle')}</p>
            <p className="text-sm text-amber-800 dark:text-amber-300">{pendingNotice}</p>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
            <p className="text-sm text-red-800 dark:text-red-400">{error}</p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label htmlFor="displayName" className="label">
                {t('auth.displayName')}
              </label>
              <input
                id="displayName"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="input"
                required
                autoComplete="name"
              />
            </div>
          )}

          <div>
            <label htmlFor="email" className="label">
              {t('auth.email')}
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
              required
              autoComplete="email"
            />
          </div>

          <div>
            <label htmlFor="password" className="label">
              {t('auth.password')}
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input"
              required
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              minLength={8}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-primary w-full"
          >
            {isLoading
              ? t('common.loading')
              : mode === 'signin'
              ? t('auth.signIn')
              : t('auth.signUp')}
          </button>
        </form>

        {/* Toggle mode */}
        {!adminOnly && (
          <div className="mt-4 text-center text-sm">
            <span className="text-text-secondary">
              {mode === 'signin'
                ? t('auth.dontHaveAccount')
                : t('auth.alreadyHaveAccount')}{' '}
            </span>
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'signin' ? 'signup' : 'signin');
                setError(null);
                setPendingNotice(null);
              }}
              className="link font-medium"
            >
              {mode === 'signin' ? t('auth.signUp') : t('auth.signIn')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
