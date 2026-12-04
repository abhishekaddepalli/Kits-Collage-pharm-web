import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  GripVertical,
  Megaphone,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useCms } from '../app/providers/CmsContext';
import type {
  FooterConfig,
  HeaderConfig,
  NavItem,
  TopBarTickerTheme,
  TopNoticeItem,
} from '../types/cms';
import { normalizeNavOrder, reorderItems } from '../utils/cmsStoreLogic';
import { ActionButtonEditorList } from './components/ActionButtonEditorList';
import { AdminApplyBar } from './components/AdminApplyBar';
import { MediaImageField } from './components/MediaImageField';
import { useAdminDraft } from './components/useAdminDraft';

export const HeaderManager: React.FC = () => {
  const { state, updateState } = useCms();
  const { draft, setDraft, dirty, discard, appliedBanner, notifyApplied } =
    useAdminDraft<HeaderConfig>(state.header);

  const patchHeader = (patch: Partial<HeaderConfig>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  };

  const handleApply = async () => {
    const res = await updateState(
      (prev) => ({ ...prev, header: draft }),
      { action: 'Applied header configuration updates', module: 'Header' }
    );
    if (res.ok) {
      notifyApplied('Header layout, portals, and announcements updated live.');
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <AdminApplyBar
        title="Header Manager"
        subtitle="Edit institutional title, accreditation strip, contact numbers, portal links, announcement banner, logo, and CTA button."
        dirty={dirty}
        onApply={handleApply}
        onDiscard={discard}
        appliedBanner={appliedBanner}
      />

      <div className="bg-white border border-[#E8DFF5] rounded-2xl p-6 space-y-6">
        <div>
          <h2 className="text-sm font-bold text-[#171238] mb-3">Institutional Identity &amp; Accreditation</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">College Short Title</label>
              <input
                type="text"
                value={draft.collegeName}
                onChange={(e) => patchHeader({ collegeName: e.target.value })}
                className="w-full px-3.5 py-2 text-xs border border-[#E8DFF5] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">College Subtitle</label>
              <input
                type="text"
                value={draft.collegeSubtitle}
                onChange={(e) => patchHeader({ collegeSubtitle: e.target.value })}
                className="w-full px-3.5 py-2 text-xs border border-[#E8DFF5] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Affiliation Text</label>
              <input
                type="text"
                value={draft.affiliationText}
                onChange={(e) => patchHeader({ affiliationText: e.target.value })}
                className="w-full px-3.5 py-2 text-xs border border-[#E8DFF5] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Approval Text</label>
              <input
                type="text"
                value={draft.approvalText}
                onChange={(e) => patchHeader({ approvalText: e.target.value })}
                className="w-full px-3.5 py-2 text-xs border border-[#E8DFF5] rounded-lg"
              />
            </div>
            <div className="md:col-span-2">
              <MediaImageField
                label="Header Brand Logo (or leave blank for SVG Emblem)"
                value={draft.logoUrl === 'svg-emblem' ? '' : draft.logoUrl}
                folder="Logos"
                compact
                placeholder="svg-emblem or /uploads/Logos/..."
                onChange={(url) => patchHeader({ logoUrl: url || 'svg-emblem' })}
              />
            </div>
          </div>
        </div>

        <div className="border-t border-[#E8DFF5] pt-5">
          <h2 className="text-sm font-bold text-[#171238] mb-3">Contact, Location &amp; Announcement Bar</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Header Phone</label>
              <input
                type="text"
                value={draft.phone}
                onChange={(e) => patchHeader({ phone: e.target.value })}
                className="w-full px-3.5 py-2 text-xs border border-[#E8DFF5] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Secondary / Landline Phone</label>
              <input
                type="text"
                value={draft.secondaryPhone}
                onChange={(e) => patchHeader({ secondaryPhone: e.target.value })}
                className="w-full px-3.5 py-2 text-xs border border-[#E8DFF5] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Header Email</label>
              <input
                type="email"
                value={draft.email}
                onChange={(e) => patchHeader({ email: e.target.value })}
                className="w-full px-3.5 py-2 text-xs border border-[#E8DFF5] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Working Hours</label>
              <input
                type="text"
                value={draft.workingHours}
                onChange={(e) => patchHeader({ workingHours: e.target.value })}
                className="w-full px-3.5 py-2 text-xs border border-[#E8DFF5] rounded-lg"
              />
            </div>
            <div className="md:col-span-2 flex flex-wrap items-end gap-4">
              <div className="flex-1 min-w-[240px]">
                <label className="block text-xs font-semibold mb-1">Top Bar Campus Location</label>
                <input
                  type="text"
                  value={draft.locationShort}
                  onChange={(e) => patchHeader({ locationShort: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs border border-[#E8DFF5] rounded-lg"
                />
              </div>
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer pb-2">
                <input
                  type="checkbox"
                  checked={draft.showLocation !== false}
                  onChange={(e) => patchHeader({ showLocation: e.target.checked })}
                />
                Show Location in Top Bar
              </label>
            </div>
          </div>
        </div>

        {/* Colorful Center Scrollable Notice Ticker Studio */}
        <div className="border-t border-[#E8DFF5] pt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#171238] flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-[#B21A83]" />
                Colorful Center Scrollable Notice Bar
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Displays a vibrant, scrolling notice strip right in the center of the top header bar with clickable notices.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer px-3 py-1.5 rounded-full bg-[#F5F0FC] text-[#52128B]">
              <input
                type="checkbox"
                checked={draft.showAnnouncement}
                onChange={(e) => patchHeader({ showAnnouncement: e.target.checked })}
              />
              Enable Scrollable Notice Ticker
            </label>
          </div>

          {/* Live Ticker Preview */}
          {(() => {
            const activeNotices = (draft.topNotices && draft.topNotices.length > 0
              ? draft.topNotices
              : [
                  {
                    id: 'preview-1',
                    badge: 'NOTICE',
                    text: draft.announcementText || 'Admissions Open 2026–27',
                    link: draft.announcementLink || '/admissions',
                    enabled: true,
                  },
                ]
            ).filter((n) => n.enabled && n.text.trim());
            const previewPalettes: Record<string, string> = {
              'velvet-gold': 'bg-gradient-to-r from-[#52128B] via-[#83157B] to-[#52128B] text-white',
              'crimson-amber': 'bg-gradient-to-r from-[#9F1239] via-[#D97706] to-[#B91C1C] text-white',
              'emerald-mint': 'bg-gradient-to-r from-[#065F46] via-[#0D9488] to-[#047857] text-white',
              'royal-sky': 'bg-gradient-to-r from-[#1E3A8A] via-[#4F46E5] to-[#1D4ED8] text-white',
              custom: '',
            };
            const pCls = previewPalettes[draft.tickerTheme || 'velvet-gold'] ?? previewPalettes['velvet-gold'];
            const pStyle: React.CSSProperties =
              draft.tickerTheme === 'custom'
                ? { backgroundColor: draft.tickerBg || '#52128B', color: draft.tickerTextColor || '#FFFFFF' }
                : {};
            return (
              <div className="bg-[#FCFAFF] border border-[#E8DFF5] rounded-xl p-3 space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-[#B21A83]" /> Live Center Ticker Preview
                </div>
                <div style={pStyle} className={`rounded-full px-3 py-1.5 overflow-hidden ${pCls}`}>
                  <div className="kits-marquee-track gap-8 text-xs font-semibold">
                    {(activeNotices.length > 0 ? [...activeNotices, ...activeNotices] : [{ id: 'empty', badge: 'INFO', text: 'Add a notice below to start scrolling...', link: '/', enabled: true }]).map((n, i) => (
                      <span key={`${n.id}-${i}`} className="inline-flex items-center gap-2 whitespace-nowrap">
                        {n.badge && (
                          <span className="px-2 py-0.5 rounded-full bg-[#F2C34E] text-[#171238] text-[9px] font-extrabold uppercase">
                            {n.badge}
                          </span>
                        )}
                        <span>{n.text}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })()}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div>
              <label className="block font-semibold mb-1">Colorful Ticker Theme</label>
              <select
                value={draft.tickerTheme || 'velvet-gold'}
                onChange={(e) => patchHeader({ tickerTheme: e.target.value as TopBarTickerTheme })}
                className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg bg-white"
              >
                <option value="velvet-gold">Velvet Purple &amp; Gold</option>
                <option value="crimson-amber">Crimson &amp; Festive Amber</option>
                <option value="emerald-mint">Emerald Spotlight</option>
                <option value="royal-sky">Royal Indigo &amp; Sky</option>
                <option value="custom">Custom Colors</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Scroll Speed</label>
              <select
                value={draft.tickerSpeed || 'normal'}
                onChange={(e) =>
                  patchHeader({ tickerSpeed: e.target.value as 'slow' | 'normal' | 'fast' })
                }
                className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg bg-white"
              >
                <option value="slow">Slow &amp; Readable</option>
                <option value="normal">Standard Smooth</option>
                <option value="fast">Fast Headline Scroll</option>
              </select>
            </div>
            {draft.tickerTheme === 'custom' && (
              <>
                <div>
                  <label className="block font-semibold mb-1">Ticker Background</label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={draft.tickerBg || '#52128B'}
                      onChange={(e) => patchHeader({ tickerBg: e.target.value })}
                      className="h-9 w-12 rounded border border-[#E8DFF5]"
                    />
                    <input
                      type="text"
                      value={draft.tickerBg || '#52128B'}
                      onChange={(e) => patchHeader({ tickerBg: e.target.value })}
                      className="flex-1 px-2.5 py-1.5 font-mono border border-[#E8DFF5] rounded-lg"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Ticker Text Color</label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={draft.tickerTextColor || '#FFFFFF'}
                      onChange={(e) => patchHeader({ tickerTextColor: e.target.value })}
                      className="h-9 w-12 rounded border border-[#E8DFF5]"
                    />
                    <input
                      type="text"
                      value={draft.tickerTextColor || '#FFFFFF'}
                      onChange={(e) => patchHeader({ tickerTextColor: e.target.value })}
                      className="flex-1 px-2.5 py-1.5 font-mono border border-[#E8DFF5] rounded-lg"
                    />
                  </div>
                </div>
              </>
            )}
            <div className="flex items-end pb-1">
              <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.tickerPauseOnHover !== false}
                  onChange={(e) => patchHeader({ tickerPauseOnHover: e.target.checked })}
                />
                Pause Scrolling on Hover
              </label>
            </div>
          </div>

          {/* Scrollable Notices List */}
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#171238]">
                Scrollable Notices ({(draft.topNotices || []).length})
              </span>
              <button
                type="button"
                onClick={() => {
                  const baseNotices: TopNoticeItem[] =
                    draft.topNotices && draft.topNotices.length > 0
                      ? draft.topNotices
                      : draft.announcementText
                        ? [
                            {
                              id: 'tn-legacy',
                              badge: 'NOTICE',
                              text: draft.announcementText,
                              link: draft.announcementLink || '/admissions',
                              openInNewTab: draft.announcementOpenInNewTab,
                              enabled: true,
                            },
                          ]
                        : [];
                  const newNotice: TopNoticeItem = {
                    id: `tn-${Date.now()}`,
                    badge: 'NEW',
                    text: 'Important Update: Click to view full details',
                    link: '/news',
                    openInNewTab: false,
                    enabled: true,
                  };
                  patchHeader({ topNotices: [...baseNotices, newNotice] });
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold text-white bg-[#52128B] hover:bg-[#32105B] rounded-lg cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Scrollable Notice
              </button>
            </div>

            {(draft.topNotices || []).map((notice, idx) => (
              <div
                key={notice.id}
                className="bg-[#FCFAFF] border border-[#E8DFF5] rounded-xl p-3 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[#52128B]">#{idx + 1}</span>
                    <label className="inline-flex items-center gap-1 font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notice.enabled}
                        onChange={(e) =>
                          patchHeader({
                            topNotices: (draft.topNotices || []).map((x) =>
                              x.id === notice.id ? { ...x, enabled: e.target.checked } : x
                            ),
                          })
                        }
                      />
                      Active
                    </label>
                    <label className="inline-flex items-center gap-1 font-medium cursor-pointer ml-2">
                      <input
                        type="checkbox"
                        checked={Boolean(notice.openInNewTab)}
                        onChange={(e) =>
                          patchHeader({
                            topNotices: (draft.topNotices || []).map((x) =>
                              x.id === notice.id ? { ...x, openInNewTab: e.target.checked } : x
                            ),
                          })
                        }
                      />
                      New Tab
                    </label>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() =>
                        patchHeader({
                          topNotices: reorderItems(draft.topNotices || [], idx, idx - 1),
                        })
                      }
                      className="p-1 rounded hover:bg-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === (draft.topNotices || []).length - 1}
                      onClick={() =>
                        patchHeader({
                          topNotices: reorderItems(draft.topNotices || [], idx, idx + 1),
                        })
                      }
                      className="p-1 rounded hover:bg-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        patchHeader({
                          topNotices: (draft.topNotices || []).filter((x) => x.id !== notice.id),
                        })
                      }
                      className="p-1 text-red-600 rounded hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      value={notice.badge || ''}
                      onChange={(e) =>
                        patchHeader({
                          topNotices: (draft.topNotices || []).map((x) =>
                            x.id === notice.id ? { ...x, badge: e.target.value } : x
                          ),
                        })
                      }
                      placeholder="Badge (NEW)"
                      className="w-full px-2.5 py-1.5 font-bold border border-[#E8DFF5] rounded-lg bg-white"
                    />
                  </div>
                  <div className="sm:col-span-6">
                    <input
                      type="text"
                      value={notice.text}
                      onChange={(e) =>
                        patchHeader({
                          topNotices: (draft.topNotices || []).map((x) =>
                            x.id === notice.id ? { ...x, text: e.target.value } : x
                          ),
                        })
                      }
                      placeholder="Notice headline text..."
                      className="w-full px-2.5 py-1.5 border border-[#E8DFF5] rounded-lg bg-white"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <input
                      type="text"
                      value={notice.link}
                      onChange={(e) =>
                        patchHeader({
                          topNotices: (draft.topNotices || []).map((x) =>
                            x.id === notice.id ? { ...x, link: e.target.value } : x
                          ),
                        })
                      }
                      placeholder="/admissions or https://..."
                      className="w-full px-2.5 py-1.5 font-mono border border-[#E8DFF5] rounded-lg bg-white"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Editable Top Bar Portal Links & Language Switcher */}
        <div className="border-t border-[#E8DFF5] pt-5 space-y-5">
          <h2 className="text-sm font-bold text-[#171238]">
            Top Header Utility Portals, Language &amp; Action CTA
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {/* Exam Portal */}
            <div className="bg-[#FCFAFF] border border-[#E8DFF5] rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between font-bold text-[#171238]">
                <span>Examination Link</span>
                <label className="inline-flex items-center gap-1 font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.showExamPortal !== false}
                    onChange={(e) => patchHeader({ showExamPortal: e.target.checked })}
                  />
                  Show
                </label>
              </div>
              <input
                type="text"
                value={draft.examPortalLabel}
                onChange={(e) => patchHeader({ examPortalLabel: e.target.value })}
                placeholder="Examination"
                className="w-full px-2.5 py-1.5 border border-[#E8DFF5] rounded-lg bg-white"
              />
              <input
                type="text"
                value={draft.examPortalUrl}
                onChange={(e) => patchHeader({ examPortalUrl: e.target.value })}
                placeholder="/academics/examination-cell or https://..."
                className="w-full px-2.5 py-1.5 font-mono border border-[#E8DFF5] rounded-lg bg-white"
              />
              <label className="inline-flex items-center gap-1 font-medium cursor-pointer text-[11px]">
                <input
                  type="checkbox"
                  checked={Boolean(draft.examPortalOpenInNewTab)}
                  onChange={(e) => patchHeader({ examPortalOpenInNewTab: e.target.checked })}
                />
                Open in new tab
              </label>
            </div>

            {/* Student Portal */}
            <div className="bg-[#FCFAFF] border border-[#E8DFF5] rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between font-bold text-[#171238]">
                <span>Student Portal Link</span>
                <label className="inline-flex items-center gap-1 font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.showStudentPortal !== false}
                    onChange={(e) => patchHeader({ showStudentPortal: e.target.checked })}
                  />
                  Show
                </label>
              </div>
              <input
                type="text"
                value={draft.studentPortalLabel}
                onChange={(e) => patchHeader({ studentPortalLabel: e.target.value })}
                placeholder="Student Portal"
                className="w-full px-2.5 py-1.5 border border-[#E8DFF5] rounded-lg bg-white"
              />
              <input
                type="text"
                value={draft.studentPortalUrl}
                onChange={(e) => patchHeader({ studentPortalUrl: e.target.value })}
                placeholder="/academics/syllabus or https://..."
                className="w-full px-2.5 py-1.5 font-mono border border-[#E8DFF5] rounded-lg bg-white"
              />
              <label className="inline-flex items-center gap-1 font-medium cursor-pointer text-[11px]">
                <input
                  type="checkbox"
                  checked={Boolean(draft.studentPortalOpenInNewTab)}
                  onChange={(e) => patchHeader({ studentPortalOpenInNewTab: e.target.checked })}
                />
                Open in new tab
              </label>
            </div>

            {/* Staff / Faculty Portal */}
            <div className="bg-[#FCFAFF] border border-[#E8DFF5] rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between font-bold text-[#171238]">
                <span>3rd Portal Link (Faculty/Staff)</span>
                <label className="inline-flex items-center gap-1 font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(draft.showStaffPortal)}
                    onChange={(e) => patchHeader({ showStaffPortal: e.target.checked })}
                  />
                  Show
                </label>
              </div>
              <input
                type="text"
                value={draft.staffPortalLabel}
                onChange={(e) => patchHeader({ staffPortalLabel: e.target.value })}
                placeholder="Faculty Portal"
                className="w-full px-2.5 py-1.5 border border-[#E8DFF5] rounded-lg bg-white"
              />
              <input
                type="text"
                value={draft.staffPortalUrl}
                onChange={(e) => patchHeader({ staffPortalUrl: e.target.value })}
                placeholder="/faculty or https://..."
                className="w-full px-2.5 py-1.5 font-mono border border-[#E8DFF5] rounded-lg bg-white"
              />
              <label className="inline-flex items-center gap-1 font-medium cursor-pointer text-[11px]">
                <input
                  type="checkbox"
                  checked={Boolean(draft.staffPortalOpenInNewTab)}
                  onChange={(e) => patchHeader({ staffPortalOpenInNewTab: e.target.checked })}
                />
                Open in new tab
              </label>
            </div>
          </div>

          <ActionButtonEditorList
            title="Additional Top-Right Portal Links"
            subtitle="Add more clickable links next to Examination & Student Portal (e.g. Alumni, Regulatory Disclosures, NIRF, External ERP)."
            buttons={draft.topBarLinks || []}
            onChange={(nextLinks) => patchHeader({ topBarLinks: nextLinks })}
            defaultPlacement="header_bar"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E8DFF5]">
            <div>
              <label className="block text-xs font-semibold mb-1">Language Selector Options (Comma-separated)</label>
              <input
                type="text"
                value={(draft.languages && draft.languages.length > 0 ? draft.languages : ['English', 'Telugu']).join(', ')}
                onChange={(e) =>
                  patchHeader({
                    languages: e.target.value
                      .split(',')
                      .map((x) => x.trim())
                      .filter(Boolean),
                  })
                }
                placeholder="English, Telugu"
                className="w-full px-3.5 py-2 text-xs border border-[#E8DFF5] rounded-lg"
              />
            </div>
            <div className="flex flex-wrap items-end gap-5 pb-2">
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.showLanguageSelector !== false}
                  onChange={(e) => patchHeader({ showLanguageSelector: e.target.checked })}
                />
                Show Language Dropdown in Top Bar
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.sticky}
                  onChange={(e) => patchHeader({ sticky: e.target.checked })}
                />
                Enable Sticky Header on Scroll
              </label>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Main Header CTA Label</label>
              <input
                type="text"
                value={draft.applyButtonLabel}
                onChange={(e) => patchHeader({ applyButtonLabel: e.target.value })}
                className="w-full px-3.5 py-2 text-xs border border-[#E8DFF5] rounded-lg"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold">Main Header CTA Route (/path or https://...)</label>
                <label className="inline-flex items-center gap-1 text-[11px] font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(draft.applyButtonOpenInNewTab)}
                    onChange={(e) => patchHeader({ applyButtonOpenInNewTab: e.target.checked })}
                  />
                  New Tab
                </label>
              </div>
              <input
                type="text"
                value={draft.applyButtonPath}
                onChange={(e) => patchHeader({ applyButtonPath: e.target.value })}
                className="w-full px-3.5 py-2 text-xs font-mono border border-[#E8DFF5] rounded-lg"
              />
            </div>
          </div>

          <div className="mt-4">
            <ActionButtonEditorList
              title="Additional Header Action Buttons"
              subtitle="Place extra styled CTA buttons in the Top Strip or beside the Main Header Apply Now button."
              buttons={draft.extraButtons || []}
              onChange={(nextBtns) => patchHeader({ extraButtons: nextBtns })}
              defaultPlacement="nav_right"
              placementOptions={[
                { value: 'nav_right', label: 'Header Main Bar (Beside Apply Now)' },
                { value: 'header_bar', label: 'Top Announcement / Portal Strip' },
              ]}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export const NavigationManager: React.FC = () => {
  const { state, updateState } = useCms();
  const sortedSource = useMemo(
    () => [...state.navigation].sort((a, b) => a.order - b.order),
    [state.navigation]
  );
  const { draft, setDraft, dirty, discard, appliedBanner, notifyApplied } =
    useAdminDraft<NavItem[]>(sortedSource);

  const [newLabel, setNewLabel] = useState('');
  const [newPath, setNewPath] = useState('/');
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const addMenu = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim()) return;
    const item: NavItem = {
      id: `nav-${Date.now()}`,
      label: newLabel.trim(),
      path: newPath.trim() || '/',
      order: draft.length + 1,
      enabled: true,
    };
    setDraft((prev) => normalizeNavOrder([...prev, item]));
    setNewLabel('');
    setNewPath('/');
  };

  const addSubItem = (parentId: string) => {
    setDraft((prev) =>
      normalizeNavOrder(
        prev.map((item) => {
          if (item.id !== parentId) return item;
          const children = item.children || [];
          return {
            ...item,
            children: [
              ...children,
              {
                id: `sub-${Date.now()}`,
                label: 'New Submenu',
                path: item.path,
                order: children.length + 1,
                enabled: true,
              },
            ],
          };
        })
      )
    );
  };

  const handleApply = async () => {
    const normalized = normalizeNavOrder(draft);
    const res = await updateState(
      (prev) => ({ ...prev, navigation: normalized }),
      { action: `Applied navigation menus (${normalized.length} top items)`, module: 'Navigation' }
    );
    if (res.ok) {
      notifyApplied('Navigation menu hierarchy applied and published.');
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <AdminApplyBar
        title="Navigation & Menu Manager"
        subtitle="Drag and drop or reorder menus, manage nested dropdowns, and click Apply Changes to publish."
        dirty={dirty}
        onApply={handleApply}
        onDiscard={discard}
        appliedBanner={appliedBanner}
      />

      <form onSubmit={addMenu} className="bg-white border border-[#E8DFF5] rounded-2xl p-4 flex flex-wrap gap-3">
        <input
          type="text"
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          placeholder="New menu label (e.g. Research)"
          className="flex-1 min-w-[180px] px-3.5 py-2 text-xs border border-[#E8DFF5] rounded-lg"
        />
        <input
          type="text"
          value={newPath}
          onChange={(e) => setNewPath(e.target.value)}
          placeholder="/path"
          className="w-48 px-3.5 py-2 text-xs font-mono border border-[#E8DFF5] rounded-lg"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#52128B] rounded-lg cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Add Menu Item
        </button>
      </form>

      <div className="space-y-3">
        {draft.map((item, idx) => (
          <div
            key={item.id}
            draggable
            onDragStart={() => setDragIndex(idx)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (dragIndex === null) return;
              setDraft((prev) => normalizeNavOrder(reorderItems(prev, dragIndex, idx)));
              setDragIndex(null);
            }}
            className="bg-white border border-[#E8DFF5] rounded-xl p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center gap-3">
              <GripVertical className="w-4 h-4 text-slate-400 cursor-grab" />
              <input
                type="text"
                value={item.label}
                aria-label={`Menu label ${item.label}`}
                onChange={(e) =>
                  setDraft((prev) =>
                    prev.map((n) => (n.id === item.id ? { ...n, label: e.target.value } : n))
                  )
                }
                className="px-2.5 py-1.5 text-xs font-semibold border border-[#E8DFF5] rounded-lg w-40"
              />
              <input
                type="text"
                value={item.path}
                aria-label={`Menu path ${item.label}`}
                onChange={(e) =>
                  setDraft((prev) =>
                    prev.map((n) => (n.id === item.id ? { ...n, path: e.target.value } : n))
                  )
                }
                className="px-2.5 py-1.5 text-xs font-mono border border-[#E8DFF5] rounded-lg flex-1 min-w-[140px]"
              />
              <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={item.enabled}
                  onChange={(e) =>
                    setDraft((prev) =>
                      prev.map((n) => (n.id === item.id ? { ...n, enabled: e.target.checked } : n))
                    )
                  }
                />
                Visible
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!item.openInNewTab}
                  onChange={(e) =>
                    setDraft((prev) =>
                      prev.map((n) => (n.id === item.id ? { ...n, openInNewTab: e.target.checked } : n))
                    )
                  }
                />
                New Tab
              </label>

              <div className="flex items-center gap-1 ml-auto">
                <button
                  type="button"
                  onClick={() => idx > 0 && setDraft(normalizeNavOrder(reorderItems(draft, idx, idx - 1)))}
                  aria-label={`Move ${item.label} up`}
                  className="p-1.5 rounded hover:bg-[#F5F0FC] cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    idx < draft.length - 1 &&
                    setDraft(normalizeNavOrder(reorderItems(draft, idx, idx + 1)))
                  }
                  aria-label={`Move ${item.label} down`}
                  className="p-1.5 rounded hover:bg-[#F5F0FC] cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => addSubItem(item.id)}
                  className="px-2.5 py-1 text-[11px] font-semibold text-[#52128B] bg-[#F5F0FC] rounded-lg cursor-pointer"
                >
                  + Submenu
                </button>
                <button
                  type="button"
                  onClick={() => setDraft((prev) => normalizeNavOrder(prev.filter((n) => n.id !== item.id)))}
                  aria-label={`Delete ${item.label}`}
                  className="p-1.5 rounded text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {item.children && item.children.length > 0 && (
              <div className="pl-8 space-y-2 border-l-2 border-[#E8DFF5] ml-2">
                {item.children.map((sub) => (
                  <div key={sub.id} className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={sub.label}
                      onChange={(e) =>
                        setDraft((prev) =>
                          prev.map((n) =>
                            n.id === item.id
                              ? {
                                  ...n,
                                  children: n.children?.map((c) =>
                                    c.id === sub.id ? { ...c, label: e.target.value } : c
                                  ),
                                }
                              : n
                          )
                        )
                      }
                      className="px-2.5 py-1 text-xs border border-[#E8DFF5] rounded w-44"
                    />
                    <input
                      type="text"
                      value={sub.path}
                      onChange={(e) =>
                        setDraft((prev) =>
                          prev.map((n) =>
                            n.id === item.id
                              ? {
                                  ...n,
                                  children: n.children?.map((c) =>
                                    c.id === sub.id ? { ...c, path: e.target.value } : c
                                  ),
                                }
                              : n
                          )
                        )
                      }
                      className="px-2.5 py-1 text-xs font-mono border border-[#E8DFF5] rounded flex-1"
                    />
                    <label className="text-[11px] flex items-center gap-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sub.enabled}
                        onChange={(e) =>
                          setDraft((prev) =>
                            prev.map((n) =>
                              n.id === item.id
                                ? {
                                    ...n,
                                    children: n.children?.map((c) =>
                                      c.id === sub.id ? { ...c, enabled: e.target.checked } : c
                                    ),
                                  }
                                : n
                            )
                          )
                        }
                      />
                      Show
                    </label>
                    <label className="text-[11px] flex items-center gap-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(sub.openInNewTab)}
                        onChange={(e) =>
                          setDraft((prev) =>
                            prev.map((n) =>
                              n.id === item.id
                                ? {
                                    ...n,
                                    children: n.children?.map((c) =>
                                      c.id === sub.id ? { ...c, openInNewTab: e.target.checked } : c
                                    ),
                                  }
                                : n
                            )
                          )
                        }
                      />
                      New Tab
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) =>
                          prev.map((n) =>
                            n.id === item.id
                              ? { ...n, children: n.children?.filter((c) => c.id !== sub.id) }
                              : n
                          )
                        )
                      }
                      aria-label={`Delete submenu ${sub.label}`}
                      className="p-1 text-red-500 hover:bg-red-50 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export const FooterManager: React.FC = () => {
  const { state, updateState } = useCms();
  const { draft, setDraft, dirty, discard, appliedBanner, notifyApplied } =
    useAdminDraft<FooterConfig>(state.footer);

  const patchFooter = (patch: Partial<FooterConfig>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  };

  const addColumn = () => {
    patchFooter({
      columns: [
        ...draft.columns,
        {
          id: `fc-${Date.now()}`,
          title: 'New Column',
          links: [{ id: `fl-${Date.now()}`, label: 'Home', path: '/' }],
        },
      ],
    });
  };

  const handleApply = async () => {
    const res = await updateState(
      (prev) => ({ ...prev, footer: draft }),
      { action: 'Applied footer columns, links, and attribution settings', module: 'Footer' }
    );
    if (res.ok) {
      notifyApplied('Footer columns, links, and contact details updated live.');
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <AdminApplyBar
        title="Footer Manager"
        subtitle="Manage footer columns, links, contact details, custom accreditation blocks, copyright, and colors."
        dirty={dirty}
        onApply={handleApply}
        onDiscard={discard}
        appliedBanner={appliedBanner}
        extraActions={
          <button
            type="button"
            onClick={addColumn}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#52128B] bg-white border border-[#E8DFF5] hover:bg-[#F5F0FC] rounded-full cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Footer Column
          </button>
        }
      />

      <div className="bg-white border border-[#E8DFF5] rounded-2xl p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold mb-1">Institutional Intro Text</label>
          <textarea
            rows={2}
            value={draft.introText}
            onChange={(e) => patchFooter({ introText: e.target.value })}
            className="w-full px-3.5 py-2 text-xs border border-[#E8DFF5] rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Footer Phone</label>
          <input
            type="text"
            value={draft.phone}
            onChange={(e) => patchFooter({ phone: e.target.value })}
            className="w-full px-3.5 py-2 text-xs border border-[#E8DFF5] rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Footer Email</label>
          <input
            type="text"
            value={draft.email}
            onChange={(e) => patchFooter({ email: e.target.value })}
            className="w-full px-3.5 py-2 text-xs border border-[#E8DFF5] rounded-lg"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold mb-1">Footer Address</label>
          <input
            type="text"
            value={draft.address}
            onChange={(e) => patchFooter({ address: e.target.value })}
            className="w-full px-3.5 py-2 text-xs border border-[#E8DFF5] rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Custom Recognition Block Title</label>
          <input
            type="text"
            value={draft.customBlockTitle}
            onChange={(e) => patchFooter({ customBlockTitle: e.target.value })}
            className="w-full px-3.5 py-2 text-xs border border-[#E8DFF5] rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Custom Recognition Block Content</label>
          <input
            type="text"
            value={draft.customBlockContent}
            onChange={(e) => patchFooter({ customBlockContent: e.target.value })}
            className="w-full px-3.5 py-2 text-xs border border-[#E8DFF5] rounded-lg"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold mb-1">Copyright Text</label>
          <input
            type="text"
            value={draft.copyrightText}
            onChange={(e) => patchFooter({ copyrightText: e.target.value })}
            className="w-full px-3.5 py-2 text-xs border border-[#E8DFF5] rounded-lg"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {draft.columns.map((col) => (
          <div key={col.id} className="bg-white border border-[#E8DFF5] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <input
                type="text"
                value={col.title}
                onChange={(e) =>
                  patchFooter({
                    columns: draft.columns.map((c) => (c.id === col.id ? { ...c, title: e.target.value } : c)),
                  })
                }
                className="font-bold text-sm border-b border-[#E8DFF5] focus:outline-none flex-1"
              />
              <button
                type="button"
                onClick={() => patchFooter({ columns: draft.columns.filter((c) => c.id !== col.id) })}
                aria-label={`Remove ${col.title}`}
                className="p-1 text-red-500 hover:bg-red-50 rounded cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="space-y-2">
              {col.links.map((lnk) => (
                <div key={lnk.id} className="space-y-1">
                  <div className="flex gap-1.5 items-center">
                    <input
                      type="text"
                      value={lnk.label}
                      onChange={(e) =>
                        patchFooter({
                          columns: draft.columns.map((c) =>
                            c.id === col.id
                              ? {
                                  ...c,
                                  links: c.links.map((l) =>
                                    l.id === lnk.id ? { ...l, label: e.target.value } : l
                                  ),
                                }
                              : c
                          ),
                        })
                      }
                      className="w-1/2 px-2 py-1 text-xs border border-[#E8DFF5] rounded"
                    />
                    <input
                      type="text"
                      value={lnk.path}
                      onChange={(e) =>
                        patchFooter({
                          columns: draft.columns.map((c) =>
                            c.id === col.id
                              ? {
                                  ...c,
                                  links: c.links.map((l) =>
                                    l.id === lnk.id ? { ...l, path: e.target.value } : l
                                  ),
                                }
                              : c
                          ),
                        })
                      }
                      placeholder="/path or https://..."
                      className="w-1/2 px-2 py-1 text-xs font-mono border border-[#E8DFF5] rounded"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        patchFooter({
                          columns: draft.columns.map((c) =>
                            c.id === col.id ? { ...c, links: c.links.filter((l) => l.id !== lnk.id) } : c
                          ),
                        })
                      }
                      aria-label={`Delete link ${lnk.label}`}
                      className="p-1 text-red-500 hover:bg-red-50 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                  <label className="inline-flex items-center gap-1 text-[11px] text-slate-600 cursor-pointer pl-0.5">
                    <input
                      type="checkbox"
                      checked={Boolean(lnk.openInNewTab)}
                      onChange={(e) =>
                        patchFooter({
                          columns: draft.columns.map((c) =>
                            c.id === col.id
                              ? {
                                  ...c,
                                  links: c.links.map((l) =>
                                    l.id === lnk.id ? { ...l, openInNewTab: e.target.checked } : l
                                  ),
                                }
                              : c
                          ),
                        })
                      }
                    />
                    <ExternalLink className="w-3 h-3" /> Open in new tab
                  </label>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() =>
                patchFooter({
                  columns: draft.columns.map((c) =>
                    c.id === col.id
                      ? {
                          ...c,
                          links: [...c.links, { id: `fl-${Date.now()}`, label: 'New Link', path: '/' }],
                        }
                      : c
                  ),
                })
              }
              className="text-xs font-semibold text-[#52128B] hover:underline cursor-pointer"
            >
              + Add Link
            </button>
          </div>
        ))}
      </div>

      <ActionButtonEditorList
        title="Custom Footer Action Buttons"
        subtitle="Add custom buttons inside the footer brand column (e.g. PCI Disclosure, Brochures, External Portals)."
        buttons={draft.extraButtons || []}
        onChange={(nextBtns) => patchFooter({ extraButtons: nextBtns })}
        defaultPlacement="footer_bottom"
      />
    </div>
  );
};
