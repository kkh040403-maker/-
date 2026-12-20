import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { PhotoItem } from '../types';
import { useLanguage, getCategoryLabel } from '../lib/i18n';
import { Filter, Eye, Camera, Plus, Minimize2, Maximize2 } from 'lucide-react';
import { ProjectInquirySection, ProjectInquiryPayload } from './ProjectInquirySection';
import { ProjectInquiry } from '../types';

interface PhotoViewProps {
  photos: PhotoItem[];
  onSelectPhoto: (photo: PhotoItem) => void;
  onGoToUpload?: () => void;
  isAdmin?: boolean;
  contactEmail?: string;
  onSubmitInquiry?: (input: ProjectInquiryPayload) => Promise<ProjectInquiry>;
}

export const PhotoView: React.FC<PhotoViewProps> = ({
  photos,
  onSelectPhoto,
  onGoToUpload,
  isAdmin = false,
  contactEmail,
  onSubmitInquiry,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'fit' | 'fill'>('fit');
  const { language, t } = useLanguage();

  // Extract unique categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    photos.forEach((p) => {
      if (p.category) set.add(p.category.trim());
    });
    return ['ALL', ...Array.from(set)];
  }, [photos]);

  // Filtered photos
  const filteredPhotos = useMemo(() => {
    if (selectedCategory === 'ALL') return photos;
    return photos.filter((p) => p.category.trim().toLowerCase() === selectedCategory.toLowerCase());
  }, [photos, selectedCategory]);

  return (
    <div className="min-h-screen bg-white text-[#111111] px-6 py-12 lg:px-12 lg:py-20">
      <div className="mx-auto max-w-7xl">
        {/* Page Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#E5E5E5] pb-8 md:flex-row md:items-end">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium tracking-wider text-[#666666]">
              <span>{t.photoView.tag}</span>
              <span>•</span>
              <span>{photos.length} {t.photoView.archivedFramesSuffix}</span>
            </div>
            <h1 className="mt-3 text-3xl font-extrabold font-heading tracking-tight text-[#111111] sm:text-5xl">
              {t.photoView.heading}
            </h1>
            <p className="mt-3 max-w-xl text-xs text-[#52525B] sm:text-sm">
              {t.photoView.subheading}
            </p>
          </div>

          {isAdmin && onGoToUpload && (
            <button
              onClick={onGoToUpload}
              className="inline-flex items-center gap-2 border border-[#111111] bg-[#111111] px-5 py-3 text-xs font-semibold tracking-wider text-white transition-all hover:bg-[#27272A]"
            >
              <Plus className="h-4 w-4" />
              <span>{t.photoView.uploadBtn}</span>
            </button>
          )}
        </div>

        {/* Filter and View Mode Controls Bar */}
        <div className="mt-8 flex flex-col gap-4 border-b border-[#E5E5E5] pb-6 sm:flex-row sm:items-center sm:justify-between">
          {/* Category Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="mr-2 flex items-center gap-1.5 text-xs font-medium text-[#666666]">
              <Filter className="h-3.5 w-3.5" />
              <span>{t.photoView.filterLabel}:</span>
            </div>
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              const count =
                cat === 'ALL'
                  ? photos.length
                  : photos.filter((p) => p.category.toLowerCase() === cat.toLowerCase()).length;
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
                  <span className={`ml-1.5 text-[10px] ${isSelected ? 'text-white/75' : 'text-[#71717A]'}`}>
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>

          {/* View Mode Toggle: Fit (Original Framing) vs Fill (Uniform Grid) */}
          <div className="flex items-center gap-1 self-start rounded-xs border border-[#E4E4E7] bg-[#F4F4F5] p-1 text-xs sm:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('fit')}
              className={`flex items-center gap-1.5 rounded-xs px-3 py-1.5 font-medium transition-colors ${
                viewMode === 'fit'
                  ? 'bg-[#111111] text-white font-semibold shadow-xs'
                  : 'text-[#52525B] hover:text-[#111111]'
              }`}
              title={t.photoView.fitMode}
            >
              <Minimize2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.photoView.fitMode}</span>
              <span className="sm:hidden">FIT (원본)</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('fill')}
              className={`flex items-center gap-1.5 rounded-xs px-3 py-1.5 font-medium transition-colors ${
                viewMode === 'fill'
                  ? 'bg-[#111111] text-white font-semibold shadow-xs'
                  : 'text-[#52525B] hover:text-[#111111]'
              }`}
              title={t.photoView.fillMode}
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.photoView.fillMode}</span>
              <span className="sm:hidden">FILL (채우기)</span>
            </button>
          </div>
        </div>

        {/* Photos Grid with Staggered Cascade Motion */}
        {filteredPhotos.length > 0 ? (
          <motion.div
            key={`${selectedCategory}-${viewMode}`}
            initial="hidden"
            animate="show"
            variants={{
              hidden: { opacity: 0 },
              show: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.05,
                },
              },
            }}
            className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filteredPhotos.map((photo) => (
              <motion.div
                key={photo.id}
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
                onClick={() => onSelectPhoto(photo)}
                className="group relative cursor-pointer overflow-hidden rounded-xs border border-[#E5E5E5] bg-white transition-colors duration-300 hover:border-[#111111]"
              >
                {/* Photo Image Stage: Fit (no cropping) vs Fill (cover) */}
                {viewMode === 'fit' ? (
                  <div className="relative aspect-[4/3] sm:aspect-[4/5] w-full overflow-hidden bg-[#F5F5F7] flex items-center justify-center p-2">
                    {/* Atmospheric ambient backdrop glow */}
                    <div
                      className="absolute inset-0 bg-cover bg-center blur-2xl opacity-15 scale-125 pointer-events-none"
                      style={{ backgroundImage: `url(${photo.thumbnailUrl || photo.imageUrl})` }}
                    />
                    <img
                      src={photo.thumbnailUrl || photo.imageUrl}
                      alt={photo.title}
                      loading="lazy"
                      className="relative z-10 max-h-full max-w-full w-auto h-auto object-contain transition-transform duration-500 ease-out group-hover:scale-[1.02] shadow-md"
                    />

                    {/* Corner Badge */}
                    <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
                      {photo.isSample ? (
                        <span className="rounded border border-[#E4E4E7] bg-white/90 px-2 py-0.5 text-[10px] font-medium text-[#52525B] backdrop-blur-sm">
                          {t.photoView.sampleBadge}
                        </span>
                      ) : (
                        <span className="rounded border border-black/10 bg-[#111111]/90 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
                          {t.photoView.originalBadge}
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="relative aspect-[4/3] sm:aspect-[4/5] w-full overflow-hidden bg-[#F5F5F7]">
                    <img
                      src={photo.thumbnailUrl || photo.imageUrl}
                      alt={photo.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />

                    {/* Corner Badge */}
                    <div className="absolute top-3 right-3 flex items-center gap-1.5">
                      {photo.isSample ? (
                        <span className="rounded border border-[#E4E4E7] bg-white/90 px-2 py-0.5 text-[10px] font-medium text-[#52525B] backdrop-blur-sm">
                          {t.photoView.sampleBadge}
                        </span>
                      ) : (
                        <span className="rounded border border-black/10 bg-[#111111]/90 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
                          {t.photoView.originalBadge}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Metadata Card Footer */}
                <div className="p-5 border-t border-[#F0F0F2]">
                  <div className="flex items-center justify-between text-[11px] font-medium text-[#71717A]">
                    <span>{photo.archiveCode || 'ARCH-P'}</span>
                    <span className="rounded bg-[#F4F4F5] px-2 py-0.5 text-[#52525B]">
                      {getCategoryLabel(photo.category, language)}
                    </span>
                  </div>

                  <h3 className="mt-2.5 text-base font-semibold text-[#111111] transition-colors">
                    {photo.title}
                  </h3>

                  {photo.description && (
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#52525B]">
                      {photo.description}
                    </p>
                  )}

                  <div className="mt-4 flex items-center justify-between border-t border-[#F0F0F2] pt-3 text-[11px] text-[#71717A]">
                    <span>{photo.creationDate}</span>
                    <span className="flex items-center gap-1 text-[#111111] font-medium opacity-80 group-hover:opacity-100">
                      <Eye className="h-3 w-3" />
                      <span>{t.photoView.detail}</span>
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          /* Empty State */
          <div className="mt-20 flex flex-col items-center justify-center rounded-xs border border-dashed border-[#D4D4D8] bg-[#FAFAFA] py-24 text-center">
            <Camera className="h-10 w-10 text-[#A1A1AA]" />
            <h3 className="mt-4 text-base font-semibold text-[#111111]">{t.photoView.emptyHeading}</h3>
            <p className="mt-2 text-xs text-[#666666] max-w-sm">
              {t.photoView.emptyDesc}
            </p>
            {isAdmin && onGoToUpload ? (
              <button
                onClick={onGoToUpload}
                className="mt-6 border border-[#111111] bg-[#111111] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#27272A]"
              >
                {t.photoView.uploadNewBtn}
              </button>
            ) : (
              <button
                onClick={() => setSelectedCategory('ALL')}
                className="mt-6 border border-[#D4D4D8] bg-white px-5 py-2 text-xs font-medium text-[#111111] hover:border-[#111111]"
              >
                {t.photoView.viewAllBtn}
              </button>
            )}
          </div>
        )}

        {/* Photo Project Inquiry Section */}
        {onSubmitInquiry && (
          <ProjectInquirySection
            defaultCategory="photo"
            sourcePage="photo"
            contactEmail={contactEmail}
            onSubmitInquiry={onSubmitInquiry}
          />
        )}
      </div>
    </div>
  );
};
