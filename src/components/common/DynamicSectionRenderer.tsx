import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, ChevronDown, ChevronUp, ExternalLink, FlaskConical, Mail, MapPin, Phone } from 'lucide-react';
import { useCms } from '../../app/providers/CmsContext';
import type { ActionButtonItem, PageSection } from '../../types/cms';
import { resolveFontFamilyStyle, resolveSurfaceTheme } from '../../utils/sectionStyleHelpers';
import { EnquiryFormCard } from './EnquiryFormCard';
import { ImageOverlayNameplate } from './PrincipalMessageCard';
import { SafeImage } from './SafeImage';
import { ActionButtonRow, getActionButtonClass, isExternalUrl, SmartLink } from './SmartLink';

export const DynamicSectionRenderer: React.FC<{ section: PageSection }> = ({ section }) => {
  const { state } = useCms();
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  if (section.hidden) return null;

  const surface = resolveSurfaceTheme(section.background, section.customBgColor);
  const isPurple = surface.isDark;
  const surfaceCls = surface.className;
  const sectionInlineStyle: React.CSSProperties = {
    ...surface.style,
    fontFamily: resolveFontFamilyStyle(section.fontFamily),
    color: section.customTextColor || undefined,
  };

  const subtitleCaseCls =
    section.subtitleCase === 'uppercase' ? 'uppercase tracking-widest' : 'tracking-normal';
  const accentStyle: React.CSSProperties = section.customAccentColor
    ? { color: section.customAccentColor }
    : {};
  const imageFitCls =
    section.imageFitMode === 'contain'
      ? 'object-contain bg-slate-50'
      : section.imageFitMode === 'cover_top'
        ? 'object-cover object-top'
        : 'object-cover object-center';

  const padCls =
    section.paddingY === 'lg' ? 'p-7 sm:p-10' : section.paddingY === 'sm' ? 'p-4 sm:p-5' : 'p-6 sm:p-8';

  const colCls =
    section.columns === 4
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
      : section.columns === 2
        ? 'grid-cols-1 md:grid-cols-2'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  const bodyColor = isPurple ? 'text-purple-100' : 'text-[var(--kits-body)]';

  const allButtons: ActionButtonItem[] = [
    ...(section.ctaLabel
      ? [
          {
            id: `${section.id}-primary-cta`,
            label: section.ctaLabel,
            url: section.ctaLink || '/admissions',
            openInNewTab: section.ctaOpenInNewTab,
            variant: section.ctaVariant || 'primary',
          } satisfies ActionButtonItem,
        ]
      : []),
    ...(section.buttons || []),
  ];

  const placement = section.buttonPlacement || 'bottom';
  const alignment = section.buttonAlignment || 'left';

  const renderCta = (slot: 'bottom' | 'after_header' | 'before_cards' = 'bottom') => {
    if (allButtons.length === 0) return null;
    if (placement !== slot && !(slot === 'bottom' && !['after_header', 'before_cards'].includes(placement))) {
      return null;
    }
    return (
      <div className="pt-2">
        <ActionButtonRow buttons={allButtons} alignment={alignment} darkSurface={isPurple} />
      </div>
    );
  };

  if (section.type === 'hero' || section.type === 'cta_banner') {
    const primaryExt = isExternalUrl(section.ctaLink || '') || Boolean(section.ctaOpenInNewTab);
    return (
      <section className={`border rounded-2xl overflow-hidden ${surfaceCls} ${padCls}`} style={sectionInlineStyle}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className={`${section.imageUrl ? 'lg:col-span-7' : 'lg:col-span-12'} space-y-3`}>
            {section.subtitle && (
              <p className={`text-xs font-semibold ${subtitleCaseCls} ${isPurple ? 'text-[var(--kits-gold)]' : 'text-[var(--kits-accent)]'}`} style={accentStyle}>
                {section.subtitle}
              </p>
            )}
            <h2 className="text-2xl sm:text-3xl font-bold leading-tight">{section.title}</h2>
            {placement === 'after_header' && renderCta('after_header')}
            {section.body && <p className={`text-sm leading-relaxed whitespace-pre-line ${bodyColor}`} style={section.customTextColor ? { color: section.customTextColor, opacity: 0.9 } : undefined}>{section.body}</p>}
            {placement === 'before_cards' && renderCta('before_cards')}
            {placement === 'bottom' && (
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                {section.ctaLabel && (
                  <SmartLink
                    to={section.ctaLink || '/admissions'}
                    openInNewTab={section.ctaOpenInNewTab}
                    className={`inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold rounded-full transition-colors ${getActionButtonClass(
                      section.ctaVariant || 'primary',
                      isPurple
                    )}`}
                  >
                    {section.ctaLabel}
                    {primaryExt ? <ExternalLink className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                  </SmartLink>
                )}
                <ActionButtonRow buttons={section.buttons} alignment={alignment} darkSurface={isPurple} />
              </div>
            )}
          </div>
          {section.imageUrl && (
            <div className="relative lg:col-span-5 h-56 sm:h-64 rounded-xl overflow-hidden border border-black/10">
              <SafeImage src={section.imageUrl} alt={section.imageAlt || section.title} className={`w-full h-full ${imageFitCls}`} />
              <ImageOverlayNameplate
                title={section.imageOverlayTitle}
                subtitle={section.imageOverlaySubtitle}
                position={section.imageOverlayPosition}
                styleVariant={section.imageOverlayStyle}
                customBgColor={section.imageOverlayBgColor}
                customTextColor={section.imageOverlayTextColor}
                fontFamily={section.fontFamily}
              />
            </div>
          )}
        </div>
      </section>
    );
  }

  if (section.type === 'image_text') {
    const imgRight = section.imagePosition === 'right';
    return (
      <section className={`border rounded-2xl ${surfaceCls} ${padCls}`} style={sectionInlineStyle}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {section.imageUrl && (
            <div className={`relative lg:col-span-5 h-64 sm:h-72 rounded-xl overflow-hidden border border-[var(--kits-border)] ${imgRight ? 'lg:order-2' : ''}`}>
              <SafeImage src={section.imageUrl} alt={section.imageAlt || section.title} className={`w-full h-full ${imageFitCls}`} />
              <ImageOverlayNameplate
                title={section.imageOverlayTitle}
                subtitle={section.imageOverlaySubtitle}
                position={section.imageOverlayPosition}
                styleVariant={section.imageOverlayStyle}
                customBgColor={section.imageOverlayBgColor}
                customTextColor={section.imageOverlayTextColor}
                fontFamily={section.fontFamily}
              />
            </div>
          )}
          <div className={`${section.imageUrl ? 'lg:col-span-7' : 'lg:col-span-12'} space-y-3 ${imgRight ? 'lg:order-1' : ''}`}>
            {section.subtitle && (
              <p className={`text-xs font-semibold ${subtitleCaseCls} ${isPurple ? 'text-[var(--kits-gold)]' : 'text-[var(--kits-accent)]'}`} style={accentStyle}>
                {section.subtitle}
              </p>
            )}
            <h2 className="text-2xl sm:text-3xl font-bold">{section.title}</h2>
            {renderCta('after_header')}
            {section.body && <p className={`text-sm leading-relaxed whitespace-pre-line ${bodyColor}`} style={section.customTextColor ? { color: section.customTextColor, opacity: 0.9 } : undefined}>{section.body}</p>}
            {renderCta('before_cards')}
            {renderCta('bottom')}
          </div>
        </div>
      </section>
    );
  }

  if (section.type === 'video') {
    const rawUrl = section.videoUrl || '';
    const isYt = rawUrl.includes('youtube.com') || rawUrl.includes('youtu.be');
    return (
      <section className={`border rounded-2xl space-y-4 ${surfaceCls} ${padCls}`} style={sectionInlineStyle}>
        <div className="space-y-1">
          {section.subtitle && (
            <p className={`text-xs font-semibold ${subtitleCaseCls} ${isPurple ? 'text-[var(--kits-gold)]' : 'text-[var(--kits-accent)]'}`} style={accentStyle}>
              {section.subtitle}
            </p>
          )}
          <h2 className="text-2xl font-bold">{section.title}</h2>
          {section.body && <p className={`text-sm ${bodyColor}`}>{section.body}</p>}
        </div>
        {rawUrl ? (
          <div className="aspect-video rounded-xl overflow-hidden bg-black">
            {isYt ? (
              <iframe
                title={section.title}
                src={rawUrl.replace('watch?v=', 'embed/').replace('youtu.be/', 'www.youtube.com/embed/')}
                className="w-full h-full border-0"
                allowFullScreen
              />
            ) : (
              <video src={rawUrl} controls className="w-full h-full object-contain" />
            )}
          </div>
        ) : section.imageUrl ? (
          <SafeImage src={section.imageUrl} alt={section.imageAlt || section.title} className="w-full max-h-80 object-cover rounded-xl" />
        ) : null}
        {renderCta()}
      </section>
    );
  }

  if (section.type === 'faq') {
    const items = section.items && section.items.length > 0 ? section.items : [];
    return (
      <section className={`border rounded-2xl space-y-4 ${surfaceCls} ${padCls}`}>
        <div>
          <h2 className="text-2xl font-bold">{section.title}</h2>
          {section.subtitle && <p className={`text-sm mt-1 ${bodyColor}`}>{section.subtitle}</p>}
        </div>
        <div className="space-y-2.5">
          {items.map((item, idx) => {
            const open = openFaqIdx === idx;
            return (
              <div
                key={idx}
                className={`rounded-xl border overflow-hidden ${isPurple ? 'border-white/15 bg-white/10' : 'border-[var(--kits-border)] bg-[#FCFAFF]'}`}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(open ? null : idx)}
                  className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left text-sm font-bold cursor-pointer"
                >
                  <span>{item.title}</span>
                  {open ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                </button>
                {open && (
                  <div className={`px-4 pb-3.5 text-xs sm:text-sm leading-relaxed ${bodyColor}`}>
                    {item.description}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {renderCta()}
      </section>
    );
  }

  if (section.type === 'programs') {
    const activePrograms = state.programs.filter((p) => p.active);
    return (
      <section className={`border rounded-2xl space-y-5 ${surfaceCls} ${padCls}`}>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold">{section.title}</h2>
            {section.subtitle && <p className={`text-xs sm:text-sm mt-1 ${bodyColor}`}>{section.subtitle}</p>}
          </div>
          <Link to="/academics/programs" className="text-xs font-semibold text-[var(--kits-primary)] hover:underline">
            All Programs →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {activePrograms.map((p) => (
            <div key={p.id} className="p-5 rounded-xl bg-white text-[#171238] border border-[var(--kits-border)] space-y-2">
              <div className="text-xs font-semibold text-[#52128B]">{p.level} · {p.duration}</div>
              <h3 className="text-base font-bold font-sans">{p.name}</h3>
              <p className="text-xs text-slate-600">{p.description}</p>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (section.type === 'departments') {
    const activeDepts = state.departments.filter((d) => d.active);
    return (
      <section className={`border rounded-2xl space-y-5 ${surfaceCls} ${padCls}`}>
        <div>
          <h2 className="text-2xl font-bold">{section.title}</h2>
          {section.subtitle && <p className={`text-xs sm:text-sm mt-1 ${bodyColor}`}>{section.subtitle}</p>}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeDepts.map((d) => (
            <Link
              key={d.id}
              to={`/departments/${d.slug}`}
              className="p-4 rounded-xl bg-white text-[#171238] border border-[var(--kits-border)] hover:border-[#52128B] space-y-1.5"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-[#52128B]">
                <FlaskConical className="w-3.5 h-3.5" />
                <span>{d.name}</span>
              </div>
              <p className="text-xs text-slate-600 line-clamp-2">{d.shortDescription}</p>
            </Link>
          ))}
        </div>
      </section>
    );
  }

  if (section.type === 'gallery') {
    const items = state.gallery.filter((g) => g.active).slice(0, 6);
    return (
      <section className={`border rounded-2xl space-y-5 ${surfaceCls} ${padCls}`}>
        <div>
          <h2 className="text-2xl font-bold">{section.title}</h2>
          {section.subtitle && <p className={`text-xs sm:text-sm mt-1 ${bodyColor}`}>{section.subtitle}</p>}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {items.map((g) => (
            <div key={g.id} className="rounded-xl overflow-hidden border border-[var(--kits-border)] bg-white text-[#171238]">
              <SafeImage src={g.url} alt={g.altText} className="w-full h-36 object-cover" />
              <div className="p-2.5 text-xs font-semibold truncate">{g.title}</div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (section.type === 'news' || section.type === 'events') {
    const items = state.newsEvents
      .filter((n) => n.status === 'published' && (section.type === 'events' ? n.type === 'event' : true))
      .slice(0, 4);
    return (
      <section className={`border rounded-2xl space-y-5 ${surfaceCls} ${padCls}`}>
        <div>
          <h2 className="text-2xl font-bold">{section.title}</h2>
          {section.subtitle && <p className={`text-xs sm:text-sm mt-1 ${bodyColor}`}>{section.subtitle}</p>}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((n) => (
            <Link
              key={n.id}
              to={`/news/${n.slug}`}
              className="flex gap-3 p-3.5 rounded-xl bg-white text-[#171238] border border-[var(--kits-border)] hover:border-[#52128B]"
            >
              <SafeImage src={n.featuredImage} alt={n.imageAlt} className="w-20 h-20 rounded-lg object-cover shrink-0" />
              <div className="min-w-0">
                <div className="text-[11px] text-[#B21A83] font-semibold flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> {n.eventDate}
                </div>
                <h3 className="text-sm font-bold line-clamp-1 mt-0.5">{n.title}</h3>
                <p className="text-xs text-slate-600 line-clamp-2 mt-0.5">{n.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    );
  }

  if (section.type === 'testimonials') {
    const items = state.testimonials.filter((t) => t.active).slice(0, 3);
    return (
      <section className={`border rounded-2xl space-y-5 ${surfaceCls} ${padCls}`}>
        <div>
          <h2 className="text-2xl font-bold">{section.title}</h2>
          {section.subtitle && <p className={`text-xs sm:text-sm mt-1 ${bodyColor}`}>{section.subtitle}</p>}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((t) => (
            <div key={t.id} className="p-4 rounded-xl bg-white text-[#171238] border border-[var(--kits-border)] space-y-2">
              <p className="text-xs italic">&ldquo;{t.quote}&rdquo;</p>
              <div className="text-xs font-bold">{t.studentName} · <span className="font-normal text-slate-500">{t.course}</span></div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (section.type === 'contact') {
    const c = state.settings.contact;
    return (
      <section className={`border rounded-2xl space-y-5 ${surfaceCls} ${padCls}`}>
        <div>
          <h2 className="text-2xl font-bold">{section.title}</h2>
          {section.subtitle && <p className={`text-xs sm:text-sm mt-1 ${bodyColor}`}>{section.subtitle}</p>}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-[#171238]">
          <div className="lg:col-span-5 bg-white border border-[var(--kits-border)] rounded-xl p-5 space-y-3 text-xs">
            <p className="flex items-start gap-2"><MapPin className="w-4 h-4 text-[#52128B] shrink-0" /> {c.address}</p>
            <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-[#52128B] shrink-0" /> {c.primaryPhone}</p>
            <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-[#52128B] shrink-0" /> {c.email}</p>
          </div>
          <div className="lg:col-span-7">
            <EnquiryFormCard compact />
          </div>
        </div>
      </section>
    );
  }

  // Default: 'text' | 'stats' | 'card_grid' | 'custom'
  return (
    <section className={`border rounded-2xl space-y-4 ${surfaceCls} ${padCls}`}>
      <div>
        {section.subtitle && (
          <p className={`text-xs font-semibold uppercase tracking-widest mb-1 ${isPurple ? 'text-[var(--kits-gold)]' : 'text-[var(--kits-accent)]'}`}>
            {section.subtitle}
          </p>
        )}
        <h2 className="text-2xl font-bold">{section.title}</h2>
      </div>
      {renderCta('after_header')}
      {section.imageUrl && (
        <SafeImage src={section.imageUrl} alt={section.imageAlt || section.title} className="w-full max-h-96 object-cover rounded-xl" />
      )}
      {section.body && <p className={`text-sm leading-relaxed whitespace-pre-line ${bodyColor}`}>{section.body}</p>}
      {renderCta('before_cards')}
      {section.items && section.items.length > 0 && (
        <div className={`grid ${colCls} gap-4 pt-2`}>
          {section.items.map((item, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-xl border ${
                isPurple ? 'bg-white/10 border-white/15 text-white' : 'bg-[#FCFAFF] border-[var(--kits-border)] text-[#171238]'
              }`}
            >
              {item.meta && (
                <div className={`text-[11px] font-semibold mb-1 ${isPurple ? 'text-[var(--kits-gold)]' : 'text-[var(--kits-accent)]'}`}>
                  {item.meta}
                </div>
              )}
              <div className={section.type === 'stats' ? 'text-2xl font-bold tabular-nums' : 'text-sm font-bold'}>
                {item.title}
              </div>
              {item.description && <p className="text-xs opacity-85 mt-1">{item.description}</p>}
            </div>
          ))}
        </div>
      )}
      {renderCta('bottom')}
    </section>
  );
};
