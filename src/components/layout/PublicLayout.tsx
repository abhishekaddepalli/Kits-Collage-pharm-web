import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUp,
  Award,
  BookOpen,
  Building2,
  ChevronDown,
  Facebook,
  Globe,
  GraduationCap,
  Home,
  Images,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  Phone,
  Search,
  Send,
  ShieldCheck,
  UserCheck,
  X,
  Youtube,
} from 'lucide-react';
import { useCms } from '../../app/providers/CmsContext';
import { KitsChatbot } from '../chatbot/KitsChatbot';
import { KitsLogo } from '../common/KitsLogo';
import { SeoHead } from '../common/SeoHead';
import { ActionButtonRow, isExternalUrl, SmartLink } from '../common/SmartLink';

export const PublicLayout: React.FC = () => {
  const { state, loading, installed, backendError, refreshBootstrap } = useCms();
  const { header, navigation, footer, settings } = state;
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLang, setSelectedLang] = useState(header.defaultLanguage || 'English');
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [cookieDismissed, setCookieDismissed] = useState(() => {
    try {
      return localStorage.getItem('kits_cookie_consent_v1') === '1';
    } catch {
      return false;
    }
  });

  const prefs = settings.preferences;
  const smoothScrollEnabled = prefs?.smoothScroll !== false;
  const backToTopEnabled = prefs?.showBackToTop !== false;

  useEffect(() => {
    document.documentElement.style.scrollBehavior = smoothScrollEnabled ? 'smooth' : 'auto';
    return () => {
      document.documentElement.style.scrollBehavior = '';
    };
  }, [smoothScrollEnabled]);

  useEffect(() => {
    if (!backToTopEnabled) {
      setShowScrollTop(false);
      return;
    }
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 360);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [backToTopEnabled]);

  const enabledNav = navigation.filter((n) => n.enabled).sort((a, b) => a.order - b.order);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FCFAFF] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-9 h-9 rounded-full border-4 border-[#E8DFF5] border-t-[#52128B] animate-spin mb-3" />
        <p className="text-xs font-semibold text-[#52128B] tracking-wide">Loading portal...</p>
      </div>
    );
  }

  if (!loading && !installed) {
    return (
      <div className="min-h-screen bg-[#FCFAFF] flex flex-col items-center justify-center p-6 text-center">
        <SeoHead noIndex />
        <div className="max-w-md bg-white border border-[var(--kits-border)] rounded-2xl p-8 shadow-sm space-y-4">
          <div className="flex justify-center">
            <KitsLogo logoUrl={header.logoUrl} title={header.collegeName} subtitle={header.collegeSubtitle} />
          </div>
          <h1 className="text-2xl font-bold text-[var(--kits-heading)]">Initial Setup Required</h1>
          <p className="text-sm text-[var(--kits-body)]">
            This KITS College of Pharmacy for Women installation is awaiting initial database and administrator configuration.
          </p>
          <Link
            to="/install"
            className="inline-flex items-center px-6 py-2.5 text-sm font-semibold text-white bg-[var(--kits-primary)] hover:bg-[var(--kits-secondary)] rounded-full"
          >
            Launch Installation Wizard
          </Link>
        </div>
      </div>
    );
  }

  if (backendError) {
    return (
      <div className="min-h-screen bg-[#FCFAFF] flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-md bg-white border border-red-200 rounded-2xl p-8 shadow-sm space-y-4">
          <h1 className="text-xl font-bold text-[#171238]">Service Temporarily Unavailable</h1>
          <p className="text-sm text-slate-600">{backendError}</p>
          <button
            type="button"
            onClick={() => void refreshBootstrap()}
            className="px-5 py-2 text-xs font-semibold text-white bg-[var(--kits-primary)] rounded-full cursor-pointer"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  // If Maintenance Mode is toggled ON in Admin Settings
  if (settings.maintenance.enabled) {
    const mAccent = settings.maintenance.accentStyle || 'purple';
    const wrapCls =
      mAccent === 'dark'
        ? 'bg-[#171238] text-white'
        : mAccent === 'gold'
          ? 'bg-gradient-to-br from-[#FFFDF7] to-[#FAF0D7]'
          : 'bg-[#FCFAFF]';
    const cardCls =
      mAccent === 'dark'
        ? 'bg-white/10 border-white/15 text-white backdrop-blur-md'
        : 'bg-white border-[var(--kits-border)] text-[var(--kits-heading)]';

    return (
      <div className={`min-h-screen flex flex-col items-center justify-center p-6 text-center ${wrapCls}`}>
        <SeoHead noIndex />
        <div className={`max-w-lg w-full border rounded-2xl p-8 shadow-sm ${cardCls}`}>
          <div className="flex justify-center mb-5">
            <KitsLogo
              logoUrl={header.logoUrl}
              title={header.collegeName}
              subtitle={header.collegeSubtitle}
            />
          </div>
          <p
            className={`text-xs font-semibold uppercase tracking-widest mb-2 ${
              mAccent === 'dark' ? 'text-[var(--kits-gold)]' : 'text-[var(--kits-accent)]'
            }`}
          >
            {settings.maintenance.mode === 'coming_soon' ? 'Portal Update' : 'Scheduled Maintenance'}
          </p>
          <h1 className="text-2xl font-bold mb-3">
            {settings.maintenance.title?.trim() || settings.general.collegeName}
          </h1>
          <p className={`text-sm leading-relaxed mb-5 ${mAccent === 'dark' ? 'text-purple-100' : 'text-[var(--kits-body)]'}`}>
            {settings.maintenance.message}
          </p>
          {settings.maintenance.expectedReturn && (
            <div className="inline-block px-3.5 py-1.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-900 mb-5">
              Expected Return: {settings.maintenance.expectedReturn}
            </div>
          )}
          {settings.maintenance.showContactInfo !== false && (
            <div className={`text-xs space-y-1 ${mAccent === 'dark' ? 'text-purple-200' : 'text-slate-600'}`}>
              <p>Phone: {settings.contact.primaryPhone}</p>
              <p>Email: {settings.contact.email}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  const searchResults = searchQuery.trim()
    ? [
        ...state.programs
          .filter((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
          .map((p) => ({ title: p.name, category: 'Program', path: '/academics/programs' })),
        ...state.departments
          .filter((d) => d.name.toLowerCase().includes(searchQuery.toLowerCase()))
          .map((d) => ({ title: d.name, category: 'Department', path: `/departments/${d.slug}` })),
        ...state.newsEvents
          .filter((n) => n.title.toLowerCase().includes(searchQuery.toLowerCase()))
          .map((n) => ({ title: n.title, category: 'News & Events', path: `/news/${n.slug}` })),
        ...state.campusLife
          .filter((c) => c.title.toLowerCase().includes(searchQuery.toLowerCase()))
          .map((c) => ({ title: c.title, category: 'Campus Life', path: `/campus-life/${c.slug}` })),
      ].slice(0, 8)
    : [];

  return (
    <div
      className="min-h-screen flex flex-col bg-[var(--kits-bg)] text-[var(--kits-body)] pb-16 md:pb-0"
      style={{ maxWidth: '100vw', overflowX: 'clip' }}
    >
      <SeoHead />
      {/* Top Information Bar */}
      {(() => {
        const notices =
          header.topNotices && header.topNotices.length > 0
            ? header.topNotices.filter((n) => n.enabled && n.text.trim())
            : header.announcementText
              ? [
                  {
                    id: 'fallback-ann',
                    badge: 'NOTICE',
                    text: header.announcementText,
                    link: header.announcementLink || '/admissions',
                    openInNewTab: header.announcementOpenInNewTab,
                    enabled: true,
                  },
                ]
              : [];

        const showTicker = header.showAnnouncement && notices.length > 0;
        const speedSec = header.tickerSpeed === 'fast' ? '14s' : header.tickerSpeed === 'slow' ? '36s' : '24s';
        const tickerPalette: Record<string, string> = {
          'velvet-gold': 'bg-gradient-to-r from-[#52128B] via-[#83157B] to-[#52128B] text-white',
          'crimson-amber': 'bg-gradient-to-r from-[#9F1239] via-[#D97706] to-[#B91C1C] text-white',
          'emerald-mint': 'bg-gradient-to-r from-[#065F46] via-[#0D9488] to-[#047857] text-white',
          'royal-sky': 'bg-gradient-to-r from-[#1E3A8A] via-[#4F46E5] to-[#1D4ED8] text-white',
          custom: '',
        };
        const tickerCls = tickerPalette[header.tickerTheme || 'velvet-gold'] ?? tickerPalette['velvet-gold'];
        const customTickerStyle: React.CSSProperties = {
          ...(header.tickerTheme === 'custom'
            ? {
                backgroundColor: header.tickerBg || '#52128B',
                color: header.tickerTextColor || '#FFFFFF',
              }
            : {}),
          '--kits-marquee-duration': speedSec,
        } as React.CSSProperties;

        const langOptions =
          header.languages && header.languages.length > 0 ? header.languages : ['English', 'Telugu'];

        const renderTickerTrack = () => (
          <div
            style={customTickerStyle}
            className={`relative overflow-hidden rounded-full px-3 py-1 shadow-2xs ${tickerCls} ${
              header.tickerPauseOnHover !== false ? 'kits-marquee-pause' : ''
            }`}
          >
            <div className="kits-marquee-track gap-8 text-[11px] font-semibold">
              {[...notices, ...notices].map((n, idx) => (
                <SmartLink
                  key={`${n.id}-${idx}`}
                  to={n.link || '/admissions'}
                  openInNewTab={n.openInNewTab}
                  className="inline-flex items-center gap-2 whitespace-nowrap hover:underline"
                >
                  {n.badge && (
                    <span className="px-2 py-0.5 rounded-full bg-[#F2C34E] text-[#171238] text-[9px] font-extrabold uppercase tracking-wider shrink-0">
                      {n.badge}
                    </span>
                  )}
                  <span>{n.text}</span>
                </SmartLink>
              ))}
            </div>
          </div>
        );

        return (
          <div className="bg-[var(--kits-surface)] border-b border-[var(--kits-border)] text-xs text-[var(--kits-heading)]">
            <div
              className="mx-auto px-4 sm:px-6 py-1.5 flex items-center justify-between gap-3"
              style={{ maxWidth: 'var(--kits-container-max)' }}
            >
              {header.showLocation !== false && (
                <div className="flex items-center gap-1.5 min-w-0 max-w-[260px] xl:max-w-[320px] shrink-0">
                  <MapPin className="w-3.5 h-3.5 text-[var(--kits-primary)] shrink-0" />
                  <span className="truncate text-[11px]">{header.locationShort}</span>
                </div>
              )}

              {showTicker && (
                <div className="hidden md:block flex-1 min-w-0 max-w-xl mx-auto">
                  {renderTickerTrack()}
                </div>
              )}

              <div className="hidden lg:flex items-center gap-3 shrink-0 ml-auto">
                {header.showExamPortal !== false && header.examPortalLabel && (
                  <SmartLink
                    to={header.examPortalUrl || '/academics/examination-cell'}
                    openInNewTab={header.examPortalOpenInNewTab}
                    className="hover:text-[var(--kits-primary)] font-medium whitespace-nowrap"
                  >
                    {header.examPortalLabel}
                  </SmartLink>
                )}
                {header.showStudentPortal !== false && header.studentPortalLabel && (
                  <SmartLink
                    to={header.studentPortalUrl || '/academics/syllabus'}
                    openInNewTab={header.studentPortalOpenInNewTab}
                    className="hover:text-[var(--kits-primary)] font-medium whitespace-nowrap"
                  >
                    {header.studentPortalLabel}
                  </SmartLink>
                )}
                {header.showStaffPortal && header.staffPortalLabel && (
                  <SmartLink
                    to={header.staffPortalUrl || '/faculty'}
                    openInNewTab={header.staffPortalOpenInNewTab}
                    className="hover:text-[var(--kits-primary)] font-medium whitespace-nowrap"
                  >
                    {header.staffPortalLabel}
                  </SmartLink>
                )}
                {(header.topBarLinks || [])
                  .filter((lnk) => lnk.label.trim() && lnk.url.trim())
                  .map((lnk) => (
                    <SmartLink
                      key={lnk.id}
                      to={lnk.url}
                      openInNewTab={lnk.openInNewTab}
                      className="hover:text-[var(--kits-primary)] font-medium whitespace-nowrap"
                    >
                      {lnk.label}
                    </SmartLink>
                  ))}
                {(header.extraButtons || [])
                  .filter((b) => b.placement === 'header_bar' && b.label.trim() && b.url.trim())
                  .map((b) => (
                    <SmartLink
                      key={b.id}
                      to={b.url}
                      openInNewTab={b.openInNewTab}
                      className="px-2.5 py-0.5 text-[11px] font-bold rounded-full bg-[var(--kits-primary)] text-white hover:opacity-90 whitespace-nowrap"
                    >
                      {b.label}
                    </SmartLink>
                  ))}
                {header.showLanguageSelector !== false && (
                  <label className="inline-flex items-center gap-1 cursor-pointer pl-1 border-l border-[var(--kits-border)]">
                    <Globe className="w-3.5 h-3.5 text-[var(--kits-primary)]" />
                    <select
                      aria-label="Language selector"
                      value={selectedLang}
                      onChange={(e) => setSelectedLang(e.target.value)}
                      className="bg-transparent text-xs font-medium focus:outline-none cursor-pointer"
                    >
                      {langOptions.map((lang) => (
                        <option key={lang} value={lang}>
                          {lang}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
            </div>

            {showTicker && (
              <div className="md:hidden px-3 pb-1.5">
                {renderTickerTrack()}
              </div>
            )}
          </div>
        );
      })()}

      {/* Main Header + Navigation Wrapper */}
      <div className={header.sticky ? 'sticky top-0 z-40 shadow-xs' : 'relative z-40'}>
        {/* Main Brand & Institutional Info Header */}
        <header
          style={{ backgroundColor: header.headerBg, color: header.headerTextColor }}
          className="border-b border-[var(--kits-border)]"
        >
          <div
            className="mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4"
            style={{ maxWidth: 'var(--kits-container-max)' }}
          >
            <Link to="/" className="shrink-0">
              <div className="sm:hidden">
                <KitsLogo
                  logoUrl={
                    settings.branding?.mobileLogo && settings.branding.mobileLogo !== 'svg-emblem'
                      ? settings.branding.mobileLogo
                      : header.logoUrl
                  }
                  title={header.collegeName}
                  subtitle={header.collegeSubtitle}
                  compact
                />
              </div>
              <div className="hidden sm:block">
                <KitsLogo
                  logoUrl={header.logoUrl}
                  title={header.collegeName}
                  subtitle={header.collegeSubtitle}
                />
              </div>
            </Link>

            {/* Institutional Recognition Markers */}
            <div className="hidden xl:flex items-center gap-5 text-xs">
              <div className="flex items-center gap-2 pl-4 border-l border-[var(--kits-border)]">
                <Award className="w-4 h-4 text-[var(--kits-primary)] shrink-0" />
                <div>
                  <div className="font-semibold text-[var(--kits-heading)] whitespace-nowrap">
                    {header.affiliationText}
                  </div>
                  <div className="text-[11px] text-slate-500">University Affiliation</div>
                </div>
              </div>
              <div className="flex items-center gap-2 pl-4 border-l border-[var(--kits-border)]">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                <div>
                  <div className="font-semibold text-[var(--kits-heading)] whitespace-nowrap">
                    {header.approvalText}
                  </div>
                  <div className="text-[11px] text-slate-500">Pharmacy Council of India</div>
                </div>
              </div>
            </div>

            {/* Contact & Apply CTA */}
            <div className="flex items-center gap-4 shrink-0">
              <a
                href={`tel:${header.phone.replace(/\s+/g, '')}`}
                className="hidden md:flex items-center gap-2.5 text-right hover:opacity-85 transition-opacity"
              >
                <span className="w-9 h-9 rounded-full bg-[var(--kits-surface)] text-[var(--kits-primary)] flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </span>
                <div className="text-left">
                  <div className="text-sm font-bold text-[var(--kits-heading)] tabular-nums whitespace-nowrap">
                    {header.phone}
                  </div>
                  <div className="text-[11px] text-slate-500 whitespace-nowrap">
                    {header.workingHours}
                  </div>
                </div>
              </a>

              <SmartLink
                to={header.applyButtonPath || '/admissions'}
                openInNewTab={header.applyButtonOpenInNewTab}
                style={{
                  backgroundColor: 'var(--kits-btn-bg)',
                  borderRadius: 'var(--kits-radius-btn)',
                }}
                className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                {header.applyButtonLabel}
              </SmartLink>

              {(header.extraButtons || [])
                .filter((b) => (!b.placement || b.placement === 'nav_right') && b.label.trim() && b.url.trim())
                .map((b) => (
                  <ActionButtonRow
                    key={b.id}
                    buttons={[b]}
                    compact
                    className="hidden xl:flex"
                  />
                ))}

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileMenuOpen}
                className="lg:hidden p-2 rounded-lg border border-[var(--kits-border)] text-[var(--kits-heading)] hover:bg-[var(--kits-surface)] cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </header>

        {/* Desktop Primary Navigation Bar */}
        <nav
          aria-label="Primary navigation"
          style={{ backgroundColor: header.navBg, color: header.navTextColor }}
          className="hidden lg:block"
        >
          <div
            className="mx-auto px-4 sm:px-6 flex items-center justify-between gap-2"
            style={{ maxWidth: 'var(--kits-container-max)' }}
          >
            <ul className="flex items-center gap-0.5 flex-nowrap">
              {enabledNav.map((item) => {
                const hasChildren = item.children && item.children.some((c) => c.enabled);
                const isActive =
                  item.path === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(item.path);

                return (
                  <li
                    key={item.id}
                    className="relative"
                    onMouseEnter={() => hasChildren && setOpenDropdownId(item.id)}
                    onMouseLeave={() => hasChildren && setOpenDropdownId(null)}
                  >
                    <div className="flex items-center">
                      {isExternalUrl(item.path) || item.openInNewTab ? (
                        <SmartLink
                          to={item.path}
                          openInNewTab={item.openInNewTab}
                          className="inline-flex items-center gap-1 px-2 xl:px-2.5 py-3 text-[12px] xl:text-[13px] font-medium whitespace-nowrap transition-colors border-b-2 border-transparent text-white/95 hover:text-[var(--kits-gold)]"
                        >
                          {item.label}
                          {hasChildren && <ChevronDown className="w-3 h-3 opacity-80" />}
                        </SmartLink>
                      ) : (
                        <NavLink
                          to={item.path}
                          className={`inline-flex items-center gap-1 px-2 xl:px-2.5 py-3 text-[12px] xl:text-[13px] font-medium whitespace-nowrap transition-colors border-b-2 ${
                            isActive
                              ? 'border-[var(--kits-gold)] text-[var(--kits-gold)]'
                              : 'border-transparent text-white/95 hover:text-[var(--kits-gold)]'
                          }`}
                        >
                          {item.label}
                          {hasChildren && <ChevronDown className="w-3 h-3 opacity-80" />}
                        </NavLink>
                      )}
                    </div>

                    {hasChildren && openDropdownId === item.id && (
                      <div className="absolute left-0 top-full w-60 bg-white text-[var(--kits-heading)] rounded-b-xl shadow-xl border border-[var(--kits-border)] py-2 z-50">
                        {item.children!
                          .filter((c) => c.enabled)
                          .sort((a, b) => a.order - b.order)
                          .map((child) => (
                            <SmartLink
                              key={child.id}
                              to={child.path}
                              openInNewTab={child.openInNewTab}
                              onClick={() => setOpenDropdownId(null)}
                              className="block px-4 py-2 text-xs font-medium hover:bg-[var(--kits-surface)] hover:text-[var(--kits-primary)] transition-colors"
                            >
                              {child.label}
                            </SmartLink>
                          ))}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search college website"
                className="p-2 text-white/90 hover:text-[var(--kits-gold)] transition-colors cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </div>
        </nav>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-b border-[var(--kits-border)] shadow-lg max-h-[75vh] overflow-y-auto">
            <div className="p-4 space-y-1">
              {enabledNav.map((item) => (
                <div key={item.id} className="border-b border-[var(--kits-border)]/50 pb-1">
                  <SmartLink
                    to={item.path}
                    openInNewTab={item.openInNewTab}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-2.5 px-2 text-sm font-semibold text-[var(--kits-heading)] hover:text-[var(--kits-primary)]"
                  >
                    {item.label}
                  </SmartLink>
                  {item.children && item.children.length > 0 && (
                    <div className="pl-4 pb-2 space-y-1">
                      {item.children
                        .filter((c) => c.enabled)
                        .map((child) => (
                          <SmartLink
                            key={child.id}
                            to={child.path}
                            openInNewTab={child.openInNewTab}
                            onClick={() => setMobileMenuOpen(false)}
                            className="block py-1.5 px-2 text-xs text-[var(--kits-body)] hover:text-[var(--kits-primary)]"
                          >
                            {child.label}
                          </SmartLink>
                        ))}
                    </div>
                  )}
                </div>
              ))}
              <div className="pt-3 flex flex-wrap gap-2">
                <SmartLink
                  to={header.applyButtonPath || '/admissions'}
                  openInNewTab={header.applyButtonOpenInNewTab}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2.5 px-4 text-xs font-semibold text-white bg-[var(--kits-primary)] rounded-full"
                >
                  {header.applyButtonLabel || 'Apply Now'}
                </SmartLink>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Global Search Modal */}
      {searchOpen && (
        <div
          role="dialog"
          aria-label="Search KITS Website"
          className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center pt-20 px-4"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-[var(--kits-border)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-[var(--kits-border)] flex items-center gap-3">
              <Search className="w-5 h-5 text-[var(--kits-primary)]" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search programs, departments, news, campus facilities..."
                className="flex-1 text-sm focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-3">
              {!searchQuery.trim() ? (
                <p className="text-xs text-slate-500 p-3">
                  Try searching for &ldquo;Pharmaceutics&rdquo;, &ldquo;B.Pharmacy&rdquo;, &ldquo;Library&rdquo;, or &ldquo;Admissions&rdquo;.
                </p>
              ) : searchResults.length === 0 ? (
                <p className="text-xs text-slate-500 p-3">No matching items found.</p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {searchResults.map((res, idx) => (
                    <li key={idx}>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          setSearchQuery('');
                          navigate(res.path);
                        }}
                        className="w-full text-left px-3 py-2.5 hover:bg-[var(--kits-surface)] rounded-lg flex items-center justify-between cursor-pointer"
                      >
                        <span className="text-sm font-medium text-[var(--kits-heading)]">{res.title}</span>
                        <span className="text-xs text-slate-500">{res.category}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Active Public Route View */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Multi-Column Institutional Footer */}
      <footer
        style={{ backgroundColor: footer.backgroundColor, color: footer.textColor }}
        className="pt-14 pb-8 border-t border-white/10"
      >
        <div
          className="mx-auto px-4 sm:px-6"
          style={{ maxWidth: 'var(--kits-container-max)' }}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-white/10">
            <div className="lg:col-span-4 space-y-4">
              <KitsLogo
                logoUrl={footer.logoUrl}
                title={header.collegeName}
                subtitle={header.collegeSubtitle}
                variant="light"
              />
              <p className="text-xs sm:text-sm text-purple-100/80 leading-relaxed max-w-sm">
                {footer.introText}
              </p>
              {footer.customBlockContent && (
                <div className="pt-2 text-xs text-purple-200/80">
                  <div className="font-semibold text-[var(--kits-gold)]">{footer.customBlockTitle}</div>
                  <div>{footer.customBlockContent}</div>
                </div>
              )}
              {footer.extraButtons && footer.extraButtons.length > 0 && (
                <ActionButtonRow buttons={footer.extraButtons} darkSurface compact className="pt-2" />
              )}
            </div>

            {footer.columns.map((col) => (
              <div key={col.id} className="lg:col-span-2 space-y-3">
                <h3 className="text-sm font-bold text-white font-sans">{col.title}</h3>
                <ul className="space-y-2">
                  {col.links.map((lnk) => (
                    <li key={lnk.id}>
                      <SmartLink
                        to={lnk.path}
                        openInNewTab={lnk.openInNewTab}
                        className="text-xs text-purple-100/80 hover:text-[var(--kits-gold)] transition-colors"
                      >
                        {lnk.label}
                      </SmartLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-sm font-bold text-white font-sans">Get in Touch</h3>
              <ul className="space-y-2.5 text-xs text-purple-100/85">
                <li className="flex items-start gap-2">
                  <Phone className="w-3.5 h-3.5 text-[var(--kits-gold)] shrink-0 mt-0.5" />
                  <a href={`tel:${footer.phone.replace(/\s+/g, '')}`} className="hover:text-white tabular-nums">
                    {footer.phone}
                  </a>
                </li>
                <li className="flex items-start gap-2">
                  <Mail className="w-3.5 h-3.5 text-[var(--kits-gold)] shrink-0 mt-0.5" />
                  <a href={`mailto:${footer.email}`} className="hover:text-white break-all">
                    {footer.email}
                  </a>
                </li>
                <li className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[var(--kits-gold)] shrink-0 mt-0.5" />
                  <span>{footer.address}</span>
                </li>
              </ul>

              <div className="pt-2 flex items-center gap-2">
                {footer.socialLinks.youtube && (
                  <a
                    href={footer.socialLinks.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-[var(--kits-accent)] flex items-center justify-center transition-colors"
                  >
                    <Youtube className="w-3.5 h-3.5" />
                  </a>
                )}
                {footer.socialLinks.instagram && (
                  <a
                    href={footer.socialLinks.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-[var(--kits-accent)] flex items-center justify-center transition-colors"
                  >
                    <Instagram className="w-3.5 h-3.5" />
                  </a>
                )}
                {footer.socialLinks.facebook && (
                  <a
                    href={footer.socialLinks.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-[var(--kits-accent)] flex items-center justify-center transition-colors"
                  >
                    <Facebook className="w-3.5 h-3.5" />
                  </a>
                )}
                {footer.socialLinks.linkedin && (
                  <a
                    href={footer.socialLinks.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-[var(--kits-accent)] flex items-center justify-center transition-colors"
                  >
                    <Linkedin className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-purple-200/80">
            <div className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-2.5 text-center sm:text-left">
              <p>{footer.copyrightText}</p>
              <span className="hidden sm:inline text-purple-400/60">•</span>
              <p className="flex items-center gap-1 text-purple-200/90 font-medium">
                <span>Designed &amp; Developed by</span>
                <a
                  href="https://infiniforge.cloud"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#F2C34E] hover:text-amber-300 underline decoration-[#F2C34E]/40 underline-offset-2 transition-colors"
                >
                  Infiniforge Technologies
                </a>
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
              <Link to="/terms" className="hover:text-white transition-colors">Terms &amp; Conditions</Link>
              <Link to="/sitemap" className="hover:text-white transition-colors">Sitemap</Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom App-Style Navigation Bar */}
      <nav
        aria-label="Mobile quick navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[var(--kits-secondary)] text-white border-t border-white/10 grid grid-cols-5 h-14"
      >
        <Link to="/" className="flex flex-col items-center justify-center gap-0.5 text-[10px]">
          <Home className="w-4 h-4" />
          <span>Home</span>
        </Link>
        <Link to="/academics/programs" className="flex flex-col items-center justify-center gap-0.5 text-[10px]">
          <BookOpen className="w-4 h-4" />
          <span>Courses</span>
        </Link>
        <Link to="/admissions" className="flex flex-col items-center justify-center gap-0.5 text-[10px] text-[var(--kits-gold)] font-semibold">
          <GraduationCap className="w-4 h-4" />
          <span>Apply</span>
        </Link>
        <Link to="/gallery" className="flex flex-col items-center justify-center gap-0.5 text-[10px]">
          <Images className="w-4 h-4" />
          <span>Gallery</span>
        </Link>
        <Link to="/contact" className="flex flex-col items-center justify-center gap-0.5 text-[10px]">
          <Building2 className="w-4 h-4" />
          <span>Contact</span>
        </Link>
      </nav>

      {/* Floating Back-to-Top Button */}
      {backToTopEnabled && showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: smoothScrollEnabled ? 'smooth' : 'auto' })}
          aria-label="Scroll back to top"
          title="Back to Top"
          className="fixed bottom-20 md:bottom-20 right-4 z-30 w-10 h-10 rounded-full bg-white text-[var(--kits-primary)] border border-[var(--kits-border)] shadow-lg hover:bg-[var(--kits-surface)] flex items-center justify-center transition-all cursor-pointer"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}

      {/* Cookie & Privacy Notice Banner */}
      {prefs?.cookieNoticeEnabled && !cookieDismissed && (
        <div className="fixed bottom-16 md:bottom-4 left-4 z-40 max-w-sm bg-white border border-[var(--kits-border)] rounded-2xl shadow-xl p-4 flex items-center justify-between gap-3 text-xs">
          <p className="text-slate-600 leading-relaxed">
            {prefs.cookieNoticeText ||
              'We use essential cookies to remember your preferences and improve portal performance.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setCookieDismissed(true);
              try {
                localStorage.setItem('kits_cookie_consent_v1', '1');
              } catch {
                // ignore storage failure
              }
            }}
            className="px-3.5 py-1.5 rounded-full font-bold text-white bg-[var(--kits-primary)] hover:opacity-95 shrink-0 cursor-pointer"
          >
            {prefs.cookieButtonLabel || 'Accept'}
          </button>
        </div>
      )}

      {/* Floating KITS AI Assistant */}
      <KitsChatbot />
    </div>
  );
};
