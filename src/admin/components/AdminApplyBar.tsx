import React from 'react';
import { CheckCircle2, Loader2, RotateCcw, Save } from 'lucide-react';
import { useCms } from '../../app/providers/CmsContext';

interface AdminApplyBarProps {
  title: string;
  subtitle?: string;
  dirty: boolean;
  onApply: () => void | Promise<void>;
  onDiscard: () => void;
  appliedBanner?: string | null;
  applyLabel?: string;
  extraActions?: React.ReactNode;
}

export const AdminApplyBar: React.FC<AdminApplyBarProps> = ({
  title,
  subtitle,
  dirty,
  onApply,
  onDiscard,
  appliedBanner,
  applyLabel = 'Apply Changes',
  extraActions,
}) => {
  const { syncStatus, syncError } = useCms();
  const isSaving = syncStatus === 'saving';

  return (
    <>
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-[#171238]">{title}</h1>
            {dirty ? (
              <span className="px-2.5 py-0.5 text-[11px] font-bold rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                Unapplied Changes
              </span>
            ) : (
              <span className="px-2.5 py-0.5 text-[11px] font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                Synced
              </span>
            )}
          </div>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {extraActions}
          {dirty && (
            <button
              type="button"
              onClick={onDiscard}
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-[#E8DFF5] hover:bg-slate-50 rounded-full cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Discard
            </button>
          )}
          <button
            type="button"
            onClick={onApply}
            disabled={!dirty || isSaving}
            className={`inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold rounded-full transition-all cursor-pointer ${
              dirty
                ? 'bg-[#52128B] hover:bg-[#32105B] text-white shadow-md shadow-[#52128B]/20'
                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
            }`}
          >
            {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            {isSaving ? 'Applying...' : applyLabel}
          </button>
        </div>
      </div>

      {appliedBanner && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{appliedBanner}</span>
        </div>
      )}

      {syncStatus === 'error' && syncError && (
        <div className="bg-red-50 border border-red-200 text-red-900 px-4 py-2.5 rounded-xl text-xs font-medium">
          Sync Error: {syncError}
        </div>
      )}

      {/* Floating Bottom Sticky Apply Bar when changes are pending */}
      {dirty && (
        <div className="fixed bottom-5 right-5 z-40 bg-[#171238] text-white px-4 py-3 rounded-2xl shadow-2xl border border-white/15 flex items-center gap-3">
          <div className="text-xs pr-2">
            <div className="font-bold text-[#F2C34E]">Pending Draft Changes</div>
            <div className="text-[11px] text-purple-200/80">Click Apply to update live website</div>
          </div>
          <button
            type="button"
            onClick={onDiscard}
            disabled={isSaving}
            className="px-3 py-1.5 text-xs font-semibold bg-white/10 hover:bg-white/20 rounded-full cursor-pointer"
          >
            Discard
          </button>
          <button
            type="button"
            onClick={onApply}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold bg-[#F2C34E] text-[#171238] hover:brightness-95 rounded-full cursor-pointer"
          >
            {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            {applyLabel}
          </button>
        </div>
      )}
    </>
  );
};
