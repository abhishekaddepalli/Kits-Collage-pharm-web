import React, { useState } from 'react';
import { FileText, FolderOpen, Image as ImageIcon, Loader2, Search, Upload, X } from 'lucide-react';
import { useCms } from '../../app/providers/CmsContext';
import { SafeImage } from '../../components/common/SafeImage';
import { cmsService } from '../../services/cms/cmsService';
import type { MediaItem } from '../../types/cms';

interface MediaImageFieldProps {
  label?: string;
  value: string;
  onChange: (url: string, uploadedItem?: MediaItem) => void;
  folder?: MediaItem['folder'];
  accept?: string;
  placeholder?: string;
  compact?: boolean;
}

export const MediaImageField: React.FC<MediaImageFieldProps> = ({
  label = 'Image / Media Asset',
  value,
  onChange,
  folder = 'Campus',
  accept = 'image/*',
  placeholder = '/uploads/... or https://...',
  compact = false,
}) => {
  const { state, setLocalStateOnly } = useCms();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [folderFilter, setFolderFilter] = useState<string>('All');

  const isPdfOnly = accept === '.pdf' || accept.includes('pdf');
  const mediaList = (state.media || []).filter((m) => {
    const matchesType = accept === 'image/*' ? m.type === 'image' : true;
    const matchesFolder = folderFilter === 'All' || m.folder === folderFilter;
    const matchesQuery =
      !search.trim() ||
      m.title.toLowerCase().includes(search.toLowerCase()) ||
      m.url.toLowerCase().includes(search.toLowerCase());
    return matchesType && matchesFolder && matchesQuery;
  });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    const cleanName = file.name.replace(/\.[^/.]+$/, '');
    const res = await cmsService.uploadMedia(file, cleanName, cleanName, folder);
    setUploading(false);
    e.target.value = '';

    if (!res.ok || !res.data) {
      setError(res.message || 'Upload failed.');
      return;
    }

    setLocalStateOnly((prev) => ({
      ...prev,
      media: [res.data!, ...(prev.media || [])],
    }));
    onChange(res.data.url, res.data);
  };

  const looksLikePdf = value?.toLowerCase().endsWith('.pdf') || (isPdfOnly && value);

  return (
    <div className="space-y-2">
      {label && <label className="block text-xs font-semibold text-[#171238]">{label}</label>}

      {!compact && (
        <div className="h-36 rounded-xl overflow-hidden border border-[#E8DFF5] bg-[#FCFAFF] relative flex items-center justify-center">
          {value ? (
            looksLikePdf ? (
              <div className="flex flex-col items-center gap-1.5 p-3 text-center">
                <FileText className="w-8 h-8 text-[#52128B]" />
                <span className="text-[11px] font-mono text-slate-600 break-all line-clamp-2">{value}</span>
              </div>
            ) : (
              <SafeImage src={value} alt={label} className="w-full h-full object-cover" />
            )
          ) : (
            <div className="flex flex-col items-center gap-1 text-slate-400 text-xs">
              <ImageIcon className="w-6 h-6" />
              <span>No media selected</span>
            </div>
          )}
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              aria-label="Clear selected media"
              className="absolute top-2 right-2 p-1 rounded-full bg-white/90 text-slate-700 hover:bg-red-50 hover:text-red-600 shadow-xs cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#52128B] hover:bg-[#32105B] rounded-lg cursor-pointer transition-colors">
          {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
          {uploading ? 'Uploading...' : 'Upload New'}
          <input
            type="file"
            accept={accept}
            disabled={uploading}
            onChange={handleUpload}
            className="hidden"
          />
        </label>

        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#52128B] bg-[#F5F0FC] hover:bg-[#EAE0FA] border border-[#E8DFF5] rounded-lg cursor-pointer transition-colors"
        >
          <FolderOpen className="w-3.5 h-3.5" /> Media Library
        </button>
      </div>

      <input
        type="text"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-1.5 text-xs font-mono border border-[#E8DFF5] rounded-lg bg-white"
      />

      {error && <p className="text-[11px] text-red-600">{error}</p>}

      {pickerOpen && (
        <div
          role="dialog"
          aria-label="Select Media Asset"
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
          onClick={() => setPickerOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col border border-[#E8DFF5] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#E8DFF5] flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-[#171238]">Select from Media Library</h3>
                <p className="text-[11px] text-slate-500">Choose an uploaded or baseline asset below</p>
              </div>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                aria-label="Close media picker"
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 border-b border-[#E8DFF5] flex flex-wrap gap-2 bg-[#FCFAFF]">
              <div className="relative flex-1 min-w-[180px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search media by title or URL..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-[#E8DFF5] rounded-lg"
                />
              </div>
              <select
                value={folderFilter}
                onChange={(e) => setFolderFilter(e.target.value)}
                className="px-3 py-1.5 text-xs bg-white border border-[#E8DFF5] rounded-lg"
              >
                {['All', 'Campus', 'Laboratories', 'Banners', 'Documents', 'Faculty', 'Events', 'Logos'].map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>

            <div className="p-4 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {mediaList.length === 0 ? (
                <div className="col-span-full py-10 text-center text-xs text-slate-500">
                  No matching media assets found. Upload a new file above.
                </div>
              ) : (
                mediaList.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      onChange(m.url, m);
                      setPickerOpen(false);
                    }}
                    className={`text-left border rounded-xl overflow-hidden transition-all cursor-pointer hover:border-[#52128B] ${
                      value === m.url ? 'border-[#52128B] ring-2 ring-[#52128B]/20' : 'border-[#E8DFF5]'
                    }`}
                  >
                    <div className="h-24 bg-[#FCFAFF] flex items-center justify-center overflow-hidden">
                      {m.type === 'image' ? (
                        <SafeImage src={m.url} alt={m.altText} className="w-full h-full object-cover" />
                      ) : (
                        <FileText className="w-7 h-7 text-[#52128B]" />
                      )}
                    </div>
                    <div className="p-2">
                      <div className="text-[11px] font-semibold text-[#171238] truncate">{m.title}</div>
                      <div className="text-[10px] text-slate-400 truncate">{m.folder}</div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
