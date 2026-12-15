import React, { useEffect, useCallback, useMemo } from 'react';
import { motion } from 'motion/react';
import { VideoItem } from '../types';
import { useLanguage, getCategoryLabel } from '../lib/i18n';
import { X, ChevronLeft, ChevronRight, Play, Film, Calendar, Clapperboard, ExternalLink } from 'lucide-react';

interface VideoModalProps {
  video: VideoItem | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export const VideoModal: React.FC<VideoModalProps> = ({
  video,
  onClose,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
}) => {
  const { language, t } = useLanguage();
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && onPrev && hasPrev) onPrev();
      if (e.key === 'ArrowRight' && onNext && hasNext) onNext();
    },
    [onClose, onPrev, onNext, hasPrev, hasNext]
  );

  useEffect(() => {
    if (video) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [video, handleKeyDown]);

  // Video embed or direct stream analyzer
  const embedInfo = useMemo(() => {
    if (!video) return { type: 'none', url: '' };
    const url = video.videoUrl.trim();

    // YouTube check
    const ytMatch = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    if (ytMatch) {
      return {
        type: 'youtube',
        url: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0`,
      };
    }

    // Vimeo check
    const vimeoMatch = url.match(/vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/([^\/]*)\/videos\/|album\/(\d+)\/video\/|)(\d+)(?:$|\/|\?)/);
    if (vimeoMatch) {
      return {
        type: 'vimeo',
        url: `https://player.vimeo.com/video/${vimeoMatch[3]}?autoplay=1`,
      };
    }

    // Direct MP4 / WebM / Blob
    return {
      type: 'direct',
      url,
    };
  }, [video]);

  if (!video) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-white/95 backdrop-blur-xl"
    >
      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 z-20 flex h-16 items-center justify-between border-b border-[#E5E5E5] bg-white/90 px-6 backdrop-blur-md">
        <div className="flex items-center gap-3 text-xs font-medium tracking-wide text-[#666666]">
          <span className="text-[#111111] font-semibold">{video.archiveCode || 'VIDEO'}</span>
          <span>/</span>
          <span>{getCategoryLabel(video.category, language)}</span>
          {video.resolution && (
            <span className="rounded border border-[#D4D4D8] px-1.5 py-0.5 text-[10px] text-[#52525B]">
              {video.resolution}
            </span>
          )}
          {video.isSample ? (
            <span className="rounded border border-[#E4E4E7] bg-[#F4F4F5] px-2 py-0.5 text-[10px] text-[#52525B]">
              {t.modal.sampleTag}
            </span>
          ) : (
            <span className="rounded bg-[#111111] px-2 py-0.5 text-[10px] text-white">
              {t.modal.archiveTag}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          {/* Mobile Prev / Next */}
          <div className="flex items-center sm:hidden gap-1 mr-1">
            {hasPrev && (
              <button
                onClick={onPrev}
                className="rounded-full p-1.5 text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#111111]"
                aria-label="Previous Video"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}
            {hasNext && (
              <button
                onClick={onNext}
                className="rounded-full p-1.5 text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#111111]"
                aria-label="Next Video"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>

          <a
            href={video.videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs font-medium text-[#52525B] hover:text-[#111111] transition-colors"
            title="원본 영상 링크 열기"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t.modal.source}</span>
          </a>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#111111] transition-colors"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Navigation Arrows for Desktop */}
      {hasPrev && (
        <button
          onClick={onPrev}
          className="hidden sm:flex absolute left-4 top-1/2 z-20 -translate-y-1/2 rounded-full border border-[#E4E4E7] bg-white/90 p-3 text-[#111111] shadow-sm backdrop-blur-md transition-all hover:border-[#111111] hover:bg-[#F4F4F5] focus:outline-none"
          aria-label="Previous Video"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
      )}

      {hasNext && (
        <button
          onClick={onNext}
          className="hidden sm:flex absolute right-4 top-1/2 z-20 -translate-y-1/2 rounded-full border border-[#E4E4E7] bg-white/90 p-3 text-[#111111] shadow-sm backdrop-blur-md transition-all hover:border-[#111111] hover:bg-[#F4F4F5] focus:outline-none"
          aria-label="Next Video"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      )}

      {/* Main Content Modal Body */}
      <div className="flex h-full w-full flex-col pt-16 lg:flex-row overflow-y-auto lg:overflow-hidden">
        {/* Left / Center Video Stage */}
        <div className="relative flex flex-1 items-center justify-center p-4 lg:p-12 overflow-hidden bg-[#F4F4F5]">
          <motion.div
            key={video.id}
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-5xl aspect-video rounded-xs overflow-hidden shadow-xl bg-black border border-[#E5E5E5]"
          >
            {embedInfo.type === 'direct' ? (
              <video
                key={video.id}
                src={embedInfo.url}
                poster={video.thumbnailUrl}
                controls
                autoPlay
                playsInline
                className="h-full w-full object-contain"
              >
                브라우저가 HTML5 비디오 재생을 지원하지 않습니다.
              </video>
            ) : (
              <iframe
                key={video.id}
                src={embedInfo.url}
                title={video.title}
                className="h-full w-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            )}
          </motion.div>
        </div>

        {/* Right Info Drawer (Desktop) / Bottom Details (Mobile) */}
        <div className="w-full border-t border-[#E5E5E5] bg-[#FAFAFA] p-6 lg:w-96 lg:border-t-0 lg:border-l lg:p-8 flex flex-col justify-between shrink-0">
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-medium text-[#666666] uppercase tracking-wider">
                <span>{getCategoryLabel(video.category, language)}</span>
                {video.duration && <span>• {video.duration}</span>}
              </div>
              <h2 className="mt-1 text-xl font-bold tracking-tight text-[#111111] lg:text-2xl">
                {video.title}
              </h2>
            </div>

            {video.description && (
              <p className="text-xs leading-relaxed text-[#52525B] whitespace-pre-line border-t border-[#E5E5E5] pt-4">
                {video.description}
              </p>
            )}

            {/* Technical Metadata Matrix */}
            <div className="space-y-3 border-t border-[#E5E5E5] pt-5 text-xs">
              <div className="text-[10px] uppercase tracking-wider font-medium text-[#71717A]">
                {t.modal.cinemaSpecs}
              </div>

              <div className="flex items-center justify-between text-[#52525B]">
                <span className="flex items-center gap-2 text-[#71717A]">
                  <Calendar className="h-3.5 w-3.5" />
                  {t.modal.date}
                </span>
                <span className="text-[#111111] font-medium">{video.creationDate}</span>
              </div>

              {video.duration && (
                <div className="flex items-center justify-between text-[#52525B]">
                  <span className="flex items-center gap-2 text-[#71717A]">
                    <Film className="h-3.5 w-3.5" />
                    {t.modal.runningTime}
                  </span>
                  <span className="text-[#111111] font-medium">{video.duration}</span>
                </div>
              )}

              {video.resolution && (
                <div className="flex items-center justify-between text-[#52525B]">
                  <span className="flex items-center gap-2 text-[#71717A]">
                    <Clapperboard className="h-3.5 w-3.5" />
                    {t.modal.resolution}
                  </span>
                  <span className="text-[#111111] font-medium">{video.resolution}</span>
                </div>
              )}

              {video.client && (
                <div className="flex items-center justify-between text-[#52525B]">
                  <span className="text-[#71717A]">{t.modal.client}</span>
                  <span className="text-[#111111] font-medium">{video.client}</span>
                </div>
              )}

              <div className="flex items-center justify-between text-[#52525B]">
                <span className="text-[#71717A]">{t.modal.streamType}</span>
                <span className="text-[#111111] font-medium uppercase">{embedInfo.type}</span>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-[#E5E5E5] pt-4 text-center lg:text-left text-[11px] text-[#71717A]">
            {t.modal.keyboardGuide}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
