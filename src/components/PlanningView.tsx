import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { PlanningItem } from '../types';
import { useLanguage, getCategoryLabel } from '../lib/i18n';
import { Filter, FileText, Plus, BookOpen } from 'lucide-react';

interface PlanningViewProps {
  plannings: PlanningItem[];
  onSelectPlanning: (planning: PlanningItem) => void;
  onGoToUpload?: () => void;
  isAdmin?: boolean;
}

export const PlanningView: React.FC<PlanningViewProps> = ({
  plannings,
  onSelectPlanning,
  onGoToUpload,
  isAdmin = false,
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
    <div className="min-h-screen bg-[#101010] text-[#fafafa] px-6 py-12 lg:px-12 lg:py-20">
      <div className="mx-auto max-w-7xl">
        {/* Page Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#222222] pb-8 md:flex-row md:items-end">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium tracking-wider text-[#777777]">
              <span>{t.planningView.tag}</span>
              <span>•</span>
              <span>
                {plannings.length} {t.planningView.archivedDocsSuffix}
              </span>
            </div>
            <h1 className="mt-3 text-3xl font-extrabold font-heading tracking-tight sm:text-5xl">
              {t.planningView.heading}
            </h1>
            <p className="mt-3 max-w-xl text-xs text-[#888888] sm:text-sm">
              {t.planningView.subheading}
            </p>
          </div>

          {isAdmin && onGoToUpload && (
            <button
              onClick={onGoToUpload}
              className="inline-flex items-center gap-2 border border-white bg-white px-5 py-3 text-xs font-semibold tracking-wider text-black transition-all hover:bg-[#e4e4e7]"
            >
              <Plus className="h-4 w-4" />
              <span>{t.planningView.uploadBtn}</span>
            </button>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-8 flex flex-wrap items-center gap-2 border-b border-[#1c1c1c] pb-6">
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
                    ? 'bg-white text-black font-semibold'
                    : 'bg-[#181818] text-[#888888] hover:bg-[#222222] hover:text-[#cccccc]'
                }`}
              >
                <span>{localizedLabel}</span>
                <span className="ml-1.5 text-[10px] text-[#555555]">({count})</span>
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
                className="group relative flex flex-col cursor-pointer overflow-hidden rounded-xs border border-[#202020] bg-[#141414] transition-colors duration-300 hover:border-[#4f4f4f]"
              >
                {/* Document Visual Stage */}
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#1f1f1f] bg-[#0c0c0c]">
                  {docItem.thumbnailUrl ? (
                    <>
                      <img
                        src={docItem.thumbnailUrl}
                        alt={docItem.title}
                        loading="lazy"
                        className="h-full w-full object-cover opacity-80 transition-all duration-700 ease-out group-hover:scale-105 group-hover:opacity-95"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#101010]/85 via-[#101010]/20 to-transparent" />
                    </>
                  ) : (
                    /* Minimalist Editorial Dossier Cover */
                    <div className="relative flex h-full w-full flex-col justify-between p-5 bg-[radial-gradient(#1f1f1f_1px,transparent_1px)] [background-size:16px_16px]">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 rounded border border-[#2a2a2a] bg-[#141414] px-2 py-0.5 text-[10px] font-medium text-[#aaaaaa]">
                          <FileText className="h-3 w-3 text-white/80" />
                          <span>PDF</span>
                        </span>
                        {docItem.pageCount && (
                          <span className="text-[11px] font-medium text-[#777777]">
                            {docItem.pageCount}
                          </span>
                        )}
                      </div>

                      <div className="my-auto py-2">
                        <div className="text-[10px] font-medium tracking-wider text-[#555555] uppercase">
                          {docItem.documentFormat || t.planningView.pdfDocument}
                        </div>
                        <div className="mt-1 line-clamp-2 text-base font-bold tracking-tight text-[#e4e4e7] group-hover:text-white transition-colors">
                          {docItem.title}
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-[#1e1e1e] pt-2.5 text-[10px] text-[#666666]">
                        <span>{docItem.archiveCode || 'PLAN-DOC'}</span>
                        <span className="text-[#888888] group-hover:text-white transition-colors">
                          {docItem.role || 'ARCHIVE DOSSIER'}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Top Badges */}
                  {docItem.thumbnailUrl && (
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded border border-white/20 bg-black/75 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
                        <FileText className="h-3 w-3" />
                        <span>PDF</span>
                      </span>
                      {docItem.pageCount && (
                        <span className="rounded bg-black/75 px-2 py-0.5 text-[10px] font-medium text-[#cccccc] backdrop-blur-sm">
                          {docItem.pageCount}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="absolute top-3 right-3">
                    {docItem.isSample ? (
                      <span className="rounded bg-black/70 px-2 py-0.5 text-[10px] font-medium text-[#888888] backdrop-blur-sm">
                        {t.planningView.sampleBadge}
                      </span>
                    ) : (
                      <span className="rounded border border-[#3b82f6]/40 bg-[#1e293b]/85 px-2 py-0.5 text-[10px] font-medium text-[#93c5fd] backdrop-blur-sm">
                        {t.planningView.originalBadge}
                      </span>
                    )}
                  </div>
                </div>

                {/* Metadata Card Body */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-medium text-[#666666]">
                      <span>{docItem.archiveCode || 'PLAN-D'}</span>
                      <span className="rounded bg-[#1c1c1c] px-2 py-0.5 text-[#999999]">
                        {getCategoryLabel(docItem.category, language)}
                      </span>
                    </div>

                    <h3 className="mt-2.5 text-base font-semibold text-[#f0f0f0] group-hover:text-white transition-colors">
                      {docItem.title}
                    </h3>

                    {docItem.description && (
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#888888]">
                        {docItem.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#1f1f1f] pt-3 text-[11px] text-[#555555]">
                    <span>{docItem.creationDate}</span>
                    <span className="flex items-center gap-1.5 text-[#cccccc] font-medium group-hover:text-white transition-colors">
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
          <div className="mt-20 flex flex-col items-center justify-center rounded-xs border border-dashed border-[#222222] py-24 text-center px-6">
            <FileText className="h-10 w-10 text-[#444444]" />
            <h3 className="mt-4 text-base font-semibold text-white">
              {t.planningView.emptyHeading}
            </h3>
            <p className="mt-2 text-xs text-[#777777] max-w-md leading-relaxed">
              {t.planningView.emptyDesc}
            </p>
            {isAdmin && onGoToUpload ? (
              <button
                onClick={onGoToUpload}
                className="mt-6 border border-[#333333] bg-[#181818] px-5 py-2.5 text-xs font-medium text-white hover:border-white"
              >
                {t.planningView.uploadNewBtn}
              </button>
            ) : selectedCategory !== 'ALL' ? (
              <button
                onClick={() => setSelectedCategory('ALL')}
                className="mt-6 border border-[#333333] px-5 py-2 text-xs font-medium text-[#aaaaaa] hover:text-white"
              >
                {t.planningView.viewAllBtn}
              </button>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
};
