import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useCms } from '../app/providers/CmsContext';
import type {
  AchievementItem,
  CampusLifeItem,
  DownloadDocument,
  GalleryItem,
  NewsEventItem,
  PlacementRecord,
  TestimonialItem,
} from '../types/cms';
import { slugifyText } from '../utils/validation';
import { AdminApplyBar } from './components/AdminApplyBar';
import { MediaImageField } from './components/MediaImageField';
import { useAdminDraft } from './components/useAdminDraft';

export const NewsEventsManager: React.FC = () => {
  const { state, updateState } = useCms();
  const { draft, setDraft, dirty, discard, appliedBanner, notifyApplied } =
    useAdminDraft<NewsEventItem[]>(state.newsEvents);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'news' | 'event' | 'announcement'>('news');

  const addItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const newItem: NewsEventItem = {
      id: `news-${Date.now()}`,
      type,
      title: title.trim(),
      slug: slugifyText(`${title}-${Date.now().toString().slice(-3)}`),
      excerpt: 'Summary excerpt for news & events listing.',
      content: 'Full article details published via institutional CMS.',
      featuredImage: state.media[0]?.url || '',
      imageAlt: title.trim(),
      category: type === 'event' ? 'Academic Event' : 'Campus Update',
      eventDate: new Date().toISOString().slice(0, 10),
      venue: 'KITS Campus, Divili',
      author: 'CMS Editor',
      publishedAt: new Date().toISOString().slice(0, 10),
      status: 'published',
      seoTitle: title.trim(),
      seoDescription: title.trim(),
    };
    setDraft((prev) => [newItem, ...prev]);
    setTitle('');
  };

  const patchItem = (id: string, patch: Partial<NewsEventItem>) => {
    setDraft((prev) => prev.map((n) => (n.id === id ? { ...n, ...patch } : n)));
  };

  const handleApply = async () => {
    const res = await updateState(
      (prev) => ({ ...prev, newsEvents: draft }),
      { action: `Applied news & events (${draft.length} entries)`, module: 'News & Events' }
    );
    if (res.ok) {
      notifyApplied('News, events & announcements updated live.');
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <AdminApplyBar
        title="News, Events & Announcements"
        subtitle="Upload featured photos, edit full articles, venues, dates, and publication state. Click Apply Changes to publish."
        dirty={dirty}
        onApply={handleApply}
        onDiscard={discard}
        appliedBanner={appliedBanner}
      />

      <form onSubmit={addItem} className="bg-white border border-[#E8DFF5] rounded-2xl p-4 flex flex-wrap gap-3">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Headline or event title"
          className="flex-1 min-w-[200px] px-3 py-2 text-xs border border-[#E8DFF5] rounded-lg"
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value as typeof type)}
          className="px-3 py-2 text-xs border border-[#E8DFF5] rounded-lg bg-white"
        >
          <option value="news">News</option>
          <option value="event">Event</option>
          <option value="announcement">Announcement</option>
        </select>
        <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-[#52128B] rounded-lg cursor-pointer">
          <Plus className="w-3.5 h-3.5 inline mr-1" /> Add Entry
        </button>
      </form>

      <div className="space-y-4">
        {draft.map((n) => (
          <div key={n.id} className="bg-white border border-[#E8DFF5] rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E8DFF5]">
              <input
                type="text"
                value={n.title}
                onChange={(e) => patchItem(n.id, { title: e.target.value })}
                className="font-bold text-sm text-[#171238] flex-1 min-w-[180px] border-b border-transparent focus:border-[#52128B] focus:outline-none"
              />
              <select
                value={n.type}
                onChange={(e) => patchItem(n.id, { type: e.target.value as NewsEventItem['type'] })}
                className="px-2.5 py-1 text-xs border border-[#E8DFF5] rounded bg-white"
              >
                <option value="news">News</option>
                <option value="event">Event</option>
                <option value="announcement">Announcement</option>
              </select>
              <select
                value={n.status}
                onChange={(e) => patchItem(n.id, { status: e.target.value as NewsEventItem['status'] })}
                className="px-2.5 py-1 text-xs border border-[#E8DFF5] rounded bg-white"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
              </select>
              <button
                type="button"
                onClick={() => setDraft((prev) => prev.filter((x) => x.id !== n.id))}
                aria-label={`Delete ${n.title}`}
                className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-4">
                <MediaImageField
                  label="Featured Event / News Image"
                  value={n.featuredImage}
                  folder="Events"
                  onChange={(url) => patchItem(n.id, { featuredImage: url })}
                />
              </div>
              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-semibold mb-1">Category</label>
                  <input
                    type="text"
                    value={n.category}
                    onChange={(e) => patchItem(n.id, { category: e.target.value })}
                    className="w-full px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Date</label>
                  <input
                    type="date"
                    value={n.eventDate}
                    onChange={(e) => patchItem(n.id, { eventDate: e.target.value })}
                    className="w-full px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Venue / Location</label>
                  <input
                    type="text"
                    value={n.venue}
                    onChange={(e) => patchItem(n.id, { venue: e.target.value })}
                    className="w-full px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Author</label>
                  <input
                    type="text"
                    value={n.author}
                    onChange={(e) => patchItem(n.id, { author: e.target.value })}
                    className="w-full px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold mb-1">Short Excerpt</label>
                  <textarea
                    rows={2}
                    value={n.excerpt}
                    onChange={(e) => patchItem(n.id, { excerpt: e.target.value })}
                    className="w-full px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold mb-1">Full Article Content</label>
                  <textarea
                    rows={3}
                    value={n.content}
                    onChange={(e) => patchItem(n.id, { content: e.target.value })}
                    className="w-full px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AchievementsManager: React.FC = () => {
  const { state, updateState } = useCms();
  const { draft, setDraft, dirty, discard, appliedBanner, notifyApplied } =
    useAdminDraft<AchievementItem[]>(state.achievements);

  const addItem = () => {
    const item: AchievementItem = {
      id: `ach-${Date.now()}`,
      category: 'Student',
      title: 'New Achievement Entry',
      recipient: 'Student / Faculty Name',
      year: '2026',
      description: 'Achievement details and recognition context.',
      imageUrl: state.media[0]?.url || '',
      verificationStatus: 'verified',
      active: true,
    };
    setDraft((prev) => [item, ...prev]);
  };

  const patchItem = (id: string, patch: Partial<AchievementItem>) => {
    setDraft((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  };

  const handleApply = async () => {
    const res = await updateState(
      (prev) => ({ ...prev, achievements: draft }),
      { action: `Applied achievements updates (${draft.length} entries)`, module: 'Achievements' }
    );
    if (res.ok) {
      notifyApplied('Achievements & recognitions updated live.');
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <AdminApplyBar
        title="Achievements Manager"
        subtitle="Manage awards, student distinctions, faculty honors, and photos. Click Apply Changes to publish."
        dirty={dirty}
        onApply={handleApply}
        onDiscard={discard}
        appliedBanner={appliedBanner}
        extraActions={
          <button
            type="button"
            onClick={addItem}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#52128B] bg-white border border-[#E8DFF5] hover:bg-[#F5F0FC] rounded-full cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Achievement
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {draft.map((a) => (
          <div key={a.id} className="bg-white border border-[#E8DFF5] rounded-2xl p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E8DFF5]">
              <input
                type="text"
                value={a.title}
                onChange={(e) => patchItem(a.id, { title: e.target.value })}
                className="font-bold text-sm text-[#171238] flex-1 border-b border-transparent focus:border-[#52128B] focus:outline-none"
              />
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={a.active}
                  onChange={(e) => patchItem(a.id, { active: e.target.checked })}
                />
                Active
              </label>
              <button
                type="button"
                onClick={() => setDraft((prev) => prev.filter((x) => x.id !== a.id))}
                className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <MediaImageField
              label="Achievement Photo"
              value={a.imageUrl}
              folder="Events"
              onChange={(url) => patchItem(a.id, { imageUrl: url })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={a.category}
                onChange={(e) => patchItem(a.id, { category: e.target.value as AchievementItem['category'] })}
                className="px-3 py-1.5 border border-[#E8DFF5] rounded-lg bg-white"
              >
                {['Institutional', 'Student', 'Faculty', 'Research'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input
                type="text"
                value={a.recipient}
                onChange={(e) => patchItem(a.id, { recipient: e.target.value })}
                placeholder="Recipient"
                className="px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
              />
              <input
                type="text"
                value={a.year}
                onChange={(e) => patchItem(a.id, { year: e.target.value })}
                placeholder="Year"
                className="px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
              />
              <textarea
                rows={2}
                value={a.description}
                onChange={(e) => patchItem(a.id, { description: e.target.value })}
                placeholder="Achievement details"
                className="sm:col-span-3 px-3 py-2 border border-[#E8DFF5] rounded-lg"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const PlacementsManager: React.FC = () => {
  const { state, updateState } = useCms();
  const { draft, setDraft, dirty, discard, appliedBanner, notifyApplied } =
    useAdminDraft<PlacementRecord[]>(state.placements);

  const addRecord = () => {
    const rec: PlacementRecord = {
      id: `plc-${Date.now()}`,
      companyName: 'Verified Recruiter Name',
      sector: 'Pharmaceutical Industry',
      roleTitle: 'Graduate Trainee',
      year: '2026',
      notes: 'Placement drive details and eligibility criteria.',
      verificationStatus: 'verified',
      active: true,
    };
    setDraft((prev) => [rec, ...prev]);
  };

  const patchItem = (id: string, patch: Partial<PlacementRecord>) => {
    setDraft((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const handleApply = async () => {
    const res = await updateState(
      (prev) => ({ ...prev, placements: draft }),
      { action: `Applied placement records (${draft.length} records)`, module: 'Placements' }
    );
    if (res.ok) {
      notifyApplied('Placements & recruiter records updated live.');
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <AdminApplyBar
        title="Placements & Career Cell Manager"
        subtitle="Manage recruiters, job roles, industry sectors, and placement notes. Click Apply Changes to publish."
        dirty={dirty}
        onApply={handleApply}
        onDiscard={discard}
        appliedBanner={appliedBanner}
        extraActions={
          <button
            type="button"
            onClick={addRecord}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#52128B] bg-white border border-[#E8DFF5] hover:bg-[#F5F0FC] rounded-full cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Placement Entry
          </button>
        }
      />

      <div className="space-y-4">
        {draft.map((p) => (
          <div key={p.id} className="bg-white border border-[#E8DFF5] rounded-2xl p-5 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E8DFF5]">
              <input
                type="text"
                value={p.companyName}
                onChange={(e) => patchItem(p.id, { companyName: e.target.value })}
                className="font-bold text-sm text-[#171238] flex-1 min-w-[180px] border-b border-transparent focus:border-[#52128B] focus:outline-none"
              />
              <select
                value={p.verificationStatus}
                onChange={(e) =>
                  patchItem(p.id, { verificationStatus: e.target.value as PlacementRecord['verificationStatus'] })
                }
                className="px-2 py-1 border border-[#E8DFF5] rounded bg-white"
              >
                <option value="verified">Verified</option>
                <option value="pending_verification">Pending Verification</option>
              </select>
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={p.active}
                  onChange={(e) => patchItem(p.id, { active: e.target.checked })}
                />
                Active
              </label>
              <button
                type="button"
                onClick={() => setDraft((prev) => prev.filter((x) => x.id !== p.id))}
                className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={p.roleTitle}
                onChange={(e) => patchItem(p.id, { roleTitle: e.target.value })}
                placeholder="Role Title"
                className="px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
              />
              <input
                type="text"
                value={p.sector}
                onChange={(e) => patchItem(p.id, { sector: e.target.value })}
                placeholder="Industry Sector"
                className="px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
              />
              <input
                type="text"
                value={p.year}
                onChange={(e) => patchItem(p.id, { year: e.target.value })}
                placeholder="Year"
                className="px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
              />
              <textarea
                rows={2}
                value={p.notes}
                onChange={(e) => patchItem(p.id, { notes: e.target.value })}
                placeholder="Notes & highlights"
                className="sm:col-span-3 px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const CampusLifeManager: React.FC = () => {
  const { state, updateState } = useCms();
  const { draft, setDraft, dirty, discard, appliedBanner, notifyApplied } =
    useAdminDraft<CampusLifeItem[]>(state.campusLife);

  const addCampusItem = () => {
    const item: CampusLifeItem = {
      id: `cl-${Date.now()}`,
      slug: `facility-${Date.now().toString().slice(-4)}`,
      title: 'New Campus Facility',
      category: 'Infrastructure',
      summary: 'Summary of campus facility.',
      details: 'Full campus facility details.',
      highlights: ['Student-focused space'],
      imageUrl: state.media[1]?.url || state.media[0]?.url || '',
      imageAlt: 'Campus facility',
      active: true,
    };
    setDraft((prev) => [...prev, item]);
  };

  const patchItem = (id: string, patch: Partial<CampusLifeItem>) => {
    setDraft((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const handleApply = async () => {
    const res = await updateState(
      (prev) => ({ ...prev, campusLife: draft }),
      { action: `Applied campus life facilities (${draft.length} items)`, module: 'Campus Life' }
    );
    if (res.ok) {
      notifyApplied('Campus Life facilities & photos updated live.');
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <AdminApplyBar
        title="Campus Life Manager"
        subtitle="Upload facility photography, edit descriptions, highlights, and visibility. Click Apply Changes to publish."
        dirty={dirty}
        onApply={handleApply}
        onDiscard={discard}
        appliedBanner={appliedBanner}
        extraActions={
          <button
            type="button"
            onClick={addCampusItem}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#52128B] bg-white border border-[#E8DFF5] hover:bg-[#F5F0FC] rounded-full cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Facility
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {draft.map((c) => (
          <div key={c.id} className="bg-white border border-[#E8DFF5] rounded-2xl p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E8DFF5]">
              <input
                type="text"
                value={c.title}
                onChange={(e) => patchItem(c.id, { title: e.target.value })}
                className="font-bold text-sm flex-1 border-b border-transparent focus:border-[#52128B] focus:outline-none"
              />
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={c.active}
                  onChange={(e) => patchItem(c.id, { active: e.target.checked })}
                />
                Active
              </label>
              <button
                type="button"
                onClick={() => setDraft((prev) => prev.filter((x) => x.id !== c.id))}
                className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <MediaImageField
              label="Facility Photograph"
              value={c.imageUrl}
              folder="Campus"
              onChange={(url) => patchItem(c.id, { imageUrl: url })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold mb-1">Category</label>
                <input
                  type="text"
                  value={c.category}
                  onChange={(e) => patchItem(c.id, { category: e.target.value })}
                  className="w-full px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">URL Slug</label>
                <input
                  type="text"
                  value={c.slug}
                  onChange={(e) => patchItem(c.id, { slug: slugifyText(e.target.value) })}
                  className="w-full px-3 py-1.5 font-mono border border-[#E8DFF5] rounded-lg"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">Short Summary</label>
                <textarea
                  rows={2}
                  value={c.summary}
                  onChange={(e) => patchItem(c.id, { summary: e.target.value })}
                  className="w-full px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">Full Facility Details</label>
                <textarea
                  rows={2}
                  value={c.details}
                  onChange={(e) => patchItem(c.id, { details: e.target.value })}
                  className="w-full px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">Highlights (Comma-separated)</label>
                <input
                  type="text"
                  value={c.highlights.join(', ')}
                  onChange={(e) =>
                    patchItem(c.id, {
                      highlights: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                    })
                  }
                  className="w-full px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const GalleryManager: React.FC = () => {
  const { state, updateState } = useCms();
  const { draft, setDraft, dirty, discard, appliedBanner, notifyApplied } =
    useAdminDraft<GalleryItem[]>(state.gallery);

  const addPhoto = () => {
    const g: GalleryItem = {
      id: `gal-${Date.now()}`,
      title: 'New Gallery Item',
      category: 'Campus',
      mediaType: 'photo',
      url: state.media[0]?.url || '',
      altText: 'KITS campus photograph',
      date: new Date().toISOString().slice(0, 10),
      active: true,
    };
    setDraft((prev) => [g, ...prev]);
  };

  const patchItem = (id: string, patch: Partial<GalleryItem>) => {
    setDraft((prev) => prev.map((g) => (g.id === id ? { ...g, ...patch } : g)));
  };

  const handleApply = async () => {
    const res = await updateState(
      (prev) => ({ ...prev, gallery: draft }),
      { action: `Applied gallery items (${draft.length} items)`, module: 'Gallery' }
    );
    if (res.ok) {
      notifyApplied('Photo & Video Gallery updated live.');
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <AdminApplyBar
        title="Photo & Video Gallery Manager"
        subtitle="Upload campus photos or attach video URLs, categorize items, and click Apply Changes to publish."
        dirty={dirty}
        onApply={handleApply}
        onDiscard={discard}
        appliedBanner={appliedBanner}
        extraActions={
          <button
            type="button"
            onClick={addPhoto}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#52128B] bg-white border border-[#E8DFF5] hover:bg-[#F5F0FC] rounded-full cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Gallery Item
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {draft.map((g) => (
          <div key={g.id} className="bg-white border border-[#E8DFF5] rounded-2xl p-5 space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E8DFF5]">
              <input
                type="text"
                value={g.title}
                onChange={(e) => patchItem(g.id, { title: e.target.value })}
                className="font-bold text-sm flex-1 border-b border-transparent focus:border-[#52128B] focus:outline-none"
              />
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={g.active}
                  onChange={(e) => patchItem(g.id, { active: e.target.checked })}
                />
                Active
              </label>
              <button
                type="button"
                onClick={() => setDraft((prev) => prev.filter((x) => x.id !== g.id))}
                className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <MediaImageField
              label="Photo / Video Asset"
              value={g.url}
              folder="Events"
              accept="image/*,video/mp4"
              onChange={(url) => patchItem(g.id, { url })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={g.category}
                onChange={(e) => patchItem(g.id, { category: e.target.value as GalleryItem['category'] })}
                className="px-2.5 py-1.5 border border-[#E8DFF5] rounded-lg bg-white"
              >
                {['Campus', 'Laboratories', 'Cultural', 'Sports', 'Seminars', 'Workshops', 'Events'].map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <select
                value={g.mediaType}
                onChange={(e) => patchItem(g.id, { mediaType: e.target.value as GalleryItem['mediaType'] })}
                className="px-2.5 py-1.5 border border-[#E8DFF5] rounded-lg bg-white"
              >
                <option value="photo">Photo</option>
                <option value="video">Video</option>
              </select>
              <input
                type="date"
                value={g.date}
                onChange={(e) => patchItem(g.id, { date: e.target.value })}
                className="px-2.5 py-1.5 border border-[#E8DFF5] rounded-lg"
              />
              <input
                type="text"
                value={g.altText}
                onChange={(e) => patchItem(g.id, { altText: e.target.value })}
                placeholder="Alt description"
                className="sm:col-span-3 px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const TestimonialsManager: React.FC = () => {
  const { state, updateState } = useCms();
  const { draft, setDraft, dirty, discard, appliedBanner, notifyApplied } =
    useAdminDraft<TestimonialItem[]>(state.testimonials);

  const addTest = () => {
    const t: TestimonialItem = {
      id: `test-${Date.now()}`,
      studentName: 'Student Name',
      photoUrl: state.media[5]?.url || state.media[0]?.url || '',
      course: 'B.Pharmacy',
      graduationYear: '2026',
      quote: 'Enter approved student testimonial.',
      active: true,
      verificationStatus: 'verified',
    };
    setDraft((prev) => [t, ...prev]);
  };

  const patchItem = (id: string, patch: Partial<TestimonialItem>) => {
    setDraft((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  };

  const handleApply = async () => {
    const res = await updateState(
      (prev) => ({ ...prev, testimonials: draft }),
      { action: `Applied testimonials (${draft.length} entries)`, module: 'Testimonials' }
    );
    if (res.ok) {
      notifyApplied('Student testimonials updated live.');
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <AdminApplyBar
        title="Testimonials Manager"
        subtitle="Manage student voices, portrait images, courses, and graduation years. Click Apply Changes to publish."
        dirty={dirty}
        onApply={handleApply}
        onDiscard={discard}
        appliedBanner={appliedBanner}
        extraActions={
          <button
            type="button"
            onClick={addTest}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#52128B] bg-white border border-[#E8DFF5] hover:bg-[#F5F0FC] rounded-full cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Testimonial
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {draft.map((t) => (
          <div key={t.id} className="bg-white border border-[#E8DFF5] rounded-2xl p-5 space-y-4 text-xs">
            <div className="flex justify-between items-center gap-2 pb-2 border-b border-[#E8DFF5]">
              <input
                type="text"
                value={t.studentName}
                onChange={(e) => patchItem(t.id, { studentName: e.target.value })}
                className="font-bold text-sm border-b border-transparent focus:border-[#52128B] flex-1 focus:outline-none"
              />
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={t.active}
                  onChange={(e) => patchItem(t.id, { active: e.target.checked })}
                />
                Active
              </label>
              <button
                type="button"
                onClick={() => setDraft((prev) => prev.filter((x) => x.id !== t.id))}
                className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <MediaImageField
              label="Student Portrait"
              value={t.photoUrl}
              folder="Faculty"
              compact
              onChange={(url) => patchItem(t.id, { photoUrl: url })}
            />

            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={t.course}
                onChange={(e) => patchItem(t.id, { course: e.target.value })}
                placeholder="Course (e.g. B.Pharmacy)"
                className="px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
              />
              <input
                type="text"
                value={t.graduationYear}
                onChange={(e) => patchItem(t.id, { graduationYear: e.target.value })}
                placeholder="Batch / Year"
                className="px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
              />
            </div>

            <textarea
              rows={3}
              value={t.quote}
              onChange={(e) => patchItem(t.id, { quote: e.target.value })}
              className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export const DownloadsManager: React.FC = () => {
  const { state, updateState } = useCms();
  const { draft, setDraft, dirty, discard, appliedBanner, notifyApplied } =
    useAdminDraft<DownloadDocument[]>(state.downloads);

  const addDoc = () => {
    const doc: DownloadDocument = {
      id: `dl-${Date.now()}`,
      title: 'New Academic Circular',
      category: 'Admissions',
      fileUrl: '/downloads',
      fileSize: '500 KB',
      updatedAt: new Date().toISOString().slice(0, 10),
      active: true,
    };
    setDraft((prev) => [doc, ...prev]);
  };

  const patchItem = (id: string, patch: Partial<DownloadDocument>) => {
    setDraft((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  };

  const handleApply = async () => {
    const res = await updateState(
      (prev) => ({ ...prev, downloads: draft }),
      { action: `Applied downloads & circulars (${draft.length} documents)`, module: 'Downloads' }
    );
    if (res.ok) {
      notifyApplied('Downloads & circulars updated live.');
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <AdminApplyBar
        title="Downloads & Documents Manager"
        subtitle="Upload official PDF brochures, academic calendars, syllabi, and circulars. Click Apply Changes to publish."
        dirty={dirty}
        onApply={handleApply}
        onDiscard={discard}
        appliedBanner={appliedBanner}
        extraActions={
          <button
            type="button"
            onClick={addDoc}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#52128B] bg-white border border-[#E8DFF5] hover:bg-[#F5F0FC] rounded-full cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Document
          </button>
        }
      />

      <div className="space-y-4">
        {draft.map((d) => (
          <div key={d.id} className="bg-white border border-[#E8DFF5] rounded-2xl p-5 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E8DFF5]">
              <input
                type="text"
                value={d.title}
                onChange={(e) => patchItem(d.id, { title: e.target.value })}
                className="flex-1 min-w-[180px] font-bold text-sm border-b border-transparent focus:border-[#52128B] focus:outline-none"
              />
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={d.active}
                  onChange={(e) => patchItem(d.id, { active: e.target.checked })}
                />
                Active
              </label>
              <button
                type="button"
                onClick={() => setDraft((prev) => prev.filter((x) => x.id !== d.id))}
                className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <select
                value={d.category}
                onChange={(e) => patchItem(d.id, { category: e.target.value as DownloadDocument['category'] })}
                className="px-3 py-1.5 border border-[#E8DFF5] rounded-lg bg-white"
              >
                {['Admissions', 'Syllabus', 'Calendar', 'Forms', 'Circulars'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input
                type="text"
                value={d.fileSize}
                onChange={(e) => patchItem(d.id, { fileSize: e.target.value })}
                placeholder="File Size (e.g. 1.2 MB)"
                className="px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
              />
              <input
                type="date"
                value={d.updatedAt}
                onChange={(e) => patchItem(d.id, { updatedAt: e.target.value })}
                className="px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
              />
            </div>

            <MediaImageField
              label="Document File (PDF / Image)"
              value={d.fileUrl}
              folder="Documents"
              accept=".pdf,image/*"
              compact
              onChange={(url, item) =>
                patchItem(d.id, {
                  fileUrl: url,
                  fileSize: item?.fileSize || d.fileSize,
                  updatedAt: new Date().toISOString().slice(0, 10),
                })
              }
            />
          </div>
        ))}
      </div>
    </div>
  );
};
