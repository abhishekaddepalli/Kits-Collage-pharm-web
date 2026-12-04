import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import type { ActionButtonItem, ActionButtonVariant } from '../../types/cms';

/**
 * Determine whether a target URL should navigate outside React Router.
 */
export function isExternalUrl(url: string): boolean {
  const trimmed = (url || '').trim();
  if (!trimmed) return false;
  return /^(https?:\/\/|\/\/|mailto:|tel:|wa\.me\/|www\.)/i.test(trimmed);
}

/**
 * Normalize bare `www.` or `wa.me/` links to valid HTTPS URLs.
 */
export function normalizeHref(url: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '#';
  if (/^(www\.|wa\.me\/)/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

interface SmartLinkProps {
  to: string;
  openInNewTab?: boolean;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
  ariaLabel?: string;
  children: React.ReactNode;
}

/**
 * Universal link supporting internal routes, hash anchors, tel/mailto, and external URLs.
 */
export const SmartLink: React.FC<SmartLinkProps> = ({
  to,
  openInNewTab,
  className,
  style,
  onClick,
  ariaLabel,
  children,
}) => {
  const targetUrl = (to || '/').trim();
  const external = isExternalUrl(targetUrl);
  const hashOnly = targetUrl.startsWith('#');
  const href = normalizeHref(targetUrl);

  if (external || hashOnly || openInNewTab) {
    const newTab = Boolean(openInNewTab || (external && !/^(mailto:|tel:)/i.test(href)));
    return (
      <a
        href={href}
        target={newTab ? '_blank' : undefined}
        rel={newTab ? 'noopener noreferrer' : undefined}
        className={className}
        style={style}
        onClick={onClick}
        aria-label={ariaLabel}
      >
        {children}
      </a>
    );
  }

  return (
    <Link
      to={targetUrl}
      className={className}
      style={style}
      onClick={onClick}
      aria-label={ariaLabel}
    >
      {children}
    </Link>
  );
};

export function getActionButtonClass(
  variant: ActionButtonVariant = 'primary',
  darkSurface = false
): string {
  switch (variant) {
    case 'gold':
      return 'bg-[var(--kits-gold)] text-[#171238] hover:brightness-95 shadow-xs border border-transparent';
    case 'dark':
      return 'bg-[#171238] text-white hover:bg-[#32105B] border border-transparent';
    case 'white':
      return 'bg-white text-[var(--kits-heading)] hover:bg-purple-50 border border-[var(--kits-border)] shadow-xs';
    case 'outline':
      return darkSurface
        ? 'bg-transparent text-white border border-white/60 hover:bg-white/10'
        : 'bg-transparent text-[var(--kits-primary)] border border-[var(--kits-primary)] hover:bg-[var(--kits-primary)] hover:text-white';
    case 'primary':
    default:
      return darkSurface
        ? 'bg-[var(--kits-gold)] text-[#171238] hover:brightness-95 border border-transparent'
        : 'bg-[var(--kits-primary)] text-white hover:bg-[var(--kits-secondary)] border border-transparent';
  }
}

export const ActionButtonRow: React.FC<{
  buttons?: ActionButtonItem[];
  alignment?: 'left' | 'center' | 'right';
  darkSurface?: boolean;
  compact?: boolean;
  className?: string;
}> = ({ buttons, alignment = 'left', darkSurface = false, compact = false, className = '' }) => {
  const valid = (buttons || []).filter((b) => b.label.trim() && b.url.trim());
  if (valid.length === 0) return null;

  const justifyCls =
    alignment === 'center' ? 'justify-center' : alignment === 'right' ? 'justify-end' : 'justify-start';

  return (
    <div className={`flex flex-wrap items-center gap-2.5 ${justifyCls} ${className}`}>
      {valid.map((btn) => {
        const external = isExternalUrl(btn.url);
        return (
          <SmartLink
            key={btn.id}
            to={btn.url}
            openInNewTab={btn.openInNewTab}
            style={{ borderRadius: 'var(--kits-radius-btn)' }}
            className={`inline-flex items-center gap-1.5 font-bold transition-all whitespace-nowrap ${
              compact ? 'px-3.5 py-2 text-xs' : 'px-5 py-2.5 text-xs sm:text-sm'
            } ${getActionButtonClass(btn.variant || 'primary', darkSurface)}`}
          >
            <span>{btn.label}</span>
            {(external || btn.openInNewTab) && <ExternalLink className="w-3.5 h-3.5 opacity-80" />}
          </SmartLink>
        );
      })}
    </div>
  );
};
