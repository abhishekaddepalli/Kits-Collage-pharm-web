import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Globe,
  KeyRound,
  Lock,
  Plus,
  RefreshCw,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Trash2,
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

interface SecurityRuntimeStatus {
  clientIp: string;
  isHttps: boolean;
  runtimeVersion: string;
  installLocked: boolean;
  dataFileProtected: boolean;
  lockedAccountsCount: number;
}

export const SecurityCenterManager: React.FC = () => {
  const { state, updateState } = useCms();
  const initialSecurity = useMemo<SecuritySettings>(
    () => ({ ...DEFAULT_SECURITY, ...(state.settings.security || {}) }),
    [state.settings.security]
  );

  const { draft, setDraft, dirty, discard, appliedBanner, notifyApplied } =
    useAdminDraft<SecuritySettings>(initialSecurity);

  const [runtime, setRuntime] = useState<SecurityRuntimeStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [unlockMsg, setUnlockMsg] = useState<string | null>(null);
  const [newIp, setNewIp] = useState('');

  const loadRuntimeStatus = useCallback(async () => {
    setStatusLoading(true);
    const res = await apiRequest<SecurityRuntimeStatus>('/admin/security/status');
    if (res.ok && res.data) {
      setRuntime(res.data);
    }
    setStatusLoading(false);
  }, []);

  useEffect(() => {
    void loadRuntimeStatus();
  }, [loadRuntimeStatus]);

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
      void loadRuntimeStatus();
    }
  };

  const handleUnlockAttempts = async () => {
    const res = await apiRequest('/admin/security/unlock-attempts', { method: 'POST' });
    if (res.ok) {
      setUnlockMsg('All temporary brute-force login lockouts cleared.');
      void loadRuntimeStatus();
      window.setTimeout(() => setUnlockMsg(null), 4000);
    }
  };

  const addIpToAllowlist = (ipRaw: string) => {
    const ip = ipRaw.trim();
    if (!ip || draft.ipAllowlist.includes(ip)) return;
    patchSec({ ipAllowlist: [...draft.ipAllowlist, ip] });
    setNewIp('');
  };

  // Compute Security Posture Score
  const postureChecks = [
    { label: 'Installation Lock Active', ok: runtime ? runtime.installLocked : true, weight: 15 },
    { label: 'Brute-Force Lockout Enabled', ok: draft.maxLoginAttempts <= 10, weight: 15 },
    { label: 'Strong Password Policy', ok: draft.requireStrongPassword && draft.minPasswordLength >= 8, weight: 15 },
    { label: 'HTTP Security Headers Active', ok: draft.enableSecurityHeaders, weight: 15 },
    { label: 'Anti-Clickjacking (SAMEORIGIN)', ok: draft.restrictFrameEmbedding, weight: 10 },
    { label: 'Public Enquiry Rate Limiting', ok: draft.rateLimitEnquiries, weight: 10 },
    { label: 'Session Idle Auto-Logout', ok: draft.sessionIdleTimeoutMinutes > 0 && draft.sessionIdleTimeoutMinutes <= 120, weight: 10 },
    { label: 'HTTPS / SSL Transport', ok: runtime ? runtime.isHttps : window.location.protocol === 'https:', weight: 10 },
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
        subtitle="Protect administrator access, configure brute-force lockouts, enforce strong passwords, HTTP security headers, IP allowlists, and session timeouts."
        dirty={dirty}
        onApply={handleApply}
        onDiscard={discard}
        appliedBanner={appliedBanner}
        extraActions={
          <button
            type="button"
            onClick={() => void loadRuntimeStatus()}
            disabled={statusLoading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#52128B] bg-white border border-[#E8DFF5] hover:bg-[#F5F0FC] rounded-full cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${statusLoading ? 'animate-spin' : ''}`} />
            Refresh Audit
          </button>
        }
      />

      {/* Posture Hero Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-gradient-to-br from-[#171238] via-[#32105B] to-[#52128B] text-white rounded-2xl p-6 flex flex-col justify-between shadow-lg">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#F2C34E]">
                Live Protection Posture
              </p>
              <h2 className="text-3xl font-bold mt-1 tabular-nums">{score}% Hardened</h2>
              <p className="text-xs text-purple-100/80 mt-1">
                {score >= 90
                  ? 'Institutional portal protection is running at optimal hardening level.'
                  : 'Review recommended controls on the right to maximize security posture.'}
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

        {/* Live Environment Telemetry */}
        <div className="lg:col-span-7 bg-white border border-[#E8DFF5] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#171238] flex items-center gap-2">
              <Server className="w-4 h-4 text-[#52128B]" /> Server Environment &amp; Live Checks
            </h2>
            {runtime && (
              <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-[#F5F0FC] text-[#52128B]">
                Your IP: {runtime.clientIp || 'Detected on Server'}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[#FCFAFF] border border-[#E8DFF5]">
              <div className="text-[11px] text-slate-500">Transport Layer</div>
              <div className="font-bold text-[#171238] mt-1 flex items-center gap-1">
                <Lock className={`w-3.5 h-3.5 ${runtime?.isHttps ? 'text-emerald-600' : 'text-amber-600'}`} />
                {runtime?.isHttps ? 'HTTPS Active' : window.location.protocol === 'https:' ? 'HTTPS Active' : 'HTTP Local'}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#FCFAFF] border border-[#E8DFF5]">
              <div className="text-[11px] text-slate-500">Runtime Engine</div>
              <div className="font-bold text-[#171238] mt-1 truncate">
                {runtime?.runtimeVersion || 'PHP / Web Gateway'}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#FCFAFF] border border-[#E8DFF5]">
              <div className="text-[11px] text-slate-500">Installer Lock</div>
              <div className="font-bold text-emerald-700 mt-1">
                {runtime?.installLocked ? 'Locked & Safe' : 'Active Guard'}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#FCFAFF] border border-[#E8DFF5]">
              <div className="text-[11px] text-slate-500">Blocked Attempts</div>
              <div className="font-bold text-[#171238] mt-1 tabular-nums">
                {runtime?.lockedAccountsCount ?? 0} Locked
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E8DFF5] text-xs">
            <span className="text-slate-600">
              Active brute-force lockouts automatically expire after <strong>{draft.lockoutDurationMinutes} minutes</strong>, or clear them manually now.
            </span>
            <button
              type="button"
              onClick={handleUnlockAttempts}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#52128B] bg-[#F5F0FC] hover:bg-purple-100 rounded-full cursor-pointer"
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
              <p className="text-[11px] text-slate-500 mt-1">Lock IP/user after consecutive invalid passwords.</p>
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
            <h2 className="text-sm font-bold text-[#171238]">Password Policy &amp; HTTP Protection</h2>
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
              Send hardened HTTP headers (`nosniff`, `Referrer-Policy`, `Permissions-Policy`)
            </label>
            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={draft.restrictFrameEmbedding}
                onChange={(e) => patchSec({ restrictFrameEmbedding: e.target.checked })}
              />
              Prevent external clickjacking (`X-Frame-Options: SAMEORIGIN`)
            </label>
            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={draft.rateLimitEnquiries}
                onChange={(e) => patchSec({ rateLimitEnquiries: e.target.checked })}
              />
              Enable public form spam throttling (admissions &amp; feedback)
            </label>
            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={draft.hideGeneratorMeta}
                onChange={(e) => patchSec({ hideGeneratorMeta: e.target.checked })}
              />
              Hide CMS version / generator fingerprinting headers
            </label>
          </div>
        </div>
      </div>

      {/* Card 3: Admin IP Allowlist */}
      <div className="bg-white border border-[#E8DFF5] rounded-2xl p-6 space-y-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E8DFF5]">
          <div>
            <h2 className="text-sm font-bold text-[#171238] flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#52128B]" /> Control Panel IP Allowlist (Optional Firewall)
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Leave empty to allow administrator login from any IP address. When populated, only listed IPs (plus localhost) can access Admin APIs.
            </p>
          </div>
          {runtime?.clientIp && (
            <button
              type="button"
              onClick={() => addIpToAllowlist(runtime.clientIp)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold text-[#52128B] bg-[#F5F0FC] hover:bg-purple-100 rounded-full cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add My IP ({runtime.clientIp})
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={newIp}
            onChange={(e) => setNewIp(e.target.value)}
            placeholder="Enter IPv4 or IPv6 address (e.g. 103.48.198.12)"
            className="flex-1 min-w-[220px] px-3.5 py-2 font-mono border border-[#E8DFF5] rounded-lg"
          />
          <button
            type="button"
            onClick={() => addIpToAllowlist(newIp)}
            className="px-4 py-2 font-semibold text-white bg-[#52128B] hover:bg-[#32105B] rounded-lg cursor-pointer"
          >
            Add Allowed IP
          </button>
        </div>

        {draft.ipAllowlist.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {draft.ipAllowlist.map((ip) => (
              <span
                key={ip}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F5F0FC] border border-[#E8DFF5] font-mono font-semibold text-[#171238]"
              >
                {ip}
                <button
                  type="button"
                  onClick={() => patchSec({ ipAllowlist: draft.ipAllowlist.filter((x) => x !== ip) })}
                  aria-label={`Remove IP ${ip}`}
                  className="text-red-500 hover:text-red-700 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Card 4: Recent Security & Login Audit */}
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
