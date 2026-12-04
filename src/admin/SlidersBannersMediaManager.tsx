import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  FileText,
  Grid,
  List,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { useCms } from '../app/providers/CmsContext';
import { SafeImage } from '../components/common/SafeImage';
import { cmsService } from '../services/cms/cmsService';
import type { HeroSlide, MediaItem, PromoBanner } from '../types/cms';
import { reorderItems } from '../utils/cmsStoreLogic';
import { ActionButtonEditorList } from './components/ActionButtonEditorList';
import { AdminApplyBar } from './components/AdminApplyBar';
import { MediaImageField } from './components/MediaImageField';
import { useAdminDraft } from './components/useAdminDraft';

export const SlidersManager: React.FC = () => {
  const { state, updateState } = useCms();
  const sortedSource = useMemo(
    () => [...state.sliders].sort((a, b) => a.order - b.order),
    [state.sliders]
  );
  const { draft, setDraft, dirty, discard, appliedBanner, notifyApplied } =
    useAdminDraft<HeroSlide[]>(sortedSource);

  const normalize = (list: HeroSlide[]) => list.map((s, idx) => ({ ...s, order: idx + 1 }));

  const addSlide = () => {
    const fallbackImg = state.media[0]?.url || '';
    const newSlide: HeroSlide = {
      id: `slide-${Date.now()}`,
      badge: 'A Premier Institution for Women in Pharmaceutical Education',
      heading: 'Empowering Future',
      highlightedText: 'Pharmacy Leaders',
      subheading: 'Academic Excellence',
      description: 'Edit slide description, media imagery, and CTA buttons directly below.',
      desktopImage: fallbackImg,
      mobileImage: fallbackImg,
      imageAlt: 'KITS College of Pharmacy for Women visual',
      primaryCtaLabel: 'Explore Programs',
      primaryCtaLink: '/academics/programs',
      secondaryCtaLabel: 'Watch Campus Tour',
      secondaryCtaLink: '#tour',
      overlayOpacity: 85,
      textPosition: 'left',
      animation: 'fade',
      durationMs: 6500,
      order: draft.length + 1,
      active: true,
      videoUrl: '',
    };
    setDraft((prev) => normalize([...prev, newSlide]));
  };

  const duplicateSlide = (slide: HeroSlide) => {
    const copy: HeroSlide = {
      ...slide,
      id: `slide-${Date.now()}`,
      heading: `${slide.heading} (Copy)`,
      order: draft.length + 1,
    };
    setDraft((prev) => normalize([...prev, copy]));
  };

  const patchSlide = (id: string, patch: Partial<HeroSlide>) => {
    setDraft((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const handleApply = async () => {
    const normalized = normalize(draft);
    const res = await updateState(
      (prev) => ({ ...prev, sliders: normalized }),
      { action: `Applied hero slider updates (${normalized.length} slides)`, module: 'Sliders' }
    );
    if (res.ok) {
      notifyApplied('Hero sliders applied and published to homepage.');
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <AdminApplyBar
        title="Homepage Sliders Manager"
        subtitle="Upload slide photography, customize badges, headlines, buttons, campus tour videos, overlays, and timing. Changes go live only after clicking Apply."
        dirty={dirty}
        onApply={handleApply}
        onDiscard={discard}
        appliedBanner={appliedBanner}
        extraActions={
          <button
            type="button"
            onClick={addSlide}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#52128B] bg-white border border-[#E8DFF5] hover:bg-[#F5F0FC] rounded-full cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Slide
          </button>
        }
      />

      <div className="space-y-5">
        {draft.map((slide, idx) => (
          <div key={slide.id} className="bg-white border border-[#E8DFF5] rounded-2xl p-5 sm:p-6 space-y-5 shadow-2xs">
            {/* Slide Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E8DFF5]">
              <div className="flex flex-wrap items-center gap-3">
                <span className="px-2.5 py-1 rounded-lg bg-[#F5F0FC] text-xs font-mono font-bold text-[#52128B]">
                  Slide #{idx + 1}
                </span>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={slide.active}
                    onChange={(e) => patchSlide(slide.id, { active: e.target.checked })}
                  />
                  Active on Homepage
                </label>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => idx > 0 && setDraft(normalize(reorderItems(draft, idx, idx - 1)))}
                  aria-label="Move slide up"
                  className="p-1.5 rounded-lg hover:bg-[#F5F0FC] cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => idx < draft.length - 1 && setDraft(normalize(reorderItems(draft, idx, idx + 1)))}
                  aria-label="Move slide down"
                  className="p-1.5 rounded-lg hover:bg-[#F5F0FC] cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => duplicateSlide(slide)}
                  aria-label="Duplicate slide"
                  title="Duplicate slide"
                  className="p-1.5 rounded-lg text-slate-600 hover:bg-[#F5F0FC] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDraft((prev) => normalize(prev.filter((s) => s.id !== slide.id)))}
                  aria-label="Delete slide"
                  className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Left Column: Image Uploads & Visual Config */}
              <div className="lg:col-span-4 space-y-4">
                <MediaImageField
                  label="Desktop Hero Background Image"
                  value={slide.desktopImage}
                  folder="Banners"
                  onChange={(url) =>
                    patchSlide(slide.id, {
                      desktopImage: url,
                      mobileImage: slide.mobileImage === slide.desktopImage || !slide.mobileImage ? url : slide.mobileImage,
                    })
                  }
                />

                <MediaImageField
                  label="Mobile Image (Optional Override)"
                  value={slide.mobileImage}
                  folder="Banners"
                  compact
                  onChange={(url) => patchSlide(slide.id, { mobileImage: url })}
                />

                <div>
                  <label className="block text-xs font-semibold mb-1">Image Alt Text</label>
                  <input
                    type="text"
                    value={slide.imageAlt}
                    onChange={(e) => patchSlide(slide.id, { imageAlt: e.target.value })}
                    placeholder="Accessible image description"
                    className="w-full px-3 py-1.5 text-xs border border-[#E8DFF5] rounded-lg"
                  />
                </div>
              </div>

              {/* Right Column: Content, Buttons & Timing */}
              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">Badge / Eyebrow Tagline</label>
                  <input
                    type="text"
                    value={slide.badge}
                    onChange={(e) => patchSlide(slide.id, { badge: e.target.value })}
                    placeholder="e.g. A Premier Institution for Women in Pharmaceutical Education"
                    className="w-full px-3 py-2 text-xs border border-[#E8DFF5] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Main Heading</label>
                  <input
                    type="text"
                    value={slide.heading}
                    onChange={(e) => patchSlide(slide.id, { heading: e.target.value })}
                    placeholder="Empowering Women in"
                    className="w-full px-3 py-2 text-xs font-semibold border border-[#E8DFF5] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Highlighted Accent Phrase</label>
                  <input
                    type="text"
                    value={slide.highlightedText}
                    onChange={(e) => patchSlide(slide.id, { highlightedText: e.target.value })}
                    placeholder="Pharmaceutical Sciences"
                    className="w-full px-3 py-2 text-xs border border-[#E8DFF5] rounded-lg"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">Subheading / Category</label>
                  <input
                    type="text"
                    value={slide.subheading}
                    onChange={(e) => patchSlide(slide.id, { subheading: e.target.value })}
                    placeholder="Academic Excellence"
                    className="w-full px-3 py-2 text-xs border border-[#E8DFF5] rounded-lg"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">Slide Description</label>
                  <textarea
                    rows={2}
                    value={slide.description}
                    onChange={(e) => patchSlide(slide.id, { description: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#E8DFF5] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Primary CTA Label</label>
                  <input
                    type="text"
                    value={slide.primaryCtaLabel}
                    onChange={(e) => patchSlide(slide.id, { primaryCtaLabel: e.target.value })}
                    placeholder="Explore Programs"
                    className="w-full px-3 py-2 text-xs border border-[#E8DFF5] rounded-lg"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold">Primary CTA Link (Internal or https://...)</label>
                    <label className="inline-flex items-center gap-1 text-[11px] font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(slide.primaryCtaOpenInNewTab)}
                        onChange={(e) => patchSlide(slide.id, { primaryCtaOpenInNewTab: e.target.checked })}
                      />
                      New Tab
                    </label>
                  </div>
                  <input
                    type="text"
                    value={slide.primaryCtaLink}
                    onChange={(e) => patchSlide(slide.id, { primaryCtaLink: e.target.value })}
                    placeholder="/academics/programs or https://..."
                    className="w-full px-3 py-2 text-xs font-mono border border-[#E8DFF5] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Secondary CTA Label</label>
                  <input
                    type="text"
                    value={slide.secondaryCtaLabel}
                    onChange={(e) => patchSlide(slide.id, { secondaryCtaLabel: e.target.value })}
                    placeholder="Watch Campus Tour"
                    className="w-full px-3 py-2 text-xs border border-[#E8DFF5] rounded-lg"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold">Secondary CTA Link (#tour, /path, or https://...)</label>
                    <label className="inline-flex items-center gap-1 text-[11px] font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(slide.secondaryCtaOpenInNewTab)}
                        onChange={(e) => patchSlide(slide.id, { secondaryCtaOpenInNewTab: e.target.checked })}
                      />
                      New Tab
                    </label>
                  </div>
                  <input
                    type="text"
                    value={slide.secondaryCtaLink}
                    onChange={(e) => patchSlide(slide.id, { secondaryCtaLink: e.target.value })}
                    placeholder="#tour, /admissions, or https://..."
                    className="w-full px-3 py-2 text-xs font-mono border border-[#E8DFF5] rounded-lg"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">Campus Tour / YouTube Video URL (Optional)</label>
                  <input
                    type="url"
                    value={slide.videoUrl || ''}
                    onChange={(e) => patchSlide(slide.id, { videoUrl: e.target.value })}
                    placeholder="https://www.youtube.com/watch?v=... (plays in Campus Tour modal)"
                    className="w-full px-3 py-2 text-xs font-mono border border-[#E8DFF5] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Text Alignment</label>
                  <select
                    value={slide.textPosition}
                    onChange={(e) => patchSlide(slide.id, { textPosition: e.target.value as 'left' | 'center' })}
                    className="w-full px-3 py-2 text-xs border border-[#E8DFF5] rounded-lg bg-white"
                  >
                    <option value="left">Left Aligned</option>
                    <option value="center">Center Aligned</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Transition Animation</label>
                  <select
                    value={slide.animation}
                    onChange={(e) => patchSlide(slide.id, { animation: e.target.value as 'fade' | 'slide' })}
                    className="w-full px-3 py-2 text-xs border border-[#E8DFF5] rounded-lg bg-white"
                  >
                    <option value="fade">Smooth Fade</option>
                    <option value="slide">Horizontal Slide</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Slide Duration ({(slide.durationMs / 1000).toFixed(1)}s)
                  </label>
                  <input
                    type="number"
                    min={2000}
                    max={20000}
                    step={500}
                    value={slide.durationMs}
                    onChange={(e) => patchSlide(slide.id, { durationMs: Number(e.target.value) || 6500 })}
                    className="w-full px-3 py-2 text-xs font-mono border border-[#E8DFF5] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Overlay Scrim Opacity ({slide.overlayOpacity}%)
                  </label>
                  <input
                    type="range"
                    min={20}
                    max={100}
                    value={slide.overlayOpacity}
                    onChange={(e) => patchSlide(slide.id, { overlayOpacity: Number(e.target.value) })}
                    className="w-full mt-2"
                  />
                </div>
              </div>
            </div>

            <ActionButtonEditorList
              title="Additional Hero Slide Action Buttons"
              subtitle="Add extra buttons beside the primary and secondary slide CTAs (supports external URLs and internal paths)."
              buttons={slide.extraButtons || []}
              onChange={(nextBtns) => patchSlide(slide.id, { extraButtons: nextBtns })}
              defaultPlacement="hero"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export const BannersManager: React.FC = () => {
  const { state, updateState } = useCms();
  const { draft, setDraft, dirty, discard, appliedBanner, notifyApplied } =
    useAdminDraft<PromoBanner[]>(state.banners);

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [ctaLabel, setCtaLabel] = useState('Apply Now');
  const [ctaLink, setCtaLink] = useState('/admissions');
  const [placement, setPlacement] = useState<PromoBanner['placement']>('homepage');
  const [newImageUrl, setNewImageUrl] = useState(state.media[5]?.url || state.media[0]?.url || '');

  const addBanner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const item: PromoBanner = {
      id: `ban-${Date.now()}`,
      title: title.trim(),
      subtitle: subtitle.trim() || 'Promotional announcement banner',
      ctaLabel: ctaLabel.trim() || 'Learn More',
      ctaLink: ctaLink.trim() || '/admissions',
      imageUrl: newImageUrl || state.media[0]?.url || '',
      active: true,
      placement,
    };
    setDraft((prev) => [item, ...prev]);
    setTitle('');
    setSubtitle('');
  };

  const patchBanner = (id: string, patch: Partial<PromoBanner>) => {
    setDraft((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  };

  const handleApply = async () => {
    const res = await updateState(
      (prev) => ({ ...prev, banners: draft }),
      { action: `Applied promotional banners (${draft.length} banners)`, module: 'Banners' }
    );
    if (res.ok) {
      notifyApplied('Promotional banners updated on live portal.');
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <AdminApplyBar
        title="Promotional Banners Manager"
        subtitle="Create and edit campaign banners with photography, placement controls, and action links. Click Apply Changes to publish."
        dirty={dirty}
        onApply={handleApply}
        onDiscard={discard}
        appliedBanner={appliedBanner}
      />

      {/* Add Banner Form */}
      <form onSubmit={addBanner} className="bg-white border border-[#E8DFF5] rounded-2xl p-5 space-y-4">
        <div className="text-sm font-bold text-[#171238]">Create New Promotional Banner</div>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          <div className="md:col-span-4">
            <MediaImageField
              label="Banner Graphic / Photo"
              value={newImageUrl}
              folder="Banners"
              onChange={(url) => setNewImageUrl(url)}
            />
          </div>
          <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Banner headline (e.g. Admissions Open 2026-27)"
              className="sm:col-span-2 px-3 py-2 border border-[#E8DFF5] rounded-lg"
            />
            <textarea
              rows={2}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Banner description / subtext"
              className="sm:col-span-2 px-3 py-2 border border-[#E8DFF5] rounded-lg"
            />
            <input
              type="text"
              value={ctaLabel}
              onChange={(e) => setCtaLabel(e.target.value)}
              placeholder="CTA Button Label"
              className="px-3 py-2 border border-[#E8DFF5] rounded-lg"
            />
            <input
              type="text"
              value={ctaLink}
              onChange={(e) => setCtaLink(e.target.value)}
              placeholder="CTA Target Path (e.g. /admissions)"
              className="px-3 py-2 font-mono border border-[#E8DFF5] rounded-lg"
            />
            <select
              value={placement}
              onChange={(e) => setPlacement(e.target.value as PromoBanner['placement'])}
              className="px-3 py-2 border border-[#E8DFF5] rounded-lg bg-white"
            >
              <option value="homepage">Homepage Spotlight Card</option>
              <option value="admissions">Admissions Page</option>
              <option value="academics">Academics Page</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 font-semibold text-white bg-[#52128B] hover:bg-[#32105B] rounded-lg cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add to Draft List
            </button>
          </div>
        </div>
      </form>

      {/* Banners List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {draft.map((b) => (
          <div key={b.id} className="bg-white border border-[#E8DFF5] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E8DFF5]">
              <input
                type="text"
                value={b.title}
                onChange={(e) => patchBanner(b.id, { title: e.target.value })}
                className="font-bold text-sm text-[#171238] border-b border-transparent focus:border-[#52128B] flex-1 focus:outline-none"
              />
              <label className="text-xs flex items-center gap-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={b.active}
                  onChange={(e) => patchBanner(b.id, { active: e.target.checked })}
                />
                Active
              </label>
              <button
                type="button"
                onClick={() => setDraft((prev) => prev.filter((x) => x.id !== b.id))}
                aria-label={`Delete banner ${b.title}`}
                className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <MediaImageField
              label="Banner Image"
              value={b.imageUrl}
              folder="Banners"
              onChange={(url) => patchBanner(b.id, { imageUrl: url })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">Banner Subtitle</label>
                <textarea
                  rows={2}
                  value={b.subtitle}
                  onChange={(e) => patchBanner(b.id, { subtitle: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">CTA Button Label</label>
                <input
                  type="text"
                  value={b.ctaLabel}
                  onChange={(e) => patchBanner(b.id, { ctaLabel: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-semibold">CTA Link (Internal or https://...)</label>
                  <label className="inline-flex items-center gap-1 text-[11px] font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(b.ctaOpenInNewTab)}
                      onChange={(e) => patchBanner(b.id, { ctaOpenInNewTab: e.target.checked })}
                    />
                    New Tab
                  </label>
                </div>
                <input
                  type="text"
                  value={b.ctaLink}
                  onChange={(e) => patchBanner(b.id, { ctaLink: e.target.value })}
                  placeholder="/admissions or https://..."
                  className="w-full px-3 py-2 font-mono border border-[#E8DFF5] rounded-lg"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">Placement Section</label>
                <select
                  value={b.placement}
                  onChange={(e) => patchBanner(b.id, { placement: e.target.value as PromoBanner['placement'] })}
                  className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg bg-white"
                >
                  <option value="homepage">Homepage Admissions Spotlight</option>
                  <option value="admissions">Admissions Page Banner</option>
                  <option value="academics">Academics Page Banner</option>
                </select>
              </div>
            </div>

            <ActionButtonEditorList
              title="Additional Banner Action Buttons"
              subtitle="Add extra buttons alongside the banner CTA (supports external URLs and internal routes)."
              buttons={b.extraButtons || []}
              onChange={(nextBtns) => patchBanner(b.id, { extraButtons: nextBtns })}
              defaultPlacement="banner"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export const MediaLibraryManager: React.FC = () => {
  const { state, setLocalStateOnly } = useCms();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [folder, setFolder] = useState('All');
  const [uploadFolder, setUploadFolder] = useState<MediaItem['folder']>('Campus');
  const [uploading, setUploading] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editedIds, setEditedIds] = useState<Record<string, boolean>>({});
  const [savingMeta, setSavingMeta] = useState(false);

  const filtered = state.media.filter((m) => {
    const matchFolder = folder === 'All' || m.folder === folder;
    const matchSearch =
      !search.trim() ||
      m.title.toLowerCase().includes(search.toLowerCase()) ||
      m.altText.toLowerCase().includes(search.toLowerCase());
    return matchFolder && matchSearch;
  });

  const handleServerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    setUploadNotice(null);

    let successCount = 0;
    for (const file of files) {
      const cleanName = file.name.replace(/\.[^/.]+$/, '');
      const res = await cmsService.uploadMedia(file, cleanName, cleanName, uploadFolder);
      if (res.ok && res.data) {
        successCount += 1;
        setLocalStateOnly((prev) => ({ ...prev, media: [res.data!, ...prev.media] }));
      }
    }
    setUploading(false);
    e.target.value = '';

    if (successCount === 0) {
      setUploadNotice({ ok: false, text: 'Upload failed. Check file size/format (JPG, PNG, WEBP, SVG, PDF, MP4).' });
    } else {
      setUploadNotice({
        ok: true,
        text: `Uploaded ${successCount} media file${successCount > 1 ? 's' : ''} to /uploads/${uploadFolder}.`,
      });
    }
  };

  const handleMetadataChange = (m: MediaItem, patch: Partial<MediaItem>) => {
    const nextItem = { ...m, ...patch };
    setLocalStateOnly((prev) => ({
      ...prev,
      media: prev.media.map((x) => (x.id === m.id ? nextItem : x)),
    }));
    setEditedIds((prev) => ({ ...prev, [m.id]: true }));
  };

  const applyAllMetadata = async () => {
    const ids = Object.keys(editedIds).filter((id) => editedIds[id]);
    if (ids.length === 0) return;
    setSavingMeta(true);
    for (const id of ids) {
      const m = state.media.find((x) => x.id === id);
      if (m) {
        await cmsService.updateMediaMetadata(m.id, {
          title: m.title,
          altText: m.altText,
          folder: m.folder,
        });
      }
    }
    setSavingMeta(false);
    setEditedIds({});
    setUploadNotice({ ok: true, text: `Applied metadata updates to ${ids.length} asset(s).` });
  };

  const handleDeleteMedia = async (m: MediaItem) => {
    const res = await cmsService.deleteMedia(m.id);
    if (!res.ok) {
      setUploadNotice({ ok: false, text: res.message || 'Unable to delete media file.' });
      return;
    }
    setLocalStateOnly((prev) => ({
      ...prev,
      media: prev.media.filter((x) => x.id !== m.id),
    }));
  };

  const copyRef = (item: MediaItem) => {
    navigator.clipboard?.writeText(item.url);
    setCopiedId(item.id);
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  const hasDirtyMeta = Object.values(editedIds).some(Boolean);

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#171238]">Media Library</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Upload images, videos, and PDF documents to server storage and organize assets across folders.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {hasDirtyMeta && (
            <button
              type="button"
              disabled={savingMeta}
              onClick={() => void applyAllMetadata()}
              className="px-4 py-2 text-xs font-bold text-[#171238] bg-[#F2C34E] hover:brightness-95 rounded-full cursor-pointer"
            >
              {savingMeta ? 'Applying...' : 'Apply Metadata Changes'}
            </button>
          )}
          <select
            aria-label="Target upload folder"
            value={uploadFolder}
            onChange={(e) => setUploadFolder(e.target.value as MediaItem['folder'])}
            className="px-3 py-2 text-xs bg-white border border-[#E8DFF5] rounded-full"
          >
            {['Campus', 'Laboratories', 'Banners', 'Documents', 'Faculty', 'Events', 'Logos'].map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
          <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#52128B] hover:bg-[#32105B] rounded-full cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            {uploading ? 'Uploading...' : 'Upload Media File(s)'}
            <input
              type="file"
              multiple
              accept="image/*,.pdf,video/mp4"
              disabled={uploading}
              onChange={handleServerUpload}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {uploadNotice && (
        <div
          className={`p-3 rounded-xl text-xs border ${
            uploadNotice.ok
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          {uploadNotice.text}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {['All', 'Campus', 'Laboratories', 'Banners', 'Documents', 'Faculty', 'Events', 'Logos'].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFolder(f)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-full cursor-pointer ${
                folder === f ? 'bg-[#52128B] text-white' : 'bg-white border border-[#E8DFF5]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search files..."
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-[#E8DFF5] rounded-full"
            />
          </div>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            aria-label="Grid view"
            className={`p-2 rounded-lg border border-[#E8DFF5] cursor-pointer ${
              viewMode === 'grid' ? 'bg-[#52128B] text-white' : 'bg-white'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            aria-label="List view"
            className={`p-2 rounded-lg border border-[#E8DFF5] cursor-pointer ${
              viewMode === 'list' ? 'bg-[#52128B] text-white' : 'bg-white'
            }`}
          >
            <List className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filtered.map((item) => (
            <div key={item.id} className="bg-white border border-[#E8DFF5] rounded-xl overflow-hidden flex flex-col">
              <div className="h-36 bg-slate-100 flex items-center justify-center">
                {item.type === 'image' ? (
                  <SafeImage src={item.url} alt={item.altText} className="w-full h-full object-cover" />
                ) : (
                  <FileText className="w-10 h-10 text-[#52128B]" />
                )}
              </div>
              <div className="p-3 space-y-2 text-xs flex-1 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => handleMetadataChange(item, { title: e.target.value })}
                    className="w-full font-bold text-[#171238] border-b border-transparent focus:border-[#52128B] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={item.altText}
                    onChange={(e) => handleMetadataChange(item, { altText: e.target.value })}
                    placeholder="Alt text"
                    className="w-full text-[11px] text-slate-600 border-b border-transparent focus:border-[#52128B] focus:outline-none"
                  />
                  <div className="text-[11px] text-slate-500">
                    {item.folder} · {item.fileSize}
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => copyRef(item)}
                    className="inline-flex items-center gap-1 text-[#52128B] font-semibold cursor-pointer"
                  >
                    {copiedId === item.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {copiedId === item.id ? 'Copied!' : 'Copy URL'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteMedia(item)}
                    aria-label={`Delete ${item.title}`}
                    className="text-red-500 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-[#E8DFF5] rounded-2xl divide-y divide-slate-100">
          {filtered.map((item) => (
            <div key={item.id} className="p-3.5 flex items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-3 min-w-0">
                {item.type === 'image' ? (
                  <SafeImage src={item.url} alt={item.altText} className="w-12 h-9 rounded object-cover" />
                ) : (
                  <FileText className="w-6 h-6 text-[#52128B]" />
                )}
                <div className="min-w-0">
                  <div className="font-bold truncate">{item.title}</div>
                  <div className="text-slate-500 font-mono truncate max-w-md">{item.url}</div>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => copyRef(item)}
                  className="text-[#52128B] font-semibold cursor-pointer"
                >
                  {copiedId === item.id ? 'Copied' : 'Copy URL'}
                </button>
                <button
                  type="button"
                  onClick={() => void handleDeleteMedia(item)}
                  className="text-red-600 cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
