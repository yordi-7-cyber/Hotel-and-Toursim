import { ReactNode, useState } from 'react';
import { Menu, X, LogIn, LogOut } from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';
import { AuthModal } from '../components/AuthModal';
import { ToastContainer } from '../components/Toast';
import { languageOptions, useTranslation } from '../hooks/useTranslation';
import { useAuthStore } from '../stores/authStore';

type Page = 'home' | 'language' | 'senior-docs' | 'curriculum' | 'internships' | 'freshman-guide';

interface AppShellProps {
  children: ReactNode;
  onNavigate?: (page: Page) => void;
  currentPage?: Page;
  authModalOpen: boolean;
  onAuthModalOpenChange: (open: boolean) => void;
  adminLoginMode: boolean;
}

interface NavigationItem {
  name: string;
  page: Page;
  anchor?: string;
}

const archiveMonths = (() => {
  const months: string[] = [];
  let year = 2026;
  let month = 5;
  while (year > 2015 || (year === 2015 && month >= 2)) {
    months.push(new Date(year, month, 1).toLocaleDateString('en', { month: 'long', year: 'numeric' }));
    month -= 1;
    if (month < 0) {
      month = 11;
      year -= 1;
    }
  }
  return months;
})();

export function AppShell({
  children,
  onNavigate,
  currentPage = 'home',
  authModalOpen,
  onAuthModalOpenChange,
  adminLoginMode,
}: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { t, language, setLanguage } = useTranslation();
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigation: NavigationItem[] = [
    { name: t('nav.home'), page: 'home' },
    { name: t('nav.department'), page: 'home', anchor: 'department' },
    { name: t('nav.curriculum'), page: 'curriculum' },
    { name: t('nav.internships'), page: 'internships' },
    { name: t('nav.language'), page: 'language' },
    { name: t('nav.seniorBank'), page: 'senior-docs' },
    { name: t('nav.freshmanGuide'), page: 'freshman-guide' },
  ];

  const navigate = (item: NavigationItem) => {
    onNavigate?.(item.page);
    if (item.anchor) {
      const anchor = item.anchor;
      window.setTimeout(() => document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth' }), 0);
    } else if (item.page === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setSidebarOpen(false);
  };

  const renderNavigation = (mobile = false) => navigation.map(item => (
    <button
      key={`${item.name}-${item.anchor ?? item.page}`}
      type="button"
      onClick={() => navigate(item)}
      className={`min-w-0 rounded-md py-2 font-medium transition-colors ${
        currentPage === item.page
          ? 'text-primary-700 hover:bg-surface-sunken'
          : 'text-text-secondary hover:bg-surface-sunken hover:text-text-primary'
      } ${mobile ? 'block w-full px-3 text-left text-sm' : 'whitespace-nowrap px-1 text-[10px] 2xl:px-1.5 2xl:text-[11px]'}`}
    >
      {item.name}
    </button>
  ));

  return (
    <div className="flex min-h-screen w-full min-w-0 max-w-full flex-col">
      <header className="sticky top-0 z-30 max-w-full border-b border-border bg-surface-elevated no-print">
        <div className="container-custom">
          <div className="flex h-16 min-w-0 items-center gap-2">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="rounded-md p-2 hover:bg-surface-sunken xl:hidden"
              aria-label={sidebarOpen ? 'Close menu' : 'Open menu'}
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <div className="flex shrink-0 items-center gap-2">
              <img
                src="/media/logo.png"
                alt="Haramaya University seal"
                className="h-10 w-10 object-contain"
                onError={event => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = '/media/hu-emblem.svg';
                }}
              />
              <div className="hidden 2xl:block">
                <h1 className="text-sm font-bold leading-tight text-text-primary">Tourism &amp; Hospitality</h1>
                <p className="text-xs text-text-tertiary">Haramaya University · CSSH</p>
              </div>
            </div>

            <nav aria-label="Department navigation" className="mx-1 hidden min-w-0 flex-1 items-center justify-center gap-0 overflow-hidden xl:flex">
              {renderNavigation()}
            </nav>

            <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
              <label className="sr-only" htmlFor="language-switcher">Language</label>
              <select
                id="language-switcher"
                value={language}
                onChange={event => {
                  const selected = languageOptions.find(option => option.value === event.target.value);
                  if (selected) setLanguage(selected.value);
                }}
                className="max-w-28 rounded-md border border-border bg-surface-elevated px-2 py-2 text-sm text-text-primary"
              >
                {languageOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>

              <ThemeToggle />

              {isAuthenticated && user ? (
                <div className="flex items-center gap-2">
                  <div className="hidden rounded-md bg-primary-50 px-3 py-2 text-sm font-medium text-primary-700 dark:bg-primary-900/20 dark:text-primary-300 sm:block">
                    {user.displayName.split(' ')[0]}
                  </div>
                  <button
                    onClick={() => logout()}
                    className="inline-flex items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-surface-sunken sm:px-3"
                    aria-label={t('auth.signOut')}
                  >
                    <LogOut className="h-4 w-4" />
                    <span className="hidden sm:inline">{t('auth.signOut')}</span>
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => onAuthModalOpenChange(true)}
                  className="inline-flex items-center gap-2 rounded-md bg-primary-600 px-3 py-2 text-sm font-medium text-white hover:bg-primary-700"
                  aria-label={t('auth.signIn')}
                >
                  <LogIn className="h-4 w-4" />
                  <span className="hidden sm:inline">{t('auth.signIn')}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="flex w-full min-w-0 flex-1">
        <aside
          className={`fixed bottom-0 left-0 top-16 z-20 w-64 transform border-r border-border bg-surface-elevated transition-transform duration-200 ease-in-out xl:hidden ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } no-print`}
        >
          <nav aria-label="Mobile department navigation" className="h-full space-y-1 overflow-y-auto p-4">
            {renderNavigation(true)}
          </nav>
        </aside>

        <main className="min-w-0 flex-1">
          <div className="w-full min-w-0">{children}</div>
        </main>
      </div>

      <footer className="mt-auto border-t border-border bg-surface-sunken no-print">
        <div className="container-custom py-10">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <section>
              <h2 className="editorial-title text-xl">CSSH · Haramaya University</h2>
              <p className="mt-3 text-sm leading-[1.7] text-text-secondary">
                Haramaya University, College of Social Sciences and Humanities, P.O. Box 138, Dire Dawa, Ethiopia.
              </p>
              <a href="tel:+251255530091" className="mt-3 block text-sm tabular-nums text-text-secondary hover:text-primary-700">+251 255 530 091</a>
              <a href="mailto:cssh@haramaya.edu.et" className="block text-sm text-text-secondary hover:text-primary-700">cssh@haramaya.edu.et</a>
              <a href="https://www.haramaya.edu.et/" target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm text-text-secondary hover:text-primary-700">Haramaya University website</a>
            </section>
            <section>
              <h3 className="mb-3 text-sm font-semibold">Student services &amp; resources</h3>
              <ul className="space-y-2 text-sm text-text-secondary">
                <li>Emergency contacts: Student Service</li>
                <li>Campus Security · Health and Clinic · Maintenance</li>
              </ul>
              <button
                type="button"
                onClick={() => onNavigate?.('senior-docs')}
                className="mt-3 text-sm text-text-secondary hover:text-primary-700"
              >
                Downloads
              </button>
            </section>
            <section>
              <label htmlFor="archive-month" className="mb-3 block text-sm font-semibold">Archives</label>
              <select id="archive-month" className="input" defaultValue={archiveMonths[0]}>
                {archiveMonths.map(month => <option key={month}>{month}</option>)}
              </select>
            </section>
          </div>
          <div className="mt-8 border-t border-border pt-5 text-center text-xs text-text-tertiary">
            Copyright © 2025 HU. All Rights Reserved.
          </div>
        </div>
      </footer>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-10 bg-black/50 xl:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => onAuthModalOpenChange(false)}
        adminOnly={adminLoginMode}
      />
      <ToastContainer />
    </div>
  );
}
