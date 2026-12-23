import {useEffect, useState} from 'react';
import {
  ArrowRight,
  BarChart3,
  Check,
  CreditCard,
  History,
  Layers,
  Menu,
  Minus,
  Moon,
  PieChart,
  Plus,
  Receipt,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import {DashboardPreview} from '../components/landing/DashboardPreview';
import {FinancialOverviewShowcase} from '../components/landing/FinancialOverviewShowcase';
import {PocketwiseLogo} from '../components/PocketwiseLogo';
import {Reveal} from '../components/Reveal';
import type {ThemeMode} from '../types/finance';

interface LandingViewProps {
  theme: ThemeMode;
  isAuthenticated?: boolean;
  onToggleTheme: () => void;
  onLogin: () => void;
  onSignUp: () => void;
  onGoToDashboard?: () => void;
}

const NAV_LINKS = [
  {href: '#home', label: 'Home'},
  {href: '#features', label: 'Features'},
  {href: '#how-it-works', label: 'How It Works'},
  {href: '#faqs', label: 'FAQs'},
];

const BENEFITS = [
  {
    title: 'Track Income',
    description: 'Keep all your income sources organized.',
    icon: Wallet,
  },
  {
    title: 'Monitor Expenses',
    description: 'Understand where your money goes.',
    icon: Receipt,
  },
  {
    title: 'Manage Budgets',
    description: 'Set spending limits and monitor progress.',
    icon: Target,
  },
  {
    title: 'View Insights',
    description: 'Understand your financial habits.',
    icon: BarChart3,
  },
];

const FEATURES = [
  {
    title: 'Income Tracking',
    description: 'Record and organize income from different sources.',
    icon: TrendingUp,
  },
  {
    title: 'Expense Management',
    description: 'Track daily expenses and understand your spending patterns.',
    icon: CreditCard,
  },
  {
    title: 'Budget Planning',
    description: 'Set spending limits for different categories and monitor your progress.',
    icon: Target,
  },
  {
    title: 'Transaction History',
    description: 'View, organize, and manage your financial transactions in one place.',
    icon: History,
  },
  {
    title: 'Financial Analytics',
    description: 'Visualize your spending habits through clear charts and insights.',
    icon: BarChart3,
  },
  {
    title: 'Private Account Sync',
    description: 'Sign in securely to keep your financial records saved to your personal account.',
    icon: ShieldCheck,
  },
];

const STEPS = [
  {
    number: '01',
    title: 'Create your account',
    description: 'Sign up with Google or email to unlock your private Pocketwise workspace.',
    icon: Plus,
  },
  {
    number: '02',
    title: 'Organize your spending',
    description: 'Categorize transactions and set budgets for different spending areas.',
    icon: Layers,
  },
  {
    number: '03',
    title: 'Review your finances',
    description: 'Monitor your balance, spending patterns, and budget progress.',
    icon: PieChart,
  },
];

const FAQS = [
  {
    question: 'What is Pocketwise?',
    answer:
      'Pocketwise is a personal finance application that helps you track income, manage expenses, create budgets, and understand your spending habits.',
  },
  {
    question: 'Do I need an account to use Pocketwise?',
    answer:
      'Yes. Sign up or log in to keep your income, expenses, and budgets stored privately in your own dashboard.',
  },
  {
    question: 'Where is my financial data stored?',
    answer:
      'Your financial records are stored securely in your private cloud account, accessible only when you are signed in.',
  },
  {
    question: 'Can I use Pocketwise on my phone?',
    answer: 'Yes. Pocketwise is designed to work across desktop, tablet, and mobile devices.',
  },
  {
    question: 'Can I delete or manage transactions?',
    answer:
      'Yes. You can manage your transactions from the dashboard and remove records when necessary.',
  },
  {
    question: 'Will my data be available on another device?',
    answer:
      'Yes. Simply log in with the same account on any device to access your saved transactions and budgets.',
  },
];

export function LandingView({
  theme,
  isAuthenticated = false,
  onToggleTheme,
  onLogin,
  onSignUp,
  onGoToDashboard,
}: LandingViewProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    if (!mobileMenuOpen) {
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobileMenuOpen]);

  const scrollToSection = (href: string) => {
    setMobileMenuOpen(false);
    const id = href.replace('#', '');
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  };

  return (
    <div
      className="min-h-dvh flex flex-col w-full overflow-x-clip"
      style={{backgroundColor: 'var(--pw-bg)', color: 'var(--pw-text)'}}
    >
      {/* 1. Sticky Navigation */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md transition-colors"
        style={{
          backgroundColor:
            theme === 'dark' ? 'rgba(10, 12, 19, 0.82)' : 'rgba(255, 255, 255, 0.86)',
          borderColor: 'var(--pw-border)',
        }}
      >
        <div className="max-w-[1280px] mx-auto h-[72px] px-5 md:px-8 lg:px-16 flex items-center justify-between gap-6">
          {/* Left: Logo */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('#home');
            }}
            aria-label="Pocketwise Home"
            className="shrink-0"
          >
            <PocketwiseLogo size={34} />
          </a>

          {/* Centre: Desktop Links */}
          <nav
            aria-label="Landing page navigation"
            className="hidden md:flex items-center gap-7"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(link.href);
                }}
                className="text-[14.5px] font-medium whitespace-nowrap transition-colors hover:text-[#8B5CF6]"
                style={{color: 'var(--pw-text-secondary)'}}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Right: Theme Toggle + CTA + Mobile Hamburger */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              className="w-10 h-10 rounded-[10px] border flex items-center justify-center transition-colors cursor-pointer shrink-0"
              style={{
                backgroundColor: 'var(--pw-surface)',
                borderColor: 'var(--pw-border)',
                color: 'var(--pw-text-secondary)',
              }}
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            {isAuthenticated && onGoToDashboard ? (
              <button
                type="button"
                onClick={onGoToDashboard}
                className="hidden sm:inline-flex pw-btn-primary h-10 px-4 items-center gap-1.5 text-[14px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Go to Dashboard</span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onLogin}
                  className="hidden sm:inline-flex pw-btn-secondary h-10 px-4 items-center justify-center text-[14px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={onSignUp}
                  className="hidden sm:inline-flex pw-btn-primary h-10 px-4 items-center gap-1.5 text-[14px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Sign Up</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden w-10 h-10 rounded-[10px] border flex items-center justify-center transition-colors cursor-pointer shrink-0"
              style={{
                backgroundColor: 'var(--pw-surface)',
                borderColor: 'var(--pw-border)',
                color: 'var(--pw-text)',
              }}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Panel */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden pw-animate-fade border-t px-5 py-4 flex flex-col gap-1"
            style={{
              backgroundColor: 'var(--pw-surface)',
              borderColor: 'var(--pw-border)',
            }}
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(link.href);
                }}
                className="px-3 py-2.5 rounded-lg text-[15px] font-medium transition-colors"
                style={{color: 'var(--pw-text)'}}
              >
                {link.label}
              </a>
            ))}
            {isAuthenticated && onGoToDashboard ? (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onGoToDashboard();
                }}
                className="mt-2 pw-btn-primary h-11 w-full inline-flex items-center justify-center gap-2 text-[15px] font-semibold cursor-pointer"
              >
                <span>Go to Dashboard</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            ) : (
              <div className="mt-2 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onLogin();
                  }}
                  className="pw-btn-secondary h-11 flex-1 inline-flex items-center justify-center text-[15px] font-semibold cursor-pointer"
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onSignUp();
                  }}
                  className="pw-btn-primary h-11 flex-1 inline-flex items-center justify-center gap-1.5 text-[15px] font-semibold cursor-pointer"
                >
                  <span>Sign Up</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
            )}
          </nav>
        )}
      </header>

      <main className="flex-1">
        {/* 2. Hero Section + 3. Dashboard Preview */}
        <section
          id="home"
          className="pw-landing-hero-glow relative pt-14 pb-16 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28 scroll-mt-20"
        >
          <div className="max-w-[1280px] mx-auto px-5 md:px-8 lg:px-16 flex flex-col items-center gap-12 sm:gap-14 lg:gap-16">
            {/* Centered Top Copy */}
            <div className="max-w-[760px] mx-auto flex flex-col items-center text-center pw-rise">
              <div
                className="inline-flex items-center gap-2 text-[12.5px] font-semibold tracking-[0.08em] uppercase mb-5"
                style={{color: 'var(--pw-primary)'}}
              >
                <Sparkles size={15} aria-hidden="true" />
                <span>Smart Personal Finance</span>
              </div>

              <h1
                className="font-extrabold tracking-[-0.035em] leading-[1.06]"
                style={{
                  fontSize: 'clamp(2.5rem, 5.4vw, 4.5rem)',
                  color: 'var(--pw-text)',
                  textWrap: 'balance',
                }}
              >
                Take control of{' '}
                <span
                  className="bg-clip-text text-transparent"
                  style={{
                    backgroundImage:
                      theme === 'dark'
                        ? 'linear-gradient(95deg, #A78BFA 0%, #C4B5FD 50%, #8B5CF6 100%)'
                        : 'linear-gradient(95deg, #7C3AED 0%, #8B5CF6 55%, #A78BFA 100%)',
                  }}
                >
                  your money.
                </span>
              </h1>

              <p
                className="mt-5 text-[16.5px] sm:text-[18px] leading-[1.65] max-w-[600px]"
                style={{color: 'var(--pw-text-secondary)'}}
              >
                Track your income, manage expenses, and stay on top of your budget. Pocketwise
                brings your finances together in one simple, intuitive dashboard.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={isAuthenticated && onGoToDashboard ? onGoToDashboard : onSignUp}
                  className="pw-btn-primary h-12 px-6 inline-flex items-center justify-center gap-2 text-[15.5px] font-semibold cursor-pointer flex-1 sm:flex-initial whitespace-nowrap"
                >
                  <span>Get Started</span>
                  <ArrowRight size={17} className="pw-btn-arrow" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('#features')}
                  className="pw-btn-secondary h-12 px-6 inline-flex items-center justify-center text-[15.5px] font-semibold cursor-pointer flex-1 sm:flex-initial whitespace-nowrap"
                >
                  Explore Features
                </button>
              </div>

              <div
                className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[13.5px] font-medium"
                style={{color: 'var(--pw-text-muted)'}}
              >
                {['Easy to use', 'Private by design', 'No complicated setup'].map((item) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    <Check
                      size={15}
                      strokeWidth={2.5}
                      style={{color: 'var(--pw-primary)'}}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Wide Centered Dashboard Preview at the Bottom */}
            <div className="w-full pw-rise-delay-1">
              <DashboardPreview />
            </div>
          </div>
        </section>

        {/* 4. Key Benefits Strip */}
        <section
          aria-label="Key benefits"
          className="pw-landing-band-subtle border-y py-12 sm:py-14"
          style={{borderColor: 'var(--pw-border)'}}
        >
          <div className="max-w-[1280px] mx-auto px-5 md:px-8 lg:px-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {BENEFITS.map((benefit, idx) => {
              const Icon = benefit.icon;
              return (
                <Reveal key={benefit.title} delay={idx * 70} className="flex items-start gap-3.5">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: 'var(--pw-primary-soft)',
                      color: 'var(--pw-primary)',
                    }}
                  >
                    <Icon size={19} aria-hidden="true" />
                  </div>
                  <div>
                    <h2
                      className="text-[16px] font-semibold leading-snug"
                      style={{color: 'var(--pw-text)'}}
                    >
                      {benefit.title}
                    </h2>
                    <p
                      className="mt-1 text-[14px] leading-relaxed"
                      style={{color: 'var(--pw-text-secondary)'}}
                    >
                      {benefit.description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* 5. Features Section */}
        <section id="features" className="py-20 sm:py-24 lg:py-28 scroll-mt-16">
          <div className="max-w-[1280px] mx-auto px-5 md:px-8 lg:px-16">
            <Reveal className="max-w-[640px] mx-auto text-center mb-12 sm:mb-16">
              <p
                className="text-[12.5px] font-semibold tracking-[0.09em] uppercase mb-3"
                style={{color: 'var(--pw-primary)'}}
              >
                Features
              </p>
              <h2
                className="font-bold tracking-[-0.03em] leading-[1.12]"
                style={{
                  fontSize: 'clamp(1.95rem, 3.5vw, 2.85rem)',
                  color: 'var(--pw-text)',
                  textWrap: 'balance',
                }}
              >
                Everything you need to manage your money.
              </h2>
              <p
                className="mt-4 text-[16px] sm:text-[17.5px] leading-relaxed"
                style={{color: 'var(--pw-text-secondary)'}}
              >
                Simple tools to help you track, organize, and understand your finances.
              </p>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
              {FEATURES.map((feature, idx) => {
                const Icon = feature.icon;
                return (
                  <Reveal key={feature.title} delay={(idx % 3) * 80} className="h-full">
                    <article
                      className="group h-full p-6 sm:p-7 rounded-[20px] border transition-all duration-200 hover:-translate-y-[3px] flex flex-col"
                      style={{
                        backgroundColor: 'var(--pw-surface)',
                        borderColor: 'var(--pw-border)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = 'var(--pw-balance-border)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = 'var(--pw-border)';
                      }}
                    >
                      <div
                        className="pw-card-icon w-11 h-11 rounded-xl flex items-center justify-center mb-5"
                        style={{
                          backgroundColor: 'var(--pw-primary-soft)',
                          color: 'var(--pw-primary)',
                        }}
                      >
                        <Icon size={21} aria-hidden="true" />
                      </div>
                      <h3
                        className="text-[19px] font-semibold tracking-[-0.015em]"
                        style={{color: 'var(--pw-text)'}}
                      >
                        {feature.title}
                      </h3>
                      <p
                        className="mt-2.5 text-[15px] leading-relaxed"
                        style={{color: 'var(--pw-text-secondary)'}}
                      >
                        {feature.description}
                      </p>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. How It Works */}
        <section
          id="how-it-works"
          className="pw-landing-band-subtle border-y py-20 sm:py-24 lg:py-28 scroll-mt-16"
          style={{borderColor: 'var(--pw-border)'}}
        >
          <div className="max-w-[1280px] mx-auto px-5 md:px-8 lg:px-16">
            <Reveal className="max-w-[600px] mx-auto text-center mb-14 sm:mb-16">
              <p
                className="text-[12.5px] font-semibold tracking-[0.09em] uppercase mb-3"
                style={{color: 'var(--pw-primary)'}}
              >
                How It Works
              </p>
              <h2
                className="font-bold tracking-[-0.03em] leading-[1.12]"
                style={{
                  fontSize: 'clamp(1.95rem, 3.5vw, 2.85rem)',
                  color: 'var(--pw-text)',
                  textWrap: 'balance',
                }}
              >
                Getting started is simple.
              </h2>
              <p
                className="mt-4 text-[16px] sm:text-[17.5px] leading-relaxed"
                style={{color: 'var(--pw-text-secondary)'}}
              >
                Three easy steps to start understanding your finances.
              </p>
            </Reveal>

            <div className="relative grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
              {/* Subtle connecting line on desktop */}
              <div
                aria-hidden="true"
                className="hidden md:block absolute top-[46px] left-[16%] right-[16%] h-px"
                style={{backgroundColor: 'var(--pw-border)'}}
              />

              {STEPS.map((step, idx) => {
                const Icon = step.icon;
                return (
                  <Reveal
                    key={step.number}
                    delay={idx * 110}
                    className="relative flex flex-col items-start md:items-center md:text-center"
                  >
                    <div
                      className="relative z-10 w-14 h-14 rounded-2xl border flex items-center justify-center mb-5 transition-transform duration-200 hover:scale-105"
                      style={{
                        backgroundColor: 'var(--pw-surface)',
                        borderColor: 'var(--pw-balance-border)',
                        color: 'var(--pw-primary)',
                        boxShadow: '0 6px 20px -10px rgba(139, 92, 246, 0.25)',
                      }}
                    >
                      <Icon size={22} strokeWidth={2.2} aria-hidden="true" />
                    </div>
                    <span
                      className="pw-tabular text-[13px] font-bold tracking-[0.06em] mb-1.5"
                      style={{color: 'var(--pw-primary)'}}
                    >
                      Step {step.number}
                    </span>
                    <h3
                      className="text-[20px] font-semibold tracking-[-0.015em]"
                      style={{color: 'var(--pw-text)'}}
                    >
                      {step.title}
                    </h3>
                    <p
                      className="mt-2.5 text-[15px] leading-relaxed max-w-[300px]"
                      style={{color: 'var(--pw-text-secondary)'}}
                    >
                      {step.description}
                    </p>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7. Financial Overview Showcase */}
        <section className="pw-landing-band-violet py-20 sm:py-24 lg:py-28">
          <div className="max-w-[1280px] mx-auto px-5 md:px-8 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 items-center">
            <Reveal className="lg:col-span-5 flex flex-col items-start">
              <p
                className="text-[12.5px] font-semibold tracking-[0.09em] uppercase mb-3"
                style={{color: 'var(--pw-primary)'}}
              >
                Your Financial Overview
              </p>
              <h2
                className="font-bold tracking-[-0.03em] leading-[1.12]"
                style={{
                  fontSize: 'clamp(1.95rem, 3.4vw, 2.75rem)',
                  color: 'var(--pw-text)',
                  textWrap: 'balance',
                }}
              >
                See the bigger picture.
              </h2>
              <p
                className="mt-4 text-[16px] sm:text-[17px] leading-relaxed"
                style={{color: 'var(--pw-text-secondary)'}}
              >
                From your current balance to your spending patterns, get a clear overview of your
                finances without the clutter.
              </p>

              <ul className="mt-7 flex flex-col gap-3.5">
                {[
                  'Monitor your financial balance.',
                  'Understand your spending categories.',
                  'Track your budget progress.',
                ].map((point) => (
                  <li
                    key={point}
                    className="flex items-center gap-3 text-[15.5px] font-medium"
                    style={{color: 'var(--pw-text)'}}
                  >
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: 'var(--pw-primary)',
                        color: '#ffffff',
                      }}
                    >
                      <Check size={14} strokeWidth={2.5} aria-hidden="true" />
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                {isAuthenticated && onGoToDashboard ? (
                  <button
                    type="button"
                    onClick={onGoToDashboard}
                    className="pw-btn-primary h-11 px-6 inline-flex items-center gap-2 text-[15px] font-semibold cursor-pointer"
                  >
                    <span>Go to Dashboard</span>
                    <ArrowRight size={16} className="pw-btn-arrow" aria-hidden="true" />
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={onSignUp}
                      className="pw-btn-primary h-11 px-6 inline-flex items-center gap-2 text-[15px] font-semibold cursor-pointer"
                    >
                      <span>Sign Up</span>
                      <ArrowRight size={16} className="pw-btn-arrow" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={onLogin}
                      className="pw-btn-secondary h-11 px-5 inline-flex items-center justify-center text-[15px] font-semibold cursor-pointer"
                    >
                      Log In
                    </button>
                  </>
                )}
              </div>
            </Reveal>

            <Reveal delay={120} className="lg:col-span-7">
              <FinancialOverviewShowcase />
            </Reveal>
          </div>
        </section>

        {/* 8. FAQ Accordion */}
        <section id="faqs" className="py-20 sm:py-24 lg:py-28 scroll-mt-16">
          <div className="max-w-[780px] mx-auto px-5 md:px-8">
            <Reveal className="text-center mb-12">
              <p
                className="text-[12.5px] font-semibold tracking-[0.09em] uppercase mb-3"
                style={{color: 'var(--pw-primary)'}}
              >
                FAQ
              </p>
              <h2
                className="font-bold tracking-[-0.03em] leading-[1.12]"
                style={{
                  fontSize: 'clamp(1.95rem, 3.5vw, 2.75rem)',
                  color: 'var(--pw-text)',
                  textWrap: 'balance',
                }}
              >
                Frequently asked questions.
              </h2>
            </Reveal>

            <div className="flex flex-col gap-3">
              {FAQS.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <Reveal key={item.question} delay={idx * 45}>
                    <div
                      className="rounded-[16px] border transition-colors overflow-hidden"
                      style={{
                        backgroundColor: 'var(--pw-surface)',
                        borderColor: isOpen ? 'var(--pw-balance-border)' : 'var(--pw-border)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        aria-controls={`faq-panel-${idx}`}
                        className="w-full px-5 sm:px-6 py-4.5 flex items-center justify-between gap-4 text-left cursor-pointer"
                      >
                        <span
                          className="text-[15.5px] sm:text-[16.5px] font-semibold"
                          style={{color: 'var(--pw-text)'}}
                        >
                          {item.question}
                        </span>
                        <span
                          className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-200"
                          style={{
                            backgroundColor: isOpen
                              ? 'var(--pw-primary-soft)'
                              : 'var(--pw-surface-secondary)',
                            color: isOpen ? 'var(--pw-primary)' : 'var(--pw-text-secondary)',
                            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                          }}
                          aria-hidden="true"
                        >
                          {isOpen ? <Minus size={16} /> : <Plus size={16} />}
                        </span>
                      </button>
                      <div
                        id={`faq-panel-${idx}`}
                        role="region"
                        aria-hidden={!isOpen}
                        data-open={isOpen}
                        className="pw-accordion-body"
                      >
                        <div className="pw-accordion-inner">
                          <div
                            className="px-5 sm:px-6 pb-5 pt-0.5 text-[15px] leading-relaxed"
                            style={{color: 'var(--pw-text-secondary)'}}
                          >
                            {item.answer}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* 9. Final CTA Banner */}
        <section className="pb-20 sm:pb-24 px-5 md:px-8 lg:px-16">
          <Reveal className="pw-final-cta relative max-w-[1280px] mx-auto rounded-[28px] overflow-hidden px-6 py-14 sm:px-12 sm:py-20 text-center">
            {/* Subtle abstract geometric line pattern */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.14]"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <pattern id="pwCtaGrid" width="48" height="48" patternUnits="userSpaceOnUse">
                  <path d="M 48 0 L 0 0 0 48" fill="none" stroke="white" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#pwCtaGrid)" />
            </svg>
            <div
              aria-hidden="true"
              className="pw-glow-drift pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full opacity-25 blur-3xl bg-white"
            />
            <div
              aria-hidden="true"
              className="pw-glow-drift pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full opacity-20 blur-3xl bg-violet-200"
            />

            <div className="relative z-10 max-w-[600px] mx-auto flex flex-col items-center">
              <h2
                className="font-bold tracking-[-0.03em] leading-[1.12] text-white"
                style={{
                  fontSize: 'clamp(1.9rem, 3.6vw, 2.75rem)',
                  textWrap: 'balance',
                }}
              >
                Ready to take control of your finances?
              </h2>
              <p className="mt-4 text-[16px] sm:text-[17.5px] leading-relaxed text-violet-100">
                Start tracking your income, expenses, and budgets with Pocketwise today.
              </p>
              <button
                type="button"
                onClick={isAuthenticated && onGoToDashboard ? onGoToDashboard : onSignUp}
                className="mt-8 h-12 px-7 rounded-[12px] bg-white text-[#6D28D9] hover:bg-violet-50 font-semibold text-[15.5px] inline-flex items-center gap-2 transition-all hover:-translate-y-[1px] cursor-pointer shadow-lg"
              >
                <span>Get Started</span>
                <ArrowRight size={17} className="pw-btn-arrow" aria-hidden="true" />
              </button>
            </div>
          </Reveal>
        </section>
      </main>

      {/* 10. Footer */}
      <footer
        className="border-t py-12"
        style={{
          backgroundColor: 'var(--pw-surface)',
          borderColor: 'var(--pw-border)',
        }}
      >
        <div className="max-w-[1280px] mx-auto px-5 md:px-8 lg:px-16">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8 pb-8 border-b" style={{borderColor: 'var(--pw-border)'}}>
            <div className="max-w-[340px]">
              <PocketwiseLogo size={30} />
              <p
                className="mt-3 text-[14px] leading-relaxed"
                style={{color: 'var(--pw-text-secondary)'}}
              >
                Pocketwise helps you track, manage, and understand your personal finances.
              </p>
            </div>

            <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-[14px] font-medium">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(link.href);
                  }}
                  className="transition-colors hover:text-[#8B5CF6]"
                  style={{color: 'var(--pw-text-secondary)'}}
                >
                  {link.label}
                </a>
              ))}
              {isAuthenticated && onGoToDashboard ? (
                <button
                  type="button"
                  onClick={onGoToDashboard}
                  className="transition-colors hover:text-[#8B5CF6] cursor-pointer"
                  style={{color: 'var(--pw-primary)'}}
                >
                  Dashboard
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={onLogin}
                    className="transition-colors hover:text-[#8B5CF6] cursor-pointer"
                    style={{color: 'var(--pw-text-secondary)'}}
                  >
                    Log In
                  </button>
                  <button
                    type="button"
                    onClick={onSignUp}
                    className="transition-colors hover:text-[#8B5CF6] cursor-pointer"
                    style={{color: 'var(--pw-primary)'}}
                  >
                    Sign Up
                  </button>
                </>
              )}
            </nav>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[13px]" style={{color: 'var(--pw-text-muted)'}}>
            <p>© {currentYear} Pocketwise. All rights reserved.</p>
            <p>Private synced account · Nigerian Naira (₦)</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
