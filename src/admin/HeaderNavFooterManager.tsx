import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  GripVertical,
  Plus,
  Trash2,
} from 'lucide-react';
import { useCms } from '../app/providers/CmsContext';
import type { FooterConfig, HeaderConfig, NavItem } from '../types/cms';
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
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1">Top Bar Campus Location</label>
              <input
                type="text"
                value={draft.locationShort}
                onChange={(e) => patchHeader({ locationShort: e.target.value })}
                className="w-full px-3.5 py-2 text-xs border border-[#E8DFF5] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Top Announcement Text</label>
              <input
                type="text"
                value={draft.announcementText}
                onChange={(e) => patchHeader({ announcementText: e.target.value })}
                className="w-full px-3.5 py-2 text-xs border border-[#E8DFF5] rounded-lg"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold">Announcement Link (/path or https://...)</label>
                <label className="inline-flex items-center gap-1 text-[11px] font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(draft.announcementOpenInNewTab)}
                    onChange={(e) => patchHeader({ announcementOpenInNewTab: e.target.checked })}
                  />
                  New Tab
                </label>
              </div>
              <input
                type="text"
                value={draft.announcementLink}
                onChange={(e) => patchHeader({ announcementLink: e.target.value })}
                placeholder="/admissions or https://..."
                className="w-full px-3.5 py-2 text-xs font-mono border border-[#E8DFF5] rounded-lg"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-[#E8DFF5] pt-5">
          <h2 className="text-sm font-bold text-[#171238] mb-3">Quick Utility Portals &amp; Action CTA</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Exam Portal Label</label>
              <input
                type="text"
                value={draft.examPortalLabel}
                onChange={(e) => patchHeader({ examPortalLabel: e.target.value })}
                className="w-full px-3.5 py-2 text-xs border border-[#E8DFF5] rounded-lg"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold">Exam Portal URL (/path or https://...)</label>
                <label className="inline-flex items-center gap-1 text-[11px] font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(draft.examPortalOpenInNewTab)}
                    onChange={(e) => patchHeader({ examPortalOpenInNewTab: e.target.checked })}
                  />
                  New Tab
                </label>
              </div>
              <input
                type="text"
                value={draft.examPortalUrl}
                onChange={(e) => patchHeader({ examPortalUrl: e.target.value })}
                className="w-full px-3.5 py-2 text-xs font-mono border border-[#E8DFF5] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Student Portal Label</label>
              <input
                type="text"
                value={draft.studentPortalLabel}
                onChange={(e) => patchHeader({ studentPortalLabel: e.target.value })}
                className="w-full px-3.5 py-2 text-xs border border-[#E8DFF5] rounded-lg"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold">Student Portal URL (/path or https://...)</label>
                <label className="inline-flex items-center gap-1 text-[11px] font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(draft.studentPortalOpenInNewTab)}
                    onChange={(e) => patchHeader({ studentPortalOpenInNewTab: e.target.checked })}
                  />
                  New Tab
                </label>
              </div>
              <input
                type="text"
                value={draft.studentPortalUrl}
                onChange={(e) => patchHeader({ studentPortalUrl: e.target.value })}
                className="w-full px-3.5 py-2 text-xs font-mono border border-[#E8DFF5] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">CTA Button Label</label>
              <input
                type="text"
                value={draft.applyButtonLabel}
                onChange={(e) => patchHeader({ applyButtonLabel: e.target.value })}
                className="w-full px-3.5 py-2 text-xs border border-[#E8DFF5] rounded-lg"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold">CTA Target Route (/path or https://...)</label>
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
            <div className="sm:col-span-2 flex flex-wrap gap-6 pt-2">
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.sticky}
                  onChange={(e) => patchHeader({ sticky: e.target.checked })}
                />
                Enable Sticky Header on Scroll
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.showAnnouncement}
                  onChange={(e) => patchHeader({ showAnnouncement: e.target.checked })}
                />
                Show Top Announcement Bar
              </label>
            </div>
          </div>

          <div className="mt-5">
            <ActionButtonEditorList
              title="Additional Header & Top-Bar Action Buttons"
              subtitle="Place extra CTA buttons in the Top Utility Strip or beside the Main Header Apply Now button."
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
