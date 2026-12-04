import type React from 'react';
import type {
  FontChoice,
  ImageOverlayPosition,
  ImageOverlayStyle,
  NameCaseMode,
  PrincipalStyleConfig,
} from '../types/cms';

/** Resolves CSS font-family stack from admin font selection. */
export function resolveFontFamilyStyle(choice?: FontChoice): string | undefined {
  switch (choice) {
    case 'serif':
      return "'Playfair Display', Georgia, 'Times New Roman', serif";
    case 'sans':
      return "'Inter', system-ui, -apple-system, sans-serif";
    case 'mono':
      return "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
    default:
      return undefined;
  }
}

/** Resolves text-transform rule respecting exact mixed case by default. */
export function resolveNameCaseStyle(mode?: NameCaseMode): React.CSSProperties['textTransform'] {
  if (mode === 'uppercase') return 'uppercase';
  if (mode === 'capitalize') return 'capitalize';
  return 'none';
}

/** Resolves container Tailwind classes and inline style for a section background preset. */
export function resolveSurfaceTheme(
  background?: 'default' | 'lavender' | 'purple' | 'white' | 'cream' | 'gradient' | 'custom',
  customBgColor?: string
): { className: string; isDark: boolean; style: React.CSSProperties } {
  if (background === 'custom' && customBgColor) {
    const hex = customBgColor.replace('#', '');
    let isDark = false;
    if (/^[0-9a-fA-F]{6}$/.test(hex)) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      isDark = r * 0.299 + g * 0.587 + b * 0.114 < 145;
    }
    return {
      className: 'border border-black/10',
      isDark,
      style: { backgroundColor: customBgColor },
    };
  }

  switch (background) {
    case 'purple':
      return {
        className: 'bg-[var(--kits-secondary)] text-white border border-white/10',
        isDark: true,
        style: {},
      };
    case 'gradient':
      return {
        className:
          'bg-gradient-to-br from-[#2C1052] via-[#45147B] to-[#6E1A94] text-white border border-purple-900/20',
        isDark: true,
        style: {},
      };
    case 'cream':
      return {
        className: 'bg-gradient-to-br from-[#FFFBF0] to-[#F9F1DC] text-[#171238] border border-[#EADBB8]',
        isDark: false,
        style: {},
      };
    case 'lavender':
      return {
        className: 'bg-[var(--kits-surface)] text-[#171238] border border-[var(--kits-border)]',
        isDark: false,
        style: {},
      };
    case 'white':
    case 'default':
    default:
      return {
        className: 'bg-white text-[#171238] border border-[var(--kits-border)]',
        isDark: false,
        style: {},
      };
  }
}

/** Resolves position classes for an inside-image nameplate overlay. */
export function resolveOverlayPositionClass(pos?: ImageOverlayPosition): string {
  switch (pos) {
    case 'bottom-left':
      return 'bottom-3 left-3 right-auto max-w-[88%]';
    case 'bottom-right':
      return 'bottom-3 right-3 left-auto max-w-[88%] text-right';
    case 'bottom-full':
      return 'bottom-0 inset-x-0 rounded-none border-x-0 border-b-0';
    case 'top-left':
      return 'top-3 left-3 right-auto max-w-[88%]';
    case 'top-right':
      return 'top-3 right-3 left-auto max-w-[88%] text-right';
    default:
      return '';
  }
}

/** Resolves badge styling classes & optional custom colors for an inside-image overlay. */
export function resolveOverlayBoxVisual(
  variant?: ImageOverlayStyle,
  customBg?: string,
  customText?: string
): { className: string; style: React.CSSProperties; subClassName: string } {
  if (variant === 'custom') {
    return {
      className: 'backdrop-blur-md border border-white/20 shadow-lg',
      style: {
        backgroundColor: customBg || 'rgba(23, 18, 56, 0.86)',
        color: customText || '#FFFFFF',
      },
      subClassName: 'opacity-85',
    };
  }

  switch (variant) {
    case 'brand_purple':
      return {
        className:
          'bg-gradient-to-r from-[#52128B]/95 to-[#7A1B96]/95 text-white border border-purple-300/30 shadow-lg backdrop-blur-sm',
        style: {},
        subClassName: 'text-amber-200',
      };
    case 'white_card':
      return {
        className:
          'bg-white/95 text-[#171238] border border-[#E8DFF5] shadow-lg backdrop-blur-md',
        style: {},
        subClassName: 'text-[#52128B]',
      };
    case 'gold_accent':
      return {
        className:
          'bg-gradient-to-r from-[#F4B41A] to-[#D99B07] text-[#171238] border border-amber-200/80 shadow-lg',
        style: {},
        subClassName: 'text-[#3D2200]',
      };
    case 'glass_dark':
    default:
      return {
        className:
          'bg-[#171238]/82 text-white border border-white/20 shadow-lg backdrop-blur-md',
        style: {},
        subClassName: 'text-[#F6C851]',
      };
  }
}

export const DEFAULT_PRINCIPAL_STYLE: Required<PrincipalStyleConfig> = {
  sectionEyebrow: 'Leadership & Academic Vision',
  sectionTitle: "Principal's Message",
  designationBadge: 'M.Pharm, Ph.D · Principal',
  nameCase: 'as_typed',
  nameplatePosition: 'bottom-left',
  cornerRibbonText: "Principal's Message",
  cornerRibbonPosition: 'top-right',
  photoLayout: 'right',
  photoFit: 'top',
  backgroundPreset: 'lavender',
  customBgColor: '#F5F0FC',
  headingColor: '',
  bodyColor: '',
  accentColor: '',
  nameplateBgStyle: 'glass_dark',
  nameplateBgColor: '#171238',
  nameplateTextColor: '#FFFFFF',
  headingFont: 'default',
  bodyFont: 'default',
  nameFont: 'default',
  messageFontSize: 'base',
  italicQuote: true,
  ctaLabel: '',
  ctaLink: '/about/principal-message',
  ctaOpenInNewTab: false,
};
