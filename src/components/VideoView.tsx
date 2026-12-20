import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { VideoItem } from '../types';
import { useLanguage, getCategoryLabel } from '../lib/i18n';
import { Filter, Play, Film, Plus } from 'lucide-react';
import { ProjectInquirySection, ProjectInquiryPayload } from './ProjectInquirySection';
import { ProjectInquiry } from '../types';

interface VideoViewProps {
  videos: VideoItem[];
  onSelectVideo: (video: VideoItem) => void;
  onGoToUpload?: () => void;
  isAdmin?: boolean;
  contactEmail?: string;
  onSubmitInquiry?: (input: ProjectInquiryPayload) => Promise<ProjectInquiry>;
}

export const VideoView: React.FC<VideoViewProps> = ({
  videos,
  onSelectVideo,
  onGoToUpload,
  isAdmin = false,
  contactEmail,
  onSubmitInquiry,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const { language, t } = useLanguage();

  // Extract unique video categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    videos.forEach((v) => {
      if (v.category) set.add(v.category.trim());
    });
    return ['ALL', ...Array.from(set)];
  }, [videos]);

  const filteredVideos = useMemo(() => {
    if (selectedCategory === 'ALL') return videos;
    return videos.filter((v) => v.category.trim().toLowerCase() === selectedCategory.toLowerCase());
  }, [videos, selectedCategory]);

  return (
    <div className="min-h-screen bg-white text-[#111111] px-6 py-12 lg:px-12 lg:py-20">
      <div className="mx-auto max-w-7xl">
        {/* Page Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#E5E5E5] pb-8 md:flex-row md:items-end">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium tracking-wider text-[#666666]">
              <span>{t.videoView.tag}</span>
              <span>•</span>
              <span>{videos.length} {t.videoView.archivedReelsSuffix}</span>
            </div>
            <h1 className="mt-3 text-3xl font-extrabold font-heading tracking-tight text-[#111111] sm:text-5xl">
              {t.videoView.heading}
            </h1>
            <p className="mt-3 max-w-xl text-xs text-[#52525B] sm:text-sm">
              {t.videoView.subheading}
            </p>
          </div>

          {isAdmin && onGoToUpload && (
            <button
              onClick={onGoToUpload}
              className="inline-flex items-center gap-2 border border-[#111111] bg-[#111111] px-5 py-3 text-xs font-semibold tracking-wider text-white transition-all hover:bg-[#27272A]"
            >
              <Plus className="h-4 w-4" />
              <span>{t.videoView.uploadBtn}</span>
            </button>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-8 flex flex-wrap items-center gap-2 border-b border-[#E5E5E5] pb-6">
          <div className="mr-3 flex items-center gap-1.5 text-xs font-medium text-[#666666]">
            <Filter className="h-3.5 w-3.5" />
            <span>{t.videoView.genreLabel}:</span>
          </div>
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            const count =
              cat === 'ALL'
                ? videos.length
                : videos.filter((v) => v.category.toLowerCase() === cat.toLowerCase()).length;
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

        {/* Video Works Grid with Staggered Cascade Motion */}
        {filteredVideos.length > 0 ? (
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
            className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2"
          >
            {filteredVideos.map((video) => (
              <motion.div
                key={video.id}
                variants={{
                  hidden: { opacity: 0, y: 20 },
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
                onClick={() => onSelectVideo(video)}
                className="group relative cursor-pointer overflow-hidden rounded-xs border border-[#E5E5E5] bg-white transition-colors duration-300 hover:border-[#111111]"
              >
                {/* Video Thumbnail Stage */}
                <div className="relative aspect-video w-full overflow-hidden bg-[#111111]">
                  <img
                    src={video.thumbnailUrl}
                    alt={video.title}
                    loading="lazy"
                    className="h-full w-full object-cover opacity-90 transition-all duration-700 ease-out group-hover:scale-105 group-hover:opacity-100"
                  />

                  {/* Play Button Icon */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/40 bg-black/55 text-white backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:border-white group-hover:bg-white group-hover:text-[#111111]">
                      <Play className="h-5 w-5 fill-current translate-x-0.5" />
                    </div>
                  </div>

                  {/* Corner Badges */}
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    {video.resolution && (
                      <span className="rounded border border-white/25 bg-black/70 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
                        {video.resolution}
                      </span>
                    )}
                    {video.duration && (
                      <span className="rounded bg-black/70 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
                        {video.duration}
                      </span>
                    )}
                  </div>

                  <div className="absolute top-3 right-3">
                    {video.isSample ? (
                      <span className="rounded border border-[#E4E4E7] bg-white/90 px-2 py-0.5 text-[10px] font-medium text-[#52525B] backdrop-blur-sm">
                        {t.videoView.sampleBadge}
                      </span>
                    ) : (
                      <span className="rounded border border-black/10 bg-[#111111]/90 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
                        {t.videoView.originalBadge}
                      </span>
                    )}
                  </div>
                </div>

                {/* Video Info Section */}
                <div className="p-6 border-t border-[#F0F0F2]">
                  <div className="flex items-center justify-between text-[11px] font-medium text-[#71717A]">
                    <span>{video.archiveCode || 'CINE-V'}</span>
                    <span className="rounded bg-[#F4F4F5] px-2 py-0.5 text-[#52525B]">
                      {getCategoryLabel(video.category, language)}
                    </span>
                  </div>

                  <h3 className="mt-2.5 text-lg font-bold text-[#111111] transition-colors">
                    {video.title}
                  </h3>

                  {video.description && (
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#52525B]">
                      {video.description}
                    </p>
                  )}

                  <div className="mt-5 flex items-center justify-between border-t border-[#F0F0F2] pt-3 text-[11px] text-[#71717A]">
                    <span>{video.creationDate}</span>
                    <span className="text-[#52525B]">
                      {video.client || 'DIRECT CINEMA'}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          /* Empty State */
          <div className="mt-20 flex flex-col items-center justify-center rounded-xs border border-dashed border-[#D4D4D8] bg-[#FAFAFA] py-24 text-center">
            <Film className="h-10 w-10 text-[#A1A1AA]" />
            <h3 className="mt-4 text-base font-semibold text-[#111111]">{t.videoView.emptyHeading}</h3>
            <p className="mt-2 text-xs text-[#666666] max-w-sm">
              {t.videoView.emptyDesc}
            </p>
            {isAdmin && onGoToUpload ? (
              <button
                onClick={onGoToUpload}
                className="mt-6 border border-[#111111] bg-[#111111] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#27272A]"
              >
                {t.videoView.uploadNewBtn}
              </button>
            ) : (
              <button
                onClick={() => setSelectedCategory('ALL')}
                className="mt-6 border border-[#D4D4D8] bg-white px-5 py-2 text-xs font-medium text-[#111111] hover:border-[#111111]"
              >
                {t.videoView.viewAllBtn}
              </button>
            )}
          </div>
        )}

        {/* Video Project Inquiry Section */}
        {onSubmitInquiry && (
          <ProjectInquirySection
            defaultCategory="video"
            sourcePage="video"
            contactEmail={contactEmail}
            onSubmitInquiry={onSubmitInquiry}
          />
        )}
      </div>
    </div>
  );
};
