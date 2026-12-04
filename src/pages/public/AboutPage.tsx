import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Award, Building2, CheckCircle2, Compass, ShieldCheck, Users } from 'lucide-react';
import { useCms } from '../../app/providers/CmsContext';
import { DynamicSectionRenderer } from '../../components/common/DynamicSectionRenderer';
import { ImageOverlayNameplate, PrincipalMessageCard } from '../../components/common/PrincipalMessageCard';
import { SafeImage } from '../../components/common/SafeImage';
import { ActionButtonRow } from '../../components/common/SmartLink';
import type { ActionButtonItem } from '../../types/cms';
import { resolveFontFamilyStyle, resolveSurfaceTheme } from '../../utils/sectionStyleHelpers';

export const AboutPage: React.FC = () => {
  const { state } = useCms();
  const { pathname } = useLocation();
  const profile = state.settings.institutionalProfile;
  const aboutPageConfig = state.pages.find((p) => p.id === 'page-about' || p.slug === '/about');
  const allSections = [...(aboutPageConfig?.sections || [])].sort((a, b) => a.order - b.order);
  const secAbout1 = allSections.find((s) => s.id === 'sec-about-1');
  const extraBefore = allSections.filter(
    (s) => s.id !== 'sec-about-1' && !s.hidden && s.order < (secAbout1?.order ?? 1)
  );
  const extraAfter = allSections.filter(
    (s) => s.id !== 'sec-about-1' && !s.hidden && s.order >= (secAbout1?.order ?? 1)
  );

  const defaultSeedAbout1Body =
    'Established in 2019 in Divili, Peddapuram Mandal, KITS College of Pharmacy for Women provides a supportive, disciplined academic environment exclusively for women pursuing careers in pharmaceutical sciences.';
  const overviewHeading =
    secAbout1?.title && secAbout1.title !== 'Institutional Overview'
      ? secAbout1.title
      : profile?.aboutHeading || secAbout1?.title || "Dedicated to Women's Pharmaceutical Education";
  const overviewBody =
    secAbout1?.body && secAbout1.body !== defaultSeedAbout1Body
      ? secAbout1.body
      : profile?.aboutDescription ||
        secAbout1?.body ||
        'Established in 2019 in Tirupati (V), Divili, Peddapuram Mandal, KITS College of Pharmacy for Women provides a focused, safe, and academically rigorous environment empowering women to excel as pharmacists, researchers, and healthcare leaders.';
  const overviewImage =
    secAbout1?.imageUrl || profile?.aboutImageUrl || state.media.find((m) => m.id === 'med-2')?.url;
  const overviewButtons: ActionButtonItem[] = [
    ...(secAbout1?.ctaLabel
      ? [
          {
            id: 'sec-about-primary-cta',
            label: secAbout1.ctaLabel,
            url: secAbout1.ctaLink || '/admissions',
            openInNewTab: secAbout1.ctaOpenInNewTab,
            variant: secAbout1.ctaVariant || 'primary',
          } satisfies ActionButtonItem,
        ]
      : []),
    ...(secAbout1?.buttons || []),
  ];

  const tabs = [
    { label: 'Overview', path: '/about' },
    { label: 'History', path: '/about/history' },
    { label: 'Vision & Mission', path: '/about/vision-mission' },
    { label: "Principal's Message", path: '/about/principal-message' },
    { label: 'Governance', path: '/about/governance' },
  ];

  return (
    <div>
      {/* Header Banner */}
      <section className="bg-[var(--kits-surface)] border-b border-[var(--kits-border)] py-10">
        <div className="mx-auto px-4 sm:px-6" style={{ maxWidth: 'var(--kits-container-max)' }}>
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--kits-accent)] mb-2">
            About Institution
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[var(--kits-heading)] mb-4">
            {aboutPageConfig?.title && aboutPageConfig.title !== 'About Us'
              ? aboutPageConfig.title
              : 'KITS College of Pharmacy for Women'}
          </h1>
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => {
              const active = pathname === tab.path;
              return (
                <Link
                  key={tab.path}
                  to={tab.path}
                  className={`px-4 py-2 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[var(--kits-primary)] text-white'
                      : 'bg-white border border-[var(--kits-border)] text-[var(--kits-heading)] hover:bg-white/80'
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto px-4 sm:px-6 py-12 space-y-12" style={{ maxWidth: 'var(--kits-container-max)' }}>
        {(() => {
          const isPrincipalRoute = pathname === '/about/principal-message';
          const isVisionRoute = pathname === '/about/vision-mission';

          const aboutSurface = resolveSurfaceTheme(secAbout1?.background, secAbout1?.customBgColor);
          const aboutInlineStyle: React.CSSProperties = {
            ...aboutSurface.style,
            fontFamily: resolveFontFamilyStyle(secAbout1?.fontFamily),
            color: secAbout1?.customTextColor || undefined,
          };
          const aboutHasBoxBg = secAbout1?.background && secAbout1.background !== 'white' && secAbout1.background !== 'default';
          const subtitleCaseCls =
            secAbout1?.subtitleCase === 'uppercase' ? 'uppercase tracking-widest' : 'tracking-normal';
          const imageFitCls =
            secAbout1?.imageFitMode === 'contain'
              ? 'object-contain bg-slate-50'
              : secAbout1?.imageFitMode === 'cover_top'
                ? 'object-cover object-top'
                : 'object-cover object-center';

          const overviewNode = !secAbout1?.hidden ? (
            secAbout1 && secAbout1.type !== 'text' && secAbout1.type !== 'image_text' ? (
              <DynamicSectionRenderer section={secAbout1} />
            ) : (
              <section
                className={`rounded-2xl ${aboutHasBoxBg ? `${aboutSurface.className} p-6 sm:p-8` : ''}`}
                style={aboutInlineStyle}
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className={`lg:col-span-6 space-y-4 ${secAbout1?.imagePosition === 'left' ? 'lg:order-2' : ''}`}>
                    {secAbout1?.subtitle && (
                      <p
                        className={`text-xs font-semibold ${subtitleCaseCls} ${
                          aboutSurface.isDark ? 'text-[var(--kits-gold)]' : 'text-[var(--kits-accent)]'
                        }`}
                        style={secAbout1?.customAccentColor ? { color: secAbout1.customAccentColor } : undefined}
                      >
                        {secAbout1.subtitle}
                      </p>
                    )}
                    <h2
                      className={`text-2xl sm:text-3xl font-bold ${
                        aboutSurface.isDark ? 'text-white' : 'text-[var(--kits-heading)]'
                      }`}
                      style={secAbout1?.customTextColor ? { color: secAbout1.customTextColor } : undefined}
                    >
                      {overviewHeading}
                    </h2>
                    <p
                      className={`text-sm sm:text-base leading-relaxed whitespace-pre-line ${
                        aboutSurface.isDark ? 'text-purple-100' : 'text-[var(--kits-body)]'
                      }`}
                      style={secAbout1?.customTextColor ? { color: secAbout1.customTextColor, opacity: 0.9 } : undefined}
                    >
                      {overviewBody}
                    </p>
                    {overviewButtons.length > 0 && (
                      <ActionButtonRow
                        buttons={overviewButtons}
                        alignment={secAbout1?.buttonAlignment || 'left'}
                        darkSurface={aboutSurface.isDark}
                        className="pt-1"
                      />
                    )}
                  </div>
                  {overviewImage && (
                    <div
                      className={`relative lg:col-span-6 rounded-2xl overflow-hidden border border-[var(--kits-border)] h-72 sm:h-80 ${
                        secAbout1?.imagePosition === 'left' ? 'lg:order-1' : ''
                      }`}
                    >
                      <SafeImage
                        src={overviewImage}
                        alt={secAbout1?.imageAlt || 'KITS College of Pharmacy for Women campus building'}
                        className={`w-full h-full ${imageFitCls}`}
                      />
                      <ImageOverlayNameplate
                        title={secAbout1?.imageOverlayTitle}
                        subtitle={secAbout1?.imageOverlaySubtitle}
                        position={secAbout1?.imageOverlayPosition}
                        styleVariant={secAbout1?.imageOverlayStyle}
                        customBgColor={secAbout1?.imageOverlayBgColor}
                        customTextColor={secAbout1?.imageOverlayTextColor}
                        fontFamily={secAbout1?.fontFamily}
                      />
                    </div>
                  )}
                </div>

                {secAbout1?.videoUrl && (
                  <div className="mt-6 aspect-video rounded-xl overflow-hidden bg-black">
                    {secAbout1.videoUrl.includes('youtube.com') || secAbout1.videoUrl.includes('youtu.be') ? (
                      <iframe
                        title={overviewHeading}
                        src={secAbout1.videoUrl
                          .replace('watch?v=', 'embed/')
                          .replace('youtu.be/', 'www.youtube.com/embed/')}
                        className="w-full h-full border-0"
                        allowFullScreen
                      />
                    ) : (
                      <video src={secAbout1.videoUrl} controls className="w-full h-full object-contain" />
                    )}
                  </div>
                )}

                {secAbout1?.items && secAbout1.items.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
                    {secAbout1.items.map((item, idx) => (
                      <div
                        key={idx}
                        className={`p-4 rounded-xl border ${
                          aboutSurface.isDark
                            ? 'bg-white/10 border-white/15 text-white'
                            : 'bg-[#FCFAFF] border-[var(--kits-border)] text-[#171238]'
                        }`}
                      >
                        {item.meta && (
                          <div className="text-[11px] font-semibold text-[var(--kits-accent)] mb-1">{item.meta}</div>
                        )}
                        <div className="text-sm font-bold">{item.title}</div>
                        {item.description && <p className="text-xs opacity-85 mt-1">{item.description}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )
          ) : null;

          const visionMissionNode = (
            <section id="vision-mission" className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white border border-[var(--kits-border)] rounded-2xl p-6 sm:p-8 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[var(--kits-surface)] text-[var(--kits-primary)] flex items-center justify-center">
                  <Compass className="w-5 h-5" />
                </div>
                <h2 className="text-xl font-bold text-[var(--kits-heading)]">Our Vision</h2>
                <p className="text-sm text-[var(--kits-body)] leading-relaxed">
                  {profile?.visionText ||
                    "To emerge as a premier women's institution in pharmaceutical sciences, cultivating competent, ethical, and compassionate healthcare professionals who serve society and advance pharmaceutical knowledge."}
                </p>
              </div>

              <div className="bg-white border border-[var(--kits-border)] rounded-2xl p-6 sm:p-8 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[var(--kits-surface)] text-[var(--kits-accent)] flex items-center justify-center">
                  <Award className="w-5 h-5" />
                </div>
                <h2 className="text-xl font-bold text-[var(--kits-heading)]">Our Mission</h2>
                <ul className="space-y-2 text-sm text-[var(--kits-body)]">
                  {(profile?.missionPoints && profile.missionPoints.length > 0
                    ? profile.missionPoints
                    : [
                        'Deliver high-standard undergraduate pharmacy education aligned with PCI & JNTUK norms.',
                        'Strengthen practical laboratory skills, critical thinking, and research curiosity.',
                        "Promote ethical healthcare practices, community outreach, and women's leadership.",
                      ]
                  ).map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          );

          const principalAndFactsNode = (
            <div id="principal-message" className="space-y-8">
              <PrincipalMessageCard
                principalName={profile?.principalName}
                principalTitle={profile?.principalTitle}
                principalMessage={profile?.principalMessage}
                principalPhotoUrl={profile?.principalPhotoUrl}
                principalStyle={profile?.principalStyle}
              />

              <div className="bg-white border border-[var(--kits-border)] rounded-2xl p-6 sm:p-8 space-y-4">
                <h2 className="text-xl font-bold text-[var(--kits-heading)]">Quick Institutional Facts</h2>
                <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs sm:text-sm">
                  <div className="p-3.5 rounded-xl bg-[#FCFAFF] border border-[var(--kits-border)] flex flex-col gap-1">
                    <dt className="text-slate-500 flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5" /> Established</dt>
                    <dd className="font-bold text-[var(--kits-heading)] tabular-nums">{profile?.establishedYear || '2019'}</dd>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#FCFAFF] border border-[var(--kits-border)] flex flex-col gap-1">
                    <dt className="text-slate-500 flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5" /> Approval</dt>
                    <dd className="font-bold text-[var(--kits-heading)]">PCI New Delhi</dd>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#FCFAFF] border border-[var(--kits-border)] flex flex-col gap-1">
                    <dt className="text-slate-500 flex items-center gap-1.5"><Award className="w-3.5 h-3.5" /> Affiliation</dt>
                    <dd className="font-bold text-[var(--kits-heading)]">JNTU Kakinada</dd>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#FCFAFF] border border-[var(--kits-border)] flex flex-col gap-1">
                    <dt className="text-slate-500 flex items-center gap-1.5"><Users className="w-3.5 h-3.5" /> Campus Type</dt>
                    <dd className="font-bold text-[var(--kits-heading)]">Women Only</dd>
                  </div>
                </dl>
              </div>
            </div>
          );

          if (isPrincipalRoute) {
            return (
              <>
                {extraBefore.map((sec) => (
                  <DynamicSectionRenderer key={sec.id} section={sec} />
                ))}
                {principalAndFactsNode}
                {overviewNode}
                {visionMissionNode}
              </>
            );
          }

          if (isVisionRoute) {
            return (
              <>
                {extraBefore.map((sec) => (
                  <DynamicSectionRenderer key={sec.id} section={sec} />
                ))}
                {visionMissionNode}
                {overviewNode}
                {principalAndFactsNode}
              </>
            );
          }

          return (
            <>
              {extraBefore.map((sec) => (
                <DynamicSectionRenderer key={sec.id} section={sec} />
              ))}
              {overviewNode}
              {visionMissionNode}
              {principalAndFactsNode}
            </>
          );
        })()}

        {extraAfter.map((sec) => (
          <DynamicSectionRenderer key={sec.id} section={sec} />
        ))}
      </div>
    </div>
  );
};
