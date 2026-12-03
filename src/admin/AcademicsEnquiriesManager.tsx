import React, { useState } from 'react';
import { Check, Download, Plus, Save, Search, Trash2, X } from 'lucide-react';
import { useCms } from '../app/providers/CmsContext';
import type {
  AcademicProgram,
  AdmissionEnquiry,
  Department,
  EnquiryStatus,
  FacultyMember,
  WebsiteSettings,
} from '../types/cms';
import { filterEnquiries } from '../utils/cmsStoreLogic';
import { slugifyText } from '../utils/validation';
import { AdminApplyBar } from './components/AdminApplyBar';
import { MediaImageField } from './components/MediaImageField';
import { useAdminDraft } from './components/useAdminDraft';

export const ProgramsManager: React.FC = () => {
  const { state, updateState } = useCms();
  const { draft, setDraft, dirty, discard, appliedBanner, notifyApplied } =
    useAdminDraft<AcademicProgram[]>(state.programs);

  const addProgram = () => {
    const item: AcademicProgram = {
      id: `prog-${Date.now()}`,
      name: 'New Pharmacy Program',
      code: 'PHARM',
      level: 'UG',
      qualification: 'Degree / Diploma',
      duration: '4 Years',
      eligibility: '10+2 with Physics, Chemistry, Biology / Mathematics',
      description: 'Program overview and curriculum highlights.',
      intakeCapacity: 'Verify Official Intake',
      admissionInfo: 'Follows APSCHE & PCI norms',
      brochureUrl: '/downloads',
      verificationStatus: 'pending_verification',
      active: true,
    };
    setDraft((prev) => [...prev, item]);
  };

  const patchProgram = (id: string, patch: Partial<AcademicProgram>) => {
    setDraft((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const handleApply = async () => {
    const res = await updateState(
      (prev) => ({ ...prev, programs: draft }),
      { action: `Applied academic program updates (${draft.length} programs)`, module: 'Programs' }
    );
    if (res.ok) {
      notifyApplied('Academic programs updated and saved to live site.');
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <AdminApplyBar
        title="Academic Programs Manager"
        subtitle="Edit degrees, intake capacities, eligibility, brochures, and verification status. Click Apply Changes to publish."
        dirty={dirty}
        onApply={handleApply}
        onDiscard={discard}
        appliedBanner={appliedBanner}
        extraActions={
          <button
            type="button"
            onClick={addProgram}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#52128B] bg-white border border-[#E8DFF5] hover:bg-[#F5F0FC] rounded-full cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Program
          </button>
        }
      />

      <div className="space-y-4">
        {draft.map((prog) => (
          <div key={prog.id} className="bg-white border border-[#E8DFF5] rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E8DFF5]">
              <input
                type="text"
                value={prog.name}
                onChange={(e) => patchProgram(prog.id, { name: e.target.value })}
                className="font-bold text-base text-[#171238] border-b border-transparent focus:border-[#52128B] flex-1 min-w-[180px] focus:outline-none"
              />
              <select
                value={prog.level}
                onChange={(e) => patchProgram(prog.id, { level: e.target.value as AcademicProgram['level'] })}
                className="px-2.5 py-1 text-xs border border-[#E8DFF5] rounded bg-white"
              >
                <option value="UG">UG</option>
                <option value="PG">PG</option>
                <option value="Diploma">Diploma</option>
              </select>
              <select
                value={prog.verificationStatus}
                onChange={(e) =>
                  patchProgram(prog.id, { verificationStatus: e.target.value as AcademicProgram['verificationStatus'] })
                }
                className="px-2.5 py-1 text-xs border border-[#E8DFF5] rounded bg-white"
              >
                <option value="verified">Verified</option>
                <option value="pending_verification">Pending Verification</option>
              </select>
              <label className="text-xs flex items-center gap-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={prog.active}
                  onChange={(e) => patchProgram(prog.id, { active: e.target.checked })}
                />
                Visible
              </label>
              <button
                type="button"
                onClick={() => setDraft((prev) => prev.filter((p) => p.id !== prog.id))}
                aria-label={`Delete program ${prog.name}`}
                className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Program Code</label>
                <input
                  type="text"
                  value={prog.code}
                  onChange={(e) => patchProgram(prog.id, { code: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Qualification</label>
                <input
                  type="text"
                  value={prog.qualification}
                  onChange={(e) => patchProgram(prog.id, { qualification: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Duration</label>
                <input
                  type="text"
                  value={prog.duration}
                  onChange={(e) => patchProgram(prog.id, { duration: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Intake Capacity</label>
                <input
                  type="text"
                  value={prog.intakeCapacity}
                  onChange={(e) => patchProgram(prog.id, { intakeCapacity: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Admission Mode</label>
                <input
                  type="text"
                  value={prog.admissionInfo}
                  onChange={(e) => patchProgram(prog.id, { admissionInfo: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Brochure URL</label>
                <input
                  type="text"
                  value={prog.brochureUrl}
                  onChange={(e) => patchProgram(prog.id, { brochureUrl: e.target.value })}
                  className="w-full px-3 py-2 font-mono border border-[#E8DFF5] rounded-lg"
                />
              </div>
              <div className="md:col-span-3">
                <label className="block font-semibold mb-1">Eligibility Criteria</label>
                <textarea
                  rows={2}
                  value={prog.eligibility}
                  onChange={(e) => patchProgram(prog.id, { eligibility: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                />
              </div>
              <div className="md:col-span-3">
                <label className="block font-semibold mb-1">Program Description</label>
                <textarea
                  rows={2}
                  value={prog.description}
                  onChange={(e) => patchProgram(prog.id, { description: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const DepartmentsManager: React.FC = () => {
  const { state, updateState } = useCms();
  const { draft, setDraft, dirty, discard, appliedBanner, notifyApplied } =
    useAdminDraft<Department[]>(state.departments);

  const addDepartment = () => {
    const name = 'New Department';
    const dept: Department = {
      id: `dept-${Date.now()}`,
      slug: slugifyText(`${name}-${Date.now().toString().slice(-3)}`),
      name,
      shortDescription: 'Department summary',
      introduction: 'Detailed department overview and academic scope.',
      iconName: 'FlaskConical',
      imageUrl: state.media[0]?.url || '',
      imageAlt: 'Department laboratory',
      facilities: ['Laboratory Station'],
      laboratories: ['Main Teaching Lab'],
      researchAreas: ['Applied Pharmaceutical Studies'],
      publications: ['Managed in Admin'],
      active: true,
      verificationStatus: 'verified',
    };
    setDraft((prev) => [...prev, dept]);
  };

  const patchDept = (id: string, patch: Partial<Department>) => {
    setDraft((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  };

  const handleApply = async () => {
    const res = await updateState(
      (prev) => ({ ...prev, departments: draft }),
      { action: `Applied department updates (${draft.length} departments)`, module: 'Departments' }
    );
    if (res.ok) {
      notifyApplied('Departments updated and published.');
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <AdminApplyBar
        title="Departments Manager"
        subtitle="Upload department photos, edit labs, facilities, research areas, and descriptions. Click Apply Changes to publish."
        dirty={dirty}
        onApply={handleApply}
        onDiscard={discard}
        appliedBanner={appliedBanner}
        extraActions={
          <button
            type="button"
            onClick={addDepartment}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#52128B] bg-white border border-[#E8DFF5] hover:bg-[#F5F0FC] rounded-full cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Department
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {draft.map((d) => (
          <div key={d.id} className="bg-white border border-[#E8DFF5] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E8DFF5]">
              <input
                type="text"
                value={d.name}
                onChange={(e) => patchDept(d.id, { name: e.target.value })}
                className="font-bold text-sm border-b border-transparent focus:border-[#52128B] flex-1 focus:outline-none"
              />
              <label className="text-xs flex items-center gap-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={d.active}
                  onChange={(e) => patchDept(d.id, { active: e.target.checked })}
                />
                Active
              </label>
              <button
                type="button"
                onClick={() => setDraft((prev) => prev.filter((x) => x.id !== d.id))}
                aria-label={`Delete department ${d.name}`}
                className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <MediaImageField
              label="Department Photograph"
              value={d.imageUrl}
              folder="Laboratories"
              onChange={(url) => patchDept(d.id, { imageUrl: url })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">URL Slug</label>
                <input
                  type="text"
                  value={d.slug}
                  onChange={(e) => patchDept(d.id, { slug: slugifyText(e.target.value) })}
                  className="w-full px-3 py-1.5 font-mono border border-[#E8DFF5] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Icon Style</label>
                <select
                  value={d.iconName}
                  onChange={(e) => patchDept(d.id, { iconName: e.target.value })}
                  className="w-full px-3 py-1.5 border border-[#E8DFF5] rounded-lg bg-white"
                >
                  {['Pill', 'FlaskConical', 'Atom', 'Leaf', 'BarChart3', 'HeartPulse'].map((ic) => (
                    <option key={ic} value={ic}>{ic}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">Short Summary</label>
                <textarea
                  rows={2}
                  value={d.shortDescription}
                  onChange={(e) => patchDept(d.id, { shortDescription: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">Full Introduction</label>
                <textarea
                  rows={2}
                  value={d.introduction}
                  onChange={(e) => patchDept(d.id, { introduction: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Laboratories (Comma-separated)</label>
                <input
                  type="text"
                  value={d.laboratories.join(', ')}
                  onChange={(e) =>
                    patchDept(d.id, {
                      laboratories: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                    })
                  }
                  className="w-full px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Research Areas (Comma-separated)</label>
                <input
                  type="text"
                  value={d.researchAreas.join(', ')}
                  onChange={(e) =>
                    patchDept(d.id, {
                      researchAreas: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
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

export const FacultyManager: React.FC = () => {
  const { state, updateState } = useCms();
  const { draft, setDraft, dirty, discard, appliedBanner, notifyApplied } =
    useAdminDraft<FacultyMember[]>(state.faculty);

  const addFaculty = () => {
    const firstDept = state.departments[0];
    const member: FacultyMember = {
      id: `fac-${Date.now()}`,
      name: 'New Faculty Profile',
      photoUrl: state.media[5]?.url || state.media[0]?.url || '',
      photoAlt: 'Faculty profile portrait',
      designation: 'Assistant Professor',
      departmentId: firstDept?.id || 'dept-pharmaceutics',
      departmentName: firstDept?.name || 'Pharmaceutics',
      qualification: 'M.Pharm / Ph.D',
      experience: '5 Years',
      biography: 'Enter verified biography and teaching focus.',
      email: 'kitspharmacollege@gmail.com',
      researchInterests: ['Pharmaceutical Sciences'],
      publicationsCount: 0,
      order: draft.length + 1,
      active: true,
      verificationStatus: 'verified',
    };
    setDraft((prev) => [member, ...prev]);
  };

  const patchFaculty = (id: string, patch: Partial<FacultyMember>) => {
    setDraft((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  };

  const handleApply = async () => {
    const res = await updateState(
      (prev) => ({ ...prev, faculty: draft }),
      { action: `Applied faculty directory updates (${draft.length} members)`, module: 'Faculty' }
    );
    if (res.ok) {
      notifyApplied('Faculty profiles and photos saved to live directory.');
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <AdminApplyBar
        title="Faculty & Staff Directory Manager"
        subtitle="Upload faculty photos, edit qualifications, designations, biographies, and publications. Click Apply Changes to publish."
        dirty={dirty}
        onApply={handleApply}
        onDiscard={discard}
        appliedBanner={appliedBanner}
        extraActions={
          <button
            type="button"
            onClick={addFaculty}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#52128B] bg-white border border-[#E8DFF5] hover:bg-[#F5F0FC] rounded-full cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Faculty
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {draft.map((f) => (
          <div key={f.id} className="bg-white border border-[#E8DFF5] rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E8DFF5]">
              <input
                type="text"
                value={f.name}
                onChange={(e) => patchFaculty(f.id, { name: e.target.value })}
                className="font-bold text-sm border-b border-transparent focus:border-[#52128B] flex-1 focus:outline-none"
              />
              <select
                value={f.verificationStatus}
                onChange={(e) =>
                  patchFaculty(f.id, { verificationStatus: e.target.value as FacultyMember['verificationStatus'] })
                }
                className="px-2 py-1 text-xs border border-[#E8DFF5] rounded bg-white"
              >
                <option value="verified">Verified</option>
                <option value="pending_verification">Pending Verification</option>
                <option value="sample_demo">Sample Demo</option>
              </select>
              <label className="text-xs flex items-center gap-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={f.active}
                  onChange={(e) => patchFaculty(f.id, { active: e.target.checked })}
                />
                Active
              </label>
              <button
                type="button"
                onClick={() => setDraft((prev) => prev.filter((x) => x.id !== f.id))}
                aria-label={`Delete ${f.name}`}
                className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <MediaImageField
              label="Faculty Portrait Photo"
              value={f.photoUrl}
              folder="Faculty"
              onChange={(url) => patchFaculty(f.id, { photoUrl: url })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Designation</label>
                <input
                  type="text"
                  value={f.designation}
                  onChange={(e) => patchFaculty(f.id, { designation: e.target.value })}
                  className="w-full px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Department</label>
                <select
                  value={f.departmentName}
                  onChange={(e) => {
                    const dept = state.departments.find((d) => d.name === e.target.value);
                    patchFaculty(f.id, {
                      departmentName: e.target.value,
                      departmentId: dept?.id || f.departmentId,
                    });
                  }}
                  className="w-full px-3 py-1.5 border border-[#E8DFF5] rounded-lg bg-white"
                >
                  {state.departments.map((d) => (
                    <option key={d.id} value={d.name}>{d.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Qualification</label>
                <input
                  type="text"
                  value={f.qualification}
                  onChange={(e) => patchFaculty(f.id, { qualification: e.target.value })}
                  className="w-full px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Experience</label>
                <input
                  type="text"
                  value={f.experience}
                  onChange={(e) => patchFaculty(f.id, { experience: e.target.value })}
                  className="w-full px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Email</label>
                <input
                  type="email"
                  value={f.email}
                  onChange={(e) => patchFaculty(f.id, { email: e.target.value })}
                  className="w-full px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Display Order</label>
                <input
                  type="number"
                  value={f.order}
                  onChange={(e) => patchFaculty(f.id, { order: Number(e.target.value) || 1 })}
                  className="w-full px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">Biography</label>
                <textarea
                  rows={2}
                  value={f.biography}
                  onChange={(e) => patchFaculty(f.id, { biography: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">Research Interests (Comma-separated)</label>
                <input
                  type="text"
                  value={f.researchInterests.join(', ')}
                  onChange={(e) =>
                    patchFaculty(f.id, {
                      researchInterests: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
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

export const AdmissionsManager: React.FC = () => {
  const { state, updateState } = useCms();
  const { draft, setDraft, dirty, discard, appliedBanner, notifyApplied } =
    useAdminDraft<WebsiteSettings['admissionsConfig']>(state.settings.admissionsConfig);

  const patchAdm = (patch: Partial<WebsiteSettings['admissionsConfig']>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  };

  const handleApply = async () => {
    const res = await updateState(
      (prev) => ({
        ...prev,
        settings: { ...prev.settings, admissionsConfig: draft },
      }),
      { action: 'Applied admissions campaign settings', module: 'Admissions' }
    );
    if (res.ok) {
      notifyApplied('Admissions campaign, dates, and process steps updated live.');
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <AdminApplyBar
        title="Admissions Campaign Manager"
        subtitle="Manage admissions status, academic year, dates timeline, scholarships, fee regulatory notice, and step-by-step process."
        dirty={dirty}
        onApply={handleApply}
        onDiscard={discard}
        appliedBanner={appliedBanner}
      />

      <div className="bg-white border border-[#E8DFF5] rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-[#E8DFF5]">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-[#171238] cursor-pointer">
            <input
              type="checkbox"
              checked={draft.admissionsOpen}
              onChange={(e) => patchAdm({ admissionsOpen: e.target.checked })}
            />
            Admissions Open Banner &amp; Enquiry Acceptance Active
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-semibold mb-1">Academic Year</label>
            <input
              type="text"
              value={draft.academicYear}
              onChange={(e) => patchAdm({ academicYear: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-[#E8DFF5] rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Admissions Headline</label>
            <input
              type="text"
              value={draft.headline}
              onChange={(e) => patchAdm({ headline: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-[#E8DFF5] rounded-lg"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block font-semibold mb-1">Admissions Description</label>
            <textarea
              rows={2}
              value={draft.subtext}
              onChange={(e) => patchAdm({ subtext: e.target.value })}
              className="w-full px-3.5 py-2 text-xs border border-[#E8DFF5] rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Scholarship Note</label>
            <textarea
              rows={2}
              value={draft.scholarshipNote}
              onChange={(e) => patchAdm({ scholarshipNote: e.target.value })}
              className="w-full px-3.5 py-2 text-xs border border-[#E8DFF5] rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Fee Regulatory Note</label>
            <textarea
              rows={2}
              value={draft.feeNote}
              onChange={(e) => patchAdm({ feeNote: e.target.value })}
              className="w-full px-3.5 py-2 text-xs border border-[#E8DFF5] rounded-lg"
            />
          </div>
        </div>

        {/* Important Dates */}
        <div className="border-t border-[#E8DFF5] pt-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#171238]">Important Dates</h2>
            <button
              type="button"
              onClick={() =>
                patchAdm({ importantDates: [...draft.importantDates, { label: 'New Milestone', date: 'TBD' }] })
              }
              className="text-xs font-semibold text-[#52128B] hover:underline cursor-pointer"
            >
              + Add Date
            </button>
          </div>
          <div className="space-y-2">
            {draft.importantDates.map((item, idx) => (
              <div key={idx} className="flex gap-2 items-center text-xs">
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) =>
                    patchAdm({
                      importantDates: draft.importantDates.map((d, i) =>
                        i === idx ? { ...d, label: e.target.value } : d
                      ),
                    })
                  }
                  className="flex-1 px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
                />
                <input
                  type="text"
                  value={item.date}
                  onChange={(e) =>
                    patchAdm({
                      importantDates: draft.importantDates.map((d, i) =>
                        i === idx ? { ...d, date: e.target.value } : d
                      ),
                    })
                  }
                  className="w-52 px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
                />
                <button
                  type="button"
                  onClick={() =>
                    patchAdm({ importantDates: draft.importantDates.filter((_, i) => i !== idx) })
                  }
                  className="p-1.5 text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Admission Steps */}
        <div className="border-t border-[#E8DFF5] pt-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#171238]">Admission Process Steps</h2>
            <button
              type="button"
              onClick={() =>
                patchAdm({
                  processSteps: [
                    ...draft.processSteps,
                    {
                      step: String(draft.processSteps.length + 1).padStart(2, '0'),
                      title: 'New Step',
                      detail: 'Describe step requirements.',
                    },
                  ],
                })
              }
              className="text-xs font-semibold text-[#52128B] hover:underline cursor-pointer"
            >
              + Add Step
            </button>
          </div>
          <div className="space-y-2">
            {draft.processSteps.map((st, idx) => (
              <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center text-xs">
                <input
                  type="text"
                  value={st.step}
                  onChange={(e) =>
                    patchAdm({
                      processSteps: draft.processSteps.map((x, i) =>
                        i === idx ? { ...x, step: e.target.value } : x
                      ),
                    })
                  }
                  className="md:col-span-1 px-2 py-1.5 font-mono border border-[#E8DFF5] rounded-lg"
                />
                <input
                  type="text"
                  value={st.title}
                  onChange={(e) =>
                    patchAdm({
                      processSteps: draft.processSteps.map((x, i) =>
                        i === idx ? { ...x, title: e.target.value } : x
                      ),
                    })
                  }
                  className="md:col-span-4 px-3 py-1.5 font-semibold border border-[#E8DFF5] rounded-lg"
                />
                <input
                  type="text"
                  value={st.detail}
                  onChange={(e) =>
                    patchAdm({
                      processSteps: draft.processSteps.map((x, i) =>
                        i === idx ? { ...x, detail: e.target.value } : x
                      ),
                    })
                  }
                  className="md:col-span-6 px-3 py-1.5 border border-[#E8DFF5] rounded-lg"
                />
                <button
                  type="button"
                  onClick={() =>
                    patchAdm({ processSteps: draft.processSteps.filter((_, i) => i !== idx) })
                  }
                  className="md:col-span-1 p-1.5 text-red-600 cursor-pointer justify-self-end"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const EnquiriesManager: React.FC = () => {
  const { state, updateEnquiryStatus } = useCms();
  const [search, setSearch] = useState('');
  const [programFilter, setProgramFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState<AdmissionEnquiry | null>(null);
  const [modalNotice, setModalNotice] = useState('');

  const filtered = filterEnquiries(state.enquiries, search, programFilter, statusFilter);

  const exportCsv = () => {
    const base = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') || '/api/v1';
    window.location.assign(`${base}/admin/enquiries/export`);
  };

  const applyModalUpdate = async () => {
    if (!selected) return;
    await updateEnquiryStatus(selected.id, selected.status, selected.notes, selected.followUpDate);
    setModalNotice('Enquiry changes applied and saved.');
    window.setTimeout(() => {
      setModalNotice('');
      setSelected(null);
    }, 800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#171238]">Admission Enquiries</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Track, filter, annotate, and export prospective student enquiries.
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#52128B] rounded-full cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" /> Export CSV
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student, parent, city, or phone..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#E8DFF5] rounded-lg"
          />
        </div>
        <select
          aria-label="Filter by program"
          value={programFilter}
          onChange={(e) => setProgramFilter(e.target.value)}
          className="px-3 py-2 text-xs bg-white border border-[#E8DFF5] rounded-lg"
        >
          <option value="All">All Programs</option>
          {state.programs.map((p) => (
            <option key={p.id} value={p.name}>{p.name}</option>
          ))}
        </select>
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-xs bg-white border border-[#E8DFF5] rounded-lg"
        >
          {['All', 'New', 'Contacted', 'Interested', 'Follow-up', 'Converted', 'Not Interested'].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="bg-white border border-[#E8DFF5] rounded-2xl overflow-x-auto">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            No matching admission enquiries found.
          </div>
        ) : (
          <table className="w-full text-xs text-left">
            <thead className="border-b border-[#E8DFF5] text-slate-500 bg-[#FCFAFF]">
              <tr>
                <th className="py-3 px-4">Student &amp; Parent</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Program</th>
                <th className="py-3 px-4">City</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((e) => (
                <tr key={e.id}>
                  <td className="py-3 px-4">
                    <div className="font-bold text-[#171238]">{e.studentName}</div>
                    <div className="text-slate-500">C/O {e.parentName || '—'}</div>
                  </td>
                  <td className="py-3 px-4 tabular-nums">
                    <div>{e.mobile}</div>
                    <div className="text-slate-500">{e.email || '—'}</div>
                  </td>
                  <td className="py-3 px-4">{e.interestedProgram}</td>
                  <td className="py-3 px-4">{e.city || '—'}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-1 text-[11px] font-semibold bg-[#F5F0FC] text-[#52128B] rounded-full">
                      {e.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setModalNotice('');
                        setSelected({ ...e });
                      }}
                      className="px-3 py-1.5 font-semibold text-[#52128B] bg-[#F5F0FC] rounded-lg cursor-pointer"
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl p-6 space-y-4 border border-[#E8DFF5] shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#171238]">{selected.studentName}</h2>
              <button type="button" onClick={() => setSelected(null)} aria-label="Close enquiry modal" className="p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs space-y-1 text-slate-600 bg-[#FCFAFF] p-3 rounded-xl border border-[#E8DFF5]">
              <p><strong>Parent:</strong> {selected.parentName || '—'}</p>
              <p><strong>Qualification:</strong> {selected.qualification || '—'}</p>
              <p><strong>Location:</strong> {selected.city || '—'}, {selected.state}</p>
              <p><strong>Message:</strong> {selected.message || '—'}</p>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Lead Status</label>
              <select
                value={selected.status}
                onChange={(ev) => setSelected({ ...selected, status: ev.target.value as EnquiryStatus })}
                className="w-full px-3 py-2 text-xs border border-[#E8DFF5] rounded-lg bg-white"
              >
                {['New', 'Contacted', 'Interested', 'Follow-up', 'Converted', 'Not Interested'].map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Follow-up Date</label>
              <input
                type="date"
                value={selected.followUpDate}
                onChange={(ev) => setSelected({ ...selected, followUpDate: ev.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#E8DFF5] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Internal Counselor Notes</label>
              <textarea
                rows={3}
                value={selected.notes}
                onChange={(ev) => setSelected({ ...selected, notes: ev.target.value })}
                className="w-full px-3 py-2 text-xs border border-[#E8DFF5] rounded-lg"
              />
            </div>
            {modalNotice && (
              <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" /> {modalNotice}
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-4 py-2 text-xs font-semibold bg-slate-100 rounded-full cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void applyModalUpdate()}
                className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-[#52128B] hover:bg-[#32105B] rounded-full cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" /> Apply Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
