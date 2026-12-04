import React, { useState } from 'react';
import { CheckCircle2, Copy, ExternalLink, MessageCircle, Send, Sparkles } from 'lucide-react';
import { useCms } from '../../app/providers/CmsContext';
import { enquirySchema } from '../../utils/validation';

interface EnquiryFormCardProps {
  compact?: boolean;
  defaultProgram?: string;
}

interface SentSummary {
  studentName: string;
  parentName: string;
  mobile: string;
  email: string;
  interestedProgram: string;
  qualification: string;
  city: string;
  state: string;
  message?: string;
  whatsappUrl: string;
  formattedText: string;
}

export const EnquiryFormCard: React.FC<EnquiryFormCardProps> = ({
  compact = false,
  defaultProgram = 'Bachelor of Pharmacy (B.Pharmacy)',
}) => {
  const { state } = useCms();
  const activePrograms = state.programs.filter((p) => p.active);

  const rawWhatsapp = state.settings.contact.whatsappNumber || state.settings.contact.primaryPhone || '919701518708';
  const waDigits = rawWhatsapp.replace(/[^\d]/g, '') || '919701518708';
  const collegeName = state.settings.general.collegeName || 'KITS College of Pharmacy for Women';

  const [form, setForm] = useState({
    studentName: '',
    parentName: '',
    mobile: '',
    email: '',
    interestedProgram: defaultProgram,
    qualification: '',
    city: '',
    state: 'Andhra Pradesh',
    message: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sentSummary, setSentSummary] = useState<SentSummary | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = enquirySchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || 'form');
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    const d = parsed.data;
    const lines = [
      `🎓 *ADMISSION ENQUIRY — ${collegeName}*`,
      ``,
      `• *Student Name:* ${d.studentName}`,
      `• *Parent / Guardian:* ${d.parentName}`,
      `• *Mobile:* ${d.mobile}`,
      `• *Email:* ${d.email}`,
      `• *Interested Program:* ${d.interestedProgram}`,
      `• *Qualification:* ${d.qualification}`,
      `• *Location:* ${d.city}, ${d.state}`,
      ...(d.message?.trim() ? [`• *Notes / Query:* ${d.message.trim()}`] : []),
      ``,
      `_Sent via Official KITS Website WhatsApp Desk_`,
    ];
    const formattedText = lines.join('\n');
    const whatsappUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(formattedText)}`;

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

    setSentSummary({
      ...d,
      whatsappUrl,
      formattedText,
    });
    setForm({
      studentName: '',
      parentName: '',
      mobile: '',
      email: '',
      interestedProgram: defaultProgram,
      qualification: '',
      city: '',
      state: 'Andhra Pradesh',
      message: '',
    });
  };

  const handleCopy = async () => {
    if (!sentSummary) return;
    try {
      await navigator.clipboard.writeText(sentSummary.formattedText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard blocked on non-HTTPS localhost edge
    }
  };

  if (sentSummary) {
    return (
      <div className="bg-white border border-emerald-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-emerald-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-[var(--kits-heading)]">
                Ready in WhatsApp Admissions Desk
              </h3>
              <p className="text-xs text-slate-600">
                Your enquiry details are formatted for direct WhatsApp counseling (+{waDigits}).
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 self-start sm:self-center">
            <MessageCircle className="w-3.5 h-3.5" /> Instant Connect
          </span>
        </div>

        <div className="bg-[#F6FBF8] border border-emerald-200/70 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div>
            <span className="text-slate-500">Student:</span>{' '}
            <strong className="text-[#171238]">{sentSummary.studentName}</strong>
          </div>
          <div>
            <span className="text-slate-500">Program:</span>{' '}
            <strong className="text-[#171238]">{sentSummary.interestedProgram}</strong>
          </div>
          <div>
            <span className="text-slate-500">Mobile:</span>{' '}
            <strong className="text-[#171238] tabular-nums">{sentSummary.mobile}</strong>
          </div>
          <div>
            <span className="text-slate-500">Location:</span>{' '}
            <strong className="text-[#171238]">{sentSummary.city}, {sentSummary.state}</strong>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={sentSummary.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-full transition-colors shadow-sm"
          >
            <MessageCircle className="w-4 h-4" />
            Open WhatsApp Chat
            <ExternalLink className="w-3.5 h-3.5 opacity-80" />
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#171238] bg-[#FCFAFF] border border-[var(--kits-border)] hover:bg-[var(--kits-surface)] rounded-full transition-colors cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5 text-[var(--kits-primary)]" />
            {copied ? 'Copied Details!' : 'Copy Details'}
          </button>

          <button
            type="button"
            onClick={() => setSentSummary(null)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[var(--kits-primary)] hover:underline cursor-pointer"
          >
            Send Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white border border-[var(--kits-border)] rounded-2xl overflow-hidden shadow-xs"
    >
      {/* Attractive WhatsApp Direct Header Strip */}
      <div className="bg-gradient-to-r from-[#075E54] via-[#128C7E] to-[#25D366] text-white px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
            <MessageCircle className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="text-sm font-bold flex items-center gap-1.5">
              Direct WhatsApp Admission Enquiry
              <Sparkles className="w-3.5 h-3.5 text-amber-200" />
            </div>
            <p className="text-[11px] text-emerald-50/95">
              Fill your details below — launches directly in WhatsApp with all details pre-filled
            </p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full bg-black/20 border border-white/20 text-[11px] font-semibold tabular-nums">
          +{waDigits}
        </span>
      </div>

      <div className="p-6 sm:p-8 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="enq-student" className="block text-xs font-semibold text-[var(--kits-heading)] mb-1.5">
              Student Name *
            </label>
            <input
              id="enq-student"
              type="text"
              value={form.studentName}
              onChange={(e) => setForm({ ...form, studentName: e.target.value })}
              placeholder="Full name of student"
              className="w-full px-3.5 py-2.5 text-sm border border-[var(--kits-border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
            {errors.studentName && <p className="text-xs text-red-600 mt-1">{errors.studentName}</p>}
          </div>

          <div>
            <label htmlFor="enq-parent" className="block text-xs font-semibold text-[var(--kits-heading)] mb-1.5">
              Parent / Guardian Name *
            </label>
            <input
              id="enq-parent"
              type="text"
              value={form.parentName}
              onChange={(e) => setForm({ ...form, parentName: e.target.value })}
              placeholder="Parent or guardian name"
              className="w-full px-3.5 py-2.5 text-sm border border-[var(--kits-border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
            {errors.parentName && <p className="text-xs text-red-600 mt-1">{errors.parentName}</p>}
          </div>

          <div>
            <label htmlFor="enq-mobile" className="block text-xs font-semibold text-[var(--kits-heading)] mb-1.5">
              Mobile Number *
            </label>
            <input
              id="enq-mobile"
              type="tel"
              value={form.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value })}
              placeholder="+91 98765 43210"
              className="w-full px-3.5 py-2.5 text-sm border border-[var(--kits-border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
            {errors.mobile && <p className="text-xs text-red-600 mt-1">{errors.mobile}</p>}
          </div>

          <div>
            <label htmlFor="enq-email" className="block text-xs font-semibold text-[var(--kits-heading)] mb-1.5">
              Email Address *
            </label>
            <input
              id="enq-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="student@example.com"
              className="w-full px-3.5 py-2.5 text-sm border border-[var(--kits-border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
            {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="enq-program" className="block text-xs font-semibold text-[var(--kits-heading)] mb-1.5">
              Interested Program *
            </label>
            <select
              id="enq-program"
              value={form.interestedProgram}
              onChange={(e) => setForm({ ...form, interestedProgram: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-[var(--kits-border)] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              {activePrograms.map((prog) => (
                <option key={prog.id} value={prog.name}>
                  {prog.name}
                </option>
              ))}
            </select>
            {errors.interestedProgram && (
              <p className="text-xs text-red-600 mt-1">{errors.interestedProgram}</p>
            )}
          </div>

          <div>
            <label htmlFor="enq-qual" className="block text-xs font-semibold text-[var(--kits-heading)] mb-1.5">
              Qualification *
            </label>
            <input
              id="enq-qual"
              type="text"
              value={form.qualification}
              onChange={(e) => setForm({ ...form, qualification: e.target.value })}
              placeholder="e.g. Intermediate BiPC / MPC"
              className="w-full px-3.5 py-2.5 text-sm border border-[var(--kits-border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
            {errors.qualification && <p className="text-xs text-red-600 mt-1">{errors.qualification}</p>}
          </div>

          <div>
            <label htmlFor="enq-city" className="block text-xs font-semibold text-[var(--kits-heading)] mb-1.5">
              City / Town *
            </label>
            <input
              id="enq-city"
              type="text"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="e.g. Kakinada"
              className="w-full px-3.5 py-2.5 text-sm border border-[var(--kits-border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
            {errors.city && <p className="text-xs text-red-600 mt-1">{errors.city}</p>}
          </div>

          <div>
            <label htmlFor="enq-state" className="block text-xs font-semibold text-[var(--kits-heading)] mb-1.5">
              State *
            </label>
            <input
              id="enq-state"
              type="text"
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              placeholder="Andhra Pradesh"
              className="w-full px-3.5 py-2.5 text-sm border border-[var(--kits-border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
            {errors.state && <p className="text-xs text-red-600 mt-1">{errors.state}</p>}
          </div>
        </div>

        {!compact && (
          <div>
            <label htmlFor="enq-msg" className="block text-xs font-semibold text-[var(--kits-heading)] mb-1.5">
              Message or Specific Question (Optional)
            </label>
            <textarea
              id="enq-msg"
              rows={3}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Share questions about hostel facilities, AP EAPCET counseling, or campus tour timing..."
              className="w-full px-3.5 py-2.5 text-sm border border-[var(--kits-border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          <p className="text-xs text-[var(--kits-body)] opacity-85">
            Counselor hours: {state.settings.contact.workingHours}. Direct chat via WhatsApp.
          </p>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-full transition-colors cursor-pointer whitespace-nowrap shadow-sm"
          >
            <Send className="w-4 h-4" />
            Send Enquiry on WhatsApp
          </button>
        </div>
      </div>
    </form>
  );
};
