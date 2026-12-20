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

  // Detect YouTube / Vimeo embed vs direct video stream for main hero stage
  const getHeroVideoSource = (url: string) => {
    const trimmed = url.trim();
    const ytMatch = trimmed.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    if (ytMatch) {
      return {
        type: 'youtube' as const,
        embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&mute=${videoMuted ? 1 : 0}&loop=1&playlist=${ytMatch[1]}&controls=0&rel=0`,
      };
    }
    const vimeoMatch = trimmed.match(/vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/([^\/]*)\/videos\/|album\/(\d+)\/video\/|)(\d+)(?:$|\/|\?)/);
    if (vimeoMatch) {
      return {
        type: 'vimeo' as const,
        embedUrl: `https://player.vimeo.com/video/${vimeoMatch[3]}?autoplay=1&muted=${videoMuted ? 1 : 0}&loop=1&background=1`,
      };
    }
    return { type: 'direct' as const, url: trimmed };
  };

  const heroVideoSource = featuredVideo ? getHeroVideoSource(featuredVideo.videoUrl) : null;

  return (
    <div className="min-h-screen bg-white text-[#111111]">
      {/* Hero Section: Main Video First */}
      <section className="relative px-6 pt-6 pb-16 lg:px-12 lg:pt-8 lg:pb-24 border-b border-[#E5E5E5]">
        <div className="mx-auto max-w-7xl">
          {/* Featured Main Video Stage First */}
          <div>
            <div className="relative aspect-[16/9] lg:aspect-[21/9] w-full overflow-hidden rounded-xs border border-[#E5E5E5] bg-[#111111] group">
              {featuredVideo ? (
                <>
                  {heroVideoSource?.type === 'direct' ? (
                    <video
                      src={heroVideoSource.url}
                      poster={featuredVideo.thumbnailUrl}
                      autoPlay
                      loop
                      muted={videoMuted}
                      playsInline
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.01]"
                    />
                  ) : heroVideoSource ? (
                    <iframe
                      src={heroVideoSource.embedUrl}
                      title={featuredVideo.title}
                      allow="autoplay; fullscreen; picture-in-picture"
                      className="h-full w-full border-0 pointer-events-none scale-[1.02]"
                    />
                  ) : null}

                  {/* Scrim Overlay for Video Text Legibility */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                  {/* Stage Overlays */}
                  <div className="absolute bottom-5 left-5 right-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end lg:bottom-10 lg:left-10 lg:right-10">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-white/85">
                        <span>{t.home.featuredVisual}</span>
                        <span aria-hidden="true">·</span>
                        <span>{featuredVideo.archiveCode || 'CINE'}</span>
                        <span aria-hidden="true">·</span>
                        <span>{getCategoryLabel(featuredVideo.category, language)}</span>
                      </div>
                      <h2 className="mt-1 text-2xl font-bold tracking-tight text-white lg:text-4xl">
                        {featuredVideo.title}
                      </h2>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        onClick={() => setVideoMuted(!videoMuted)}
                        className="rounded-full border border-white/25 bg-black/60 p-3 text-white backdrop-blur-md transition-all hover:bg-black/85 hover:border-white/60"
                        title={videoMuted ? t.home.unmute : t.home.mute}
                        aria-label={videoMuted ? t.home.unmute : t.home.mute}
                      >
                        {videoMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                      </button>
                      <button
                        onClick={() => onSelectVideo(featuredVideo)}
                        className="flex items-center gap-2 rounded-xs border border-white bg-white px-5 py-3 text-xs font-semibold text-[#111111] transition-all hover:bg-[#F4F4F5] whitespace-nowrap shrink-0"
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
                  className="relative h-full w-full cursor-pointer flex items-center justify-center overflow-hidden bg-[#F5F5F7]"
                >
                  {/* Atmospheric ambient backdrop */}
                  <div
                    className="absolute inset-0 bg-cover bg-center blur-2xl opacity-15 scale-125 pointer-events-none"
                    style={{ backgroundImage: `url(${featuredPhoto.imageUrl})` }}
                  />
                  <img
                    src={featuredPhoto.imageUrl}
                    alt={featuredPhoto.title}
                    referrerPolicy="no-referrer"
                    className="relative z-10 max-h-full max-w-full w-auto h-auto object-contain transition-transform duration-700 group-hover:scale-[1.02] shadow-xl"
                  />
                  <div className="absolute inset-0 z-15 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6 z-20 sm:bottom-8 sm:left-8 sm:right-8">
                    <div className="text-xs font-medium text-white/80">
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

          {/* Manifesto / Title Header below Main Video */}
          <div className="mt-10 lg:mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <div className="text-xs font-medium text-[#666666] tracking-wider">
                {t.home.tag}
              </div>
              <h1 className="mt-3 text-3xl font-extrabold font-display tracking-tight text-[#111111] sm:text-5xl lg:text-6xl text-balance">
                {t.home.portfolioTitle}
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#52525B] sm:text-base">
                {t.home.heroDesc}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:col-span-4 lg:justify-end">
              <button
                onClick={() => onSelectTab('VIDEO')}
                className="group flex items-center justify-center gap-2 border border-[#111111] bg-[#111111] px-5 py-3.5 text-xs font-semibold text-white transition-all hover:bg-[#27272A] whitespace-nowrap shrink-0"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>{t.home.watchCinema}</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </button>
              <button
                onClick={() => onSelectTab('PLANNING')}
                className="group flex items-center justify-center gap-2 border border-[#D4D4D8] bg-white px-5 py-3.5 text-xs font-semibold text-[#111111] transition-all hover:border-[#111111] hover:bg-[#FAFAFA] whitespace-nowrap shrink-0"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>{t.home.explorePlanning}</span>
              </button>
              <button
                onClick={() => onSelectTab('PHOTO')}
                className="group flex items-center justify-center gap-2 border border-[#D4D4D8] bg-white px-5 py-3.5 text-xs font-semibold text-[#111111] transition-all hover:border-[#111111] hover:bg-[#FAFAFA] whitespace-nowrap shrink-0"
              >
                <span>{t.home.explorePhoto}</span>
              </button>
            </div>
          </div>

          {/* Quick Technical Matrix Bar */}
          <div className="mt-8 grid grid-cols-2 gap-4 border border-[#E5E5E5] bg-[#FAFAFA] p-6 text-xs text-[#52525B] sm:grid-cols-3 lg:grid-cols-5">
            <div>
              <span className="text-[#666666] block text-[11px] font-medium tracking-wider">{t.home.totalArchive}</span>
              <div className="mt-1.5 flex items-baseline gap-1 text-[#111111] font-bold text-base tracking-tight tabular-nums">
                {(photos.length + videos.length + plannings.length).toString().padStart(2, '0')}
                <span className="text-xs font-normal text-[#666666]">{t.home.works}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectTab('VIDEO')}
              className="text-left group focus:outline-none"
            >
              <span className="text-[#666666] group-hover:text-[#111111] transition-colors block text-[11px] font-medium tracking-wider">{t.home.cinematography}</span>
              <div className="mt-1.5 flex items-baseline gap-1 text-[#111111] font-bold text-base tracking-tight tabular-nums">
                {videos.length.toString().padStart(2, '0')}
                <span className="text-xs font-normal text-[#666666]">{t.home.films}</span>
              </div>
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('PLANNING')}
              className="text-left group focus:outline-none"
            >
              <span className="text-[#666666] group-hover:text-[#111111] transition-colors block text-[11px] font-medium tracking-wider">{t.home.planningWorks}</span>
              <div className="mt-1.5 flex items-baseline gap-1 text-[#111111] font-bold text-base tracking-tight tabular-nums">
                {plannings.length.toString().padStart(2, '0')}
                <span className="text-xs font-normal text-[#666666]">{t.home.docs}</span>
              </div>
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('PHOTO')}
              className="text-left group focus:outline-none"
            >
              <span className="text-[#666666] group-hover:text-[#111111] transition-colors block text-[11px] font-medium tracking-wider">{t.home.stillPhotography}</span>
              <div className="mt-1.5 flex items-baseline gap-1 text-[#111111] font-bold text-base tracking-tight tabular-nums">
                {photos.length.toString().padStart(2, '0')}
                <span className="text-xs font-normal text-[#666666]">{t.home.frames}</span>
              </div>
            </button>
            <div className="col-span-2 sm:col-span-1">
              <span className="text-[#666666] block text-[11px] font-medium tracking-wider">{t.home.monochrome}</span>
              <div className="mt-1.5 text-[#111111] font-bold text-base tracking-tight">
                4K UHD / RAW
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Videos Showcase */}
      <section className="px-6 py-20 lg:px-12 border-b border-[#E5E5E5]">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-end justify-between">
            <div>
              <div className="text-xs font-medium text-[#666666] tracking-wider">
                {t.home.recentVideosTitle}
              </div>
              <h2 className="mt-2 text-2xl font-bold font-heading tracking-tight text-[#111111] lg:text-3xl">
                {t.home.recentVideosHeading}
              </h2>
            </div>
            <button
              onClick={() => onSelectTab('VIDEO')}
              className="hidden sm:flex items-center gap-2 text-xs font-medium text-[#52525B] hover:text-[#111111] transition-colors"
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
                className="group relative cursor-pointer overflow-hidden rounded-xs border border-[#E5E5E5] bg-white transition-colors hover:border-[#111111]"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-[#111111]">
                  <img
                    src={video.thumbnailUrl}
                    alt={video.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 opacity-90 group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/40 bg-black/55 text-white backdrop-blur-sm transition-transform duration-300 group-hover:scale-110 group-hover:bg-white group-hover:text-[#111111]">
                      <Play className="h-4 w-4 fill-current translate-x-0.5" />
                    </div>
                  </div>
                  {video.duration && (
                    <div className="absolute bottom-3 right-3 rounded bg-black/80 px-2 py-0.5 text-[11px] font-medium text-white">
                      {video.duration}
                    </div>
                  )}
                  {video.resolution && (
                    <div className="absolute top-3 left-3 rounded border border-white/25 bg-black/65 px-2 py-0.5 text-[10px] font-medium text-white">
                      {video.resolution}
                    </div>
                  )}
                </div>

                <div className="p-5 border-t border-[#F0F0F2]">
                  <div className="flex items-center justify-between text-[11px] font-medium text-[#71717A]">
                    <span>{video.archiveCode || 'CINE-V'}</span>
                    <span>{getCategoryLabel(video.category, language)}</span>
                  </div>
                  <h3 className="mt-2 text-lg font-bold text-[#111111]">
                    {video.title}
                  </h3>
                  {video.description && (
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#52525B]">
                      {video.description}
                    </p>
                  )}
                  <div className="mt-4 flex items-center justify-between border-t border-[#F0F0F2] pt-3 text-[11px] text-[#71717A]">
                    <span>{video.creationDate}</span>
                    <span>{video.client || t.home.independentArchive}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          <div className="mt-8 text-center sm:hidden">
            <button
              onClick={() => onSelectTab('VIDEO')}
              className="inline-flex items-center gap-2 border border-[#D4D4D8] bg-white px-6 py-3 text-xs font-medium text-[#111111]"
            >
              <span>{t.home.viewAllVideos}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Recent Planning & Notes Showcase */}
      <section className="px-6 py-20 lg:px-12 border-b border-[#E5E5E5]">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-end justify-between">
            <div>
              <div className="text-xs font-medium text-[#666666] tracking-wider">
                {t.home.recentPlanningTitle}
              </div>
              <h2 className="mt-2 text-2xl font-bold font-heading tracking-tight text-[#111111] lg:text-3xl">
                {t.home.recentPlanningHeading}
              </h2>
            </div>
            <button
              onClick={() => onSelectTab('PLANNING')}
              className="hidden sm:flex items-center gap-2 text-xs font-medium text-[#52525B] hover:text-[#111111] transition-colors"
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
                  className="group flex flex-col justify-between cursor-pointer rounded-xs border border-[#E5E5E5] bg-white p-6 transition-all hover:-translate-y-1 hover:border-[#111111]"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-medium text-[#71717A]">
                      <span className="inline-flex items-center gap-1.5 text-[#111111]">
                        <FileText className="h-3.5 w-3.5" />
                        <span>{docItem.archiveCode || 'PLAN-D'}</span>
                      </span>
                      <span className="rounded bg-[#F4F4F5] px-2 py-0.5 text-[#52525B]">
                        {getCategoryLabel(docItem.category, language)}
                      </span>
                    </div>

                    <h3 className="mt-4 text-base font-bold text-[#111111] transition-colors">
                      {docItem.title}
                    </h3>

                    {docItem.description && (
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#52525B]">
                        {docItem.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#F0F0F2] pt-3 text-[11px] text-[#71717A]">
                    <span>{docItem.creationDate}{docItem.pageCount ? ` • ${docItem.pageCount}` : ''}</span>
                    <span className="flex items-center gap-1.5 text-[#111111] font-medium group-hover:underline">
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
              className="mt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 cursor-pointer rounded-xs border border-dashed border-[#D4D4D8] bg-[#FAFAFA] p-6 transition-colors hover:border-[#111111]"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xs border border-[#E4E4E7] bg-white text-[#52525B]">
                  <FileText className="h-5 w-5" />
                </div>
                <p className="text-xs leading-relaxed text-[#52525B]">
                  {t.home.emptyPlanningHome}
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#111111]">
                <span>{t.home.viewAllPlanning}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          )}

          <div className="mt-8 text-center sm:hidden">
            <button
              onClick={() => onSelectTab('PLANNING')}
              className="inline-flex items-center gap-2 border border-[#D4D4D8] bg-white px-6 py-3 text-xs font-medium text-[#111111]"
            >
              <span>{t.home.viewAllPlanning}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Recent Photos Showcase */}
      <section className="px-6 py-20 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-end justify-between">
            <div>
              <div className="text-xs font-medium text-[#666666] tracking-wider">
                {t.home.recentPhotosTitle}
              </div>
              <h2 className="mt-2 text-2xl font-bold font-heading tracking-tight text-[#111111] lg:text-3xl">
                {t.home.recentPhotosHeading}
              </h2>
            </div>
            <button
              onClick={() => onSelectTab('PHOTO')}
              className="hidden sm:flex items-center gap-2 text-xs font-medium text-[#52525B] hover:text-[#111111] transition-colors"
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
                className="group relative cursor-pointer overflow-hidden rounded-xs border border-[#E5E5E5] bg-white transition-colors hover:border-[#111111]"
              >
                <div className="relative aspect-[4/3] sm:aspect-[4/5] w-full overflow-hidden bg-[#F5F5F7] flex items-center justify-center p-1.5">
                  <div
                    className="absolute inset-0 bg-cover bg-center blur-xl opacity-15 scale-125 pointer-events-none"
                    style={{ backgroundImage: `url(${photo.thumbnailUrl || photo.imageUrl})` }}
                  />
                  <img
                    src={photo.thumbnailUrl || photo.imageUrl}
                    alt={photo.title}
                    loading="lazy"
                    className="relative z-10 max-h-full max-w-full w-auto h-auto object-contain transition-transform duration-500 group-hover:scale-105 shadow-md"
                  />
                </div>
                <div className="p-4 border-t border-[#F0F0F2]">
                  <div className="flex items-center justify-between text-[11px] font-medium text-[#71717A]">
                    <span>{photo.archiveCode || 'ARCH-P'}</span>
                    <span>{getCategoryLabel(photo.category, language)}</span>
                  </div>
                  <h3 className="mt-1.5 truncate text-sm font-semibold text-[#111111]">
                    {photo.title}
                  </h3>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-[#71717A]">
                    <span>{photo.creationDate}</span>
                    <span className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity text-[#111111] font-medium">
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
              className="inline-flex items-center gap-2 border border-[#D4D4D8] bg-white px-6 py-3 text-xs font-medium text-[#111111]"
            >
              <span>{t.home.viewAllPhotos}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
