import React, { useMemo, useState } from 'react';
import { Eye, Palette, Sparkles, Type, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCms } from '../app/providers/CmsContext';
import { PrincipalMessageCard } from '../components/common/PrincipalMessageCard';
import type {
  FontChoice,
  ImageOverlayStyle,
  NameCaseMode,
  PrincipalStyleConfig,
  WebsiteSettings,
} from '../types/cms';
import { DEFAULT_PRINCIPAL_STYLE } from '../utils/sectionStyleHelpers';
import { AdminApplyBar } from './components/AdminApplyBar';
import { MediaImageField } from './components/MediaImageField';
import { useAdminDraft } from './components/useAdminDraft';

type StudioTab = 'principal' | 'vision_mission';

type ProfileState = NonNullable<WebsiteSettings['institutionalProfile']>;

const DEFAULT_PROFILE: ProfileState = {
  establishedYear: '2019',
  aboutHeading: "Dedicated to Women's Pharmaceutical Education",
  aboutDescription:
    'KITS College of Pharmacy for Women is a dedicated institution committed to excellence in pharmaceutical education, research, and professional development of women, located in Tirupati (V), Divili, Peddapuram Mandal, Kakinada District, Andhra Pradesh.',
  aboutImageUrl: '',
  campusTourVideoUrl: '',
  whyChoosePoints: [],
  visionText: '',
  missionPoints: [],
  principalName: 'Principal, KITS Pharmacy',
  principalTitle: 'Office of the Principal · KITS College of Pharmacy for Women, Divili',
  principalMessage: '',
  principalPhotoUrl: '',
  principalStyle: { ...DEFAULT_PRINCIPAL_STYLE },
};

export const PrincipalMessageManager: React.FC = () => {
  const { state, updateState, adminPanelPath } = useCms();
  const [activeTab, setActiveTab] = useState<StudioTab>('principal');

  const initialProfile = useMemo<ProfileState>(
    () => ({
      ...DEFAULT_PROFILE,
      ...(state.settings.institutionalProfile || {}),
      principalStyle: {
        ...DEFAULT_PRINCIPAL_STYLE,
        ...(state.settings.institutionalProfile?.principalStyle || {}),
      },
    }),
    [state.settings.institutionalProfile]
  );

  const { draft, setDraft, dirty, discard, appliedBanner, notifyApplied } =
    useAdminDraft<ProfileState>(initialProfile);

  const pStyle: Required<PrincipalStyleConfig> = {
    ...DEFAULT_PRINCIPAL_STYLE,
    ...(draft.principalStyle || {}),
  };

  const patchProfile = (patch: Partial<ProfileState>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  };

  const patchStyle = (patch: Partial<PrincipalStyleConfig>) => {
    setDraft((prev) => ({
      ...prev,
      principalStyle: {
        ...DEFAULT_PRINCIPAL_STYLE,
        ...(prev.principalStyle || {}),
        ...patch,
      },
    }));
  };

  const handleApply = async () => {
    const res = await updateState(
      (prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          institutionalProfile: draft,
        },
      }),
      { action: "Applied Principal's Message Studio & Vision/Mission updates", module: 'Content' }
    );
    if (res.ok) {
      notifyApplied("Principal's Message styling, nameplate placement, and Vision/Mission saved live.");
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <AdminApplyBar
        title="Principal's Message Studio & Institutional Vision"
        subtitle="Customize Principal portrait, inside-image nameplate placement (bottom-left/right), exact capitalization, fonts, backgrounds, Vision & Mission. Click Apply Changes to publish."
        dirty={dirty}
        onApply={handleApply}
        onDiscard={discard}
        appliedBanner={appliedBanner}
        extraActions={
          <Link
            to="/about/principal-message"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#52128B] bg-white border border-[#E8DFF5] hover:bg-[#F5F0FC] rounded-full"
          >
            <Eye className="w-3.5 h-3.5" /> View Live Page
          </Link>
        }
      />

      {/* Section Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('principal')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-full border transition-colors cursor-pointer ${
            activeTab === 'principal'
              ? 'bg-[#52128B] text-white border-[#52128B]'
              : 'bg-white text-[#171238] border-[#E8DFF5] hover:bg-[#F5F0FC]'
          }`}
        >
          <UserCheck className="w-3.5 h-3.5" /> Principal&apos;s Message &amp; Design Studio
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('vision_mission')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-full border transition-colors cursor-pointer ${
            activeTab === 'vision_mission'
              ? 'bg-[#52128B] text-white border-[#52128B]'
              : 'bg-white text-[#171238] border-[#E8DFF5] hover:bg-[#F5F0FC]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" /> Vision, Mission &amp; College Facts
        </button>
        <Link
          to={`${adminPanelPath}/pages`}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#52128B] bg-[#F5F0FC] hover:bg-[#ECE2FA] rounded-full ml-auto"
        >
          Open Page Section Builder →
        </Link>
      </div>

      {activeTab === 'principal' && (
        <div className="space-y-6">
          {/* Live Interactive Preview */}
          <div className="bg-white border border-[#E8DFF5] rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#171238]">
                <Eye className="w-4 h-4 text-[#52128B]" />
                Live Principal&apos;s Message Preview
              </div>
              <span className="text-[11px] text-slate-500">
                Updates live as you edit — click <strong>Apply Changes</strong> to publish publicly
              </span>
            </div>
            <PrincipalMessageCard
              principalName={draft.principalName}
              principalTitle={draft.principalTitle}
              principalMessage={draft.principalMessage}
              principalPhotoUrl={draft.principalPhotoUrl}
              fallbackPhotoUrl={state.media.find((m) => m.id === 'med-2')?.url}
              principalStyle={pStyle}
            />
          </div>

          {/* Studio Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
            {/* Left Column: Photo, Content & Action Link */}
            <div className="lg:col-span-6 space-y-5">
              <div className="bg-white border border-[#E8DFF5] rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-bold text-[#171238] font-sans">
                  Principal Identity, Portrait &amp; Message Copy
                </h3>

                <MediaImageField
                  label="Principal Portrait Photo"
                  value={draft.principalPhotoUrl}
                  folder="Faculty"
                  onChange={(url) => patchProfile({ principalPhotoUrl: url })}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-semibold">Principal Name</label>
                      <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                        Exact Case Kept
                      </span>
                    </div>
                    <input
                      type="text"
                      value={draft.principalName}
                      onChange={(e) => patchProfile({ principalName: e.target.value })}
                      placeholder="e.g. Dr. Y. Ratna Sindhu ~ Ph.D"
                      className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Name Capitalization Rule</label>
                    <select
                      value={pStyle.nameCase}
                      onChange={(e) => patchStyle({ nameCase: e.target.value as NameCaseMode })}
                      className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg bg-white"
                    >
                      <option value="as_typed">As Typed (Preserve Exact Caps &amp; Small)</option>
                      <option value="capitalize">Title Case Words</option>
                      <option value="uppercase">ALL CAPS (Uppercase)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Qualification / Designation Line</label>
                    <input
                      type="text"
                      value={pStyle.designationBadge}
                      onChange={(e) => patchStyle({ designationBadge: e.target.value })}
                      placeholder="e.g. M.Pharm, Ph.D · Principal"
                      className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Office Signature Line</label>
                    <input
                      type="text"
                      value={draft.principalTitle}
                      onChange={(e) => patchProfile({ principalTitle: e.target.value })}
                      className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Section Eyebrow Label</label>
                    <input
                      type="text"
                      value={pStyle.sectionEyebrow}
                      onChange={(e) => patchStyle({ sectionEyebrow: e.target.value })}
                      placeholder="e.g. Leadership & Academic Vision"
                      className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Section Heading</label>
                    <input
                      type="text"
                      value={pStyle.sectionTitle}
                      onChange={(e) => patchStyle({ sectionTitle: e.target.value })}
                      placeholder="Principal's Message"
                      className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold mb-1">Principal&apos;s Message Text</label>
                  <textarea
                    rows={5}
                    value={draft.principalMessage}
                    onChange={(e) => patchProfile({ principalMessage: e.target.value })}
                    className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#E8DFF5]">
                  <div>
                    <label className="block font-semibold mb-1">Optional Action Button Label</label>
                    <input
                      type="text"
                      value={pStyle.ctaLabel}
                      onChange={(e) => patchStyle({ ctaLabel: e.target.value })}
                      placeholder="e.g. Meet Our Faculty"
                      className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-semibold">Button Target URL</label>
                      <label className="inline-flex items-center gap-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(pStyle.ctaOpenInNewTab)}
                          onChange={(e) => patchStyle({ ctaOpenInNewTab: e.target.checked })}
                        />
                        New Tab
                      </label>
                    </div>
                    <input
                      type="text"
                      value={pStyle.ctaLink}
                      onChange={(e) => patchStyle({ ctaLink: e.target.value })}
                      placeholder="/faculty or https://..."
                      className="w-full px-3 py-2 font-mono border border-[#E8DFF5] rounded-lg"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Image Nameplate, Backgrounds, Colors & Typography */}
            <div className="lg:col-span-6 space-y-5">
              {/* Inside-Image Nameplate & Photo Layout */}
              <div className="bg-white border border-[#E8DFF5] rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-bold text-[#171238] flex items-center gap-2 font-sans">
                  <Palette className="w-4 h-4 text-[#52128B]" /> Inside-Image Nameplate &amp; Portrait Frame
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Nameplate Position Inside Image</label>
                    <select
                      value={pStyle.nameplatePosition}
                      onChange={(e) =>
                        patchStyle({
                          nameplatePosition: e.target.value as PrincipalStyleConfig['nameplatePosition'],
                        })
                      }
                      className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg bg-white"
                    >
                      <option value="bottom-left">Bottom Left (Inside Image)</option>
                      <option value="bottom-right">Bottom Right (Inside Image)</option>
                      <option value="bottom-full">Bottom Full Gradient Bar</option>
                      <option value="top-left">Top Left (Inside Image)</option>
                      <option value="top-right">Top Right (Inside Image)</option>
                      <option value="outside">Hide Inside Image (Text Column Only)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Nameplate Background Style</label>
                    <select
                      value={pStyle.nameplateBgStyle}
                      onChange={(e) =>
                        patchStyle({ nameplateBgStyle: e.target.value as ImageOverlayStyle })
                      }
                      className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg bg-white"
                    >
                      <option value="glass_dark">Frosted Dark Glass</option>
                      <option value="brand_purple">Brand Velvet Purple</option>
                      <option value="white_card">Clean White Card</option>
                      <option value="gold_accent">Gold Accent Plate</option>
                      <option value="custom">Custom Color</option>
                    </select>
                  </div>
                  {pStyle.nameplateBgStyle === 'custom' && (
                    <>
                      <div>
                        <label className="block font-semibold mb-1">Nameplate Background Color</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={pStyle.nameplateBgColor || '#171238'}
                            onChange={(e) => patchStyle({ nameplateBgColor: e.target.value })}
                            className="w-9 h-9 rounded border border-[#E8DFF5] cursor-pointer"
                          />
                          <input
                            type="text"
                            value={pStyle.nameplateBgColor || '#171238'}
                            onChange={(e) => patchStyle({ nameplateBgColor: e.target.value })}
                            className="flex-1 px-2.5 py-1.5 font-mono border border-[#E8DFF5] rounded-lg"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">Nameplate Text Color</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={pStyle.nameplateTextColor || '#FFFFFF'}
                            onChange={(e) => patchStyle({ nameplateTextColor: e.target.value })}
                            className="w-9 h-9 rounded border border-[#E8DFF5] cursor-pointer"
                          />
                          <input
                            type="text"
                            value={pStyle.nameplateTextColor || '#FFFFFF'}
                            onChange={(e) => patchStyle({ nameplateTextColor: e.target.value })}
                            className="flex-1 px-2.5 py-1.5 font-mono border border-[#E8DFF5] rounded-lg"
                          />
                        </div>
                      </div>
                    </>
                  )}
                  <div>
                    <label className="block font-semibold mb-1">Photo Placement in Section</label>
                    <select
                      value={pStyle.photoLayout}
                      onChange={(e) => patchStyle({ photoLayout: e.target.value as 'left' | 'right' })}
                      className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg bg-white"
                    >
                      <option value="right">Right Side (Text Left)</option>
                      <option value="left">Left Side (Text Right)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Portrait Image Crop Alignment</label>
                    <select
                      value={pStyle.photoFit}
                      onChange={(e) => patchStyle({ photoFit: e.target.value as 'top' | 'center' })}
                      className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg bg-white"
                    >
                      <option value="top">Top Aligned (Recommended for Faces)</option>
                      <option value="center">Center Aligned</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Top Corner Ribbon Text (Optional)</label>
                    <input
                      type="text"
                      value={pStyle.cornerRibbonText}
                      onChange={(e) => patchStyle({ cornerRibbonText: e.target.value })}
                      placeholder="Leave blank to hide badge"
                      className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Top Corner Ribbon Placement</label>
                    <select
                      value={pStyle.cornerRibbonPosition}
                      onChange={(e) =>
                        patchStyle({
                          cornerRibbonPosition: e.target.value as PrincipalStyleConfig['cornerRibbonPosition'],
                        })
                      }
                      className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg bg-white"
                    >
                      <option value="top-right">Top Right Corner</option>
                      <option value="top-left">Top Left Corner</option>
                      <option value="none">Hidden</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Section Backgrounds, Fonts & Color Controls */}
              <div className="bg-white border border-[#E8DFF5] rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#171238] flex items-center gap-2 font-sans">
                    <Type className="w-4 h-4 text-[#52128B]" /> Card Backgrounds, Colors &amp; Fonts
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      patchStyle({
                        headingColor: '',
                        bodyColor: '',
                        accentColor: '',
                        customBgColor: '#F5F0FC',
                        backgroundPreset: 'lavender',
                      })
                    }
                    className="text-[11px] font-semibold text-[#52128B] hover:underline cursor-pointer"
                  >
                    Reset Colors
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Section Background</label>
                    <select
                      value={pStyle.backgroundPreset}
                      onChange={(e) =>
                        patchStyle({
                          backgroundPreset: e.target.value as PrincipalStyleConfig['backgroundPreset'],
                        })
                      }
                      className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg bg-white"
                    >
                      <option value="lavender">Soft Lavender Surface</option>
                      <option value="white">Clean White Card</option>
                      <option value="cream">Warm Ivory &amp; Gold</option>
                      <option value="purple">Deep Velvet Purple</option>
                      <option value="gradient">Royal Purple Gradient</option>
                      <option value="custom">Custom Background Color</option>
                    </select>
                  </div>

                  {pStyle.backgroundPreset === 'custom' && (
                    <div>
                      <label className="block font-semibold mb-1">Custom Card Background</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={pStyle.customBgColor || '#F5F0FC'}
                          onChange={(e) => patchStyle({ customBgColor: e.target.value })}
                          className="w-9 h-9 rounded border border-[#E8DFF5] cursor-pointer"
                        />
                        <input
                          type="text"
                          value={pStyle.customBgColor || '#F5F0FC'}
                          onChange={(e) => patchStyle({ customBgColor: e.target.value })}
                          className="flex-1 px-2.5 py-1.5 font-mono border border-[#E8DFF5] rounded-lg"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block font-semibold mb-1">Heading Font</label>
                    <select
                      value={pStyle.headingFont}
                      onChange={(e) => patchStyle({ headingFont: e.target.value as FontChoice })}
                      className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg bg-white"
                    >
                      <option value="default">Site Default</option>
                      <option value="serif">Playfair Display (Serif)</option>
                      <option value="sans">Inter (Clean Sans)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Principal Name &amp; Badge Font</label>
                    <select
                      value={pStyle.nameFont}
                      onChange={(e) => patchStyle({ nameFont: e.target.value as FontChoice })}
                      className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg bg-white"
                    >
                      <option value="default">Site Default</option>
                      <option value="serif">Playfair Display (Serif)</option>
                      <option value="sans">Inter (Clean Sans)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Message Body Font</label>
                    <select
                      value={pStyle.bodyFont}
                      onChange={(e) => patchStyle({ bodyFont: e.target.value as FontChoice })}
                      className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg bg-white"
                    >
                      <option value="default">Site Default</option>
                      <option value="serif">Editorial Serif</option>
                      <option value="sans">Inter (Clean Sans)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Message Font Size</label>
                    <select
                      value={pStyle.messageFontSize}
                      onChange={(e) =>
                        patchStyle({ messageFontSize: e.target.value as 'sm' | 'base' | 'lg' })
                      }
                      className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg bg-white"
                    >
                      <option value="sm">Compact</option>
                      <option value="base">Balanced (Default)</option>
                      <option value="lg">Editorial Large</option>
                    </select>
                  </div>
                </div>

                {/* Custom Text Colors */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#E8DFF5]">
                  <div>
                    <label className="block font-semibold mb-1">Heading Color</label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={pStyle.headingColor || '#171238'}
                        onChange={(e) => patchStyle({ headingColor: e.target.value })}
                        className="w-8 h-8 rounded border border-[#E8DFF5] cursor-pointer"
                      />
                      <input
                        type="text"
                        value={pStyle.headingColor}
                        onChange={(e) => patchStyle({ headingColor: e.target.value })}
                        placeholder="Auto"
                        className="w-full px-2 py-1 font-mono border border-[#E8DFF5] rounded-lg"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Name / Accent Color</label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={pStyle.accentColor || '#B21A83'}
                        onChange={(e) => patchStyle({ accentColor: e.target.value })}
                        className="w-8 h-8 rounded border border-[#E8DFF5] cursor-pointer"
                      />
                      <input
                        type="text"
                        value={pStyle.accentColor}
                        onChange={(e) => patchStyle({ accentColor: e.target.value })}
                        placeholder="Auto"
                        className="w-full px-2 py-1 font-mono border border-[#E8DFF5] rounded-lg"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Message Text Color</label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={pStyle.bodyColor || '#334155'}
                        onChange={(e) => patchStyle({ bodyColor: e.target.value })}
                        className="w-8 h-8 rounded border border-[#E8DFF5] cursor-pointer"
                      />
                      <input
                        type="text"
                        value={pStyle.bodyColor}
                        onChange={(e) => patchStyle({ bodyColor: e.target.value })}
                        placeholder="Auto"
                        className="w-full px-2 py-1 font-mono border border-[#E8DFF5] rounded-lg"
                      />
                    </div>
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 font-semibold cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={Boolean(pStyle.italicQuote)}
                    onChange={(e) => patchStyle({ italicQuote: e.target.checked })}
                  />
                  Render message text in italic quote style
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'vision_mission' && (
        <div className="bg-white border border-[#E8DFF5] rounded-2xl p-6 space-y-5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E8DFF5]">
            <div>
              <h2 className="text-base font-bold text-[#171238] font-sans">
                Vision, Mission &amp; Institutional Highlights
              </h2>
              <p className="text-slate-500 mt-0.5">
                Shared across Homepage Quick Facts and the About Us / Vision &amp; Mission page.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-4 space-y-4">
              <MediaImageField
                label="Default Institutional Campus Image"
                value={draft.aboutImageUrl}
                folder="Campus"
                onChange={(url) => patchProfile({ aboutImageUrl: url })}
              />
              <div>
                <label className="block font-semibold mb-1">Established Year</label>
                <input
                  type="text"
                  value={draft.establishedYear}
                  onChange={(e) => patchProfile({ establishedYear: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Campus Tour Video URL (YouTube / MP4)</label>
                <input
                  type="url"
                  value={draft.campusTourVideoUrl}
                  onChange={(e) => patchProfile({ campusTourVideoUrl: e.target.value })}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full px-3 py-2 font-mono border border-[#E8DFF5] rounded-lg"
                />
              </div>
            </div>

            <div className="lg:col-span-8 space-y-4">
              <div>
                <label className="block font-semibold mb-1">Vision Statement</label>
                <textarea
                  rows={2}
                  value={draft.visionText}
                  onChange={(e) => patchProfile({ visionText: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Mission Points (One per line)</label>
                <textarea
                  rows={4}
                  value={draft.missionPoints.join('\n')}
                  onChange={(e) =>
                    patchProfile({
                      missionPoints: e.target.value.split('\n').map((x) => x.trim()).filter(Boolean),
                    })
                  }
                  className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Why Choose KITS Highlights (One per line)</label>
                <textarea
                  rows={5}
                  value={draft.whyChoosePoints.join('\n')}
                  onChange={(e) =>
                    patchProfile({
                      whyChoosePoints: e.target.value.split('\n').map((x) => x.trim()).filter(Boolean),
                    })
                  }
                  className="w-full px-3 py-2 border border-[#E8DFF5] rounded-lg"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
