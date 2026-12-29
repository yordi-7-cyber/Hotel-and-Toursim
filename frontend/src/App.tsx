import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, Download, FileText, GraduationCap, MessageCircle } from 'lucide-react';
import { AppShell } from './layouts/AppShell';
import { AdminVerificationQueue } from './components/AdminVerificationQueue';
import { useAuthStore } from './stores/authStore';
import { useTranslation } from './hooks/useTranslation';
import { useLocation, useNavigate } from 'react-router-dom';
import LanguageHub from './pages/LanguageHub';
import SeniorDocsBank from './pages/SeniorDocsBank';
import FreshmanGuide from './pages/FreshmanGuide';
import CurriculumPage from './pages/Curriculum';
import InternshipsPage from './pages/Internships';
import { seniorStudents } from './data/departmentPeople';
import { api } from './services/api';

type Page = 'home' | 'language' | 'senior-docs' | 'curriculum' | 'internships' | 'freshman-guide';

const pagePaths: Record<Page, string> = {
  home: '/',
  language: '/language',
  'senior-docs': '/senior-docs',
  curriculum: '/curriculum',
  internships: '/internships',
  'freshman-guide': '/freshman-guide',
};

const heroSlides = [
  { title: 'Haramaya University Gateway', path: '/media/campus-hero.png', framing: 'top', fallback: '/media/logo.png' },
  { title: 'Campus Leadership', path: '/media/campus-leadership/photo_2026-12-26_14-55-34.jpg', framing: 'portrait', fallback: '/media/logo.png' },
  { title: 'Jersey Day Celebration', path: '/media/jersey/jersy3.png', framing: 'portrait', fallback: '/media/logo.png' },
  { title: 'Campus Facilities', path: '/media/misc-events/photo4.png', framing: 'top', fallback: '/media/logo.png' },
  { title: 'Lake Haramaya', path: '/media/trips/lake-haramaya.png', framing: 'portrait', fallback: '/media/logo.png' },
  { title: 'Student Activities', path: '/media/campus-leadership/master.png', framing: 'top', fallback: '/media/logo.png' },
  { title: 'Campus Events', path: '/media/campus-leadership/IMG_3998.png', framing: 'portrait', fallback: '/media/logo.png' },
  { title: 'Campus Life', path: '/media/misc-events/photo_2026-12-26_14-56-14.jpg', framing: 'portrait', fallback: '/media/logo.png' },
];

function App() {
  const { loadUser, user } = useAuthStore();
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const currentPage = getPageFromPath(pathname);
  const [authModalOpen, setAuthModalOpen] = useState(isEnabledLocalAdminLogin);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const renderPage = () => {
    switch (currentPage) {
      case 'language':
        return <LanguageHub />;
      case 'senior-docs':
        return <SeniorDocsBank />;
      case 'freshman-guide':
        return <FreshmanGuide />;
      case 'curriculum':
        return <CurriculumPage />;
      case 'internships':
        return <InternshipsPage onSignIn={() => setAuthModalOpen(true)} />;
      default:
        return <HomePage t={t} onSignIn={() => setAuthModalOpen(true)} />;
    }
  };

  return (
    <AppShell
      onNavigate={page => navigate(pagePaths[page])}
      currentPage={currentPage}
      authModalOpen={authModalOpen}
      onAuthModalOpenChange={setAuthModalOpen}
      adminLoginMode={isEnabledLocalAdminLogin()}
    >
      {user?.roles.includes('admin') && currentPage === 'home' && (
        <div className="container-custom py-4">
          <AdminVerificationQueue />
        </div>
      )}
      {renderPage()}
    </AppShell>
  );
}

function getPageFromPath(pathname: string): Page {
  if (pathname === '/language') return 'language';
  if (pathname === '/senior-docs' || pathname === '/documents' || pathname === '/senior-bank') return 'senior-docs';
  if (pathname === '/curriculum') return 'curriculum';
  if (pathname === '/internships') return 'internships';
  if (pathname === '/freshman-guide') return 'freshman-guide';
  return 'home';
}

function isEnabledLocalAdminLogin() {
  return import.meta.env.VITE_ENABLE_ADMIN_LOGIN === 'true'
    && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    && window.location.pathname === '/admin/login';
}

function HomePage({ t, onSignIn }: {
  t: (key: string) => string;
  onSignIn: () => void;
}) {
  return (
    <div className="w-full min-w-0">
      <HeroShowcase t={t} onSignIn={onSignIn} />

      <StoryBand
        id="program"
        image="/media/hotel.png"
        fallback="/media/campus-hero.png"
        alt="Hospitality dining overlooking the Ethiopian highlands"
        className="mt-8"
      >
        <div className="container-custom py-12 md:py-16">
          <div className="max-w-[580px]">
            <p className="photo-story-eyebrow">{t('home.programIntro')}</p>
            <h2 className="photo-story-headline mt-3">Background of the Program</h2>
            <p className="photo-story-body mt-4">
              Established in 2014/2015, the Tourism and Hotel Management program builds on Haramaya University’s history, beginning in 1952 as an agricultural college and growing into a comprehensive institution serving Ethiopia through teaching, research, and community engagement. It combines academic foundations with practical preparation in front-office operations, housekeeping, food and beverage service, and sustainable tourism.
            </p>
            <h3 className="photo-story-subheading mt-5">Rationale of the Program</h3>
            <p className="photo-story-body mt-3">
              Ethiopia’s cultural heritage, diverse landscapes, and natural attractions create significant opportunities for tourism. The program responds to the need for capable professionals who can deliver high-quality service, support local communities, preserve heritage and environments responsibly, and connect academic learning with industry practice.
            </p>
          </div>
        </div>
      </StoryBand>

      <StoryBand
        image="/media/tourism.png"
        fallback="/media/toursim.png"
        alt="Tourism landscape in the Ethiopian highlands"
        className="mt-8"
      >
        <div className="container-custom py-12 md:py-16">
          <p className="photo-story-eyebrow">{t('home.programIntro')}</p>
          <div className="mt-4 grid min-w-0 gap-8 md:grid-cols-2 lg:grid-cols-3">
            <article id="admission-requirements" className="min-w-0">
              <h2 className="photo-story-subheading">{t('home.admissionHeading')}</h2>
              <p className="photo-story-body mt-4">
                Admission to the regular program follows Ethiopian School Leaving Certificate Examination results and the requirements set by the Ministry of Education. Extension, summer, and distance pathways may be available where offered under university regulations; applicants are also expected to meet the university’s requirements for English-medium instruction.
              </p>
            </article>

            <article id="curriculum" className="min-w-0">
              <h2 className="photo-story-subheading">{t('home.graduationHeading')}</h2>
              <p id="internships" className="photo-story-body mt-4">
                Graduation requires completion of the prescribed course of study and academic standing set by the University. The published totals are <span className="tabular-nums font-semibold">144 / 35 / 109</span> credit hours: total, common courses, and major courses. <span className="registrar-note">TODO: Verify with Registrar</span> Minimum CGPA, internship rules, and the zero F/Fx/NG/I grade condition must be checked against the current approved curriculum.
              </p>
            </article>

            <article className="min-w-0">
              <h2 className="photo-story-subheading">{t('home.degreeHeading')}</h2>
              <div className="photo-story-body mt-4 space-y-4">
                <div>
                  <p className="photo-story-eyebrow">English</p>
                  <p className="mt-2 font-semibold leading-relaxed">DEGREE OF BACHELOR OF ARTS IN TOURISM AND HOTEL MANAGEMENT</p>
                </div>
                <div>
                  <p className="photo-story-eyebrow">Amharic · አማርኛ</p>
                  <p className="mt-2 font-semibold leading-relaxed" lang="am">የአርት ባችለር ዲግሪ በቱሪዝምና ሆቴል ማኔጅመንት</p>
                </div>
                <p className="text-sm leading-relaxed">
                  College of Social Sciences and Humanities · School of History and Heritage Management · Tourism and Hotel Management Program
                </p>
              </div>
            </article>
          </div>
        </div>
      </StoryBand>

      <div className="container-custom">
        <DepartmentUploadsSection />
        <section className="mt-14 border-t border-border pt-10">
          <p className="editorial-kicker">Student connection</p>
          <h2 className="editorial-title mt-2 text-3xl">{t('home.studentMentors')}</h2>
          <p className="mt-2 max-w-2xl leading-[1.7] text-text-secondary">Reach the student mentors directly on Telegram. No student portraits are displayed.</p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {seniorStudents.map(mentor => (
              <article key={mentor.id} className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="editorial-title text-xl">{mentor.name}</h3>
                  <p className="mt-1 text-sm text-text-secondary">{mentor.title} · {mentor.year}</p>
                  <p className="mt-2 text-sm text-text-tertiary">{mentor.languages?.join(' · ')}</p>
                </div>
                {mentor.telegram && <a className="btn btn-secondary" href={mentor.telegram} target="_blank" rel="noreferrer"><MessageCircle className="h-4 w-4" />Contact on Telegram</a>}
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

interface UploadedMediaItem {
  id: string;
  title: string;
  description?: string;
  path: string;
  mimeType?: string;
  filename?: string;
  uploadedAt?: string;
}

function DepartmentUploadsSection() {
  const navigate = useNavigate();
  const [items, setItems] = useState<UploadedMediaItem[]>([]);

  useEffect(() => {
    let active = true;
    api.get('/files/senior-docs/photos')
      .then((res) => {
        if (active && res.data?.success && Array.isArray(res.data.data)) {
          setItems(res.data.data.slice(0, 8));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (items.length === 0) return null;

  return (
    <section className="mt-14 border-t border-border pt-10" aria-label="Uploaded Department Media">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="editorial-kicker">Department resources</p>
          <h2 className="editorial-title mt-2 text-3xl">Uploaded Department Media</h2>
        </div>
        <button type="button" onClick={() => navigate('/senior-docs')} className="btn btn-secondary">
          View all in Senior Docs Bank
        </button>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => {
          const mime = item.mimeType || '';
          const ext = (item.filename || '').split('.').pop()?.toLowerCase() || '';
          const isImage = mime.startsWith('image/') || ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext);
          const isVideo = mime.startsWith('video/') || ['mp4', 'webm', 'mov'].includes(ext);
          return (
            <article key={item.id} className="card flex flex-col gap-3 p-4">
              {isImage ? (
                <img src={item.path} alt={item.title} className="aspect-square w-full rounded-lg object-cover" />
              ) : isVideo ? (
                <video src={item.path} controls preload="metadata" playsInline className="aspect-video w-full rounded-lg bg-black object-cover" />
              ) : (
                <a
                  href={item.path}
                  download={item.filename || item.title}
                  className="flex aspect-square flex-col items-center justify-center gap-2 rounded-lg border border-border p-4 text-center text-sm font-medium hover:border-primary-500"
                >
                  <FileText className="h-8 w-8 text-primary-600" />
                  <span className="line-clamp-2">{item.filename || item.title}</span>
                  <span className="inline-flex items-center gap-1 text-xs text-primary-600">
                    <Download className="h-3.5 w-3.5" />Download
                  </span>
                </a>
              )}
              <div>
                <h3 className="font-medium text-text-primary">{item.title}</h3>
                {item.description && <p className="mt-1 line-clamp-2 text-xs text-text-secondary">{item.description}</p>}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function StoryBand({ id, image, fallback, alt, className = '', children }: {
  id?: string;
  image: string;
  fallback: string;
  alt: string;
  className?: string;
  children: ReactNode;
}) {
  const [imageSource, setImageSource] = useState(image);

  return (
    <section id={id} aria-label={alt} className={`photo-story-band relative w-full min-w-0 overflow-hidden ${className}`}>
      <img
        src={imageSource}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover object-[50%_25%]"
        onError={event => {
          if (event.currentTarget.src.endsWith(fallback)) return;
          setImageSource(fallback);
        }}
      />
      <div className="photo-story-scrim absolute inset-0" aria-hidden="true" />
      <div className="relative z-10">{children}</div>
    </section>
  );
}

function HeroShowcase({ t, onSignIn }: {
  t: (key: string) => string;
  onSignIn: () => void;
}) {
  const [activeSlide, setActiveSlide] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const currentSlide = heroSlides[activeSlide];
  const changeSlide = (offset: number) => {
    setActiveSlide(index => (index + offset + heroSlides.length) % heroSlides.length);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || target.closest('input, textarea, select'))) return;
      if (event.key === 'ArrowLeft') changeSlide(-1);
      if (event.key === 'ArrowRight') changeSlide(1);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <section id="department" aria-label="Department highlights" className="relative mb-12 grid min-h-[calc(100vh-4rem)] w-full min-w-0 overflow-hidden home-hero lg:grid-cols-[40%_60%]">
      <div className="home-hero-panel relative z-10 flex min-w-0 flex-col justify-center px-6 py-10 sm:px-10 lg:px-12 xl:px-16">
        <div className="mb-5 inline-flex w-fit items-center gap-3 rounded-full border border-border bg-surface-sunken px-4 py-2">
          <img src="/media/logo.png" alt="" className="h-9 w-9 rounded-full object-contain" />
          <span className="text-xs font-semibold tracking-[0.04em] text-text-secondary">Tourism &amp; Hotel Management Department</span>
        </div>
        <p className="home-hero-eyebrow mb-3">College of Social Sciences and Humanities</p>
        <h1 className="editorial-title text-4xl leading-tight sm:text-5xl">{t('home.heroTitle')}</h1>
        <p className="mt-4 max-w-xl text-lg italic text-text-secondary">
          {t('home.heroDescription')}
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <a href="#program" className="btn btn-primary"><BookOpen className="h-4 w-4" />{t('home.exploreDepartment')}</a>
          <button type="button" onClick={onSignIn} className="btn btn-secondary"><GraduationCap className="h-4 w-4" />{t('auth.signIn')}</button>
        </div>
      </div>
      <div
        className="relative min-h-[24rem] overflow-hidden sm:min-h-[30rem] lg:min-h-[40rem] [touch-action:pan-y]"
        onTouchStart={event => {
          touchStartX.current = event.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={event => {
          const startX = touchStartX.current;
          touchStartX.current = null;
          const endX = event.changedTouches[0]?.clientX;
          if (startX === null || endX === undefined || Math.abs(endX - startX) < 50) return;
          changeSlide(endX > startX ? -1 : 1);
        }}
      >
        {heroSlides.map((slide, index) => (
          <img
            key={slide.path}
            src={slide.path}
            alt={index === activeSlide ? slide.title : ''}
            aria-hidden={index !== activeSlide}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 motion-reduce:transition-none ${slide.framing === 'top' ? 'object-top' : 'object-[50%_25%]'} ${index === activeSlide ? 'opacity-100' : 'opacity-0'}`}
            onError={event => {
              if (!event.currentTarget.src.endsWith(slide.fallback)) {
                event.currentTarget.src = slide.fallback;
              }
            }}
          />
        ))}
        <div className="home-hero-media-scrim absolute inset-0" />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-white sm:p-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/75">{t('home.campusHighlights')}</p>
            <p className="mt-1 text-lg font-semibold">{currentSlide.title}</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={() => changeSlide(-1)} className="rounded-full bg-black/50 p-2 text-white transition hover:bg-black/75" aria-label="Previous slide">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => changeSlide(1)} className="rounded-full bg-black/50 p-2 text-white transition hover:bg-black/75" aria-label="Next slide">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div className="absolute bottom-7 left-5 flex gap-1.5 sm:left-7">
          {heroSlides.map((slide, index) => (
            <button
              key={slide.path}
              type="button"
              onClick={() => setActiveSlide(index)}
              aria-label={`Show slide ${index + 1}: ${slide.title}`}
              aria-pressed={index === activeSlide}
              className={`h-1 rounded-full transition-all ${index === activeSlide ? 'w-8 bg-white' : 'w-4 bg-white/60 hover:bg-white'}`}
            />
          ))}
        </div>
      </div>
      <div className="home-hero-edge-feather pointer-events-none absolute inset-y-0 left-[calc(40%-1px)] z-20 hidden w-20 lg:block" aria-hidden="true" />
    </section>
  );
}

export default App;
