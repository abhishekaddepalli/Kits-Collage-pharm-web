import React from 'react';
import { ArrowDown, ArrowUp, ExternalLink, Plus, Trash2 } from 'lucide-react';
import type { ActionButtonItem, ActionButtonPlacement, ActionButtonVariant } from '../../types/cms';
import { reorderItems } from '../../utils/cmsStoreLogic';

const INTERNAL_QUICK_TARGETS = [
  { label: 'Admissions', path: '/admissions' },
  { label: 'About Us', path: '/about' },
  { label: 'Programs', path: '/academics/programs' },
  { label: 'Departments', path: '/departments' },
  { label: 'Faculty', path: '/faculty' },
  { label: 'Campus Life', path: '/campus-life' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'News & Events', path: '/news' },
  { label: 'Downloads', path: '/downloads' },
  { label: 'Contact Us', path: '/contact' },
];

const VARIANT_OPTIONS: { value: ActionButtonVariant; label: string }[] = [
  { value: 'primary', label: 'Primary Brand' },
  { value: 'gold', label: 'Golden Accent' },
  { value: 'outline', label: 'Outlined' },
  { value: 'dark', label: 'Deep Velvet' },
  { value: 'white', label: 'Clean White' },
];

interface ActionButtonEditorListProps {
  title?: string;
  subtitle?: string;
  buttons: ActionButtonItem[];
  onChange: (next: ActionButtonItem[]) => void;
  defaultPlacement?: ActionButtonPlacement;
  placementOptions?: { value: ActionButtonPlacement; label: string }[];
}

export const ActionButtonEditorList: React.FC<ActionButtonEditorListProps> = ({
  title = 'Custom Action Buttons',
  subtitle = 'Add extra buttons targeting internal pages or external URLs (https://...).',
  buttons,
  onChange,
  defaultPlacement = 'section_bottom',
  placementOptions,
}) => {
  const addButton = () => {
    const newBtn: ActionButtonItem = {
      id: `btn-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      label: 'Explore Portal',
      url: 'https://pci.nic.in',
      openInNewTab: true,
      variant: 'outline',
      placement: defaultPlacement,
    };
    onChange([...buttons, newBtn]);
  };

  const patchButton = (id: string, patch: Partial<ActionButtonItem>) => {
    onChange(buttons.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  };

  return (
    <div className="bg-[#FCFAFF] border border-[#E8DFF5] rounded-xl p-4 space-y-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-bold text-[#171238] flex items-center gap-1.5">
            {title}
            <span className="px-2 py-0.5 text-[10px] rounded-full bg-purple-100 text-[#52128B] font-semibold">
              {buttons.length}
            </span>
          </div>
          {subtitle && <p className="text-[11px] text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        <button
          type="button"
          onClick={addButton}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#52128B] hover:bg-[#32105B] rounded-lg cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Add Action Button
        </button>
      </div>

      {buttons.length > 0 && (
        <div className="space-y-2.5">
          {buttons.map((btn, idx) => (
            <div
              key={btn.id}
              className="bg-white border border-[#E8DFF5] rounded-xl p-3 space-y-2.5 shadow-2xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-mono font-bold text-[#52128B]">
                  Button #{idx + 1}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => onChange(reorderItems(buttons, idx, idx - 1))}
                    aria-label="Move button up"
                    className="p-1 rounded hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === buttons.length - 1}
                    onClick={() => onChange(reorderItems(buttons, idx, idx + 1))}
                    aria-label="Move button down"
                    className="p-1 rounded hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange(buttons.filter((b) => b.id !== btn.id))}
                    aria-label="Delete button"
                    className="p-1 rounded text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                <div>
                  <label className="block font-semibold mb-1 text-[11px]">Button Label</label>
                  <input
                    type="text"
                    value={btn.label}
                    onChange={(e) => patchButton(btn.id, { label: e.target.value })}
                    placeholder="e.g. Visit PCI Portal"
                    className="w-full px-2.5 py-1.5 border border-[#E8DFF5] rounded-lg"
                  />
                </div>

                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-semibold text-[11px]">
                      Target URL (Internal /path or External https://...)
                    </label>
                    <select
                      aria-label="Quick pick internal page"
                      value=""
                      onChange={(e) => {
                        if (e.target.value) {
                          patchButton(btn.id, { url: e.target.value, openInNewTab: false });
                        }
                      }}
                      className="text-[10px] px-1.5 py-0.5 border border-[#E8DFF5] rounded bg-purple-50 text-[#52128B]"
                    >
                      <option value="">Quick pick internal page...</option>
                      {INTERNAL_QUICK_TARGETS.map((qt) => (
                        <option key={qt.path} value={qt.path}>
                          {qt.label} ({qt.path})
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="text"
                    value={btn.url}
                    onChange={(e) => patchButton(btn.id, { url: e.target.value })}
                    placeholder="/admissions or https://external-site.org"
                    className="w-full px-2.5 py-1.5 font-mono border border-[#E8DFF5] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1 text-[11px]">Button Style</label>
                  <select
                    value={btn.variant || 'primary'}
                    onChange={(e) =>
                      patchButton(btn.id, { variant: e.target.value as ActionButtonVariant })
                    }
                    className="w-full px-2.5 py-1.5 border border-[#E8DFF5] rounded-lg bg-white"
                  >
                    {VARIANT_OPTIONS.map((v) => (
                      <option key={v.value} value={v.value}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>

                {placementOptions && placementOptions.length > 0 && (
                  <div>
                    <label className="block font-semibold mb-1 text-[11px]">Placement</label>
                    <select
                      value={btn.placement || defaultPlacement}
                      onChange={(e) =>
                        patchButton(btn.id, { placement: e.target.value as ActionButtonPlacement })
                      }
                      className="w-full px-2.5 py-1.5 border border-[#E8DFF5] rounded-lg bg-white"
                    >
                      {placementOptions.map((po) => (
                        <option key={po.value} value={po.value}>
                          {po.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="flex items-end pb-1">
                  <label className="inline-flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(btn.openInNewTab)}
                      onChange={(e) => patchButton(btn.id, { openInNewTab: e.target.checked })}
                    />
                    <ExternalLink className="w-3 h-3 text-[#52128B]" />
                    Open in new tab
                  </label>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
