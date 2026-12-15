import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ProfileData } from '../types';
import { useLanguage } from '../lib/i18n';
import { Mail, MapPin, Copy, Check, Edit3, ArrowUpRight, Award, Layers, Terminal } from 'lucide-react';

interface AboutViewProps {
  profile: ProfileData;
  isAdmin: boolean;
  onGoToEditProfile?: () => void;
}

export const AboutView: React.FC<AboutViewProps> = ({
  profile,
  isAdmin,
  onGoToEditProfile,
}) => {
  const [copied, setCopied] = useState(false);
  const { language, t } = useLanguage();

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
        className="mx-auto max-w-5xl"
      >
        {/* Header Tag */}
        <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-6">
          <div className="flex items-center gap-2 text-xs font-medium tracking-wider text-[#666666]">
            <span>{t.aboutView.tag}</span>
          </div>

          {isAdmin && onGoToEditProfile && (
            <button
              onClick={onGoToEditProfile}
              className="inline-flex items-center gap-1.5 border border-[#D4D4D8] bg-white px-3.5 py-1.5 text-xs font-medium text-[#111111] hover:border-[#111111] hover:bg-[#FAFAFA] transition-colors"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>{t.aboutView.editProfile}</span>
            </button>
          )}
        </div>

        {/* Name & Title Hero */}
        <div className="mt-12">
          <h1 className="text-4xl font-extrabold font-display tracking-tight sm:text-6xl text-[#111111]">
            {profile.name}
          </h1>
          <p className="mt-3 text-sm font-medium tracking-wide text-[#52525B] uppercase">
            {profile.title}
          </p>
          <div className="mt-4 flex items-center gap-2 text-xs text-[#666666]">
            <MapPin className="h-3.5 w-3.5" />
            <span>{t.aboutView.base}: {profile.location}</span>
          </div>
        </div>

        {/* Bio Section */}
        <div className="mt-12 border-t border-[#E5E5E5] pt-10">
          <h2 className="text-xs font-medium tracking-wider text-[#666666] uppercase">
            {t.aboutView.philosophyTag}
          </h2>
          <p className="mt-6 text-base sm:text-lg leading-relaxed text-[#27272A] whitespace-pre-line font-normal">
            {profile.bio}
          </p>
        </div>

        {/* Disciplines & Software Suite Grid */}
        <div className="mt-16 grid grid-cols-1 gap-12 border-t border-[#E5E5E5] pt-12 md:grid-cols-2">
          {/* Disciplines */}
          <div>
            <div className="flex items-center gap-2 text-xs font-medium tracking-wider text-[#666666] uppercase">
              <Layers className="h-3.5 w-3.5 text-[#111111]" />
              <span>{t.aboutView.disciplinesTag}</span>
            </div>
            <ul className="mt-6 space-y-3 text-xs text-[#111111]">
              {profile.disciplines.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-center gap-3 border-b border-[#F0F0F2] pb-2.5"
                >
                  <span className="text-[#71717A] font-medium">{(idx + 1).toString().padStart(2, '0')}.</span>
                  <span className="font-medium">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Software Suite */}
          <div>
            <div className="flex items-center gap-2 text-xs font-medium tracking-wider text-[#666666] uppercase">
              <Terminal className="h-3.5 w-3.5 text-[#111111]" />
              <span>{t.aboutView.workflowTag}</span>
            </div>
            <ul className="mt-6 space-y-3 text-xs text-[#111111]">
              {profile.software.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-center gap-3 border-b border-[#F0F0F2] pb-2.5"
                >
                  <span className="text-[#71717A] font-medium">SYS_{idx + 1}</span>
                  <span className="font-medium">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Exhibitions & Chronicles */}
        {profile.exhibitions && profile.exhibitions.length > 0 && (
          <div className="mt-16 border-t border-[#E5E5E5] pt-12">
            <div className="flex items-center gap-2 text-xs font-medium tracking-wider text-[#666666] uppercase">
              <Award className="h-3.5 w-3.5 text-[#111111]" />
              <span>{t.aboutView.exhibitionsTag}</span>
            </div>

            <div className="mt-6 divide-y divide-[#F0F0F2]">
              {profile.exhibitions.map((ex, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-12 sm:items-baseline"
                >
                  <div className="text-xs font-medium text-[#71717A] sm:col-span-2">
                    {ex.year}
                  </div>
                  <div className="text-sm font-medium text-[#111111] sm:col-span-6">
                    {ex.title}
                  </div>
                  <div className="text-xs text-[#52525B] sm:col-span-4 sm:text-right">
                    {ex.roleOrPlace}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Contact & Inquiries Section */}
        <div className="mt-20 border border-[#E5E5E5] bg-[#FAFAFA] p-8 sm:p-12">
          <div className="text-xs font-medium tracking-wider text-[#666666] uppercase">
            {t.aboutView.collabTag}
          </div>
          <h3 className="mt-3 text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
            {t.aboutView.collabHeading}
          </h3>
          <p className="mt-3 max-w-xl text-xs leading-relaxed text-[#52525B] sm:text-sm">
            {t.aboutView.collabDesc}
          </p>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
            {/* Email display & copy */}
            <div className="flex items-center justify-between rounded-xs border border-[#E4E4E7] bg-white px-4 py-3 text-xs text-[#111111] sm:min-w-[320px]">
              <span className="flex items-center gap-2 font-medium">
                <Mail className="h-4 w-4 text-[#71717A]" />
                {profile.email}
              </span>
              <button
                onClick={handleCopyEmail}
                className="ml-4 flex items-center gap-1 text-[11px] font-medium text-[#52525B] hover:text-[#111111] transition-colors"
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

            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center justify-center gap-2 border border-[#111111] bg-[#111111] px-6 py-3 text-xs font-semibold tracking-wider text-white transition-all hover:bg-[#27272A]"
            >
              <span>{t.aboutView.sendEmail}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
