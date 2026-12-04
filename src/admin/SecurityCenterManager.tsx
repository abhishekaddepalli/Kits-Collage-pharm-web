import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  KeyRound,
  Lock,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import { useCms } from '../app/providers/CmsContext';
import { apiRequest } from '../services/api/apiClient';
import type { SecuritySettings } from '../types/cms';
import { AdminApplyBar } from './components/AdminApplyBar';
import { useAdminDraft } from './components/useAdminDraft';

const DEFAULT_SECURITY: SecuritySettings = {
  maxLoginAttempts: 5,
  lockoutDurationMinutes: 15,
  sessionIdleTimeoutMinutes: 60,
  minPasswordLength: 8,
  requireStrongPassword: true,
  enableSecurityHeaders: true,
  restrictFrameEmbedding: true,
  rateLimitEnquiries: true,
  hideGeneratorMeta: true,
  ipAllowlist: [],
  securityContactEmail: 'kitspharmacollege@gmail.com',
};

export const SecurityCenterManager: React.FC = () => {
  const { state, updateState } = useCms();
  const initialSecurity = useMemo<SecuritySettings>(
    () => ({ ...DEFAULT_SECURITY, ...(state.settings.security || {}) }),
    [state.settings.security]
  );

  const { draft, setDraft, dirty, discard, appliedBanner, notifyApplied } =
    useAdminDraft<SecuritySettings>(initialSecurity);

  const [unlockMsg, setUnlockMsg] = useState<string | null>(null);

  const patchSec = (patch: Partial<SecuritySettings>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  };

  const handleApply = async () => {
    const res = await updateState(
      (prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          security: draft,
        },
      }),
      { action: 'Updated Security Center policies & hardening rules', module: 'Security' }
    );
    if (res.ok) {
      notifyApplied('Security hardening rules, session timeouts, and protection headers applied live!');
    }
  };

  const handleUnlockAttempts = async () => {
    const res = await apiRequest('/admin/security/unlock-attempts', { method: 'POST' });
    if (res.ok) {
      setUnlockMsg('All temporary brute-force login lockouts cleared.');
      window.setTimeout(() => setUnlockMsg(null), 4000);
    }
  };

  const postureChecks = [
    { label: 'Brute-Force Lockout Enabled', ok: draft.maxLoginAttempts <= 10, weight: 20 },
    { label: 'Strong Password Policy', ok: draft.requireStrongPassword && draft.minPasswordLength >= 8, weight: 20 },
    { label: 'HTTP Security Headers Active', ok: draft.enableSecurityHeaders, weight: 20 },
    { label: 'Anti-Clickjacking (SAMEORIGIN)', ok: draft.restrictFrameEmbedding, weight: 15 },
    { label: 'Session Idle Auto-Logout', ok: draft.sessionIdleTimeoutMinutes > 0 && draft.sessionIdleTimeoutMinutes <= 120, weight: 15 },
    { label: 'Hide CMS Generator Metadata', ok: draft.hideGeneratorMeta, weight: 10 },
  ];
  const score = postureChecks.reduce((acc, c) => acc + (c.ok ? c.weight : 0), 0);

  const securityLogs = (state.activityLogs || [])
    .filter((l) =>
      ['Authentication', 'Security', 'Users', 'System'].some((m) =>
        l.module.toLowerCase().includes(m.toLowerCase())
      )
    )
    .slice(0, 10);

  return (
    <div className="space-y-6 pb-16">
      <AdminApplyBar
        title="Security Center & Hardening"
        subtitle="Protect administrator access, configure brute-force lockouts, enforce strong passwords, browser security headers, and session timeouts."
        dirty={dirty}
        onApply={handleApply}
        onDiscard={discard}
        appliedBanner={appliedBanner}
      />

      {/* Posture Hero Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 bg-gradient-to-br from-[#171238] via-[#32105B] to-[#52128B] text-white rounded-2xl p-6 flex flex-col justify-between shadow-lg">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#F2C34E]">
                Live Protection Posture
              </p>
              <h2 className="text-3xl font-bold mt-1 tabular-nums">{score}% Hardened</h2>
              <p className="text-xs text-purple-100/80 mt-1">
                {score >= 90
                  ? 'Institutional portal protection is running at optimal hardening level.'
                  : 'Enable recommended toggles below to maximize security posture.'}
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-[#F2C34E]" />
            </div>
          </div>

          <div className="mt-5">
            <div className="h-2.5 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-[#F2C34E] transition-all duration-500"
                style={{ width: `${score}%` }}
              />
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {postureChecks.map((chk) => (
                <span
                  key={chk.label}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${
                    chk.ok ? 'bg-emerald-500/20 text-emerald-100' : 'bg-amber-500/20 text-amber-200'
                  }`}
                >
                  {chk.ok ? <CheckCircle2 className="w-2.5 h-2.5" /> : <AlertTriangle className="w-2.5 h-2.5" />}
                  {chk.label}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Access Hygiene & Lockout Reset Card */}
        <div className="lg:col-span-6 bg-white border border-[#E8DFF5] rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-[#171238] flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#52128B]" /> Active Control Panel Protection
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Session cookies use <span className="font-semibold">HttpOnly + CSRF protection</span>, admin routes remain hidden from search engines, and repeated invalid login attempts automatically lock temporarily.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E8DFF5] text-xs">
            <span className="text-slate-600">
              Cooldown duration: <strong>{draft.lockoutDurationMinutes} minutes</strong>
            </span>
            <button
              type="button"
              onClick={handleUnlockAttempts}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#52128B] bg-[#F5F0FC] hover:bg-purple-100 rounded-full cursor-pointer"
            >
              <Unlock className="w-3.5 h-3.5" /> Clear Login Lockouts
            </button>
          </div>
          {unlockMsg && (
            <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-lg">
              {unlockMsg}
            </div>
          )}
        </div>
      </div>

      {/* Main Security Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
        {/* Card 1: Authentication & Brute Force */}
        <div className="bg-white border border-[#E8DFF5] rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[#E8DFF5]">
            <ShieldAlert className="w-4 h-4 text-[#52128B]" />
            <h2 className="text-sm font-bold text-[#171238]">Brute-Force &amp; Session Guard</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold mb-1">Max Failed Login Attempts</label>
              <input
                type="number"
                min={3}
                max={20}
                value={draft.maxLoginAttempts}
                onChange={(e) => patchSec({ maxLoginAttempts: Math.max(3, Number(e.target.value) || 5) })}
                className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg tabular-nums"
              />
              <p className="text-[11px] text-slate-500 mt-1">Lock sign-in after consecutive invalid passwords.</p>
            </div>

            <div>
              <label className="block font-semibold mb-1">Lockout Duration (Minutes)</label>
              <input
                type="number"
                min={5}
                max={120}
                value={draft.lockoutDurationMinutes}
                onChange={(e) => patchSec({ lockoutDurationMinutes: Math.max(5, Number(e.target.value) || 15) })}
                className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg tabular-nums"
              />
              <p className="text-[11px] text-slate-500 mt-1">Cooldown period before retrying sign-in.</p>
            </div>

            <div className="sm:col-span-2">
              <label className="flex items-center gap-1.5 font-semibold mb-1">
                <Clock className="w-3.5 h-3.5 text-[#52128B]" />
                Admin Session Idle Auto-Logout (Minutes, 0 = Disable)
              </label>
              <input
                type="number"
                min={0}
                max={480}
                step={5}
                value={draft.sessionIdleTimeoutMinutes}
                onChange={(e) =>
                  patchSec({ sessionIdleTimeoutMinutes: Math.max(0, Number(e.target.value) || 0) })
                }
                className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg tabular-nums"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Automatically signs out inactive administrators to protect shared computers.
              </p>
            </div>
          </div>
        </div>

        {/* Card 2: Password Policy & Headers */}
        <div className="bg-white border border-[#E8DFF5] rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[#E8DFF5]">
            <KeyRound className="w-4 h-4 text-[#52128B]" />
            <h2 className="text-sm font-bold text-[#171238]">Password Policy &amp; Browser Protection</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold mb-1">Minimum Password Length</label>
              <select
                value={draft.minPasswordLength}
                onChange={(e) => patchSec({ minPasswordLength: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg bg-white"
              >
                <option value={8}>8 Characters (Standard)</option>
                <option value={10}>10 Characters (Strong)</option>
                <option value={12}>12 Characters (High Security)</option>
                <option value={14}>14 Characters (Strict)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold mb-1">Security Alert Email</label>
              <input
                type="email"
                value={draft.securityContactEmail}
                onChange={(e) => patchSec({ securityContactEmail: e.target.value })}
                className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
              />
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={draft.requireStrongPassword}
                onChange={(e) => patchSec({ requireStrongPassword: e.target.checked })}
              />
              Require uppercase, lowercase, number, and symbol for admin passwords
            </label>
            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={draft.enableSecurityHeaders}
                onChange={(e) => patchSec({ enableSecurityHeaders: e.target.checked })}
              />
              Send hardened browser headers (nosniff, Referrer-Policy, Permissions-Policy)
            </label>
            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={draft.restrictFrameEmbedding}
                onChange={(e) => patchSec({ restrictFrameEmbedding: e.target.checked })}
              />
              Prevent external clickjacking (SAMEORIGIN iframe protection)
            </label>
            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={draft.hideGeneratorMeta}
                onChange={(e) => patchSec({ hideGeneratorMeta: e.target.checked })}
              />
              Hide CMS version / generator fingerprinting metadata
            </label>
          </div>
        </div>
      </div>

      {/* Card 3: Recent Security & Login Audit */}
      <div className="bg-white border border-[#E8DFF5] rounded-2xl p-6 space-y-4">
        <h2 className="text-sm font-bold text-[#171238] flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#52128B]" /> Recent Security &amp; Authentication Events
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="border-b border-[#E8DFF5] text-slate-500">
              <tr>
                <th className="py-2 pr-4">Actor</th>
                <th className="py-2 pr-4">Role</th>
                <th className="py-2 pr-4">Module</th>
                <th className="py-2 pr-4">Security Event</th>
                <th className="py-2 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {securityLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-4 text-center text-slate-500">
                    No authentication or security events recorded yet.
                  </td>
                </tr>
              ) : (
                securityLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2 pr-4 font-semibold text-[#171238]">{log.actor}</td>
                    <td className="py-2 pr-4 text-slate-600">{log.role}</td>
                    <td className="py-2 pr-4">
                      <span className="px-2 py-0.5 rounded bg-[#F5F0FC] text-[#52128B] font-semibold">
                        {log.module}
                      </span>
                    </td>
                    <td className="py-2 pr-4 text-slate-700">{log.action}</td>
                    <td className="py-2 text-right font-mono text-slate-500">{log.timestamp}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
