import React from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BookOpen,
  Bot,
  Building2,
  FileText,
  FolderOpen,
  GraduationCap,
  MessageCircle,
  Newspaper,
  Palette,
  Plus,
  ShieldCheck,
  Trees,
  Users,
} from 'lucide-react';
import { useCms } from '../app/providers/CmsContext';

const PIE_COLORS = ['#52128B', '#B21A83', '#F2C34E', '#0D9488'];

export const AdminDashboard: React.FC = () => {
  const { state, adminPanelPath } = useCms();

  const pages = state.pages || [];
  const newsEvents = state.newsEvents || [];
  const media = state.media || [];
  const faqs = state.chatbot?.faqs || [];
  const programs = state.programs || [];
  const departments = state.departments || [];
  const faculty = state.faculty || [];
  const campusLife = state.campusLife || [];
  const activityLogs = state.activityLogs || [];

  const publishedPages = pages.filter((p) => p.status === 'published').length;
  const draftPages = pages.length - publishedPages;
  const activePrograms = programs.filter((p) => p.active).length;
  const activeDepartments = departments.filter((d) => d.active).length;

  const waRaw = state.settings?.contact?.whatsappNumber || state.settings?.contact?.primaryPhone || '919701518708';
  const waDigits = waRaw.replace(/[^\d]/g, '') || '919701518708';

  const kpis = [
    { label: 'Published Pages', value: publishedPages, icon: FileText, to: `${adminPanelPath}/pages` },
    { label: 'Total Pages', value: pages.length, icon: BookOpen, to: `${adminPanelPath}/pages` },
    { label: 'Academic Programs', value: activePrograms, icon: GraduationCap, to: `${adminPanelPath}/programs` },
    { label: 'Departments', value: activeDepartments, icon: Building2, to: `${adminPanelPath}/departments` },
    { label: 'Faculty Members', value: faculty.length, icon: Users, to: `${adminPanelPath}/faculty` },
    { label: 'News & Events', value: newsEvents.length, icon: Newspaper, to: `${adminPanelPath}/news` },
    { label: 'Media Assets', value: media.length, icon: FolderOpen, to: `${adminPanelPath}/media` },
    { label: 'Chatbot FAQs', value: faqs.length, icon: Bot, to: `${adminPanelPath}/chatbot/faqs` },
  ];

  const moduleChartData = [
    { module: 'Pages', count: pages.length },
    { module: 'Depts', count: departments.length },
    { module: 'Faculty', count: faculty.length },
    { module: 'News', count: newsEvents.length },
    { module: 'Campus', count: campusLife.length },
    { module: 'Media', count: media.length },
    { module: 'FAQs', count: faqs.length },
  ];

  const publishDistribution = [
    { name: 'Published Pages', value: Math.max(0, publishedPages) },
    { name: 'Draft Pages', value: Math.max(0, draftPages) },
    { name: 'Active Programs', value: Math.max(0, activePrograms) },
    { name: 'Campus Highlights', value: Math.max(0, campusLife.filter((c) => c.active).length) },
  ].filter((d) => d.value > 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#171238]">Institutional CMS Overview</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Portal control summary for {state.settings?.general?.collegeName || 'KITS College of Pharmacy for Women'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to={`${adminPanelPath}/appearance`}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#52128B] bg-white border border-[#E8DFF5] rounded-full hover:bg-[#F5F0FC]"
          >
            <Palette className="w-3.5 h-3.5" /> Customize Appearance
          </Link>
          <Link
            to={`${adminPanelPath}/pages`}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#52128B] rounded-full hover:bg-[#32105B]"
          >
            <Plus className="w-3.5 h-3.5" /> Manage Pages
          </Link>
        </div>
      </div>

      {/* 8 KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <Link
            key={kpi.label}
            to={kpi.to}
            className="bg-white border border-[#E8DFF5] hover:border-[#52128B] rounded-xl p-4 flex items-center justify-between transition-colors"
          >
            <div>
              <div className="text-xs text-slate-500">{kpi.label}</div>
              <div className="text-2xl font-bold text-[#171238] mt-1 tabular-nums">{kpi.value}</div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#F5F0FC] text-[#52128B] flex items-center justify-center">
              <kpi.icon className="w-5 h-5" />
            </div>
          </Link>
        ))}
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#E8DFF5] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#171238] font-sans">Institutional Content Overview</h2>
            <span className="text-[11px] text-slate-400">Active Modules</span>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={moduleChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDE9F7" />
                <XAxis dataKey="module" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#52128B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E8DFF5] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#171238] font-sans">Published Portfolio Breakdown</h2>
            <span className="text-[11px] text-slate-400">Live Website</span>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={publishDistribution}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={3}
                >
                  {publishDistribution.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Cards: WhatsApp Direct Desk + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-gradient-to-br from-[#F6FBF8] to-[#ECFDF5] border border-emerald-200 rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
                <MessageCircle className="w-3.5 h-3.5" /> Direct WhatsApp Enquiries Active
              </div>
              <h2 className="text-base font-bold text-[#171238] font-sans pt-1">
                Admission Forms Route Directly to WhatsApp
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                All student admission enquiries filled on the Homepage, Admissions, and Contact pages are formatted cleanly and routed directly to your WhatsApp Counselor desk (+{waDigits}).
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              to={`${adminPanelPath}/contact-social`}
              className="px-4 py-2 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-full"
            >
              Change WhatsApp Number
            </Link>
            <Link
              to={`${adminPanelPath}/header`}
              className="px-4 py-2 text-xs font-semibold text-[#52128B] bg-white border border-[#E8DFF5] hover:bg-[#F5F0FC] rounded-full"
            >
              Edit Header &amp; Notices
            </Link>
            <Link
              to={`${adminPanelPath}/campus-life`}
              className="px-4 py-2 text-xs font-semibold text-[#52128B] bg-white border border-[#E8DFF5] hover:bg-[#F5F0FC] rounded-full inline-flex items-center gap-1"
            >
              <Trees className="w-3.5 h-3.5" /> Campus Life
            </Link>
            <Link
              to={`${adminPanelPath}/security`}
              className="px-4 py-2 text-xs font-semibold text-[#52128B] bg-white border border-[#E8DFF5] hover:bg-[#F5F0FC] rounded-full inline-flex items-center gap-1"
            >
              <ShieldCheck className="w-3.5 h-3.5" /> Security Center
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white border border-[#E8DFF5] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#171238] font-sans">Recent Admin Activity</h2>
            <Link to={`${adminPanelPath}/activity-logs`} className="text-xs font-semibold text-[#52128B] hover:underline">
              Full Logs →
            </Link>
          </div>
          {activityLogs.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">No administrative activity logged yet.</p>
          ) : (
            <ul className="space-y-3 text-xs">
              {activityLogs.slice(0, 5).map((log) => (
                <li key={log.id} className="pb-2.5 border-b border-slate-100 last:border-0">
                  <div className="font-semibold text-[#171238]">{log.action}</div>
                  <div className="text-slate-500 mt-0.5 tabular-nums">
                    {log.module} · {log.actor} · {log.timestamp}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Engineering & Design Credit Strip */}
      <div className="pt-4 border-t border-[#E8DFF5] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
        <div>
          <span>KITS Pharmacy CMS v2.0 • </span>
          <span className="font-medium text-[#52128B]">Institutional Release</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span>Engineered &amp; Designed by</span>
          <a
            href="https://infiniforge.cloud"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#52128B] hover:underline"
          >
            Infiniforge Technologies
          </a>
        </div>
      </div>
    </div>
  );
};
