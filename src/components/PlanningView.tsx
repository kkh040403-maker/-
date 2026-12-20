import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { PlanningItem } from '../types';
import { useLanguage, getCategoryLabel } from '../lib/i18n';
import { Filter, FileText, Plus, BookOpen } from 'lucide-react';
import { ProjectInquirySection, ProjectInquiryPayload } from './ProjectInquirySection';
import { ProjectInquiry } from '../types';

interface PlanningViewProps {
  plannings: PlanningItem[];
  onSelectPlanning: (planning: PlanningItem) => void;
  onGoToUpload?: () => void;
  isAdmin?: boolean;
  contactEmail?: string;
  onSubmitInquiry?: (input: ProjectInquiryPayload) => Promise<ProjectInquiry>;
}

export const PlanningView: React.FC<PlanningViewProps> = ({
  plannings,
  onSelectPlanning,
  onGoToUpload,
  isAdmin = false,
  contactEmail,
  onSubmitInquiry,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const { language, t } = useLanguage();

  // Extract unique planning categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    plannings.forEach((p) => {
      if (p.category) set.add(p.category.trim());
    });
    return ['ALL', ...Array.from(set)];
  }, [plannings]);

  const filteredPlannings = useMemo(() => {
    if (selectedCategory === 'ALL') return plannings;
    return plannings.filter(
      (p) => p.category.trim().toLowerCase() === selectedCategory.toLowerCase()
    );
  }, [plannings, selectedCategory]);

  return (
    <div className="min-h-screen bg-white text-[#111111] px-6 py-12 lg:px-12 lg:py-20">
      <div className="mx-auto max-w-7xl">
        {/* Page Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#E5E5E5] pb-8 md:flex-row md:items-end">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium tracking-wider text-[#666666]">
              <span>{t.planningView.tag}</span>
              <span>•</span>
              <span>
                {plannings.length} {t.planningView.archivedDocsSuffix}
              </span>
            </div>
            <h1 className="mt-3 text-3xl font-extrabold font-heading tracking-tight text-[#111111] sm:text-5xl">
              {t.planningView.heading}
            </h1>
            <p className="mt-3 max-w-xl text-xs text-[#52525B] sm:text-sm">
              {t.planningView.subheading}
            </p>
          </div>

          {isAdmin && onGoToUpload && (
            <button
              onClick={onGoToUpload}
              className="inline-flex items-center gap-2 border border-[#111111] bg-[#111111] px-5 py-3 text-xs font-semibold tracking-wider text-white transition-all hover:bg-[#27272A]"
            >
              <Plus className="h-4 w-4" />
              <span>{t.planningView.uploadBtn}</span>
            </button>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-8 flex flex-wrap items-center gap-2 border-b border-[#E5E5E5] pb-6">
          <div className="mr-3 flex items-center gap-1.5 text-xs font-medium text-[#666666]">
            <Filter className="h-3.5 w-3.5" />
            <span>{t.planningView.filterLabel}:</span>
          </div>
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            const count =
              cat === 'ALL'
                ? plannings.length
                : plannings.filter((p) => p.category.toLowerCase() === cat.toLowerCase()).length;
            const localizedLabel = getCategoryLabel(cat, language);
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-xs px-3.5 py-1.5 text-xs font-medium transition-all ${
                  isSelected
                    ? 'bg-[#111111] text-white font-semibold'
                    : 'bg-[#F4F4F5] text-[#52525B] hover:bg-[#E4E4E7] hover:text-[#111111]'
                }`}
              >
                <span>{localizedLabel}</span>
                <span className={`ml-1.5 text-[10px] ${isSelected ? 'text-white/75' : 'text-[#71717A]'}`}>({count})</span>
              </button>
            );
          })}
        </div>

        {/* Planning / Document Grid */}
        {filteredPlannings.length > 0 ? (
          <motion.div
            key={selectedCategory}
            initial="hidden"
            animate="show"
            variants={{
              hidden: { opacity: 0 },
              show: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.06,
                },
              },
            }}
            className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {filteredPlannings.map((docItem) => (
              <motion.div
                key={docItem.id}
                variants={{
                  hidden: { opacity: 0, y: 18 },
                  show: {
                    opacity: 1,
                    y: 0,
                    transition: {
                      duration: 0.45,
                      ease: [0.16, 1, 0.3, 1],
                    },
                  },
                }}
                whileHover={{ y: -5, transition: { duration: 0.25, ease: 'easeOut' } }}
                onClick={() => onSelectPlanning(docItem)}
                className="group relative flex flex-col cursor-pointer overflow-hidden rounded-xs border border-[#E5E5E5] bg-white transition-colors duration-300 hover:border-[#111111]"
              >
                {/* Document Visual Stage */}
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#E5E5E5] bg-[#FAFAFA]">
                  {docItem.thumbnailUrl ? (
                    <>
                      <img
                        src={docItem.thumbnailUrl}
                        alt={docItem.title}
                        loading="lazy"
                        className="h-full w-full object-cover opacity-90 transition-all duration-700 ease-out group-hover:scale-105 group-hover:opacity-100"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                    </>
                  ) : (
                    /* Minimalist Editorial Dossier Cover */
                    <div className="relative flex h-full w-full flex-col justify-between p-5 bg-[radial-gradient(#E4E4E7_1px,transparent_1px)] [background-size:16px_16px]">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 rounded border border-[#E4E4E7] bg-white px-2 py-0.5 text-[10px] font-medium text-[#111111]">
                          <FileText className="h-3 w-3 text-[#111111]" />
                          <span>PDF</span>
                        </span>
                        {docItem.pageCount && (
                          <span className="text-[11px] font-medium text-[#666666]">
                            {docItem.pageCount}
                          </span>
                        )}
                      </div>

                      <div className="my-auto py-2">
                        <div className="text-[10px] font-medium tracking-wider text-[#71717A] uppercase">
                          {docItem.documentFormat || t.planningView.pdfDocument}
                        </div>
                        <div className="mt-1 line-clamp-2 text-base font-bold tracking-tight text-[#111111]">
                          {docItem.title}
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-[#E5E5E5] pt-2.5 text-[10px] text-[#71717A]">
                        <span>{docItem.archiveCode || 'PLAN-DOC'}</span>
                        <span className="text-[#52525B] group-hover:text-[#111111] transition-colors">
                          {docItem.role || 'ARCHIVE DOSSIER'}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Top Badges */}
                  {docItem.thumbnailUrl && (
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded border border-white/25 bg-black/75 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
                        <FileText className="h-3 w-3" />
                        <span>PDF</span>
                      </span>
                      {docItem.pageCount && (
                        <span className="rounded bg-black/75 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
                          {docItem.pageCount}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="absolute top-3 right-3">
                    {docItem.isSample ? (
                      <span className="rounded border border-[#E4E4E7] bg-white/90 px-2 py-0.5 text-[10px] font-medium text-[#52525B] backdrop-blur-sm">
                        {t.planningView.sampleBadge}
                      </span>
                    ) : (
                      <span className="rounded border border-black/10 bg-[#111111]/90 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
                        {t.planningView.originalBadge}
                      </span>
                    )}
                  </div>
                </div>

                {/* Metadata Card Body */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-medium text-[#71717A]">
                      <span>{docItem.archiveCode || 'PLAN-D'}</span>
                      <span className="rounded bg-[#F4F4F5] px-2 py-0.5 text-[#52525B]">
                        {getCategoryLabel(docItem.category, language)}
                      </span>
                    </div>

                    <h3 className="mt-2.5 text-base font-semibold text-[#111111] transition-colors">
                      {docItem.title}
                    </h3>

                    {docItem.description && (
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#52525B]">
                        {docItem.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#F0F0F2] pt-3 text-[11px] text-[#71717A]">
                    <span>{docItem.creationDate}</span>
                    <span className="flex items-center gap-1.5 text-[#111111] font-medium group-hover:underline transition-colors">
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>{t.planningView.openPdf}</span>
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          /* Empty State */
          <div className="mt-20 flex flex-col items-center justify-center rounded-xs border border-dashed border-[#D4D4D8] bg-[#FAFAFA] py-24 text-center px-6">
            <FileText className="h-10 w-10 text-[#A1A1AA]" />
            <h3 className="mt-4 text-base font-semibold text-[#111111]">
              {t.planningView.emptyHeading}
            </h3>
            <p className="mt-2 text-xs text-[#666666] max-w-md leading-relaxed">
              {t.planningView.emptyDesc}
            </p>
            {isAdmin && onGoToUpload ? (
              <button
                onClick={onGoToUpload}
                className="mt-6 border border-[#111111] bg-[#111111] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#27272A]"
              >
                {t.planningView.uploadNewBtn}
              </button>
            ) : selectedCategory !== 'ALL' ? (
              <button
                onClick={() => setSelectedCategory('ALL')}
                className="mt-6 border border-[#D4D4D8] bg-white px-5 py-2 text-xs font-medium text-[#111111] hover:border-[#111111]"
              >
                {t.planningView.viewAllBtn}
              </button>
            ) : null}
          </div>
        )}

        {/* Planning Project Inquiry Section */}
        {onSubmitInquiry && (
          <ProjectInquirySection
            defaultCategory="planning"
            sourcePage="planning"
            contactEmail={contactEmail}
            onSubmitInquiry={onSubmitInquiry}
          />
        )}
      </div>
    </div>
  );
};
