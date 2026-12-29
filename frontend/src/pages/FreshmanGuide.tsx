import { useEffect, useRef, useState } from 'react';
import {
  Award,
  Briefcase,
  Building2,
  Calendar,
  Check,
  Compass,
  Globe,
  GraduationCap,
  Landmark,
  Lightbulb,
  MapPin,
  Plane,
  Trees,
  Users,
} from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';

const careers = [
  {
    title: 'Hotel & Resort Operations Management',
    description: 'Lead guest services, rooms, food and beverage, and property-wide hotel operations.',
    icon: Building2,
  },
  {
    title: 'Tour Operation & Travel Agency Leadership',
    description: 'Design destination experiences and guide travel businesses with local expertise.',
    icon: Briefcase,
  },
  {
    title: 'Aviation, Airlines & Airport Hospitality',
    description: 'Bring service leadership and guest care to airlines, airports, and travel networks.',
    icon: Plane,
  },
  {
    title: 'Heritage, Museum & Destination Management',
    description: 'Care for cultural places and shape meaningful, community-centered visitor experiences.',
    icon: Landmark,
  },
  {
    title: 'MICE & International Event Management',
    description: 'Coordinate meetings, incentives, conferences, exhibitions, and major events.',
    icon: Calendar,
  },
  {
    title: 'Hospitality Entrepreneurship & Academia',
    description: 'Build a hospitality venture, mentor future professionals, or pursue advanced study.',
    icon: Lightbulb,
  },
  {
    title: 'Eco-Tourism, National Parks & Sustainable Lodges',
    description: 'Lead conservation-minded lodges and wildlife experiences across Ethiopia’s Rift Valley, Bale Mountains, and Simien highlands.',
    icon: Trees,
  },
  {
    title: 'Digital Tourism Marketing & Hospitality Tech',
    description: 'Shape how travelers discover Ethiopia through destination branding, revenue analytics, and modern booking platforms.',
    icon: Globe,
  },
  {
    title: 'Cultural Storytelling, Gastronomy & Guest Experience',
    description: 'Celebrate Ethiopian coffee heritage, regional cuisine, and warm hospitality to craft unforgettable journeys for global visitors.',
    icon: Compass,
  },
  {
    title: 'Hotel Front Office & Guest Relations Leadership',
    description: 'Oversee reservations, VIP concierge services, and seamless check-in experiences in international and boutique hotels.',
    icon: Users,
  },
  {
    title: 'Food & Beverage and Banquet Operations',
    description: 'Manage hotel restaurants, catering divisions, and culinary service teams with strong cost and quality control.',
    icon: Building2,
  },
  {
    title: 'Destination Branding & Tourism Policy Advisory',
    description: 'Work with regional tourism bureaus and ministries to promote Ethiopia’s destinations and guide sustainable growth.',
    icon: Landmark,
  },
  {
    title: 'Cruise, Resort & Wellness Retreat Management',
    description: 'Coordinate spa resorts, lakeside retreats, and leisure hospitality programs focused on rest and renewal.',
    icon: Compass,
  },
  {
    title: 'Corporate Travel & Diplomatic Protocol Services',
    description: 'Arrange executive travel, embassy hospitality, and international delegation logistics in Addis Ababa and beyond.',
    icon: Briefcase,
  },
  {
    title: 'Adventure, Trekking & Mountain Expedition Guiding',
    description: 'Lead safe, memorable highland treks and cultural expeditions in the Simien, Bale, and Chercher mountains.',
    icon: Trees,
  },
  {
    title: 'Hospitality Revenue & Yield Management',
    description: 'Use pricing analytics and seasonal forecasting to maximize hotel occupancy, room revenue, and profitability.',
    icon: Globe,
  },
  {
    title: 'Airport Lounge & In-Flight Service Management',
    description: 'Deliver world-class passenger care and premium lounge operations for major African and global airlines.',
    icon: Plane,
  },
  {
    title: 'Community-Based & Rural Tourism Development',
    description: 'Partner with local communities to build homestays, craft cooperatives, and equitable tourism livelihoods.',
    icon: Users,
  },
  {
    title: 'Festival, Sports & Cultural Event Coordination',
    description: 'Plan large-scale cultural festivals, university ceremonies, and regional sports hospitality programs.',
    icon: Calendar,
  },
  {
    title: 'Tourism Research, Consultancy & NGO Partnerships',
    description: 'Conduct feasibility studies, heritage impact assessments, and capacity-building projects for development partners.',
    icon: Award,
  },
  {
    title: 'Hospitality Training, Coaching & Vocational Leadership',
    description: 'Train the next generation of service professionals in hospitality institutes, hotels, and tourism colleges.',
    icon: Lightbulb,
  },
];

const freshmanFaqs = [
  {
    question: 'How do I get placed into Tourism & Hotel Management after Freshman Year?',
    answer: 'Placement follows the Year 1 Social Science Stream. The stated selection factors are 50% Freshman CGPA, 20% Grade 12 Entrance Exam, your department preference ranking, and affirmative-action quotas administered under University policy.',
  },
  {
    question: 'Can Natural Science Freshman students join this department?',
    answer: 'Admission is primarily through the Social Science Freshman Stream or a related diploma with at least two years of experience. A Natural Science student must request a formal transfer through the Registrar at the end of Year 1; approval depends on seat availability and University rules.',
  },
  {
    question: 'Is there a National Exit Exam for Tourism & Hotel Management?',
    answer: 'The Ministry of Education computerized exam is described as 100 questions in 180 minutes, with a 50% minimum pass mark. It covers Basics of Tourism & Hotel Management, Destination Development, Hotel & Tour Operations, and Hospitality Marketing & Communication.',
  },
  {
    question: 'Is the program purely theoretical, or do we get real hotel and field experience?',
    answer: 'The program combines classroom theory with field excursions, including Harar Jugol and Awash National Park, and a Year 3 industry internship with practical exposure to front office, food and beverage, housekeeping, and tour operations.',
  },
  {
    question: 'What foreign languages are taught, and how important are they?',
    answer: 'Foreign Language I and II are offered in French or Arabic alongside Communicative English. Strong language skills support opportunities with Ethiopian Airlines, international hotels, and diplomatic MICE venues.',
  },
  {
    question: 'What is the difference between a University BA Degree and a TVET Hospitality Diploma?',
    answer: 'TVET focuses on operational craft skills. The four-year University BA adds management, financial control, destination policy, marketing, research, and strategic leadership preparation.',
  },
  {
    question: 'What are the exact graduation requirements at Haramaya University?',
    answer: 'The stated requirements are 144 credit hours / 238 ECTS, a minimum 2.00 CGPA, zero F/Fx/NG/I grades, defense of the Senior Research Project, and a passing result on the National Exit Exam.',
  },
];

export default function FreshmanGuide() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="freshman-page w-full min-w-0">
      <section className="freshman-welcome border-b">
        <div className="container-custom grid items-center gap-10 py-12 md:py-16 lg:grid-cols-[minmax(0,1.5fr)_minmax(18rem,1fr)] lg:gap-14">
          <div className="min-w-0">
            <p className="freshman-eyebrow">FRESHMAN ORIENTATION &amp; ACADEMIC ROADMAP • HARAMAYA UNIVERSITY</p>
            <div className="freshman-title-mask mt-5">
              <h1 className="freshman-title">Your Journey to Shape Ethiopia’s Hospitality Future Starts Here.</h1>
            </div>
            <div className="mt-7 space-y-4">
              <ScrollReveal delay={150}>
                <p className="freshman-letter">
                  Welcome to Haramaya University and to a community ready to help you find your place in tourism and hotel management. Your first year is a beginning: a chance to build confidence, curiosity, and the habits that will carry you through a rewarding academic journey.
                </p>
              </ScrollReveal>
              <ScrollReveal delay={300}>
                <p className="freshman-letter">
                  Across four years, you will connect the story of Ethiopia’s destinations with the craft of thoughtful service. You will learn alongside classmates, faculty, and industry partners, and put your knowledge to work through practical learning and field placements.
                </p>
              </ScrollReveal>
              <ScrollReveal delay={450}>
                <p className="freshman-letter">
                  Ask questions, make use of the support around you, and stay open to every experience. The people and places you encounter here can help shape a more welcoming, sustainable future for the country and for you.
                </p>
              </ScrollReveal>
            </div>
            <p className="freshman-signature mt-6">— Faculty of Tourism &amp; Hotel Management, College of Social Sciences &amp; Humanities</p>
          </div>

          <aside className="freshman-facts-card min-w-0 p-6 sm:p-7" aria-label="Program quick facts">
            <div className="mb-5 flex items-center gap-3">
              <span className="freshman-facts-icon"><GraduationCap className="h-5 w-5" /></span>
              <div>
                <p className="freshman-facts-label">AT A GLANCE</p>
                <h2 className="font-serif text-xl font-semibold">Your academic roadmap</h2>
              </div>
            </div>
            <div className="divide-y divide-white/15">
              <FactRow value={<><CountUp value={4} /> Years</>} detail="Regular B.A. Degree (8 Semesters)" />
              <FactRow value={<><CountUp value={144} /> Credits / <CountUp value={238} /> ECTS</>} detail="Harmonized National Curriculum" />
              <FactRow value={<><CountUp value={2} decimals={2} /> Minimum CGPA</>} detail="Graduation Standard (Zero F/Fx/NG/I grades)" />
              <FactRow value={<><CountUp value={2} suffix="+" /> Field &amp; Industry Placements</>} detail="Practical Hotel &amp; Tour Internships" />
            </div>
            <div className="freshman-admission-badge mt-5">
              <p className="text-xs font-bold uppercase tracking-[0.12em]">Admission pathway</p>
              <p className="mt-2 text-sm leading-relaxed">
                Entry through the Haramaya University Social Science Freshman Stream (or an accredited related diploma with 2+ years of work experience).
              </p>
            </div>
          </aside>
        </div>
      </section>

      <section className="container-custom py-14 md:py-16" aria-labelledby="career-paths-title">
        <div className="mx-auto mb-8 max-w-3xl text-center">
          <p className="freshman-section-eyebrow">A degree with room to grow</p>
          <h2 id="career-paths-title" className="freshman-section-title mt-2">Where This Degree Takes You</h2>
          <p className="freshman-subtitle mt-3">
            Build a career across the places, services, and experiences that bring people together.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {careers.map((career, index) => {
            const Icon = career.icon;
            return (
              <ScrollReveal key={career.title} delay={index * 90} className="h-full">
                <article className="freshman-career-card h-full p-5 sm:p-6">
                  <span className="freshman-career-icon"><Icon className="h-5 w-5" /></span>
                  <h3 className="mt-4 font-serif text-xl font-semibold leading-snug">{career.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-text-secondary">{career.description}</p>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      <section className="container-custom py-14 md:py-16" aria-labelledby="living-lab-title">
        <div className="freshman-living-grid grid gap-5 lg:grid-cols-2">
          <article className="freshman-feature-card p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="freshman-feature-icon"><MapPin className="h-5 w-5" /></span>
              <p className="freshman-section-eyebrow">Eastern Ethiopia living laboratory</p>
            </div>
            <h2 id="living-lab-title" className="freshman-section-title mt-5 text-3xl">Why Study Tourism at Haramaya University?</h2>
            <p className="freshman-subtitle mt-4">
              Eastern Ethiopia is a classroom beyond campus: a place to study heritage, nature, hospitality, and the connections that make destinations meaningful.
            </p>
            <div className="freshman-location-grid mt-5 grid gap-3 sm:grid-cols-2">
              <p><strong>Harar Jugol</strong><span> UNESCO World Heritage Walled City, rich in living cultural heritage.</span></p>
              <p><strong>Babile Elephant Sanctuary</strong><span> A setting to learn about wildlife tourism and conservation.</span></p>
              <p><strong>Dire Dawa</strong><span> Historic railway heritage and a distinctive multicultural story.</span></p>
              <p><strong>Awash National Park</strong><span> Landscapes and wildlife that bring ecotourism into focus.</span></p>
            </div>
          </article>

          <article className="freshman-feature-card p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="freshman-feature-icon"><GraduationCap className="h-5 w-5" /></span>
              <p className="freshman-section-eyebrow">A steady path through four years</p>
            </div>
            <h2 className="freshman-section-title mt-5 text-3xl">4-Year Freshman Success Checklist</h2>
            <div className="mt-5 space-y-3">
              {[
                'Maintain a strong Year 1 Freshman GPA for competitive department placement.',
                'Build fluency in English and a second international language, such as French or Arabic.',
                'Complete hands-on hotel and tour internships during Year 3.',
                'Prepare early for the Ministry of Education National Exit Exam and its 50% pass threshold.',
              ].map((item, index) => (
                <ScrollReveal key={item} delay={index * 120}>
                  <div className="freshman-check-item">
                    <span className="freshman-check-icon"><Check className="h-4 w-4" /></span>
                    <p>{item}</p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </article>
        </div>
      </section>

      <section className="freshman-faq-section py-14 md:py-16" aria-labelledby="freshman-faq-title">
        <div className="container-custom">
          <header className="mx-auto mb-8 max-w-3xl text-center">
            <p className="freshman-section-eyebrow">Student and family guide</p>
            <h2 id="freshman-faq-title" className="freshman-section-title mt-2">Frequently Asked Questions</h2>
            <p className="freshman-subtitle mt-3">
              Everything incoming students and parents need to know about studying Tourism &amp; Hotel Management in Ethiopia.
            </p>
          </header>
          <div className="freshman-faq-list mx-auto max-w-[860px]">
            {freshmanFaqs.map((faq, index) => {
              const isOpen = openFaq === index;
              const answerId = `freshman-faq-answer-${index + 1}`;
              return (
                <article className="freshman-faq-item" key={faq.question}>
                  <button
                    type="button"
                    className="freshman-faq-question"
                    aria-expanded={isOpen}
                    aria-controls={answerId}
                    onClick={() => setOpenFaq(current => current === index ? null : index)}
                  >
                    <span>{faq.question}</span>
                    <span className={`freshman-faq-toggle ${isOpen ? 'is-open' : ''}`} aria-hidden="true">+</span>
                  </button>
                  <div id={answerId} className={`freshman-faq-answer ${isOpen ? 'is-open' : ''}`} aria-hidden={!isOpen}>
                    <div className="freshman-faq-answer-inner">
                      <p>{faq.answer}</p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

function FactRow({ value, detail }: { value: ReactNode; detail: string }) {
  return (
    <div className="py-4 first:pt-0 last:pb-0">
      <p className="freshman-fact-value tabular-nums">{value}</p>
      <p className="freshman-fact-detail mt-1 text-sm">{detail}</p>
    </div>
  );
}

function CountUp({ value, decimals = 0, suffix = '' }: { value: number; decimals?: number; suffix?: string }) {
  const [displayValue, setDisplayValue] = useState(0);
  const ref = useRevealOnce(() => {
    const startedAt = performance.now();
    const duration = 900;
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - ((1 - progress) ** 3);
      setDisplayValue(value * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  });

  return (
    <span
      ref={ref}
      className="notranslate"
      translate="no"
      aria-label={`${value.toFixed(decimals)}${suffix}`}
    >
      {displayValue.toFixed(decimals)}{suffix}
    </span>
  );
}

function ScrollReveal({ children, className = '', delay = 0 }: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || !('IntersectionObserver' in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setVisible(true);
      observer.unobserve(element);
    }, { threshold: 0.12 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`freshman-reveal ${visible ? 'is-visible' : ''} ${className}`}
      style={{ '--reveal-delay': `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}

function useRevealOnce(onReveal: () => (() => void) | void) {
  const ref = useRef<HTMLSpanElement>(null);
  const callbackRef = useRef(onReveal);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const begin = () => {
      const cleanup = callbackRef.current();
      if (typeof cleanup === 'function') cleanupRef.current = cleanup;
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      begin();
    }, { threshold: 0.2 });
    observer.observe(element);
    return () => {
      observer.disconnect();
      cleanupRef.current?.();
    };
  }, []);

  const cleanupRef = useRef<(() => void) | undefined>(undefined);
  return ref;
}

