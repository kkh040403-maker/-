import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PageTab, ProfileData, InquiryCategory, ProjectInquiry } from '../types';
import { useLanguage } from '../lib/i18n';
import { getSplitProfileParts } from '../lib/profileParts';
import { Mail, MapPin, Copy, Check, Edit3, ArrowRight, ChevronDown, X } from 'lucide-react';
import { ProjectInquirySection, ProjectInquiryPayload } from './ProjectInquirySection';

interface AboutViewProps {
  profile: ProfileData;
  isAdmin: boolean;
  videoCount?: number;
  planningCount?: number;
  photoCount?: number;
  onSelectTab?: (tab: PageTab) => void;
  onGoToEditProfile?: () => void;
  onSubmitInquiry?: (input: ProjectInquiryPayload) => Promise<ProjectInquiry>;
}

export const AboutView: React.FC<AboutViewProps> = ({
  profile,
  isAdmin,
  videoCount = 0,
  planningCount = 0,
  photoCount = 0,
  onSelectTab,
  onGoToEditProfile,
  onSubmitInquiry,
}) => {
  const [copied, setCopied] = useState(false);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [selectedInquiryCategory, setSelectedInquiryCategory] = useState<InquiryCategory | null>(null);
  const { t } = useLanguage();
  const { videoDisciplines, videoTools, photoDisciplines, photoTools } = getSplitProfileParts(profile);

  const videoSteps =
    profile.videoProcessSteps && profile.videoProcessSteps.length > 0
      ? profile.videoProcessSteps.map((step, idx) => ({
          title: step.title || t.aboutView.videoSteps[idx]?.title || '',
          description: step.description ?? t.aboutView.videoSteps[idx]?.desc ?? '',
        }))
      : t.aboutView.videoSteps.map((step) => ({ title: step.title, description: step.desc }));

  const photoSteps =
    profile.photoProcessSteps && profile.photoProcessSteps.length > 0
      ? profile.photoProcessSteps.map((step, idx) => ({
          title: step.title || t.aboutView.photoSteps[idx]?.title || '',
          description: step.description ?? t.aboutView.photoSteps[idx]?.desc ?? '',
        }))
      : t.aboutView.photoSteps.map((step) => ({ title: step.title, description: step.desc }));

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(profile.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-white text-[#111111] px-6 py-12 lg:px-12 lg:py-20">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto max-w-6xl"
      >
        {/* Top Header Line */}
        <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-5">
          <span className="text-xs font-medium tracking-wider text-[#666666]">
            {t.aboutView.tag}
          </span>

          {isAdmin && onGoToEditProfile && (
            <button
              onClick={onGoToEditProfile}
              className="inline-flex items-center gap-1.5 border border-[#D4D4D8] bg-white px-3.5 py-1.5 text-xs font-medium text-[#111111] hover:border-[#111111] hover:bg-[#FAFAFA] transition-colors whitespace-nowrap shrink-0"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>{t.aboutView.editProfile}</span>
            </button>
          )}
        </div>

        {/* Identity & Statement Split */}
        <section className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 lg:items-start">
          <div className="lg:col-span-5">
            <h1 className="text-4xl font-extrabold font-display tracking-tight sm:text-5xl text-[#111111] text-balance">
              {profile.name}
            </h1>
            <p className="mt-3 text-sm font-medium text-[#52525B] leading-relaxed">
              {profile.title}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#666666]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" />
                <span>{profile.location}</span>
              </span>
              <span aria-hidden="true" className="text-[#D4D4D8]">·</span>
              <a
                href={`mailto:${profile.email}`}
                className="text-[#111111] underline underline-offset-4 decoration-[#D4D4D8] hover:decoration-[#111111] transition-colors"
              >
                {profile.email}
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 lg:border-l lg:border-[#E5E5E5] lg:pl-12">
            <h2 className="text-xs font-medium tracking-wider text-[#666666]">
              {t.aboutView.philosophyTag}
            </h2>
            <p className="mt-4 max-w-[65ch] text-base sm:text-[17px] leading-[1.75] text-[#27272A] whitespace-pre-line font-normal">
              {profile.bio}
            </p>
          </div>
        </section>

        {/* Production Process: Video & Photo */}
        <section className="mt-20 border-t border-[#E5E5E5] pt-14">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <div className="text-xs font-medium tracking-wider text-[#666666]">
                {t.aboutView.processTag}
              </div>
              <h2 className="mt-2 text-2xl font-bold font-heading tracking-tight text-[#111111] sm:text-3xl text-balance">
                {t.aboutView.processHeading}
              </h2>
            </div>
            <p className="lg:col-span-5 text-sm leading-relaxed text-[#52525B]">
              {t.aboutView.processDesc}
            </p>
          </div>

          {/* 01 · Video Production Process */}
          <div className="mt-14 border-t border-[#E5E5E5] pt-12">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="flex items-baseline gap-2.5">
                  <span className="text-xs font-medium text-[#71717A] tabular-nums">01</span>
                  <h3 className="text-xl sm:text-2xl font-bold font-heading tracking-tight text-[#111111]">
                    {t.aboutView.videoPartTitle}
                  </h3>
                </div>
                <p className="mt-1 text-xs text-[#71717A]">
                  {t.aboutView.videoPartSubtitle}
                </p>
              </div>
              {onSelectTab && (
                <div className="flex items-center gap-5 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => onSelectTab('PLANNING')}
                    className="group inline-flex items-center gap-1 text-xs font-medium text-[#52525B] hover:text-[#111111] transition-colors whitespace-nowrap"
                  >
                    <span>{t.aboutView.step1Link}</span>
                    <span className="text-[#71717A] tabular-nums">({planningCount})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectTab('VIDEO')}
                    className="group inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111] hover:opacity-70 transition-opacity whitespace-nowrap"
                  >
                    <span>{t.aboutView.step2Link}</span>
                    <span className="text-[#71717A] font-normal tabular-nums">({videoCount})</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              )}
            </div>

            <ol className="mt-8 grid grid-cols-1 gap-0 border-t border-b border-[#E5E5E5] sm:grid-cols-2 lg:grid-cols-4">
              {videoSteps.map((step, idx) => (
                <li
                  key={idx}
                  className={`flex flex-col py-6 sm:py-8 ${
                    idx > 0 ? 'border-t border-[#E5E5E5] sm:border-t-0' : ''
                  } ${
                    idx % 2 === 1 ? 'sm:border-l sm:pl-6' : 'sm:pr-6'
                  } ${
                    idx >= 2 ? 'sm:border-t lg:border-t-0' : ''
                  } ${
                    idx > 0 ? 'lg:border-l lg:px-6' : 'lg:pr-6 lg:pl-0'
                  } ${
                    idx === videoSteps.length - 1 ? 'lg:pr-0' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-bold tracking-tight text-[#111111] tabular-nums">
                      0{idx + 1}
                    </span>
                    {idx < videoSteps.length - 1 && (
                      <ArrowRight className="hidden lg:block h-4 w-4 text-[#A1A1AA]" aria-hidden="true" />
                    )}
                  </div>
                  <div className="mt-5 text-[15px] font-semibold leading-snug text-[#111111]">
                    {step.title}
                  </div>
                  {step.description && (
                    <p className="mt-3 text-[13px] leading-[1.65] text-[#52525B] whitespace-pre-line">
                      {step.description}
                    </p>
                  )}
                </li>
              ))}
            </ol>

            {/* Video Disciplines & Tools */}
            <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-12">
              <div>
                <h4 className="text-xs font-medium tracking-wider text-[#666666]">
                  {t.aboutView.partDisciplines}
                </h4>
                {videoDisciplines.length > 0 ? (
                  <ul className="mt-4 divide-y divide-[#F0F0F2] border-t border-b border-[#F0F0F2]">
                    {videoDisciplines.map((item, idx) => (
                      <li key={idx} className="flex items-baseline gap-4 py-3 text-sm text-[#111111]">
                        <span className="w-6 shrink-0 text-xs font-medium text-[#71717A] tabular-nums">
                          {(idx + 1).toString().padStart(2, '0')}
                        </span>
                        <span className="font-medium">{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-xs text-[#71717A] py-3 border-t border-[#F0F0F2]">—</p>
                )}
              </div>

              <div>
                <h4 className="text-xs font-medium tracking-wider text-[#666666]">
                  {t.aboutView.partTools}
                </h4>
                {videoTools.length > 0 ? (
                  <ul className="mt-4 divide-y divide-[#F0F0F2] border-t border-b border-[#F0F0F2]">
                    {videoTools.map((item, idx) => (
                      <li key={idx} className="flex items-baseline gap-4 py-3 text-sm text-[#111111]">
                        <span className="w-6 shrink-0 text-xs font-medium text-[#71717A] tabular-nums">
                          {(idx + 1).toString().padStart(2, '0')}
                        </span>
                        <span className="font-medium">{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-xs text-[#71717A] py-3 border-t border-[#F0F0F2]">—</p>
                )}
              </div>
            </div>
          </div>

          {/* 02 · Photography Production Process */}
          <div className="mt-20 border-t border-[#E5E5E5] pt-12">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="flex items-baseline gap-2.5">
                  <span className="text-xs font-medium text-[#71717A] tabular-nums">02</span>
                  <h3 className="text-xl sm:text-2xl font-bold font-heading tracking-tight text-[#111111]">
                    {t.aboutView.photoPartTitle}
                  </h3>
                </div>
                <p className="mt-1 text-xs text-[#71717A]">
                  {t.aboutView.photoPartSubtitle}
                </p>
              </div>
              {onSelectTab && (
                <button
                  type="button"
                  onClick={() => onSelectTab('PHOTO')}
                  className="group inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111] hover:opacity-70 transition-opacity whitespace-nowrap self-start sm:self-auto"
                >
                  <span>{t.aboutView.step3Link}</span>
                  <span className="text-[#71717A] font-normal tabular-nums">({photoCount})</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </button>
              )}
            </div>

            <ol className="mt-8 grid grid-cols-1 gap-0 border-t border-b border-[#E5E5E5] sm:grid-cols-2 lg:grid-cols-4">
              {photoSteps.map((step, idx) => (
                <li
                  key={idx}
                  className={`flex flex-col py-6 sm:py-8 ${
                    idx > 0 ? 'border-t border-[#E5E5E5] sm:border-t-0' : ''
                  } ${
                    idx % 2 === 1 ? 'sm:border-l sm:pl-6' : 'sm:pr-6'
                  } ${
                    idx >= 2 ? 'sm:border-t lg:border-t-0' : ''
                  } ${
                    idx > 0 ? 'lg:border-l lg:px-6' : 'lg:pr-6 lg:pl-0'
                  } ${
                    idx === photoSteps.length - 1 ? 'lg:pr-0' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-bold tracking-tight text-[#111111] tabular-nums">
                      0{idx + 1}
                    </span>
                    {idx < photoSteps.length - 1 && (
                      <ArrowRight className="hidden lg:block h-4 w-4 text-[#A1A1AA]" aria-hidden="true" />
                    )}
                  </div>
                  <div className="mt-5 text-[15px] font-semibold leading-snug text-[#111111]">
                    {step.title}
                  </div>
                  {step.description && (
                    <p className="mt-3 text-[13px] leading-[1.65] text-[#52525B] whitespace-pre-line">
                      {step.description}
                    </p>
                  )}
                </li>
              ))}
            </ol>

            {/* Photo Disciplines & Tools */}
            <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-12">
              <div>
                <h4 className="text-xs font-medium tracking-wider text-[#666666]">
                  {t.aboutView.partDisciplines}
                </h4>
                {photoDisciplines.length > 0 ? (
                  <ul className="mt-4 divide-y divide-[#F0F0F2] border-t border-b border-[#F0F0F2]">
                    {photoDisciplines.map((item, idx) => (
                      <li key={idx} className="flex items-baseline gap-4 py-3 text-sm text-[#111111]">
                        <span className="w-6 shrink-0 text-xs font-medium text-[#71717A] tabular-nums">
                          {(idx + 1).toString().padStart(2, '0')}
                        </span>
                        <span className="font-medium">{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-xs text-[#71717A] py-3 border-t border-[#F0F0F2]">—</p>
                )}
              </div>

              <div>
                <h4 className="text-xs font-medium tracking-wider text-[#666666]">
                  {t.aboutView.partTools}
                </h4>
                {photoTools.length > 0 ? (
                  <ul className="mt-4 divide-y divide-[#F0F0F2] border-t border-b border-[#F0F0F2]">
                    {photoTools.map((item, idx) => (
                      <li key={idx} className="flex items-baseline gap-4 py-3 text-sm text-[#111111]">
                        <span className="w-6 shrink-0 text-xs font-medium text-[#71717A] tabular-nums">
                          {(idx + 1).toString().padStart(2, '0')}
                        </span>
                        <span className="font-medium">{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-xs text-[#71717A] py-3 border-t border-[#F0F0F2]">—</p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Exhibitions & Selected Projects */}
        {profile.exhibitions && profile.exhibitions.length > 0 && (
          <section className="mt-20 border-t border-[#E5E5E5] pt-14">
            <h2 className="text-xs font-medium tracking-wider text-[#666666]">
              {t.aboutView.exhibitionsTag}
            </h2>

            <div className="mt-6 divide-y divide-[#F0F0F2] border-t border-b border-[#F0F0F2]">
              {profile.exhibitions.map((ex, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-1.5 py-4 sm:grid-cols-12 sm:items-baseline sm:gap-4"
                >
                  <div className="text-xs font-medium text-[#71717A] tabular-nums sm:col-span-2">
                    {ex.year}
                  </div>
                  <div className="text-sm font-semibold text-[#111111] sm:col-span-6">
                    {ex.title}
                  </div>
                  <div className="text-xs text-[#52525B] sm:col-span-4 sm:text-right">
                    {ex.roleOrPlace}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Contact & Inquiries Section */}
        <section className="mt-20 border border-[#E5E5E5] bg-[#FAFAFA] p-8 sm:p-12">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div>
              <div className="text-xs font-medium tracking-wider text-[#666666]">
                {t.aboutView.collabTag}
              </div>
              <h3 className="mt-2.5 text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl text-balance">
                {t.aboutView.collabHeading}
              </h3>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#52525B]">
                {t.aboutView.collabDesc}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center shrink-0">
              <div className="flex items-center justify-between border border-[#E4E4E7] bg-white px-4 py-3 text-xs text-[#111111] sm:min-w-[280px]">
                <span className="flex items-center gap-2 font-medium truncate">
                  <Mail className="h-4 w-4 shrink-0 text-[#71717A]" />
                  <span className="truncate">{profile.email}</span>
                </span>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="ml-4 flex shrink-0 items-center gap-1 text-[11px] font-medium text-[#52525B] hover:text-[#111111] transition-colors whitespace-nowrap"
                  title="이메일 복사"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                      <span className="text-emerald-700">{t.aboutView.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>{t.aboutView.copy}</span>
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setInquiryOpen((prev) => {
                    const next = !prev;
                    if (!next) setSelectedInquiryCategory(null);
                    return next;
                  });
                }}
                className="inline-flex items-center justify-center gap-2 border border-[#111111] bg-[#111111] px-6 py-3 text-xs font-semibold text-white transition-all hover:bg-[#27272A] whitespace-nowrap shrink-0"
              >
                <span>{inquiryOpen ? t.inquiry.closeSelector : t.inquiry.selectorBtn}</span>
                {inquiryOpen ? (
                  <X className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          {/* Expandable Category Picker & Public Inquiry Form */}
          <AnimatePresence>
            {inquiryOpen && onSubmitInquiry && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <div className="mt-8 border-t border-[#E5E5E5] pt-8 space-y-6">
                  <div>
                    <h4 className="text-base font-bold tracking-tight text-[#111111]">
                      {t.inquiry.chooseCategoryTitle}
                    </h4>
                    <p className="mt-1 text-xs text-[#52525B]">
                      {t.inquiry.chooseCategoryDesc}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {(['video', 'planning', 'photo'] as InquiryCategory[]).map((cat, idx) => {
                      const info = t.inquiry.categories[cat];
                      const active = selectedInquiryCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setSelectedInquiryCategory(cat)}
                          className={`group flex flex-col items-start border p-5 text-left transition-all ${
                            active
                              ? 'border-[#111111] bg-[#111111] text-white'
                              : 'border-[#E4E4E7] bg-white text-[#111111] hover:border-[#111111]'
                          }`}
                        >
                          <div className="flex w-full items-center justify-between">
                            <span
                              className={`text-xs font-medium tabular-nums ${
                                active ? 'text-white/70' : 'text-[#71717A]'
                              }`}
                            >
                              0{idx + 1}
                            </span>
                            {active && <Check className="h-4 w-4 text-white" />}
                          </div>
                          <div className="mt-3 text-base font-bold tracking-tight">
                            {info.tag}
                          </div>
                          <p
                            className={`mt-1.5 text-xs leading-relaxed ${
                              active ? 'text-white/80' : 'text-[#52525B]'
                            }`}
                          >
                            {info.shortDesc}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {selectedInquiryCategory && (
                    <ProjectInquirySection
                      defaultCategory={selectedInquiryCategory}
                      sourcePage="about"
                      embedded
                      onSubmitInquiry={onSubmitInquiry}
                    />
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </motion.div>
    </div>
  );
};
