import React, { useState } from 'react';
import { motion } from 'motion/react';
import { PhotoItem, VideoItem, PlanningItem, PageTab } from '../types';
import { useLanguage, getCategoryLabel } from '../lib/i18n';
import { ArrowRight, Play, Eye, Volume2, VolumeX, FileText, BookOpen } from 'lucide-react';

interface HomeViewProps {
  photos: PhotoItem[];
  videos: VideoItem[];
  plannings: PlanningItem[];
  onSelectTab: (tab: PageTab) => void;
  onSelectPhoto: (photo: PhotoItem) => void;
  onSelectVideo: (video: VideoItem) => void;
  onSelectPlanning: (planning: PlanningItem) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  photos,
  videos,
  plannings,
  onSelectTab,
  onSelectPhoto,
  onSelectVideo,
  onSelectPlanning,
}) => {
  const [videoMuted, setVideoMuted] = useState(true);
  const { language, t } = useLanguage();

  // Pick primary featured video or photo
  const featuredVideo = videos.find((v) => v.isFeatured) || videos[0];
  const featuredPhoto = photos.find((p) => p.isFeatured) || photos[0];

  // Recent highlights: top 4 photos, top 2 videos, top 3 plannings
  const recentPhotos = photos.slice(0, 4);
  const recentVideos = videos.slice(0, 2);
  const recentPlannings = plannings.slice(0, 3);

  return (
    <div className="min-h-screen bg-[#101010] text-[#fafafa]">
      {/* Hero Section */}
      <section className="relative px-6 pt-12 pb-20 lg:px-12 lg:pt-20 lg:pb-32 border-b border-[#1c1c1c]">
        <div className="mx-auto max-w-7xl">
          {/* Manifesto / Title Header */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-2.5 text-xs font-medium text-[#888888] tracking-wider">
                <span className="inline-block h-2 w-2 rounded-full bg-white animate-pulse" />
                <span>{t.home.tag}</span>
              </div>
              <h1 className="mt-4 text-4xl font-extrabold font-display tracking-tight sm:text-6xl lg:text-7xl">
                {t.home.portfolioTitle}
              </h1>
              <p className="mt-6 max-w-2xl text-sm leading-relaxed text-[#a1a1aa] sm:text-base">
                {t.home.heroDesc}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:col-span-4 lg:justify-end">
              <button
                onClick={() => onSelectTab('PHOTO')}
                className="group flex items-center justify-center gap-2 border border-[#333333] bg-[#181818] px-5 py-3.5 text-xs font-semibold text-white transition-all hover:border-white hover:bg-white hover:text-black"
              >
                <span>{t.home.explorePhoto}</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </button>
              <button
                onClick={() => onSelectTab('VIDEO')}
                className="group flex items-center justify-center gap-2 border border-[#222222] bg-transparent px-5 py-3.5 text-xs font-semibold text-[#aaaaaa] transition-all hover:border-[#666666] hover:text-white"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>{t.home.watchCinema}</span>
              </button>
              <button
                onClick={() => onSelectTab('PLANNING')}
                className="group flex items-center justify-center gap-2 border border-[#222222] bg-transparent px-5 py-3.5 text-xs font-semibold text-[#aaaaaa] transition-all hover:border-[#666666] hover:text-white"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>{t.home.explorePlanning}</span>
              </button>
            </div>
          </div>

          {/* Featured Visual Hero Stage */}
          <div className="mt-12 lg:mt-16">
            <div className="relative aspect-[16/9] lg:aspect-[21/9] w-full overflow-hidden rounded-xs border border-[#222222] bg-[#0c0c0c] group">
              {featuredVideo ? (
                <>
                  <video
                    src={featuredVideo.videoUrl}
                    poster={featuredVideo.thumbnailUrl}
                    autoPlay
                    loop
                    muted={videoMuted}
                    playsInline
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.01]"
                  />
                  {/* Subtle Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101010] via-transparent to-transparent opacity-80" />

                  {/* Stage Overlays */}
                  <div className="absolute bottom-6 left-6 right-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end lg:bottom-10 lg:left-10 lg:right-10">
                    <div>
                      <div className="flex items-center gap-2 text-[11px] font-medium text-[#888888]">
                        <span>{t.home.featuredVisual}</span>
                        <span>•</span>
                        <span>{featuredVideo.archiveCode || 'CINE'}</span>
                        <span>•</span>
                        <span>{getCategoryLabel(featuredVideo.category, language)}</span>
                      </div>
                      <h2 className="mt-1 text-2xl font-bold tracking-tight text-white lg:text-3xl">
                        {featuredVideo.title}
                      </h2>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setVideoMuted(!videoMuted)}
                        className="rounded-full border border-white/20 bg-black/60 p-3 text-white backdrop-blur-md transition-all hover:bg-black/90 hover:border-white/50"
                        title={videoMuted ? t.home.unmute : t.home.mute}
                      >
                        {videoMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                      </button>
                      <button
                        onClick={() => onSelectVideo(featuredVideo)}
                        className="flex items-center gap-2 rounded-xs border border-white bg-white px-5 py-3 text-xs font-semibold text-black transition-all hover:bg-[#e4e4e7]"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>{t.home.fullTheater}</span>
                      </button>
                    </div>
                  </div>
                </>
              ) : featuredPhoto ? (
                <div
                  onClick={() => onSelectPhoto(featuredPhoto)}
                  className="relative h-full w-full cursor-pointer flex items-center justify-center overflow-hidden bg-[#0c0c0c]"
                >
                  {/* Atmospheric ambient backdrop */}
                  <div
                    className="absolute inset-0 bg-cover bg-center blur-2xl opacity-30 scale-125 pointer-events-none"
                    style={{ backgroundImage: `url(${featuredPhoto.imageUrl})` }}
                  />
                  <img
                    src={featuredPhoto.imageUrl}
                    alt={featuredPhoto.title}
                    className="relative z-10 max-h-full max-w-full w-auto h-auto object-contain transition-transform duration-700 group-hover:scale-[1.02] shadow-2xl"
                  />
                  <div className="absolute inset-0 z-15 bg-gradient-to-t from-[#101010] via-transparent to-transparent opacity-75" />
                  <div className="absolute bottom-6 left-6 right-6 z-20 sm:bottom-8 sm:left-8 sm:right-8">
                    <div className="text-xs font-medium text-[#888888]">
                      {t.home.featuredPhoto}
                    </div>
                    <div className="mt-1 text-2xl font-bold text-white">
                      {featuredPhoto.title}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          {/* Quick Technical Matrix Bar - Clean Unified Typography */}
          <div className="mt-8 grid grid-cols-2 gap-4 border border-[#1f1f1f] bg-[#141414] p-6 text-xs text-[#888888] sm:grid-cols-3 lg:grid-cols-5">
            <div>
              <span className="text-[#666666] block text-[11px] font-medium uppercase tracking-wider">{t.home.totalArchive}</span>
              <div className="mt-1.5 flex items-baseline gap-1 text-white font-bold text-base tracking-tight">
                {(photos.length + videos.length + plannings.length).toString().padStart(2, '0')}
                <span className="text-xs font-normal text-[#999999]">{t.home.works}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectTab('PHOTO')}
              className="text-left group focus:outline-none"
            >
              <span className="text-[#666666] group-hover:text-[#aaaaaa] transition-colors block text-[11px] font-medium uppercase tracking-wider">{t.home.stillPhotography}</span>
              <div className="mt-1.5 flex items-baseline gap-1 text-white font-bold text-base tracking-tight">
                {photos.length.toString().padStart(2, '0')}
                <span className="text-xs font-normal text-[#999999]">{t.home.frames}</span>
              </div>
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('VIDEO')}
              className="text-left group focus:outline-none"
            >
              <span className="text-[#666666] group-hover:text-[#aaaaaa] transition-colors block text-[11px] font-medium uppercase tracking-wider">{t.home.cinematography}</span>
              <div className="mt-1.5 flex items-baseline gap-1 text-white font-bold text-base tracking-tight">
                {videos.length.toString().padStart(2, '0')}
                <span className="text-xs font-normal text-[#999999]">{t.home.films}</span>
              </div>
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('PLANNING')}
              className="text-left group focus:outline-none"
            >
              <span className="text-[#666666] group-hover:text-[#aaaaaa] transition-colors block text-[11px] font-medium uppercase tracking-wider">{t.home.planningWorks}</span>
              <div className="mt-1.5 flex items-baseline gap-1 text-white font-bold text-base tracking-tight">
                {plannings.length.toString().padStart(2, '0')}
                <span className="text-xs font-normal text-[#999999]">{t.home.docs}</span>
              </div>
            </button>
            <div className="col-span-2 sm:col-span-1">
              <span className="text-[#666666] block text-[11px] font-medium uppercase tracking-wider">{t.home.monochrome}</span>
              <div className="mt-1.5 text-white font-bold text-base tracking-tight">
                4K UHD / RAW
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Photos Showcase */}
      <section className="px-6 py-20 lg:px-12 border-b border-[#1c1c1c]">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-end justify-between">
            <div>
              <div className="text-xs font-medium text-[#777777] tracking-wider">
                {t.home.recentPhotosTitle}
              </div>
              <h2 className="mt-2 text-2xl font-bold font-heading tracking-tight text-white lg:text-3xl">
                {t.home.recentPhotosHeading}
              </h2>
            </div>
            <button
              onClick={() => onSelectTab('PHOTO')}
              className="hidden sm:flex items-center gap-2 text-xs font-medium text-[#888888] hover:text-white transition-colors"
            >
              <span>{t.home.viewAllPhotos} ({photos.length})</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Photo Grid with Staggered Cascade */}
          <motion.div
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: { staggerChildren: 0.08, delayChildren: 0.1 },
              },
            }}
            initial="hidden"
            animate="visible"
            className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {recentPhotos.map((photo) => (
              <motion.div
                key={photo.id}
                variants={{
                  hidden: { opacity: 0, y: 16 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.45, ease: [0.215, 0.61, 0.355, 1] },
                  },
                }}
                whileHover={{ y: -5, transition: { duration: 0.2 } }}
                onClick={() => onSelectPhoto(photo)}
                className="group relative cursor-pointer overflow-hidden rounded-xs border border-[#202020] bg-[#141414] transition-colors hover:border-[#444444]"
              >
                <div className="relative aspect-[4/3] sm:aspect-[4/5] w-full overflow-hidden bg-[#0c0c0c] flex items-center justify-center p-1.5">
                  <div
                    className="absolute inset-0 bg-cover bg-center blur-xl opacity-20 scale-125 pointer-events-none"
                    style={{ backgroundImage: `url(${photo.thumbnailUrl || photo.imageUrl})` }}
                  />
                  <img
                    src={photo.thumbnailUrl || photo.imageUrl}
                    alt={photo.title}
                    loading="lazy"
                    className="relative z-10 max-h-full max-w-full w-auto h-auto object-contain transition-transform duration-500 group-hover:scale-105 shadow-xl"
                  />
                  <div className="absolute inset-0 z-10 bg-gradient-to-t from-[#101010]/80 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between text-[11px] font-medium text-[#666666]">
                    <span>{photo.archiveCode || 'ARCH-P'}</span>
                    <span>{getCategoryLabel(photo.category, language)}</span>
                  </div>
                  <h3 className="mt-1.5 truncate text-sm font-semibold text-[#f0f0f0] group-hover:text-white">
                    {photo.title}
                  </h3>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-[#555555]">
                    <span>{photo.creationDate}</span>
                    <span className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity text-[#999999]">
                      <Eye className="h-3 w-3" />
                      {t.home.view}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          <div className="mt-8 text-center sm:hidden">
            <button
              onClick={() => onSelectTab('PHOTO')}
              className="inline-flex items-center gap-2 border border-[#333333] px-6 py-3 text-xs font-medium text-[#cccccc]"
            >
              <span>{t.home.viewAllPhotos}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Recent Videos Showcase */}
      <section className="px-6 py-20 lg:px-12 border-b border-[#1c1c1c]">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-end justify-between">
            <div>
              <div className="text-xs font-medium text-[#777777] tracking-wider">
                {t.home.recentVideosTitle}
              </div>
              <h2 className="mt-2 text-2xl font-bold font-heading tracking-tight text-white lg:text-3xl">
                {t.home.recentVideosHeading}
              </h2>
            </div>
            <button
              onClick={() => onSelectTab('VIDEO')}
              className="hidden sm:flex items-center gap-2 text-xs font-medium text-[#888888] hover:text-white transition-colors"
            >
              <span>{t.home.viewAllVideos} ({videos.length})</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <motion.div
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: { staggerChildren: 0.1, delayChildren: 0.1 },
              },
            }}
            initial="hidden"
            animate="visible"
            className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2"
          >
            {recentVideos.map((video) => (
              <motion.div
                key={video.id}
                variants={{
                  hidden: { opacity: 0, y: 18 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.45, ease: [0.215, 0.61, 0.355, 1] },
                  },
                }}
                whileHover={{ y: -5, transition: { duration: 0.2 } }}
                onClick={() => onSelectVideo(video)}
                className="group relative cursor-pointer overflow-hidden rounded-xs border border-[#202020] bg-[#141414] transition-colors hover:border-[#444444]"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-black">
                  <img
                    src={video.thumbnailUrl}
                    alt={video.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 opacity-80 group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-black/60 text-white backdrop-blur-sm transition-transform duration-300 group-hover:scale-110 group-hover:bg-white group-hover:text-black">
                      <Play className="h-4 w-4 fill-current translate-x-0.5" />
                    </div>
                  </div>
                  {video.duration && (
                    <div className="absolute bottom-3 right-3 rounded bg-black/80 px-2 py-0.5 text-[11px] font-medium text-white">
                      {video.duration}
                    </div>
                  )}
                  {video.resolution && (
                    <div className="absolute top-3 left-3 rounded border border-white/20 bg-black/60 px-2 py-0.5 text-[10px] font-medium text-[#cccccc]">
                      {video.resolution}
                    </div>
                  )}
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between text-[11px] font-medium text-[#666666]">
                    <span>{video.archiveCode || 'CINE-V'}</span>
                    <span>{getCategoryLabel(video.category, language)}</span>
                  </div>
                  <h3 className="mt-2 text-lg font-bold text-white group-hover:text-white">
                    {video.title}
                  </h3>
                  {video.description && (
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#888888]">
                      {video.description}
                    </p>
                  )}
                  <div className="mt-4 flex items-center justify-between border-t border-[#1f1f1f] pt-3 text-[11px] text-[#555555]">
                    <span>{video.creationDate}</span>
                    <span>{video.client || t.home.independentArchive}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Recent Planning & Notes Showcase */}
      <section className="px-6 py-20 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-end justify-between">
            <div>
              <div className="text-xs font-medium text-[#777777] tracking-wider">
                {t.home.recentPlanningTitle}
              </div>
              <h2 className="mt-2 text-2xl font-bold font-heading tracking-tight text-white lg:text-3xl">
                {t.home.recentPlanningHeading}
              </h2>
            </div>
            <button
              onClick={() => onSelectTab('PLANNING')}
              className="hidden sm:flex items-center gap-2 text-xs font-medium text-[#888888] hover:text-white transition-colors"
            >
              <span>{t.home.viewAllPlanning} ({plannings.length})</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {recentPlannings.length > 0 ? (
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {recentPlannings.map((docItem) => (
                <div
                  key={docItem.id}
                  onClick={() => onSelectPlanning(docItem)}
                  className="group flex flex-col justify-between cursor-pointer rounded-xs border border-[#202020] bg-[#141414] p-6 transition-all hover:-translate-y-1 hover:border-[#444444]"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-medium text-[#666666]">
                      <span className="inline-flex items-center gap-1.5 text-[#aaaaaa]">
                        <FileText className="h-3.5 w-3.5" />
                        <span>{docItem.archiveCode || 'PLAN-D'}</span>
                      </span>
                      <span className="rounded bg-[#1c1c1c] px-2 py-0.5 text-[#999999]">
                        {getCategoryLabel(docItem.category, language)}
                      </span>
                    </div>

                    <h3 className="mt-4 text-base font-bold text-[#f0f0f0] group-hover:text-white transition-colors">
                      {docItem.title}
                    </h3>

                    {docItem.description && (
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#888888]">
                        {docItem.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#1f1f1f] pt-3 text-[11px] text-[#555555]">
                    <span>{docItem.creationDate}{docItem.pageCount ? ` • ${docItem.pageCount}` : ''}</span>
                    <span className="flex items-center gap-1.5 text-[#cccccc] font-medium group-hover:text-white">
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>{t.home.readPdf}</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div
              onClick={() => onSelectTab('PLANNING')}
              className="mt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 cursor-pointer rounded-xs border border-dashed border-[#242424] bg-[#131313] p-6 transition-colors hover:border-[#444444]"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xs border border-[#2a2a2a] bg-[#181818] text-[#888888]">
                  <FileText className="h-5 w-5" />
                </div>
                <p className="text-xs leading-relaxed text-[#888888]">
                  {t.home.emptyPlanningHome}
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-white">
                <span>{t.home.viewAllPlanning}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          )}

          <div className="mt-8 text-center sm:hidden">
            <button
              onClick={() => onSelectTab('PLANNING')}
              className="inline-flex items-center gap-2 border border-[#333333] px-6 py-3 text-xs font-medium text-[#cccccc]"
            >
              <span>{t.home.viewAllPlanning}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
