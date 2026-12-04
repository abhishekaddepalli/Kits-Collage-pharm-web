import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  CheckCircle2,
  Cpu,
  Eye,
  EyeOff,
  FileText,
  KeyRound,
  MessageSquare,
  Palette,
  Plus,
  Search,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useCms } from '../app/providers/CmsContext';
import { SafeImage } from '../components/common/SafeImage';
import { cmsService } from '../services/cms/cmsService';
import type {
  ChatbotAiProvider,
  ChatbotAiSettings,
  ChatbotCategory,
  ChatbotConfig,
  ChatbotFAQ,
  ChatbotTrainingSnippet,
} from '../types/cms';
import { resolveChatbotReply } from '../utils/chatbotEngine';
import { AdminApplyBar } from './components/AdminApplyBar';
import { MediaImageField } from './components/MediaImageField';
import { useAdminDraft } from './components/useAdminDraft';

const CATEGORIES: ChatbotCategory[] = [
  'College Information',
  'Admissions',
  'Courses',
  'Eligibility',
  'Departments',
  'Faculty',
  'Facilities',
  'Hostel',
  'Contact',
  'Academic Information',
];

const PROVIDER_META: Record<
  ChatbotAiProvider,
  { label: string; desc: string; defaultModel: string; models: string[]; keyField?: keyof ChatbotAiSettings; hasField?: keyof ChatbotAiSettings; clearField?: keyof ChatbotAiSettings; placeholder?: string }
> = {
  faq_only: {
    label: 'Verified FAQs Only',
    desc: 'Instant keyword & question matching from FAQ Knowledge Base. Zero API cost.',
    defaultModel: '',
    models: [],
  },
  openai: {
    label: 'OpenAI (ChatGPT)',
    desc: 'Uses OpenAI GPT models grounded in your Training Notes, FAQs, and Live College Data.',
    defaultModel: 'gpt-4o-mini',
    models: ['gpt-4o-mini', 'gpt-4o', 'gpt-4.1-mini', 'gpt-4.1', 'o3-mini'],
    keyField: 'openaiApiKey',
    hasField: 'hasOpenAiKey',
    clearField: 'clearOpenAiKey',
    placeholder: 'sk-proj-...',
  },
  gemini: {
    label: 'Google Gemini',
    desc: 'Uses Gemini Flash / Pro models with college knowledge base & training context.',
    defaultModel: 'gemini-2.5-flash',
    models: ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.0-flash'],
    keyField: 'geminiApiKey',
    hasField: 'hasGeminiKey',
    clearField: 'clearGeminiKey',
    placeholder: 'AIzaSy...',
  },
  anthropic: {
    label: 'Anthropic Claude',
    desc: 'Uses Claude Sonnet / Haiku models via Anthropic Messages API.',
    defaultModel: 'claude-sonnet-4-20250514',
    models: ['claude-sonnet-4-20250514', 'claude-3-5-haiku-20241022', 'claude-3-7-sonnet-20250219'],
    keyField: 'anthropicApiKey',
    hasField: 'hasAnthropicKey',
    clearField: 'clearAnthropicKey',
    placeholder: 'sk-ant-api03-...',
  },
  custom_openai: {
    label: 'Custom AI API (Groq / OpenRouter / Compatible)',
    desc: 'Connect any OpenAI-compatible Chat Completions endpoint with custom model & key.',
    defaultModel: 'llama-3.3-70b-versatile',
    models: ['llama-3.3-70b-versatile', 'openai/gpt-4o-mini', 'mistral-small-latest'],
    keyField: 'customApiKey',
    hasField: 'hasCustomKey',
    clearField: 'clearCustomKey',
    placeholder: 'gsk_... or sk-or-...',
  },
};

const PERSONA_PRESETS = [
  {
    name: 'Warm Admissions Counselor',
    prompt:
      'You are the friendly Admissions & Student Helpdesk Assistant for KITS College of Pharmacy for Women, Divili, Andhra Pradesh (PCI Approved, Affiliated to JNTU Kakinada). Answer clearly in 2–4 helpful sentences using verified institutional facts and encourage students/parents to reach out on WhatsApp or phone for counseling.',
  },
  {
    name: 'Strict Facts Only',
    prompt:
      'You are the official Information Desk for KITS College of Pharmacy for Women, Divili. Answer concisely using ONLY verified facts from the Knowledge Base, FAQs, and Training Notes provided. Never guess fees, cutoff ranks, or unverified numbers—direct unknown specifics to +91 97015 18708.',
  },
  {
    name: 'Academic & Campus Guide',
    prompt:
      'You are a knowledgeable Academic Guide for KITS College of Pharmacy for Women. Help prospective and current students explore B.Pharmacy, M.Pharmacy, laboratories, library, medicinal garden, AP EAPCET counseling steps, and department highlights in a welcoming tone.',
  },
];

export const ChatbotSettingsManager: React.FC = () => {
  const { state, updateState, adminPanelPath } = useCms();
  const normalizedSource = useMemo<ChatbotConfig>(() => {
    const c = state.chatbot;
    return {
      ...c,
      subtitle: c.subtitle || 'Institutional Helpdesk · Online',
      headerBgColor: c.headerBgColor || c.primaryColor || '#52128B',
      userBubbleColor: c.userBubbleColor || c.primaryColor || '#52128B',
      botBubbleColor: c.botBubbleColor || '#FFFFFF',
      position: c.position || 'bottom-right',
      launcherStyle: c.launcherStyle || 'pill',
      launcherLabel: c.launcherLabel || c.name || 'KITS AI Assistant',
      showAvatar: c.showAvatar !== false,
      showWhatsAppButton: c.showWhatsAppButton !== false,
      autoOpenDelayMs: c.autoOpenDelayMs ?? 0,
      placeholderText: c.placeholderText || 'Type your question...',
      autoIncludeSiteContext: c.autoIncludeSiteContext !== false,
      trainingPrompt: c.trainingPrompt || PERSONA_PRESETS[0].prompt,
      trainingSnippets: c.trainingSnippets || [],
      aiSettings: {
        provider: c.aiSettings?.provider || (c.providerMode === 'backend_ai_adapter' ? 'gemini' : 'faq_only'),
        model: c.aiSettings?.model || 'gpt-4o-mini',
        customEndpoint: c.aiSettings?.customEndpoint || '',
        hasOpenAiKey: c.aiSettings?.hasOpenAiKey,
        hasGeminiKey: c.aiSettings?.hasGeminiKey,
        hasAnthropicKey: c.aiSettings?.hasAnthropicKey,
        hasCustomKey: c.aiSettings?.hasCustomKey,
        temperature: c.aiSettings?.temperature ?? 0.3,
        maxTokens: c.aiSettings?.maxTokens ?? 350,
        faqPriority: c.aiSettings?.faqPriority || 'faq_first',
      },
    };
  }, [state.chatbot]);

  const { draft, setDraft, dirty, discard, appliedBanner, notifyApplied } =
    useAdminDraft<ChatbotConfig>(normalizedSource);

  const [activeTab, setActiveTab] = useState<'ai' | 'training' | 'design'>('ai');
  const [showKey, setShowKey] = useState(false);
  const [testQuery, setTestQuery] = useState('');
  const [testLoading, setTestLoading] = useState(false);
  const [testMode, setTestMode] = useState<'faq' | 'ai'>('faq');
  const [testResult, setTestResult] = useState<{ ok: boolean; provider?: string; text: string } | null>(null);

  const patchBot = (patch: Partial<ChatbotConfig>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  };

  const patchAi = (patch: Partial<ChatbotAiSettings>) => {
    setDraft((prev) => {
      const nextAi: ChatbotAiSettings = {
        provider: prev.aiSettings?.provider || 'faq_only',
        model: prev.aiSettings?.model || 'gpt-4o-mini',
        ...(prev.aiSettings || {}),
        ...patch,
      };
      return {
        ...prev,
        providerMode: nextAi.provider === 'faq_only' ? 'local_faq' : 'backend_ai_adapter',
        aiSettings: nextAi,
      };
    });
  };

  const runFaqTest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!testQuery.trim()) return;
    setTestMode('faq');
    const res = resolveChatbotReply(testQuery, draft, {
      phone: state.settings.contact.primaryPhone,
      email: state.settings.contact.email,
      address: state.settings.contact.address,
      workingHours: state.settings.contact.workingHours,
    });
    setTestResult({
      ok: true,
      provider: res.matched ? 'Verified FAQ' : 'Fallback Contact',
      text: res.response,
    });
  };

  const runLiveAiTest = async () => {
    const q = testQuery.trim() || 'Tell me about B.Pharmacy programs and admissions at KITS';
    setTestQuery(q);
    setTestMode('ai');
    setTestLoading(true);
    const { faqs: _f, conversations: _c, ...settingsOnly } = draft;
    void _f;
    void _c;
    const res = await cmsService.testChatbotAi({ message: q, draftSettings: settingsOnly });
    setTestLoading(false);
    if (res.ok && res.data?.reply) {
      setTestResult({
        ok: true,
        provider: res.data.provider,
        text: res.data.reply,
      });
    } else {
      setTestResult({
        ok: false,
        text: res.message || 'Unable to connect to the selected AI provider. Verify API key and model.',
      });
    }
  };

  const handleApply = async () => {
    const res = await updateState(
      (prev) => ({ ...prev, chatbot: draft }),
      {
        action: `Applied AI Assistant settings (${draft.aiSettings?.provider || 'faq_only'})`,
        module: 'Chatbot',
      }
    );
    if (res.ok) {
      notifyApplied('Chatbot customization, AI API configuration, and training instructions applied live!');
    }
  };

  const aiCfg = draft.aiSettings || { provider: 'faq_only', model: 'gpt-4o-mini' };
  const activeProv = aiCfg.provider || 'faq_only';
  const provMeta = PROVIDER_META[activeProv];
  const currentKeyValue = provMeta.keyField ? String(aiCfg[provMeta.keyField] || '') : '';
  const hasSavedKey = provMeta.hasField ? Boolean(aiCfg[provMeta.hasField]) : false;

  const addSnippet = () => {
    const snip: ChatbotTrainingSnippet = {
      id: `snip-${Date.now()}`,
      title: 'Hostel / Transport / Fee Policy',
      content: 'Provide concise verified details here so AI answers students accurately.',
      enabled: true,
    };
    patchBot({ trainingSnippets: [snip, ...(draft.trainingSnippets || [])] });
  };

  const promoteToFaq = async (queryText: string) => {
    const cleanQ = queryText.trim();
    if (!cleanQ) return;
    const keywords = cleanQ
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 2);
    const newFaq: ChatbotFAQ = {
      id: `faq-${Date.now()}`,
      category: 'Admissions',
      question: cleanQ,
      answer: 'Add the official verified answer here in Chatbot FAQs.',
      keywords,
      enabled: true,
    };
    const nextFaqs = [newFaq, ...draft.faqs];
    patchBot({ faqs: nextFaqs });
    await updateState(
      (prev) => ({ ...prev, chatbot: { ...prev.chatbot, faqs: nextFaqs } }),
      { action: `Added visitor query "${cleanQ}" to FAQs`, module: 'Chatbot FAQs' }
    );
  };

  return (
    <div className="space-y-6 pb-16">
      <AdminApplyBar
        title="AI Assistant & Chatbot Studio"
        subtitle="Connect OpenAI, Google Gemini, Anthropic Claude, or custom endpoints, train with institutional knowledge, and customize every visual detail."
        dirty={dirty}
        onApply={handleApply}
        onDiscard={discard}
        appliedBanner={appliedBanner}
        extraActions={
          <Link
            to={`${adminPanelPath}/chatbot/faqs`}
            className="px-4 py-2 text-xs font-semibold text-[#52128B] bg-white border border-[#E8DFF5] hover:bg-[#F5F0FC] rounded-full"
          >
            Manage FAQs ({draft.faqs.length}) →
          </Link>
        }
      />

      {/* Studio Tabs */}
      <div className="flex flex-wrap gap-2 bg-white border border-[#E8DFF5] rounded-2xl p-2">
        {[
          { id: 'ai' as const, label: '1. AI API & Providers', icon: Cpu },
          { id: 'training' as const, label: '2. Knowledge & AI Training', icon: Sparkles },
          { id: 'design' as const, label: '3. Widget Design & Colors', icon: Palette },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#52128B] text-white shadow-xs'
                : 'text-slate-600 hover:bg-[#F5F0FC] hover:text-[#52128B]'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Main Controls */}
        <div className="lg:col-span-7 space-y-6">
          {activeTab === 'ai' && (
            <div className="bg-white border border-[#E8DFF5] rounded-2xl p-6 space-y-5 text-xs">
              <div>
                <h2 className="text-sm font-bold text-[#171238]">Select AI Engine &amp; Provider</h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Paste your API key below and click <strong>Apply Changes</strong>. Keys are stored securely on the server and never exposed to visitors.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(Object.keys(PROVIDER_META) as ChatbotAiProvider[]).map((key) => {
                  const meta = PROVIDER_META[key];
                  const selected = activeProv === key;
                  const saved = meta.hasField ? Boolean(aiCfg[meta.hasField]) : false;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() =>
                        patchAi({
                          provider: key,
                          model:
                            key === activeProv
                              ? aiCfg.model
                              : meta.defaultModel || aiCfg.model,
                        })
                      }
                      className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                        selected
                          ? 'border-[#52128B] bg-[#F5F0FC] ring-2 ring-[#52128B]/20'
                          : 'border-[#E8DFF5] bg-white hover:bg-[#FCFAFF]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#171238]">{meta.label}</span>
                        {saved && (
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-100 text-emerald-800">
                            Key Saved
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1 leading-snug">{meta.desc}</p>
                    </button>
                  );
                })}
              </div>

              {activeProv !== 'faq_only' && (
                <div className="bg-[#FCFAFF] border border-[#E8DFF5] rounded-xl p-4 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold mb-1">Model Preset</label>
                      <select
                        value={provMeta.models.includes(aiCfg.model) ? aiCfg.model : '__custom'}
                        onChange={(e) => {
                          if (e.target.value !== '__custom') patchAi({ model: e.target.value });
                        }}
                        className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg bg-white"
                      >
                        {provMeta.models.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                        <option value="__custom">Custom Model ID...</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">Exact Model ID</label>
                      <input
                        type="text"
                        value={aiCfg.model}
                        onChange={(e) => patchAi({ model: e.target.value })}
                        placeholder={provMeta.defaultModel}
                        className="w-full px-3 py-2 font-mono border border-[#E8DFF5] rounded-lg bg-white"
                      />
                    </div>
                  </div>

                  {activeProv === 'custom_openai' && (
                    <div>
                      <label className="block font-semibold mb-1">Custom API Endpoint / Base URL</label>
                      <input
                        type="url"
                        value={aiCfg.customEndpoint || ''}
                        onChange={(e) => patchAi({ customEndpoint: e.target.value })}
                        placeholder="https://api.groq.com/openai/v1 or https://openrouter.ai/api/v1"
                        className="w-full px-3 py-2 font-mono border border-[#E8DFF5] rounded-lg bg-white"
                      />
                    </div>
                  )}

                  {provMeta.keyField && (
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="font-semibold flex items-center gap-1.5">
                          <KeyRound className="w-3.5 h-3.5 text-[#52128B]" />
                          {provMeta.label} API Key
                        </label>
                        {hasSavedKey && (
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                              <CheckCircle2 className="w-3 h-3" /> Configured on Server
                            </span>
                            {provMeta.clearField && (
                              <button
                                type="button"
                                onClick={() =>
                                  patchAi({
                                    [provMeta.keyField!]: '',
                                    [provMeta.clearField!]: true,
                                    [provMeta.hasField!]: false,
                                  })
                                }
                                className="text-[11px] text-red-600 hover:underline cursor-pointer"
                              >
                                Remove Key
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="relative flex items-center">
                        <input
                          type={showKey ? 'text' : 'password'}
                          value={currentKeyValue}
                          onChange={(e) =>
                            patchAi({
                              [provMeta.keyField!]: e.target.value,
                              ...(provMeta.clearField ? { [provMeta.clearField]: false } : {}),
                            })
                          }
                          placeholder={
                            hasSavedKey
                              ? 'Key is saved securely. Paste new key only to replace...'
                              : provMeta.placeholder
                          }
                          className="w-full pl-3 pr-10 py-2 font-mono border border-[#E8DFF5] rounded-lg bg-white"
                        />
                        <button
                          type="button"
                          onClick={() => setShowKey((s) => !s)}
                          aria-label={showKey ? 'Hide API key' : 'Show API key'}
                          className="absolute right-2.5 text-slate-500 hover:text-[#52128B] cursor-pointer"
                        >
                          {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                    <div>
                      <label className="block font-semibold mb-1">Response Strategy</label>
                      <select
                        value={aiCfg.faqPriority || 'faq_first'}
                        onChange={(e) =>
                          patchAi({
                            faqPriority: e.target.value as ChatbotAiSettings['faqPriority'],
                          })
                        }
                        className="w-full px-2.5 py-2 border border-[#E8DFF5] rounded-lg bg-white"
                      >
                        <option value="faq_first">FAQs First → AI Backup</option>
                        <option value="ai_first">AI First (Using FAQs)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">
                        Temperature ({(aiCfg.temperature ?? 0.3).toFixed(1)})
                      </label>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.1}
                        value={aiCfg.temperature ?? 0.3}
                        onChange={(e) => patchAi({ temperature: Number(e.target.value) })}
                        className="w-full mt-2"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">Max Reply Length</label>
                      <select
                        value={aiCfg.maxTokens ?? 350}
                        onChange={(e) => patchAi({ maxTokens: Number(e.target.value) })}
                        className="w-full px-2.5 py-2 border border-[#E8DFF5] rounded-lg bg-white"
                      >
                        <option value={200}>Concise (~200 tokens)</option>
                        <option value={350}>Balanced (~350 tokens)</option>
                        <option value={600}>Detailed (~600 tokens)</option>
                        <option value={1000}>Extended (~1000 tokens)</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'training' && (
            <div className="bg-white border border-[#E8DFF5] rounded-2xl p-6 space-y-5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-[#171238]">AI Persona &amp; Training Studio</h2>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Train the assistant on your exact tone, college rules, fees, scholarships, hostel &amp; transport policies.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 font-semibold cursor-pointer bg-[#F5F0FC] text-[#52128B] px-3 py-1.5 rounded-full">
                  <input
                    type="checkbox"
                    checked={draft.autoIncludeSiteContext !== false}
                    onChange={(e) => patchBot({ autoIncludeSiteContext: e.target.checked })}
                  />
                  Auto-Sync Programs, Depts &amp; Contact Info
                </label>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label className="font-semibold">System Training Prompt / Persona</label>
                  <div className="flex flex-wrap gap-1.5">
                    {PERSONA_PRESETS.map((pr) => (
                      <button
                        key={pr.name}
                        type="button"
                        onClick={() => patchBot({ trainingPrompt: pr.prompt })}
                        className="px-2.5 py-1 text-[10px] font-semibold rounded-full bg-[#F5F0FC] text-[#52128B] hover:bg-purple-100 cursor-pointer"
                      >
                        Use: {pr.name}
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  rows={4}
                  value={draft.trainingPrompt || ''}
                  onChange={(e) => patchBot({ trainingPrompt: e.target.value })}
                  placeholder="Describe how the AI should behave and answer visitor questions..."
                  className="w-full px-3.5 py-2.5 border border-[#E8DFF5] rounded-xl"
                />
              </div>

              <div className="border-t border-[#E8DFF5] pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-[#171238] flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-[#52128B]" /> Custom Knowledge &amp; Training Snippets (
                      {(draft.trainingSnippets || []).length})
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Add verified institutional facts (scholarships, hostel, transport, dress code, certificates). Fed directly to OpenAI/Gemini/Claude.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addSnippet}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold text-white bg-[#52128B] hover:bg-[#32105B] rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Training Note
                  </button>
                </div>

                {(draft.trainingSnippets || []).map((snip) => (
                  <div key={snip.id} className="bg-[#FCFAFF] border border-[#E8DFF5] rounded-xl p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={snip.title}
                        onChange={(e) =>
                          patchBot({
                            trainingSnippets: (draft.trainingSnippets || []).map((s) =>
                              s.id === snip.id ? { ...s, title: e.target.value } : s
                            ),
                          })
                        }
                        placeholder="Topic Title"
                        className="flex-1 px-2.5 py-1 font-bold border border-[#E8DFF5] rounded bg-white"
                      />
                      <label className="inline-flex items-center gap-1 font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={snip.enabled}
                          onChange={(e) =>
                            patchBot({
                              trainingSnippets: (draft.trainingSnippets || []).map((s) =>
                                s.id === snip.id ? { ...s, enabled: e.target.checked } : s
                              ),
                            })
                          }
                        />
                        Active
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          patchBot({
                            trainingSnippets: (draft.trainingSnippets || []).filter(
                              (s) => s.id !== snip.id
                            ),
                          })
                        }
                        className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={snip.content}
                      onChange={(e) =>
                        patchBot({
                          trainingSnippets: (draft.trainingSnippets || []).map((s) =>
                            s.id === snip.id ? { ...s, content: e.target.value } : s
                          ),
                        })
                      }
                      className="w-full px-2.5 py-1.5 border border-[#E8DFF5] rounded bg-white"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'design' && (
            <div className="bg-white border border-[#E8DFF5] rounded-2xl p-6 space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-[#E8DFF5]">
                <label className="inline-flex items-center gap-2 font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.enabled}
                    onChange={(e) => patchBot({ enabled: e.target.checked })}
                  />
                  Enable Public Floating Chatbot
                </label>
                <div className="flex flex-wrap gap-4">
                  <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.showAvatar !== false}
                      onChange={(e) => patchBot({ showAvatar: e.target.checked })}
                    />
                    Show Avatar
                  </label>
                  <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.showWhatsAppButton !== false}
                      onChange={(e) => patchBot({ showWhatsAppButton: e.target.checked })}
                    />
                    WhatsApp Counselor Shortcut
                  </label>
                </div>
              </div>

              <div className="bg-[#FCFAFF] border border-[#E8DFF5] rounded-xl p-4 space-y-3">
                <MediaImageField
                  label="Assistant Avatar Icon (Shows in Launcher Button, Header & Bot Messages)"
                  value={draft.avatarUrl === 'svg-emblem' ? '' : draft.avatarUrl}
                  folder="Logos"
                  placeholder="/uploads/Logos/... or leave empty for Bot Icon"
                  onChange={(url) => patchBot({ avatarUrl: url })}
                />
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-[11px] font-semibold text-slate-500">Quick Avatars:</span>
                  {state.media
                    .filter((m) => m.type === 'image')
                    .slice(0, 4)
                    .map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => patchBot({ avatarUrl: m.url, showAvatar: true })}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-medium cursor-pointer transition-colors ${
                          draft.avatarUrl === m.url
                            ? 'border-[#52128B] bg-[#52128B] text-white'
                            : 'border-[#E8DFF5] bg-white text-[#171238] hover:bg-[#F5F0FC]'
                        }`}
                      >
                        <SafeImage
                          src={m.url}
                          alt={m.title}
                          compactFallback
                          className="w-4 h-4 rounded-full object-cover"
                        />
                        <span className="max-w-[90px] truncate">{m.title}</span>
                      </button>
                    ))}
                  <button
                    type="button"
                    onClick={() => patchBot({ avatarUrl: '', showAvatar: true })}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-medium cursor-pointer ${
                      !draft.avatarUrl || draft.avatarUrl === 'svg-emblem'
                        ? 'border-[#52128B] bg-[#52128B] text-white'
                        : 'border-[#E8DFF5] bg-white text-slate-700 hover:bg-[#F5F0FC]'
                    }`}
                  >
                    <Bot className="w-3 h-3" /> Default Bot Icon
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold mb-1">Assistant Title</label>
                  <input
                    type="text"
                    value={draft.name}
                    onChange={(e) => patchBot({ name: e.target.value })}
                    className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Status Subtitle</label>
                  <input
                    type="text"
                    value={draft.subtitle || ''}
                    onChange={(e) => patchBot({ subtitle: e.target.value })}
                    placeholder="Institutional Helpdesk · Online"
                    className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Launcher Button Label</label>
                  <input
                    type="text"
                    value={draft.launcherLabel || ''}
                    onChange={(e) => patchBot({ launcherLabel: e.target.value })}
                    placeholder="Ask KITS AI"
                    className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Input Placeholder</label>
                  <input
                    type="text"
                    value={draft.placeholderText || ''}
                    onChange={(e) => patchBot({ placeholderText: e.target.value })}
                    placeholder="Ask about B.Pharmacy, hostel, dates..."
                    className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Widget Screen Position</label>
                  <select
                    value={draft.position || 'bottom-right'}
                    onChange={(e) =>
                      patchBot({ position: e.target.value as 'bottom-right' | 'bottom-left' })
                    }
                    className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg bg-white"
                  >
                    <option value="bottom-right">Bottom Right</option>
                    <option value="bottom-left">Bottom Left</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Launcher Button Style</label>
                  <select
                    value={draft.launcherStyle || 'pill'}
                    onChange={(e) => patchBot({ launcherStyle: e.target.value as 'pill' | 'circle' })}
                    className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg bg-white"
                  >
                    <option value="pill">Icon + Text Pill</option>
                    <option value="circle">Compact Floating Circle</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Auto-Open Greeting Delay</label>
                  <select
                    value={draft.autoOpenDelayMs ?? 0}
                    onChange={(e) => patchBot({ autoOpenDelayMs: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg bg-white"
                  >
                    <option value={0}>Manual Open Only (Recommended)</option>
                    <option value={5000}>Auto-Open After 5 Seconds</option>
                    <option value={10000}>Auto-Open After 10 Seconds</option>
                  </select>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block font-semibold mb-1 text-[11px]">Primary</label>
                    <input
                      type="color"
                      value={draft.primaryColor}
                      onChange={(e) =>
                        patchBot({
                          primaryColor: e.target.value,
                          headerBgColor: e.target.value,
                          userBubbleColor: e.target.value,
                        })
                      }
                      className="w-full h-9 rounded border border-[#E8DFF5]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-[11px]">Header</label>
                    <input
                      type="color"
                      value={draft.headerBgColor || draft.primaryColor}
                      onChange={(e) => patchBot({ headerBgColor: e.target.value })}
                      className="w-full h-9 rounded border border-[#E8DFF5]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-[11px]">User Chat</label>
                    <input
                      type="color"
                      value={draft.userBubbleColor || draft.primaryColor}
                      onChange={(e) => patchBot({ userBubbleColor: e.target.value })}
                      className="w-full h-9 rounded border border-[#E8DFF5]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Welcome Greeting Message</label>
                <textarea
                  rows={2}
                  value={draft.welcomeMessage}
                  onChange={(e) => patchBot({ welcomeMessage: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Fallback Message (When Unmatched &amp; No AI)</label>
                <textarea
                  rows={2}
                  value={draft.fallbackMessage}
                  onChange={(e) => patchBot({ fallbackMessage: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Suggested Quick Topics (Comma-separated)</label>
                <input
                  type="text"
                  value={draft.suggestedQuestions.join(', ')}
                  onChange={(e) =>
                    patchBot({
                      suggestedQuestions: e.target.value
                        .split(',')
                        .map((x) => x.trim())
                        .filter(Boolean),
                    })
                  }
                  className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                />
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Live Widget Preview, Live AI & FAQ Tester, Recent Queries */}
        <div className="lg:col-span-5 space-y-6">
          {/* Live Interactive Preview */}
          <div className="bg-white border border-[#E8DFF5] rounded-2xl overflow-hidden shadow-xs">
            <div
              style={{ backgroundColor: draft.headerBgColor || draft.primaryColor || '#52128B' }}
              className="px-4 py-3 text-white flex items-center justify-between"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {draft.showAvatar !== false && draft.avatarUrl && draft.avatarUrl !== 'svg-emblem' ? (
                  <SafeImage
                    key={draft.avatarUrl}
                    src={draft.avatarUrl}
                    alt={draft.name}
                    compactFallback
                    className="w-9 h-9 rounded-full object-cover border border-white/30 shrink-0"
                  />
                ) : (
                  <span className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4 text-[#F2C34E]" />
                  </span>
                )}
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">{draft.name}</div>
                  <div className="text-[10px] text-purple-100 truncate">
                    {draft.subtitle || 'Institutional Helpdesk · Online'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('design')}
                className="px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 text-[10px] font-semibold cursor-pointer"
              >
                Edit Avatar &amp; UI
              </button>
            </div>
            <div className="p-4 bg-[#FCFAFF] space-y-2.5 text-xs">
              <div className="flex items-end gap-2">
                {draft.showAvatar !== false &&
                  (draft.avatarUrl && draft.avatarUrl !== 'svg-emblem' ? (
                    <SafeImage
                      key={draft.avatarUrl}
                      src={draft.avatarUrl}
                      alt={draft.name}
                      compactFallback
                      className="w-6 h-6 rounded-full object-cover border border-[#E8DFF5] shrink-0"
                    />
                  ) : (
                    <span className="w-6 h-6 rounded-full bg-[#F5F0FC] text-[#52128B] border border-[#E8DFF5] flex items-center justify-center shrink-0">
                      <Bot className="w-3 h-3" />
                    </span>
                  ))}
                <div
                  style={{ backgroundColor: draft.botBubbleColor || '#FFFFFF' }}
                  className="p-3 rounded-2xl rounded-bl-sm border border-[#E8DFF5] text-[#171238] max-w-[82%]"
                >
                  {draft.welcomeMessage}
                </div>
              </div>
              <div className="flex justify-end">
                <div
                  style={{ backgroundColor: draft.userBubbleColor || draft.primaryColor || '#52128B' }}
                  className="px-3 py-2 rounded-2xl rounded-br-sm text-white max-w-[75%]"
                >
                  Available courses &amp; eligibility?
                </div>
              </div>
              <div className="flex flex-wrap gap-1 pt-1">
                {draft.suggestedQuestions.slice(0, 4).map((q) => (
                  <span
                    key={q}
                    className="px-2.5 py-1 rounded-full bg-white border border-[#E8DFF5] text-[10px] font-medium text-[#52128B]"
                  >
                    {q}
                  </span>
                ))}
              </div>
              <div className="pt-2 border-t border-[#E8DFF5] flex items-center justify-between text-[11px] text-slate-500">
                <span>Launcher Preview:</span>
                <span
                  style={{ backgroundColor: draft.headerBgColor || draft.primaryColor || '#52128B' }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-white font-semibold"
                >
                  {draft.showAvatar !== false && draft.avatarUrl && draft.avatarUrl !== 'svg-emblem' ? (
                    <SafeImage
                      key={draft.avatarUrl}
                      src={draft.avatarUrl}
                      alt={draft.name}
                      compactFallback
                      className="w-4 h-4 rounded-full object-cover"
                    />
                  ) : (
                    <MessageSquare className="w-3 h-3" />
                  )}
                  {draft.launcherStyle !== 'circle' && (draft.launcherLabel || draft.name)}
                </span>
              </div>
            </div>
          </div>

          {/* Live AI + FAQ Engine Tester */}
          <div className="bg-white border border-[#E8DFF5] rounded-2xl p-5 space-y-3 text-xs">
            <h2 className="text-sm font-bold text-[#171238] flex items-center gap-2 font-sans">
              <Bot className="w-4 h-4 text-[#52128B]" /> Test FAQ &amp; Live AI Response
            </h2>
            <form onSubmit={runFaqTest} className="space-y-2.5">
              <input
                type="text"
                value={testQuery}
                onChange={(e) => setTestQuery(e.target.value)}
                placeholder="Ask e.g. 'What is B.Pharmacy eligibility?'"
                className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 font-semibold bg-[#F5F0FC] text-[#52128B] hover:bg-purple-100 rounded-lg cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" /> Test FAQ Match
                </button>
                <button
                  type="button"
                  onClick={runLiveAiTest}
                  disabled={testLoading}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 font-semibold bg-[#52128B] text-white hover:bg-[#32105B] disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {testLoading ? 'Calling AI...' : 'Test Live AI API'}
                </button>
              </div>
            </form>
            {testResult && (
              <div
                className={`rounded-xl p-3 text-xs whitespace-pre-line border ${
                  testResult.ok
                    ? 'bg-[#F5F0FC] border-[#E8DFF5] text-[#171238]'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                <div className="text-[10px] font-bold uppercase tracking-wider mb-1 text-[#52128B]">
                  {testMode === 'ai' ? 'AI Provider Test' : 'FAQ Engine Test'}
                  {testResult.provider ? ` · ${testResult.provider}` : ''}
                </div>
                {testResult.text}
              </div>
            )}
          </div>

          {/* Recent Visitor Queries */}
          <div className="bg-white border border-[#E8DFF5] rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[#171238] flex items-center gap-2 font-sans">
                <MessageSquare className="w-4 h-4 text-[#52128B]" /> Recent Visitor Queries
              </h2>
              {draft.conversations.length > 0 && (
                <button
                  type="button"
                  onClick={() => patchBot({ conversations: [] })}
                  className="text-[11px] font-semibold text-red-600 hover:text-red-700 hover:underline px-2 py-1 rounded-lg hover:bg-red-50 transition-colors"
                >
                  Clear Logs
                </button>
              )}
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto text-xs">
              {draft.conversations.length === 0 ? (
                <p className="text-slate-500 py-2">No visitor chatbot queries logged yet.</p>
              ) : (
                draft.conversations.slice(0, 10).map((c) => (
                  <div key={c.id} className="p-2.5 rounded-lg bg-[#FCFAFF] border border-[#E8DFF5] space-y-1">
                    <div className="font-semibold text-[#171238]">Q: {c.userQuery}</div>
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                      <span>{c.matched ? 'Answered cleanly' : 'Fallback shown'}</span>
                      {!c.matched && (
                        <button
                          type="button"
                          onClick={() => void promoteToFaq(c.userQuery)}
                          className="text-[#52128B] font-semibold hover:underline cursor-pointer"
                        >
                          + Add to FAQs
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ChatbotFaqManager: React.FC = () => {
  const { state, updateState } = useCms();
  const { draft, setDraft, dirty, discard, appliedBanner, notifyApplied } =
    useAdminDraft<ChatbotFAQ[]>(state.chatbot.faqs);

  const [catFilter, setCatFilter] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [category, setCategory] = useState<ChatbotCategory>('Admissions');
  const [keywords, setKeywords] = useState('');

  const addFaq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) return;
    const item: ChatbotFAQ = {
      id: `faq-${Date.now()}`,
      category,
      question: question.trim(),
      answer: answer.trim(),
      keywords: keywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      enabled: true,
    };
    setDraft((prev) => [item, ...prev]);
    setQuestion('');
    setAnswer('');
    setKeywords('');
  };

  const handleApply = async () => {
    const res = await updateState(
      (prev) => ({
        ...prev,
        chatbot: { ...prev.chatbot, faqs: draft },
      }),
      { action: `Applied chatbot FAQ knowledge base (${draft.length} FAQs)`, module: 'Chatbot FAQs' }
    );
    if (res.ok) {
      notifyApplied('Chatbot FAQ knowledge base updated live.');
    }
  };

  const faqs = draft
    .filter((f) => catFilter === 'All' || f.category === catFilter)
    .filter((f) => {
      const q = searchTerm.trim().toLowerCase();
      if (!q) return true;
      return (
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q) ||
        f.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });

  return (
    <div className="space-y-6 pb-16">
      <AdminApplyBar
        title="Chatbot Knowledge Base (FAQs)"
        subtitle="Edit institutional Q&A pairs and trigger keywords across 10 categories. Click Apply Changes to publish."
        dirty={dirty}
        onApply={handleApply}
        onDiscard={discard}
        appliedBanner={appliedBanner}
      />

      <form onSubmit={addFaq} className="bg-white border border-[#E8DFF5] rounded-2xl p-5 grid grid-cols-1 md:grid-cols-2 gap-3">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="FAQ Question"
          className="px-3 py-2 text-xs border border-[#E8DFF5] rounded-lg"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as ChatbotCategory)}
          className="px-3 py-2 text-xs border border-[#E8DFF5] rounded-lg bg-white"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <textarea
          rows={2}
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Verified institutional answer"
          className="md:col-span-2 px-3 py-2 text-xs border border-[#E8DFF5] rounded-lg"
        />
        <input
          type="text"
          value={keywords}
          onChange={(e) => setKeywords(e.target.value)}
          placeholder="Keywords (comma-separated, e.g. fees, scholarship, eapcet)"
          className="px-3 py-2 text-xs border border-[#E8DFF5] rounded-lg"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#52128B] rounded-lg cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Add FAQ Entry
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {['All', ...CATEGORIES].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCatFilter(c)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-full cursor-pointer ${
                catFilter === c ? 'bg-[#52128B] text-white' : 'bg-white border border-[#E8DFF5]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="relative min-w-[210px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter FAQs..."
            className="w-full pl-8 pr-3 py-1.5 text-xs border border-[#E8DFF5] rounded-full bg-white"
          />
        </div>
      </div>

      <div className="space-y-3">
        {faqs.map((faq) => (
          <div key={faq.id} className="bg-white border border-[#E8DFF5] rounded-xl p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <select
                value={faq.category}
                onChange={(e) =>
                  setDraft((prev) =>
                    prev.map((f) => (f.id === faq.id ? { ...f, category: e.target.value as ChatbotCategory } : f))
                  )
                }
                className="font-semibold text-[#52128B] bg-[#F5F0FC] px-2.5 py-1 rounded"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={faq.enabled}
                    onChange={(e) =>
                      setDraft((prev) =>
                        prev.map((f) => (f.id === faq.id ? { ...f, enabled: e.target.checked } : f))
                      )
                    }
                  />
                  Enabled
                </label>
                <button
                  type="button"
                  onClick={() => setDraft((prev) => prev.filter((f) => f.id !== faq.id))}
                  className="text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <input
              type="text"
              value={faq.question}
              onChange={(e) =>
                setDraft((prev) =>
                  prev.map((f) => (f.id === faq.id ? { ...f, question: e.target.value } : f))
                )
              }
              className="w-full px-3 py-1.5 font-bold border border-[#E8DFF5] rounded"
            />
            <textarea
              rows={2}
              value={faq.answer}
              onChange={(e) =>
                setDraft((prev) =>
                  prev.map((f) => (f.id === faq.id ? { ...f, answer: e.target.value } : f))
                )
              }
              className="w-full px-3 py-1.5 border border-[#E8DFF5] rounded"
            />
            <input
              type="text"
              value={faq.keywords.join(', ')}
              onChange={(e) =>
                setDraft((prev) =>
                  prev.map((f) =>
                    f.id === faq.id
                      ? { ...f, keywords: e.target.value.split(',').map((k) => k.trim()).filter(Boolean) }
                      : f
                  )
                )
              }
              placeholder="Keywords (comma-separated)"
              className="w-full px-3 py-1.5 border border-[#E8DFF5] rounded"
            />
          </div>
        ))}
      </div>
    </div>
  );
};
