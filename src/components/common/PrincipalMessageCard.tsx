import React from 'react';
import { ArrowRight, Quote } from 'lucide-react';
import type {
  FontChoice,
  ImageOverlayPosition,
  ImageOverlayStyle,
  NameCaseMode,
  PrincipalStyleConfig,
} from '../../types/cms';
import {
  DEFAULT_PRINCIPAL_STYLE,
  resolveFontFamilyStyle,
  resolveNameCaseStyle,
  resolveOverlayBoxVisual,
  resolveOverlayPositionClass,
  resolveSurfaceTheme,
} from '../../utils/sectionStyleHelpers';
import { SafeImage } from './SafeImage';
import { SmartLink } from './SmartLink';

export interface ImageOverlayNameplateProps {
  title?: string;
  subtitle?: string;
  position?: ImageOverlayPosition;
  styleVariant?: ImageOverlayStyle;
  customBgColor?: string;
  customTextColor?: string;
  fontFamily?: FontChoice;
  nameCase?: NameCaseMode;
}

/** Attractive glass/brand nameplate rendered inside an image container (bottom-left, bottom-right, etc.). */
export const ImageOverlayNameplate: React.FC<ImageOverlayNameplateProps> = ({
  title,
  subtitle,
  position = 'bottom-left',
  styleVariant = 'glass_dark',
  customBgColor,
  customTextColor,
  fontFamily = 'default',
  nameCase = 'as_typed',
}) => {
  if (!position || position === 'none' || (!title?.trim() && !subtitle?.trim())) {
    return null;
  }

  const posCls = resolveOverlayPositionClass(position);
  const visual = resolveOverlayBoxVisual(styleVariant, customBgColor, customTextColor);
  const isFullBar = position === 'bottom-full';

  return (
    <div
      className={`absolute z-10 px-3.5 py-2.5 ${isFullBar ? '' : 'rounded-xl'} ${posCls} ${visual.className}`}
      style={{
        ...visual.style,
        fontFamily: resolveFontFamilyStyle(fontFamily),
      }}
    >
      {title && (
        <div
          className="text-xs sm:text-sm font-bold leading-snug tracking-tight"
          style={{ textTransform: resolveNameCaseStyle(nameCase) }}
        >
          {title}
        </div>
      )}
      {subtitle && (
        <div className={`text-[11px] font-medium leading-snug mt-0.5 ${visual.subClassName}`}>
          {subtitle}
        </div>
      )}
    </div>
  );
};

export interface PrincipalMessageCardProps {
  principalName?: string;
  principalTitle?: string;
  principalMessage?: string;
  principalPhotoUrl?: string;
  principalStyle?: PrincipalStyleConfig;
  fallbackPhotoUrl?: string;
  className?: string;
}

export const PrincipalMessageCard: React.FC<PrincipalMessageCardProps> = ({
  principalName = 'Principal, KITS Pharmacy',
  principalTitle = 'Office of the Principal · KITS College of Pharmacy for Women, Divili',
  principalMessage =
    'At KITS College of Pharmacy for Women, we believe pharmaceutical education is both a rigorous scientific discipline and a noble calling to serve human health. Our faculty strive to guide every student toward technical competence, integrity, and lifelong learning.',
  principalPhotoUrl,
  principalStyle,
  fallbackPhotoUrl,
  className = '',
}) => {
  const cfg: Required<PrincipalStyleConfig> = {
    ...DEFAULT_PRINCIPAL_STYLE,
    ...(principalStyle || {}),
  };

  const surface = resolveSurfaceTheme(cfg.backgroundPreset, cfg.customBgColor);
  const photoUrl = principalPhotoUrl || fallbackPhotoUrl;
  const imgRight = cfg.photoLayout !== 'left';
  const showNameInsideImage = Boolean(photoUrl && cfg.nameplatePosition !== 'outside');

  const bodySizeClass =
    cfg.messageFontSize === 'lg'
      ? 'text-base sm:text-lg'
      : cfg.messageFontSize === 'sm'
        ? 'text-xs sm:text-sm'
        : 'text-sm sm:text-base';

  const headingStyle: React.CSSProperties = {
    fontFamily: resolveFontFamilyStyle(cfg.headingFont),
    color: cfg.headingColor || undefined,
  };

  const accentStyle: React.CSSProperties = {
    fontFamily: resolveFontFamilyStyle(cfg.nameFont),
    textTransform: resolveNameCaseStyle(cfg.nameCase),
    color: cfg.accentColor || undefined,
  };

  const bodyStyle: React.CSSProperties = {
    fontFamily: resolveFontFamilyStyle(cfg.bodyFont),
    color: cfg.bodyColor || undefined,
  };

  const ribbonPosCls =
    cfg.cornerRibbonPosition === 'top-left' ? 'top-3 left-3' : 'top-3 right-3';

  return (
    <section
      className={`rounded-2xl p-6 sm:p-8 shadow-xs transition-colors ${surface.className} ${className}`}
      style={surface.style}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
        {/* Portrait & Inside-Image Nameplate */}
        {photoUrl && (
          <div
            className={`lg:col-span-5 ${imgRight ? 'lg:order-2' : 'lg:order-1'}`}
          >
            <div className="relative rounded-2xl overflow-hidden border border-black/10 shadow-md bg-slate-100 h-72 sm:h-80">
              <SafeImage
                src={photoUrl}
                alt={principalName || "Principal's Portrait"}
                className={`w-full h-full object-cover ${
                  cfg.photoFit === 'center' ? 'object-center' : 'object-top'
                }`}
              />

              {/* Subtle bottom scrim when overlay placed on bottom */}
              {(cfg.nameplatePosition === 'bottom-left' ||
                cfg.nameplatePosition === 'bottom-right' ||
                cfg.nameplatePosition === 'bottom-full') && (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
              )}

              {/* Optional Corner Ribbon Badge */}
              {cfg.cornerRibbonPosition !== 'none' && cfg.cornerRibbonText?.trim() && (
                <div
                  className={`absolute ${ribbonPosCls} z-10 px-3.5 py-1.5 rounded-full text-xs font-bold shadow-md border border-amber-300/60 bg-gradient-to-r from-[#52128B] to-[#7A1B96] text-white`}
                  style={{ fontFamily: resolveFontFamilyStyle(cfg.headingFont) }}
                >
                  {cfg.cornerRibbonText}
                </div>
              )}

              {/* Inside-Image Nameplate (Bottom Left / Bottom Right / etc.) */}
              {showNameInsideImage && (
                <ImageOverlayNameplate
                  title={principalName}
                  subtitle={cfg.designationBadge || undefined}
                  position={cfg.nameplatePosition as ImageOverlayPosition}
                  styleVariant={cfg.nameplateBgStyle}
                  customBgColor={cfg.nameplateBgColor}
                  customTextColor={cfg.nameplateTextColor}
                  fontFamily={cfg.nameFont}
                  nameCase={cfg.nameCase}
                />
              )}
            </div>
          </div>
        )}

        {/* Message & Typography Column */}
        <div
          className={`${photoUrl ? 'lg:col-span-7' : 'lg:col-span-12'} space-y-4 ${
            photoUrl ? (imgRight ? 'lg:order-1' : 'lg:order-2') : ''
          }`}
        >
          <div className="space-y-1.5">
            {cfg.sectionEyebrow && (
              <p
                className={`text-xs font-semibold tracking-wider ${
                  surface.isDark ? 'text-[var(--kits-gold)]' : 'text-[var(--kits-accent)]'
                }`}
                style={accentStyle}
              >
                {cfg.sectionEyebrow}
              </p>
            )}
            <h2
              className={`text-2xl sm:text-3xl font-bold leading-tight ${
                surface.isDark ? 'text-white' : 'text-[var(--kits-heading)]'
              }`}
              style={headingStyle}
            >
              {cfg.sectionTitle || "Principal's Message"}
            </h2>
          </div>

          <div className="relative">
            <Quote
              className={`w-6 h-6 mb-1.5 opacity-40 ${
                surface.isDark ? 'text-[var(--kits-gold)]' : 'text-[var(--kits-primary)]'
              }`}
              style={cfg.accentColor ? { color: cfg.accentColor, opacity: 0.75 } : undefined}
            />
            <p
              className={`${bodySizeClass} leading-relaxed whitespace-pre-line ${
                cfg.italicQuote ? 'italic' : ''
              } ${surface.isDark ? 'text-purple-100' : 'text-[var(--kits-body)]'}`}
              style={bodyStyle}
            >
              {principalMessage}
            </p>
          </div>

          <div
            className={`pt-3 border-t flex flex-wrap items-center justify-between gap-3 ${
              surface.isDark ? 'border-white/15' : 'border-[var(--kits-border)]'
            }`}
          >
            <div>
              {principalName && (
                <div
                  className={`text-sm font-bold ${
                    surface.isDark ? 'text-white' : 'text-[var(--kits-heading)]'
                  }`}
                  style={{
                    fontFamily: resolveFontFamilyStyle(cfg.nameFont),
                    textTransform: resolveNameCaseStyle(cfg.nameCase),
                    color: cfg.accentColor || cfg.headingColor || undefined,
                  }}
                >
                  {principalName}
                </div>
              )}
              {principalTitle && (
                <div
                  className={`text-xs mt-0.5 ${
                    surface.isDark ? 'text-purple-200' : 'text-slate-600'
                  }`}
                  style={cfg.bodyColor ? { color: cfg.bodyColor, opacity: 0.85 } : undefined}
                >
                  {principalTitle}
                </div>
              )}
            </div>

            {cfg.ctaLabel && cfg.ctaLink && (
              <SmartLink
                to={cfg.ctaLink}
                openInNewTab={cfg.ctaOpenInNewTab}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full transition-colors ${
                  surface.isDark
                    ? 'bg-[var(--kits-gold)] text-[#171238] hover:brightness-95'
                    : 'bg-[var(--kits-primary)] text-white hover:opacity-95'
                }`}
              >
                {cfg.ctaLabel}
                <ArrowRight className="w-3.5 h-3.5" />
              </SmartLink>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
