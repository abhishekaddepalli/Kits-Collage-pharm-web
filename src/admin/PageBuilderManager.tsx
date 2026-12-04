import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  Plus,
  Trash2,
} from 'lucide-react';
import { useCms } from '../app/providers/CmsContext';
import type {
  ActionButtonVariant,
  CmsPage,
  FontChoice,
  ImageOverlayPosition,
  ImageOverlayStyle,
  PageSection,
  SectionType,
} from '../types/cms';
import { normalizeSectionOrder, reorderItems } from '../utils/cmsStoreLogic';
import { slugifyText } from '../utils/validation';
import { ActionButtonEditorList } from './components/ActionButtonEditorList';
import { AdminApplyBar } from './components/AdminApplyBar';
import { MediaImageField } from './components/MediaImageField';
import { useAdminDraft } from './components/useAdminDraft';

const SECTION_TYPES: { value: SectionType; label: string }[] = [
  { value: 'hero', label: 'Hero Section' },
  { value: 'image_text', label: 'Image with Text' },
  { value: 'text', label: 'Rich Text Section' },
  { value: 'stats', label: 'Statistics Strip' },
  { value: 'card_grid', label: 'Card Grid' },
  { value: 'programs', label: 'Program Cards' },
  { value: 'departments', label: 'Department Cards' },
  { value: 'gallery', label: 'Photo Gallery' },
  { value: 'testimonials', label: 'Testimonials' },
  { value: 'news', label: 'News List' },
  { value: 'events', label: 'Event List' },
  { value: 'cta_banner', label: 'CTA Banner' },
  { value: 'contact', label: 'Contact Section' },
  { value: 'faq', label: 'FAQ Block' },
  { value: 'video', label: 'Video Section' },
  { value: 'custom', label: 'Custom Content Block' },
];

export const PagesListManager: React.FC = () => {
  const { state, updateState, adminPanelPath } = useCms();
  const { draft, setDraft, dirty, discard, appliedBanner, notifyApplied } =
    useAdminDraft<CmsPage[]>(state.pages);
  const navigate = useNavigate();
  const [newTitle, setNewTitle] = useState('');

  const createPage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const slug = `/p/${slugifyText(newTitle)}`;
    const newPage: CmsPage = {
      id: `page-${Date.now()}`,
      title: newTitle.trim(),
      slug,
      status: 'published',
      enabled: true,
      seoTitle: `${newTitle.trim()} | KITS College of Pharmacy`,
      seoDescription: '',
      updatedAt: new Date().toISOString().slice(0, 10),
      sections: [
        {
          id: `sec-${Date.now()}`,
          type: 'text',
          title: newTitle.trim(),
          body: 'Edit this section content inside the Visual Section Builder.',
          background: 'white',
          paddingY: 'md',
          hidden: false,
          order: 1,
        },
      ],
    };
    const res = await updateState(
      (prev) => ({ ...prev, pages: [newPage, ...prev.pages] }),
      { action: `Created CMS page "${newPage.title}"`, module: 'Pages' }
    );
    if (res.ok) {
      setNewTitle('');
      navigate(`${adminPanelPath}/pages/${newPage.id}`);
    }
  };

  const duplicatePage = (page: CmsPage) => {
    const copy: CmsPage = {
      ...page,
      id: `page-${Date.now()}`,
      title: `${page.title} (Copy)`,
      slug: `/p/${slugifyText(page.title)}-copy-${Date.now().toString().slice(-4)}`,
      status: 'draft',
      isSystemRoute: false,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    setDraft((prev) => [copy, ...prev]);
  };

  const handleApply = async () => {
    const res = await updateState(
      (prev) => ({ ...prev, pages: draft }),
      { action: `Applied pages status & structure (${draft.length} pages)`, module: 'Pages' }
    );
    if (res.ok) {
      notifyApplied('Page statuses and structure updated.');
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <AdminApplyBar
        title="Pages & Content Management"
        subtitle="Create custom pages, toggle publication status, and open the Visual Section Builder. Click Apply Changes to commit list edits."
        dirty={dirty}
        onApply={handleApply}
        onDiscard={discard}
        appliedBanner={appliedBanner}
      />

      <form onSubmit={createPage} className="bg-white border border-[#E8DFF5] rounded-2xl p-4 flex flex-wrap gap-3">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="New page title (e.g. Research & Innovation Cell)"
          className="flex-1 min-w-[200px] px-3.5 py-2 text-xs border border-[#E8DFF5] rounded-lg"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#52128B] rounded-lg cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Create &amp; Build Page
        </button>
      </form>

      <div className="bg-white border border-[#E8DFF5] rounded-2xl overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="border-b border-[#E8DFF5] text-slate-500 bg-[#FCFAFF]">
            <tr>
              <th className="py-3 px-4">Page Title</th>
              <th className="py-3 px-4">URL Slug</th>
              <th className="py-3 px-4">Sections</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Updated</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {draft.map((p) => (
              <tr key={p.id}>
                <td className="py-3 px-4 font-bold text-[#171238]">{p.title}</td>
                <td className="py-3 px-4 font-mono text-slate-600">{p.slug}</td>
                <td className="py-3 px-4 tabular-nums">{p.sections.length}</td>
                <td className="py-3 px-4">
                  <select
                    aria-label={`Status for ${p.title}`}
                    value={p.status}
                    onChange={(e) =>
                      setDraft((prev) =>
                        prev.map((pg) =>
                          pg.id === p.id ? { ...pg, status: e.target.value as CmsPage['status'] } : pg
                        )
                      )
                    }
                    className="px-2 py-1 text-xs border border-[#E8DFF5] rounded bg-white"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="scheduled">Scheduled</option>
                  </select>
                </td>
                <td className="py-3 px-4 tabular-nums text-slate-500">{p.updatedAt}</td>
                <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                  <Link
                    to={`${adminPanelPath}/pages/${p.id}`}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-[#52128B] rounded-lg"
                  >
                    Open Builder
                  </Link>
                  <button
                    type="button"
                    onClick={() => duplicatePage(p)}
                    aria-label={`Duplicate ${p.title}`}
                    className="p-1.5 text-slate-600 hover:bg-[#F5F0FC] rounded cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  {!p.isSystemRoute && (
                    <button
                      type="button"
                      onClick={() => setDraft((prev) => prev.filter((pg) => pg.id !== p.id))}
                      aria-label={`Delete ${p.title}`}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const PageBuilderDetail: React.FC = () => {
  const { id } = useParams();
  const { state, updateState, adminPanelPath } = useCms();
  const sourcePage = state.pages.find((p) => p.id === id);

  if (!sourcePage) {
    return (
      <div className="p-6 bg-white rounded-xl border border-[#E8DFF5] space-y-3">
        <p className="text-sm font-semibold">Page not found.</p>
        <Link to={`${adminPanelPath}/pages`} className="text-xs text-[#52128B] font-semibold">
          ← Back to Pages
        </Link>
      </div>
    );
  }

  return <PageBuilderEditor key={sourcePage.id} sourcePage={sourcePage} />;
};

const PageBuilderEditor: React.FC<{ sourcePage: CmsPage }> = ({ sourcePage }) => {
  const { updateState, adminPanelPath } = useCms();
  const { draft, setDraft, dirty, discard, appliedBanner, notifyApplied } =
    useAdminDraft<CmsPage>(sourcePage);
  const [newSectionType, setNewSectionType] = useState<SectionType>('image_text');

  const patchPage = (patch: Partial<CmsPage>) => {
    setDraft((prev) => ({
      ...prev,
      ...patch,
      updatedAt: new Date().toISOString().slice(0, 10),
    }));
  };

  const addSection = () => {
    const newSec: PageSection = {
      id: `sec-${Date.now()}`,
      type: newSectionType,
      title: `New ${SECTION_TYPES.find((t) => t.value === newSectionType)?.label || 'Section'}`,
      subtitle: '',
      body: 'Add section prose content without writing HTML or CSS.',
      imageUrl: '',
      imageAlt: '',
      background: 'white',
      paddingY: 'md',
      hidden: false,
      order: draft.sections.length + 1,
      ctaLabel: '',
      ctaLink: '/admissions',
      items:
        newSectionType === 'card_grid' || newSectionType === 'stats' || newSectionType === 'faq'
          ? [{ title: 'Item Heading', description: 'Describe feature or statistic.' }]
          : [],
    };
    patchPage({ sections: [...draft.sections, newSec] });
  };

  const patchSection = (secId: string, patch: Partial<PageSection>) => {
    patchPage({
      sections: draft.sections.map((s) => (s.id === secId ? { ...s, ...patch } : s)),
    });
  };

  const sortedSections = [...draft.sections].sort((a, b) => a.order - b.order);

  const handleApply = async () => {
    const normalized = {
      ...draft,
      sections: normalizeSectionOrder(sortedSections),
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    const res = await updateState(
      (prev) => ({
        ...prev,
        pages: prev.pages.map((p) => (p.id === normalized.id ? normalized : p)),
      }),
      { action: `Applied Page Builder edits for "${normalized.title}"`, module: 'Page Builder' }
    );
    if (res.ok) {
      notifyApplied(`Page "${normalized.title}" saved and published.`);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <div>
        <Link
          to={`${adminPanelPath}/pages`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#52128B] hover:underline mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Pages
        </Link>
        <AdminApplyBar
          title={`Visual Section Builder: ${draft.title}`}
          subtitle="Upload section images, customize backgrounds, CTAs, cards, and SEO metadata. Click Apply Changes to publish."
          dirty={dirty}
          onApply={handleApply}
          onDiscard={discard}
          appliedBanner={appliedBanner}
          extraActions={
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`${adminPanelPath}/principal-message`}
                className="px-3.5 py-2 text-xs font-semibold text-[#52128B] bg-[#F5F0FC] border border-[#E8DFF5] hover:bg-[#ECE2FA] rounded-full"
              >
                Principal&apos;s Message Studio
              </Link>
              <Link
                to={draft.slug}
                target="_blank"
                className="px-4 py-2 text-xs font-semibold text-[#52128B] bg-white border border-[#E8DFF5] hover:bg-[#F5F0FC] rounded-full"
              >
                Preview Page →
              </Link>
            </div>
          }
        />
      </div>

      {/* Page Metadata */}
      <div className="bg-white border border-[#E8DFF5] rounded-2xl p-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div>
          <label className="block font-semibold mb-1">Page Title</label>
          <input
            type="text"
            value={draft.title}
            onChange={(e) => patchPage({ title: e.target.value })}
            className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Page URL Slug</label>
          <input
            type="text"
            value={draft.slug}
            onChange={(e) => patchPage({ slug: e.target.value })}
            className="w-full px-3 py-2 font-mono border border-[#E8DFF5] rounded-lg"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Publication Status</label>
          <select
            value={draft.status}
            onChange={(e) => patchPage({ status: e.target.value as CmsPage['status'] })}
            className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg bg-white"
          >
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="scheduled">Scheduled</option>
          </select>
        </div>
        <div>
          <label className="block font-semibold mb-1">SEO Meta Title</label>
          <input
            type="text"
            value={draft.seoTitle}
            onChange={(e) => patchPage({ seoTitle: e.target.value })}
            className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block font-semibold mb-1">SEO Meta Description</label>
          <input
            type="text"
            value={draft.seoDescription}
            onChange={(e) => patchPage({ seoDescription: e.target.value })}
            className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
          />
        </div>
      </div>

      {/* Add Section Bar */}
      <div className="bg-white border border-[#E8DFF5] rounded-2xl p-4 flex flex-wrap items-center gap-3">
        <select
          value={newSectionType}
          onChange={(e) => setNewSectionType(e.target.value as SectionType)}
          className="px-3 py-2 text-xs border border-[#E8DFF5] rounded-lg bg-white"
        >
          {SECTION_TYPES.map((st) => (
            <option key={st.value} value={st.value}>
              {st.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={addSection}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#52128B] rounded-lg cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Add Section Block
        </button>
      </div>

      {/* Sections List */}
      <div className="space-y-4">
        {sortedSections.map((sec, idx) => (
          <div key={sec.id} className="bg-white border border-[#E8DFF5] rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E8DFF5]">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-[#52128B]">#{idx + 1}</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#F5F0FC] text-[#52128B]">
                  {sec.type}
                </span>
                {sec.hidden && <span className="text-xs text-amber-700 font-semibold">(Hidden)</span>}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    idx > 0 &&
                    patchPage({ sections: normalizeSectionOrder(reorderItems(sortedSections, idx, idx - 1)) })
                  }
                  aria-label="Move section up"
                  className="p-1.5 rounded hover:bg-[#F5F0FC] cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    idx < sortedSections.length - 1 &&
                    patchPage({ sections: normalizeSectionOrder(reorderItems(sortedSections, idx, idx + 1)) })
                  }
                  aria-label="Move section down"
                  className="p-1.5 rounded hover:bg-[#F5F0FC] cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => patchSection(sec.id, { hidden: !sec.hidden })}
                  aria-label="Toggle visibility"
                  className="p-1.5 rounded hover:bg-[#F5F0FC] cursor-pointer"
                >
                  {sec.hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    patchPage({
                      sections: normalizeSectionOrder([
                        ...sortedSections,
                        { ...sec, id: `sec-${Date.now()}`, title: `${sec.title} (Copy)` },
                      ]),
                    })
                  }
                  aria-label="Duplicate section"
                  className="p-1.5 rounded hover:bg-[#F5F0FC] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    patchPage({
                      sections: normalizeSectionOrder(sortedSections.filter((s) => s.id !== sec.id)),
                    })
                  }
                  aria-label="Delete section"
                  className="p-1.5 rounded text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
              <div className="lg:col-span-4 space-y-3">
                <MediaImageField
                  label="Section Image (Optional)"
                  value={sec.imageUrl || ''}
                  folder="Campus"
                  onChange={(url) => patchSection(sec.id, { imageUrl: url })}
                />
                <div>
                  <label className="block font-semibold mb-1">Image Alt Text</label>
                  <input
                    type="text"
                    value={sec.imageAlt || ''}
                    onChange={(e) => patchSection(sec.id, { imageAlt: e.target.value })}
                    placeholder="Describe section image"
                    className="w-full px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Video URL (Optional YouTube/MP4)</label>
                  <input
                    type="text"
                    value={sec.videoUrl || ''}
                    onChange={(e) => patchSection(sec.id, { videoUrl: e.target.value })}
                    placeholder="https://youtube.com/watch?v=..."
                    className="w-full px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
                  />
                </div>
              </div>

              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Section Title</label>
                  <input
                    type="text"
                    value={sec.title}
                    onChange={(e) => patchSection(sec.id, { title: e.target.value })}
                    className="w-full px-3 py-2 font-semibold border border-[#E8DFF5] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Subtitle / Eyebrow</label>
                  <input
                    type="text"
                    value={sec.subtitle || ''}
                    onChange={(e) => patchSection(sec.id, { subtitle: e.target.value })}
                    className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Section Type</label>
                  <select
                    value={sec.type}
                    onChange={(e) => patchSection(sec.id, { type: e.target.value as SectionType })}
                    className="w-full px-3 py-1.5 border border-[#E8DFF5] rounded-lg bg-white"
                  >
                    {SECTION_TYPES.map((st) => (
                      <option key={st.value} value={st.value}>
                        {st.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold mb-1">Image Position</label>
                    <select
                      value={sec.imagePosition || 'left'}
                      onChange={(e) =>
                        patchSection(sec.id, { imagePosition: e.target.value as 'left' | 'right' })
                      }
                      className="w-full px-2.5 py-1.5 border border-[#E8DFF5] rounded-lg bg-white"
                    >
                      <option value="left">Left</option>
                      <option value="right">Right</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Grid Columns</label>
                    <select
                      value={sec.columns || 3}
                      onChange={(e) =>
                        patchSection(sec.id, { columns: Number(e.target.value) as 2 | 3 | 4 })
                      }
                      className="w-full px-2.5 py-1.5 border border-[#E8DFF5] rounded-lg bg-white"
                    >
                      <option value={2}>2 Cols</option>
                      <option value={3}>3 Cols</option>
                      <option value={4}>4 Cols</option>
                    </select>
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold mb-1">Section Body Text</label>
                  <textarea
                    rows={3}
                    value={sec.body || ''}
                    onChange={(e) => patchSection(sec.id, { body: e.target.value })}
                    className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Primary Button Label</label>
                  <input
                    type="text"
                    value={sec.ctaLabel || ''}
                    onChange={(e) => patchSection(sec.id, { ctaLabel: e.target.value })}
                    placeholder="e.g. Learn More"
                    className="w-full px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-semibold">Primary Link (Internal or https://...)</label>
                    <label className="inline-flex items-center gap-1 text-[11px] font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(sec.ctaOpenInNewTab)}
                        onChange={(e) => patchSection(sec.id, { ctaOpenInNewTab: e.target.checked })}
                      />
                      New Tab
                    </label>
                  </div>
                  <input
                    type="text"
                    value={sec.ctaLink || ''}
                    onChange={(e) => patchSection(sec.id, { ctaLink: e.target.value })}
                    placeholder="/admissions or https://pci.nic.in"
                    className="w-full px-3 py-1.5 font-mono border border-[#E8DFF5] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Primary Button Style</label>
                  <select
                    value={sec.ctaVariant || 'primary'}
                    onChange={(e) =>
                      patchSection(sec.id, { ctaVariant: e.target.value as ActionButtonVariant })
                    }
                    className="w-full px-3 py-1.5 border border-[#E8DFF5] rounded-lg bg-white"
                  >
                    <option value="primary">Primary Brand</option>
                    <option value="gold">Golden Accent</option>
                    <option value="outline">Outlined</option>
                    <option value="dark">Deep Velvet</option>
                    <option value="white">Clean White</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold mb-1">Button Placement</label>
                    <select
                      value={sec.buttonPlacement || 'bottom'}
                      onChange={(e) =>
                        patchSection(sec.id, {
                          buttonPlacement: e.target.value as PageSection['buttonPlacement'],
                        })
                      }
                      className="w-full px-2.5 py-1.5 border border-[#E8DFF5] rounded-lg bg-white"
                    >
                      <option value="bottom">Bottom of Section</option>
                      <option value="after_header">Below Section Title</option>
                      <option value="before_cards">Before Cards Grid</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Button Alignment</label>
                    <select
                      value={sec.buttonAlignment || 'left'}
                      onChange={(e) =>
                        patchSection(sec.id, {
                          buttonAlignment: e.target.value as PageSection['buttonAlignment'],
                        })
                      }
                      className="w-full px-2.5 py-1.5 border border-[#E8DFF5] rounded-lg bg-white"
                    >
                      <option value="left">Left</option>
                      <option value="center">Center</option>
                      <option value="right">Right</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Surface Background</label>
                  <select
                    value={sec.background || 'white'}
                    onChange={(e) =>
                      patchSection(sec.id, { background: e.target.value as PageSection['background'] })
                    }
                    className="w-full px-3 py-1.5 border border-[#E8DFF5] rounded-lg bg-white"
                  >
                    <option value="white">Clean White</option>
                    <option value="lavender">Soft Lavender Surface</option>
                    <option value="cream">Warm Ivory &amp; Gold</option>
                    <option value="purple">Deep Velvet Purple</option>
                    <option value="gradient">Royal Purple Gradient</option>
                    <option value="custom">Custom Color</option>
                    <option value="default">Default</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Vertical Padding</label>
                  <select
                    value={sec.paddingY || 'md'}
                    onChange={(e) =>
                      patchSection(sec.id, { paddingY: e.target.value as PageSection['paddingY'] })
                    }
                    className="w-full px-3 py-1.5 border border-[#E8DFF5] rounded-lg bg-white"
                  >
                    <option value="sm">Compact</option>
                    <option value="md">Standard</option>
                    <option value="lg">Spacious</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Subtitle / Eyebrow Case</label>
                  <select
                    value={sec.subtitleCase || 'as_typed'}
                    onChange={(e) =>
                      patchSection(sec.id, { subtitleCase: e.target.value as 'as_typed' | 'uppercase' })
                    }
                    className="w-full px-3 py-1.5 border border-[#E8DFF5] rounded-lg bg-white"
                  >
                    <option value="as_typed">As Typed (Keep Exact Caps &amp; Small)</option>
                    <option value="uppercase">ALL CAPS (Uppercase)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Section Font &amp; Image Framing</label>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      aria-label="Section Font Family"
                      value={sec.fontFamily || 'default'}
                      onChange={(e) =>
                        patchSection(sec.id, { fontFamily: e.target.value as FontChoice })
                      }
                      className="w-full px-2 py-1.5 border border-[#E8DFF5] rounded-lg bg-white"
                    >
                      <option value="default">Default Font</option>
                      <option value="serif">Display Serif</option>
                      <option value="sans">Modern Sans</option>
                    </select>
                    <select
                      aria-label="Image Fit Mode"
                      value={sec.imageFitMode || 'cover_center'}
                      onChange={(e) =>
                        patchSection(sec.id, {
                          imageFitMode: e.target.value as PageSection['imageFitMode'],
                        })
                      }
                      className="w-full px-2 py-1.5 border border-[#E8DFF5] rounded-lg bg-white"
                    >
                      <option value="cover_center">Crop Center</option>
                      <option value="cover_top">Crop Top (Portraits)</option>
                      <option value="contain">Fit Full Image</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Custom Colors & Inside-Image Nameplate Overlay */}
            <div className="bg-[#FCFAFF] border border-[#E8DFF5] rounded-xl p-4 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-[#171238]">
                  Inside-Image Nameplate &amp; Custom Colors (Optional)
                </span>
                <span className="text-[11px] text-slate-500">
                  Display name/caption inside image (bottom-left/right) and customize colors
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Inside-Image Placement</label>
                  <select
                    value={sec.imageOverlayPosition || 'none'}
                    onChange={(e) =>
                      patchSection(sec.id, {
                        imageOverlayPosition: e.target.value as ImageOverlayPosition,
                      })
                    }
                    className="w-full px-2.5 py-1.5 border border-[#E8DFF5] rounded-lg bg-white"
                  >
                    <option value="none">None / Hidden</option>
                    <option value="bottom-left">Bottom Left (Inside Image)</option>
                    <option value="bottom-right">Bottom Right (Inside Image)</option>
                    <option value="bottom-full">Bottom Full Gradient Bar</option>
                    <option value="top-left">Top Left (Inside Image)</option>
                    <option value="top-right">Top Right (Inside Image)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Nameplate Style</label>
                  <select
                    value={sec.imageOverlayStyle || 'glass_dark'}
                    onChange={(e) =>
                      patchSection(sec.id, {
                        imageOverlayStyle: e.target.value as ImageOverlayStyle,
                      })
                    }
                    className="w-full px-2.5 py-1.5 border border-[#E8DFF5] rounded-lg bg-white"
                  >
                    <option value="glass_dark">Frosted Glass Dark</option>
                    <option value="brand_purple">Brand Purple</option>
                    <option value="white_card">Clean White Card</option>
                    <option value="gold_accent">Gold Accent</option>
                    <option value="custom">Custom Colors</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Nameplate Main Text (Exact Case)</label>
                  <input
                    type="text"
                    value={sec.imageOverlayTitle || ''}
                    onChange={(e) => patchSection(sec.id, { imageOverlayTitle: e.target.value })}
                    placeholder="e.g. Dr. Y. Ratna Sindhu"
                    className="w-full px-2.5 py-1.5 border border-[#E8DFF5] rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Nameplate Role / Subtitle</label>
                  <input
                    type="text"
                    value={sec.imageOverlaySubtitle || ''}
                    onChange={(e) => patchSection(sec.id, { imageOverlaySubtitle: e.target.value })}
                    placeholder="e.g. Principal · M.Pharm, Ph.D"
                    className="w-full px-2.5 py-1.5 border border-[#E8DFF5] rounded-lg bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-1">
                {sec.background === 'custom' && (
                  <div>
                    <label className="block font-semibold mb-1">Custom Section Bg</label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={sec.customBgColor || '#F5F0FC'}
                        onChange={(e) => patchSection(sec.id, { customBgColor: e.target.value })}
                        className="w-7 h-7 rounded border border-[#E8DFF5] cursor-pointer"
                      />
                      <input
                        type="text"
                        value={sec.customBgColor || ''}
                        onChange={(e) => patchSection(sec.id, { customBgColor: e.target.value })}
                        placeholder="#F5F0FC"
                        className="w-full px-2 py-1 font-mono border border-[#E8DFF5] rounded bg-white"
                      />
                    </div>
                  </div>
                )}
                <div>
                  <label className="block font-semibold mb-1">Custom Accent / Eyebrow</label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={sec.customAccentColor || '#B21A83'}
                      onChange={(e) => patchSection(sec.id, { customAccentColor: e.target.value })}
                      className="w-7 h-7 rounded border border-[#E8DFF5] cursor-pointer"
                    />
                    <input
                      type="text"
                      value={sec.customAccentColor || ''}
                      onChange={(e) => patchSection(sec.id, { customAccentColor: e.target.value })}
                      placeholder="Auto"
                      className="w-full px-2 py-1 font-mono border border-[#E8DFF5] rounded bg-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Custom Text Color</label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={sec.customTextColor || '#171238'}
                      onChange={(e) => patchSection(sec.id, { customTextColor: e.target.value })}
                      className="w-7 h-7 rounded border border-[#E8DFF5] cursor-pointer"
                    />
                    <input
                      type="text"
                      value={sec.customTextColor || ''}
                      onChange={(e) => patchSection(sec.id, { customTextColor: e.target.value })}
                      placeholder="Auto"
                      className="w-full px-2 py-1 font-mono border border-[#E8DFF5] rounded bg-white"
                    />
                  </div>
                </div>
                {sec.imageOverlayStyle === 'custom' && (
                  <>
                    <div>
                      <label className="block font-semibold mb-1">Nameplate Bg</label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="color"
                          value={sec.imageOverlayBgColor || '#171238'}
                          onChange={(e) =>
                            patchSection(sec.id, { imageOverlayBgColor: e.target.value })
                          }
                          className="w-7 h-7 rounded border border-[#E8DFF5] cursor-pointer"
                        />
                        <input
                          type="text"
                          value={sec.imageOverlayBgColor || ''}
                          onChange={(e) =>
                            patchSection(sec.id, { imageOverlayBgColor: e.target.value })
                          }
                          placeholder="#171238"
                          className="w-full px-2 py-1 font-mono border border-[#E8DFF5] rounded bg-white"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">Nameplate Text</label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="color"
                          value={sec.imageOverlayTextColor || '#FFFFFF'}
                          onChange={(e) =>
                            patchSection(sec.id, { imageOverlayTextColor: e.target.value })
                          }
                          className="w-7 h-7 rounded border border-[#E8DFF5] cursor-pointer"
                        />
                        <input
                          type="text"
                          value={sec.imageOverlayTextColor || ''}
                          onChange={(e) =>
                            patchSection(sec.id, { imageOverlayTextColor: e.target.value })
                          }
                          placeholder="#FFFFFF"
                          className="w-full px-2 py-1 font-mono border border-[#E8DFF5] rounded bg-white"
                        />
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Extra Multi-Buttons Builder */}
            <ActionButtonEditorList
              title="Additional Action Buttons for This Section"
              subtitle="Place extra buttons here (e.g. external portals, PDF brochures, WhatsApp, or internal links). Controlled by the Placement & Alignment settings above."
              buttons={sec.buttons || []}
              onChange={(nextBtns) => patchSection(sec.id, { buttons: nextBtns })}
            />

            {/* Nested Card / Grid Items */}
            <div className="pt-3 border-t border-[#E8DFF5] space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-600">
                  Section Cards / Stats / Items ({sec.items?.length || 0})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    patchSection(sec.id, {
                      items: [...(sec.items || []), { title: 'New Item', description: 'Details', meta: '' }],
                    })
                  }
                  className="text-[#52128B] font-semibold hover:underline cursor-pointer"
                >
                  + Add Card / Item
                </button>
              </div>
              {sec.items && sec.items.length > 0 && (
                <div className="space-y-2">
                  {sec.items.map((item, i) => (
                    <div key={i} className="flex flex-wrap gap-2 items-center">
                      <input
                        type="text"
                        value={item.meta || ''}
                        onChange={(e) =>
                          patchSection(sec.id, {
                            items: sec.items?.map((x, idx2) => (idx2 === i ? { ...x, meta: e.target.value } : x)),
                          })
                        }
                        placeholder="Badge/Meta"
                        className="w-28 px-2.5 py-1 border border-[#E8DFF5] rounded"
                      />
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) =>
                          patchSection(sec.id, {
                            items: sec.items?.map((x, idx2) => (idx2 === i ? { ...x, title: e.target.value } : x)),
                          })
                        }
                        placeholder="Title"
                        className="w-44 px-2.5 py-1 font-semibold border border-[#E8DFF5] rounded"
                      />
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) =>
                          patchSection(sec.id, {
                            items: sec.items?.map((x, idx2) =>
                              idx2 === i ? { ...x, description: e.target.value } : x
                            ),
                          })
                        }
                        placeholder="Description"
                        className="flex-1 min-w-[160px] px-2.5 py-1 border border-[#E8DFF5] rounded"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          patchSection(sec.id, { items: sec.items?.filter((_, idx2) => idx2 !== i) })
                        }
                        className="p-1 text-red-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
