import React, { useEffect, useMemo, useState } from 'react';
import { Check, Plus, Shield, Trash2 } from 'lucide-react';
import { useCms } from '../app/providers/CmsContext';
import { apiRequest } from '../services/api/apiClient';
import { authService } from '../services/auth/authService';
import { cmsService } from '../services/cms/cmsService';
import type {
  AdminRoleName,
  FormDefinition,
  PermissionKey,
  SeoConfig,
  WebsiteSettings,
} from '../types/cms';
import { AdminApplyBar } from './components/AdminApplyBar';
import { MediaImageField } from './components/MediaImageField';
import { useAdminDraft } from './components/useAdminDraft';

const ALL_PERMISSIONS: { key: PermissionKey; label: string }[] = [
  { key: 'website_management', label: 'Website & Header/Footer' },
  { key: 'appearance_management', label: 'Theme & Appearance' },
  { key: 'page_management', label: 'Pages & Section Builder' },
  { key: 'admissions', label: 'Admissions & Enquiries' },
  { key: 'news', label: 'News & Events' },
  { key: 'academic_content', label: 'Programs, Depts & Faculty' },
  { key: 'chatbot', label: 'AI Chatbot & FAQs' },
  { key: 'user_management', label: 'Users & RBAC Roles' },
  { key: 'system_settings', label: 'System & Maintenance' },
];

export const SeoManager: React.FC = () => {
  const { state, updateState } = useCms();
  const { draft, setDraft, dirty, discard, appliedBanner, notifyApplied } =
    useAdminDraft<SeoConfig>(state.seo);

  const patchSeo = (patch: Partial<SeoConfig>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  };

  const handleApply = async () => {
    const res = await updateState(
      (prev) => ({ ...prev, seo: draft }),
      { action: 'Applied SEO & metadata configuration', module: 'SEO' }
    );
    if (res.ok) {
      notifyApplied('SEO settings, social share graphic & sitemap rules updated live.');
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <AdminApplyBar
        title="SEO & Search Preview Manager"
        subtitle="Manage search metadata, Open Graph social graphic, Schema.org JSON-LD, and XML sitemap output. Click Apply Changes to publish."
        dirty={dirty}
        onApply={handleApply}
        onDiscard={discard}
        appliedBanner={appliedBanner}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#E8DFF5] rounded-2xl p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Default Website Title</label>
            <input
              type="text"
              value={draft.siteTitle}
              onChange={(e) => patchSeo({ siteTitle: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-[#E8DFF5] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Meta Description</label>
            <textarea
              rows={3}
              value={draft.siteDescription}
              onChange={(e) => patchSeo({ siteDescription: e.target.value })}
              className="w-full px-3.5 py-2 text-xs border border-[#E8DFF5] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Keywords</label>
            <input
              type="text"
              value={draft.defaultKeywords}
              onChange={(e) => patchSeo({ defaultKeywords: e.target.value })}
              className="w-full px-3.5 py-2 text-xs border border-[#E8DFF5] rounded-lg"
            />
          </div>
          <MediaImageField
            label="Default Open Graph Share Image (og:image)"
            value={draft.defaultOgImage}
            folder="Banners"
            compact
            onChange={(url) => patchSeo({ defaultOgImage: url })}
          />
          <div className="flex flex-wrap gap-4 pt-2 text-xs">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.robotsIndex}
                onChange={(e) => patchSeo({ robotsIndex: e.target.checked })}
              />
              Allow Search Indexing
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.enableSitemap}
                onChange={(e) => patchSeo({ enableSitemap: e.target.checked })}
              />
              Enable Sitemap (/sitemap.xml)
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.enableStructuredData}
                onChange={(e) => patchSeo({ enableStructuredData: e.target.checked })}
              />
              Schema.org Structured Data
            </label>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E8DFF5] rounded-2xl p-6 space-y-3">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Live Search Result Preview
          </div>
          <div className="p-4 rounded-xl bg-[#FCFAFF] border border-[#E8DFF5] space-y-1">
            <div className="text-xs text-emerald-700 truncate">{state.settings.general.websiteUrl}</div>
            <div className="text-base font-semibold text-blue-800 hover:underline">{draft.siteTitle}</div>
            <div className="text-xs text-slate-600 leading-relaxed">{draft.siteDescription}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ContactSocialBundle {
  contact: WebsiteSettings['contact'];
  social: WebsiteSettings['social'];
}

export const ContactSocialManager: React.FC = () => {
  const { state, updateState } = useCms();
  const source = useMemo<ContactSocialBundle>(
    () => ({ contact: state.settings.contact, social: state.settings.social }),
    [state.settings.contact, state.settings.social]
  );
  const { draft, setDraft, dirty, discard, appliedBanner, notifyApplied } =
    useAdminDraft<ContactSocialBundle>(source);

  const patchContact = (patch: Partial<WebsiteSettings['contact']>) => {
    setDraft((prev) => ({ ...prev, contact: { ...prev.contact, ...patch } }));
  };

  const patchSocial = (platform: keyof WebsiteSettings['social'], value: string) => {
    setDraft((prev) => ({ ...prev, social: { ...prev.social, [platform]: value } }));
  };

  const handleApply = async () => {
    const res = await updateState(
      (prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          contact: draft.contact,
          social: draft.social,
        },
        header: {
          ...prev.header,
          phone: draft.contact.primaryPhone,
          secondaryPhone: draft.contact.landlinePhone,
          email: draft.contact.email,
          workingHours: draft.contact.workingHours,
        },
        footer: {
          ...prev.footer,
          address: draft.contact.address,
          phone: draft.contact.primaryPhone,
          email: draft.contact.email,
          socialLinks: draft.social,
        },
      }),
      { action: 'Applied contact & social link updates', module: 'Contact & Social' }
    );
    if (res.ok) {
      notifyApplied('Contact details, map, WhatsApp, and social links updated live.');
    }
  };

  const c = draft.contact;
  const s = draft.social;

  return (
    <div className="space-y-6 pb-16">
      <AdminApplyBar
        title="Contact & Social Links"
        subtitle="Update address, phones, WhatsApp number, map embed, working hours, and social profiles. Synchronizes across Contact page, Header, and Footer."
        dirty={dirty}
        onApply={handleApply}
        onDiscard={discard}
        appliedBanner={appliedBanner}
      />

      <div className="bg-white border border-[#E8DFF5] rounded-2xl p-6 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="md:col-span-2">
          <label className="block font-semibold mb-1">Campus Address</label>
          <input
            type="text"
            value={c.address}
            onChange={(e) => patchContact({ address: e.target.value })}
            className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Primary Phone</label>
          <input
            type="text"
            value={c.primaryPhone}
            onChange={(e) => patchContact({ primaryPhone: e.target.value })}
            className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Landline Phone</label>
          <input
            type="text"
            value={c.landlinePhone}
            onChange={(e) => patchContact({ landlinePhone: e.target.value })}
            className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Official Email</label>
          <input
            type="email"
            value={c.email}
            onChange={(e) => patchContact({ email: e.target.value })}
            className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Working Hours</label>
          <input
            type="text"
            value={c.workingHours}
            onChange={(e) => patchContact({ workingHours: e.target.value })}
            className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">WhatsApp Number (With Country Code)</label>
          <input
            type="text"
            value={c.whatsappNumber}
            onChange={(e) => patchContact({ whatsappNumber: e.target.value })}
            placeholder="919701518708"
            className="w-full px-3 py-2 font-mono border border-[#E8DFF5] rounded-lg"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Google Maps Search Query</label>
          <input
            type="text"
            value={c.mapQuery}
            onChange={(e) => patchContact({ mapQuery: e.target.value })}
            className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block font-semibold mb-1">Google Maps Embed Iframe URL</label>
          <input
            type="url"
            value={c.mapEmbedUrl}
            onChange={(e) => patchContact({ mapEmbedUrl: e.target.value })}
            className="w-full px-3 py-2 font-mono border border-[#E8DFF5] rounded-lg"
          />
        </div>

        <div className="md:col-span-2 border-t border-[#E8DFF5] pt-4 mt-1 font-bold text-sm text-[#171238]">
          Social Media Profiles
        </div>
        {(['facebook', 'instagram', 'youtube', 'linkedin', 'x'] as const).map((platform) => (
          <div key={platform}>
            <label className="block font-semibold mb-1 capitalize">{platform} URL</label>
            <input
              type="url"
              value={s[platform]}
              onChange={(e) => patchSocial(platform, e.target.value)}
              className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export const FormsManager: React.FC = () => {
  const { state, updateState } = useCms();
  const { draft, setDraft, dirty, discard, appliedBanner, notifyApplied } =
    useAdminDraft<FormDefinition[]>(state.forms);

  const patchForm = (id: string, patch: Partial<FormDefinition>) => {
    setDraft((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  };

  const handleApply = async () => {
    const res = await updateState(
      (prev) => ({ ...prev, forms: draft }),
      { action: 'Applied institutional forms configuration', module: 'Forms' }
    );
    if (res.ok) {
      notifyApplied('Forms configuration updated.');
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <AdminApplyBar
        title="Forms Manager"
        subtitle="Manage form fields, descriptions, and active state across Admissions, Contact, and Feedback portals."
        dirty={dirty}
        onApply={handleApply}
        onDiscard={discard}
        appliedBanner={appliedBanner}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {draft.map((form) => (
          <div key={form.id} className="bg-white border border-[#E8DFF5] rounded-2xl p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <input
                type="text"
                value={form.name}
                onChange={(e) => patchForm(form.id, { name: e.target.value })}
                className="text-base font-bold text-[#171238] border-b border-transparent focus:border-[#52128B] flex-1 focus:outline-none"
              />
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => patchForm(form.id, { active: e.target.checked })}
                />
                Active
              </label>
            </div>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => patchForm(form.id, { description: e.target.value })}
              className="w-full px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
            />
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold">Configured Fields ({form.fields.length})</span>
                <button
                  type="button"
                  onClick={() =>
                    patchForm(form.id, {
                      fields: [
                        ...form.fields,
                        { id: `fld-${Date.now()}`, label: 'Custom Field', type: 'text', required: false },
                      ],
                    })
                  }
                  className="text-[#52128B] font-semibold hover:underline cursor-pointer"
                >
                  + Add Field
                </button>
              </div>
              <div className="space-y-1.5">
                {form.fields.map((fld) => (
                  <div key={fld.id} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={fld.label}
                      onChange={(e) =>
                        patchForm(form.id, {
                          fields: form.fields.map((x) => (x.id === fld.id ? { ...x, label: e.target.value } : x)),
                        })
                      }
                      className="flex-1 px-2 py-1 border border-[#E8DFF5] rounded"
                    />
                    <select
                      value={fld.type}
                      onChange={(e) =>
                        patchForm(form.id, {
                          fields: form.fields.map((x) => (x.id === fld.id ? { ...x, type: e.target.value } : x)),
                        })
                      }
                      className="px-2 py-1 border border-[#E8DFF5] rounded bg-white"
                    >
                      <option value="text">Text</option>
                      <option value="email">Email</option>
                      <option value="tel">Phone</option>
                      <option value="select">Select</option>
                      <option value="textarea">Textarea</option>
                    </select>
                    <label className="flex items-center gap-1 text-[11px] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={fld.required}
                        onChange={(e) =>
                          patchForm(form.id, {
                            fields: form.fields.map((x) =>
                              x.id === fld.id ? { ...x, required: e.target.checked } : x
                            ),
                          })
                        }
                      />
                      Req
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        patchForm(form.id, { fields: form.fields.filter((x) => x.id !== fld.id) })
                      }
                      className="p-1 text-red-500 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const UsersRolesManager: React.FC = () => {
  const { state, session, setLocalStateOnly } = useCms();
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<AdminRoleName>('Content Editor');
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [creating, setCreating] = useState(false);

  const [roleDraft, setRoleDraft] = useState(() => state.roles);
  useEffect(() => {
    setRoleDraft(state.roles);
  }, [state.roles]);

  const addUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !username.trim() || !email.trim() || password.length < 8) {
      setNotice({
        ok: false,
        text: 'Please provide full name, username (min 3 chars), email, and a password of at least 8 characters.',
      });
      return;
    }

    setCreating(true);
    setNotice(null);
    const res = await cmsService.createUser({
      name: name.trim(),
      username: username.trim(),
      email: email.trim(),
      password,
      role,
      active: true,
    });
    setCreating(false);

    if (!res.ok || !res.data) {
      setNotice({ ok: false, text: res.message || 'Failed to create user.' });
      return;
    }

    setLocalStateOnly((prev) => ({ ...prev, users: [res.data!, ...prev.users] }));
    setNotice({ ok: true, text: `Administrator account "${res.data.username}" created.` });
    setName('');
    setUsername('');
    setEmail('');
    setPassword('');
  };

  const handleUpdateUser = async (id: string, patch: { role?: AdminRoleName; active?: boolean }) => {
    const res = await cmsService.updateUser(id, patch);
    if (!res.ok) {
      setNotice({ ok: false, text: res.message || 'Unable to update user.' });
      return;
    }
    setLocalStateOnly((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === id ? { ...u, ...patch } : u)),
    }));
    setNotice({ ok: true, text: 'User permissions / account status updated.' });
  };

  const handleDeleteUser = async (id: string, targetName: string) => {
    const res = await cmsService.deleteUser(id);
    if (!res.ok) {
      setNotice({ ok: false, text: res.message || 'Unable to delete user.' });
      return;
    }
    setLocalStateOnly((prev) => ({
      ...prev,
      users: prev.users.filter((u) => u.id !== id),
    }));
    setNotice({ ok: true, text: `Removed user "${targetName}".` });
  };

  const handleTriggerReset = async (targetEmail: string) => {
    const res = await authService.forgotPassword(targetEmail);
    setNotice({ ok: res.ok, text: res.message });
  };

  const toggleRolePerm = (roleId: string, perm: PermissionKey) => {
    setRoleDraft((prev) =>
      prev.map((r) => {
        if (r.id !== roleId || r.name === 'Super Administrator') return r;
        const has = r.permissions.includes(perm);
        return {
          ...r,
          permissions: has ? r.permissions.filter((p) => p !== perm) : [...r.permissions, perm],
        };
      })
    );
  };

  const applyRolePermissions = async (roleId: string) => {
    const target = roleDraft.find((r) => r.id === roleId);
    if (!target) return;
    const res = await cmsService.updateRolePermissions(roleId, target.permissions);
    if (!res.ok) {
      setNotice({ ok: false, text: res.message || 'Failed to update role permissions.' });
      return;
    }
    setLocalStateOnly((prev) => ({ ...prev, roles: roleDraft }));
    setNotice({ ok: true, text: `Applied permissions for role "${target.name}".` });
  };

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-[#171238]">Users &amp; Role Permissions</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Server-enforced RBAC with salted password hashing and customizable role permission matrices.
        </p>
      </div>

      {notice && (
        <div
          className={`px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 border ${
            notice.ok
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          <Check className="w-4 h-4 shrink-0" /> {notice.text}
        </div>
      )}

      <form onSubmit={addUser} className="bg-white border border-[#E8DFF5] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Full name"
          className="px-3 py-2 text-xs border border-[#E8DFF5] rounded-lg"
        />
        <input
          type="text"
          required
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Username (e.g. editor_kits)"
          className="px-3 py-2 text-xs border border-[#E8DFF5] rounded-lg"
        />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address"
          className="px-3 py-2 text-xs border border-[#E8DFF5] rounded-lg"
        />
        <input
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Initial password (8+ chars)"
          className="px-3 py-2 text-xs border border-[#E8DFF5] rounded-lg"
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as AdminRoleName)}
          className="px-3 py-2 text-xs border border-[#E8DFF5] rounded-lg bg-white"
        >
          {state.roles.map((r) => (
            <option key={r.id} value={r.name}>{r.name}</option>
          ))}
        </select>
        <button
          type="submit"
          disabled={creating}
          className="px-4 py-2 text-xs font-semibold text-white bg-[#52128B] hover:bg-[#32105B] rounded-lg cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 inline mr-1" /> {creating ? 'Saving...' : 'Create User'}
        </button>
      </form>

      <div className="bg-white border border-[#E8DFF5] rounded-2xl overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="border-b border-[#E8DFF5] bg-[#FCFAFF] text-slate-500">
            <tr>
              <th className="py-3 px-4">User</th>
              <th className="py-3 px-4">Role</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {state.users.map((u) => {
              const isSelf = session?.id === u.id;
              return (
                <tr key={u.id}>
                  <td className="py-3 px-4">
                    <div className="font-bold text-[#171238]">
                      {u.name} {isSelf && <span className="text-[10px] text-[#52128B]">(You)</span>}
                    </div>
                    <div className="text-slate-500">@{u.username} · {u.email}</div>
                  </td>
                  <td className="py-3 px-4">
                    <select
                      aria-label={`Role for ${u.name}`}
                      value={u.role}
                      disabled={isSelf}
                      onChange={(e) => void handleUpdateUser(u.id, { role: e.target.value as AdminRoleName })}
                      className="px-2 py-1 border border-[#E8DFF5] rounded bg-white disabled:opacity-60"
                    >
                      {state.roles.map((r) => (
                        <option key={r.id} value={r.name}>{r.name}</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-4">
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={u.active}
                        disabled={isSelf}
                        onChange={(e) => void handleUpdateUser(u.id, { active: e.target.checked })}
                      />
                      {u.active ? 'Active' : 'Suspended'}
                    </label>
                  </td>
                  <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => void handleTriggerReset(u.email)}
                      className="px-2.5 py-1 text-[11px] font-semibold text-[#52128B] bg-[#F5F0FC] rounded cursor-pointer"
                    >
                      Send Reset Email
                    </button>
                    {!isSelf && (
                      <button
                        type="button"
                        onClick={() => void handleDeleteUser(u.id, u.name)}
                        aria-label={`Delete ${u.name}`}
                        className="p-1 text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5 inline" />
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Interactive Role Permission Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {roleDraft.map((r) => {
          const isSuper = r.name === 'Super Administrator';
          return (
            <div key={r.id} className="bg-white border border-[#E8DFF5] rounded-xl p-4 space-y-3 text-xs flex flex-col justify-between">
              <div className="space-y-2">
                <div className="font-bold text-[#171238] flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-[#52128B]" /> {r.name}
                </div>
                <p className="text-slate-500">{r.description}</p>
                <div className="grid grid-cols-1 gap-1 pt-2 border-t border-[#E8DFF5]">
                  {ALL_PERMISSIONS.map((perm) => (
                    <label key={perm.key} className="flex items-center gap-2 text-[11px] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={r.permissions.includes(perm.key)}
                        disabled={isSuper}
                        onChange={() => toggleRolePerm(r.id, perm.key)}
                      />
                      <span>{perm.label}</span>
                    </label>
                  ))}
                </div>
              </div>
              {!isSuper && (
                <button
                  type="button"
                  onClick={() => void applyRolePermissions(r.id)}
                  className="w-full py-1.5 font-semibold text-white bg-[#52128B] hover:bg-[#32105B] rounded-lg cursor-pointer"
                >
                  Apply Role Permissions
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const NotificationsManager: React.FC = () => {
  const { state, setLocalStateOnly } = useCms();

  const handleMarkAllRead = async () => {
    const res = await cmsService.markAllNotificationsRead();
    if (res.ok) {
      setLocalStateOnly((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => ({ ...n, read: true })),
      }));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#171238]">Notifications</h1>
        <button
          type="button"
          onClick={() => void handleMarkAllRead()}
          className="px-4 py-2 text-xs font-semibold text-[#52128B] bg-white border border-[#E8DFF5] rounded-full cursor-pointer"
        >
          Mark All Read
        </button>
      </div>
      <div className="bg-white border border-[#E8DFF5] rounded-2xl divide-y divide-slate-100">
        {state.notifications.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">No notifications recorded.</div>
        ) : (
          state.notifications.map((n) => (
            <div key={n.id} className="p-4 flex items-center justify-between gap-4 text-xs">
              <div>
                <div className="font-bold text-[#171238]">
                  {n.title} {!n.read && <span className="text-[#B21A83]">(Unread)</span>}
                </div>
                <div className="text-slate-600 mt-0.5">{n.message}</div>
              </div>
              <span className="text-slate-400 whitespace-nowrap">{n.createdAt}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export const WebsiteSettingsManager: React.FC = () => {
  const { state, updateState } = useCms();
  const { draft, setDraft, dirty, discard, appliedBanner, notifyApplied } =
    useAdminDraft<WebsiteSettings>(state.settings);

  const profile = draft.institutionalProfile || {
    establishedYear: '2019',
    aboutHeading: "Dedicated to Women's Pharmaceutical Education",
    aboutDescription: '',
    aboutImageUrl: '',
    campusTourVideoUrl: '',
    whyChoosePoints: [],
    visionText: '',
    missionPoints: [],
    principalName: 'Principal, KITS Pharmacy',
    principalTitle: 'Office of the Principal · KITS College of Pharmacy for Women, Divili',
    principalMessage: '',
    principalPhotoUrl: '',
  };

  const patchProfile = (patch: Partial<NonNullable<WebsiteSettings['institutionalProfile']>>) => {
    setDraft((prev) => ({
      ...prev,
      institutionalProfile: { ...profile, ...patch },
    }));
  };

  const handleApply = async () => {
    const res = await updateState(
      (prev) => ({ ...prev, settings: draft }),
      { action: 'Applied website settings, integrations & institutional profile', module: 'Settings' }
    );
    if (res.ok) {
      notifyApplied('Website settings, institutional profile & maintenance options saved live.');
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <AdminApplyBar
        title="Website Settings, Institutional Profile & Maintenance"
        subtitle="Manage college identity, About/Principal/Vision/Mission content, campus video URL, integrations, and maintenance screen. Click Apply Changes to publish."
        dirty={dirty}
        onApply={handleApply}
        onDiscard={discard}
        appliedBanner={appliedBanner}
      />

      {/* Institutional Profile & About / Principal Editor */}
      <div className="bg-white border border-[#E8DFF5] rounded-2xl p-6 space-y-5 text-xs">
        <div>
          <h2 className="text-base font-bold text-[#171238] font-sans">
            Institutional Profile (Homepage &amp; About Us Page)
          </h2>
          <p className="text-slate-500 mt-0.5">
            Controls Overview copy, Campus Photo, Principal&apos;s Message, Vision, Mission, and Why Choose KITS highlights.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 space-y-4">
            <MediaImageField
              label="Homepage & About Campus Image"
              value={profile.aboutImageUrl}
              folder="Campus"
              onChange={(url) => patchProfile({ aboutImageUrl: url })}
            />
            <MediaImageField
              label="Principal Portrait Photo (Optional)"
              value={profile.principalPhotoUrl}
              folder="Faculty"
              compact
              onChange={(url) => patchProfile({ principalPhotoUrl: url })}
            />
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold mb-1">Established Year</label>
              <input
                type="text"
                value={profile.establishedYear}
                onChange={(e) => patchProfile({ establishedYear: e.target.value })}
                className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">About Section Heading</label>
              <input
                type="text"
                value={profile.aboutHeading}
                onChange={(e) => patchProfile({ aboutHeading: e.target.value })}
                className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-semibold mb-1">Institutional Overview Paragraph</label>
              <textarea
                rows={3}
                value={profile.aboutDescription}
                onChange={(e) => patchProfile({ aboutDescription: e.target.value })}
                className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-semibold mb-1">Campus Tour Default Video URL (YouTube / MP4)</label>
              <input
                type="url"
                value={profile.campusTourVideoUrl}
                onChange={(e) => patchProfile({ campusTourVideoUrl: e.target.value })}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full px-3 py-2 font-mono border border-[#E8DFF5] rounded-lg"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-semibold mb-1">Vision Statement</label>
              <textarea
                rows={2}
                value={profile.visionText}
                onChange={(e) => patchProfile({ visionText: e.target.value })}
                className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-semibold mb-1">Mission Points (One per line)</label>
              <textarea
                rows={3}
                value={profile.missionPoints.join('\n')}
                onChange={(e) =>
                  patchProfile({
                    missionPoints: e.target.value.split('\n').map((x) => x.trim()).filter(Boolean),
                  })
                }
                className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-semibold mb-1">Why Choose KITS Highlights (One per line)</label>
              <textarea
                rows={4}
                value={profile.whyChoosePoints.join('\n')}
                onChange={(e) =>
                  patchProfile({
                    whyChoosePoints: e.target.value.split('\n').map((x) => x.trim()).filter(Boolean),
                  })
                }
                className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Principal Name</label>
              <input
                type="text"
                value={profile.principalName}
                onChange={(e) => patchProfile({ principalName: e.target.value })}
                className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Principal Signature / Office Line</label>
              <input
                type="text"
                value={profile.principalTitle}
                onChange={(e) => patchProfile({ principalTitle: e.target.value })}
                className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-semibold mb-1">Principal&apos;s Message</label>
              <textarea
                rows={3}
                value={profile.principalMessage}
                onChange={(e) => patchProfile({ principalMessage: e.target.value })}
                className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
              />
            </div>
          </div>
        </div>
      </div>

      {/* General & Maintenance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E8DFF5] rounded-2xl p-6 space-y-4 text-xs">
          <h2 className="text-base font-bold text-[#171238] font-sans">General &amp; Analytics Settings</h2>
          <div>
            <label className="block font-semibold mb-1">Website Name</label>
            <input
              type="text"
              value={draft.general.websiteName}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, general: { ...prev.general, websiteName: e.target.value } }))
              }
              className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Canonical Website URL</label>
            <input
              type="url"
              value={draft.general.websiteUrl}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, general: { ...prev.general, websiteUrl: e.target.value } }))
              }
              className="w-full px-3 py-2 font-mono border border-[#E8DFF5] rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Timezone</label>
            <input
              type="text"
              value={draft.general.timezone}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, general: { ...prev.general, timezone: e.target.value } }))
              }
              className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Google Analytics Measurement ID</label>
            <input
              type="text"
              value={draft.integrations.googleAnalyticsId}
              placeholder="G-XXXXXXXXXX"
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  integrations: { ...prev.integrations, googleAnalyticsId: e.target.value },
                }))
              }
              className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
            />
          </div>
        </div>

        <div className="bg-white border border-[#E8DFF5] rounded-2xl p-6 space-y-4 text-xs">
          <h2 className="text-base font-bold text-[#171238] font-sans">Maintenance Mode &amp; Integrations</h2>
          <label className="flex items-center gap-2 font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={draft.maintenance.enabled}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  maintenance: { ...prev.maintenance, enabled: e.target.checked },
                }))
              }
            />
            Enable Public Maintenance Screen
          </label>
          <select
            value={draft.maintenance.mode}
            onChange={(e) =>
              setDraft((prev) => ({
                ...prev,
                maintenance: { ...prev.maintenance, mode: e.target.value as 'maintenance' | 'coming_soon' },
              }))
            }
            className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg bg-white"
          >
            <option value="maintenance">Scheduled Maintenance</option>
            <option value="coming_soon">Coming Soon Notice</option>
          </select>
          <textarea
            rows={3}
            value={draft.maintenance.message}
            onChange={(e) =>
              setDraft((prev) => ({
                ...prev,
                maintenance: { ...prev.maintenance, message: e.target.value },
              }))
            }
            className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
          />
          <label className="flex items-center gap-2 font-semibold cursor-pointer pt-2">
            <input
              type="checkbox"
              checked={draft.integrations.whatsappEnabled}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  integrations: { ...prev.integrations, whatsappEnabled: e.target.checked },
                }))
              }
            />
            Enable WhatsApp Admissions Button
          </label>
        </div>
      </div>
    </div>
  );
};

interface InstallInfoPayload {
  installed: boolean;
  appVersion: string;
  installedAt?: string | null;
  installedByEmail?: string | null;
  adminLoginPath: string;
  adminPanelPath: string;
  phpVersion: string;
  databaseHost: string;
  databaseName: string;
}

export const InstallInfoManager: React.FC = () => {
  const { state, adminLoginPath, adminPanelPath } = useCms();
  const [liveInfo, setLiveInfo] = useState<InstallInfoPayload | null>(null);

  useEffect(() => {
    void apiRequest<InstallInfoPayload>('/admin/install-info').then((res) => {
      if (res.ok && res.data) {
        setLiveInfo(res.data);
      }
    });
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#171238]">Installation &amp; Environment Info</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          The installation wizard is permanently locked once initial Super Administrator provisioning completes.
        </p>
      </div>
      <div className="bg-white border border-[#E8DFF5] rounded-2xl p-6">
        <dl className="divide-y divide-[#E8DFF5] text-xs sm:text-sm">
          <div className="py-3 flex justify-between">
            <dt className="text-slate-500">Installer Status</dt>
            <dd className="font-semibold text-emerald-700">
              {liveInfo?.installed ? 'Installed & Locked' : 'Active'}
            </dd>
          </div>
          <div className="py-3 flex justify-between">
            <dt className="text-slate-500">Server Runtime</dt>
            <dd className="font-mono">{liveInfo?.phpVersion || 'PHP / Backend'}</dd>
          </div>
          <div className="py-3 flex justify-between">
            <dt className="text-slate-500">Database Host / Schema</dt>
            <dd className="font-mono">
              {liveInfo?.databaseHost || state.installInfo.databaseHost} · {liveInfo?.databaseName || state.installInfo.databaseName}
            </dd>
          </div>
          <div className="py-3 flex justify-between">
            <dt className="text-slate-500">Configured Admin Login Path</dt>
            <dd className="font-mono">{liveInfo?.adminLoginPath || adminLoginPath}</dd>
          </div>
          <div className="py-3 flex justify-between">
            <dt className="text-slate-500">Configured Control Panel Path</dt>
            <dd className="font-mono">{liveInfo?.adminPanelPath || adminPanelPath}</dd>
          </div>
          <div className="py-3 flex justify-between">
            <dt className="text-slate-500">App Version</dt>
            <dd className="font-mono">{liveInfo?.appVersion || state.installInfo.appVersion}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
};

export const ActivityLogsManager: React.FC = () => {
  const { state } = useCms();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#171238]">Activity Logs</h1>
      <div className="bg-white border border-[#E8DFF5] rounded-2xl overflow-x-auto">
        {state.activityLogs.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">No audit entries recorded yet.</div>
        ) : (
          <table className="w-full text-xs text-left">
            <thead className="border-b border-[#E8DFF5] bg-[#FCFAFF] text-slate-500">
              <tr>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Module</th>
                <th className="py-3 px-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.activityLogs.map((log) => (
                <tr key={log.id}>
                  <td className="py-3 px-4 tabular-nums text-slate-500 whitespace-nowrap">{log.timestamp}</td>
                  <td className="py-3 px-4 font-semibold">{log.actor}</td>
                  <td className="py-3 px-4 text-[#52128B] font-medium">{log.module}</td>
                  <td className="py-3 px-4">{log.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
