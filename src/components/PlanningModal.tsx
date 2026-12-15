import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion } from 'motion/react';
import { PlanningItem } from '../types';
import { useLanguage, getCategoryLabel } from '../lib/i18n';
import {
  X,
  ChevronLeft,
  ChevronRight,
  FileText,
  Calendar,
  User,
  BookOpen,
  ExternalLink,
  Download,
  Maximize2,
  Minimize2,
} from 'lucide-react';

interface PlanningModalProps {
  planning: PlanningItem | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

function normalizePdfUrls(rawUrl: string): { embedUrl: string; openUrl: string; isGoogleDrive: boolean } {
  const trimmed = rawUrl.trim();
  // Google Drive share link conversion for clean preview embedding
  const driveMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (driveMatch) {
    return {
      embedUrl: `https://drive.google.com/file/d/${driveMatch[1]}/preview`,
      openUrl: trimmed,
      isGoogleDrive: true,
    };
  }
  const driveOpenMatch = trimmed.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/);
  if (driveOpenMatch) {
    return {
      embedUrl: `https://drive.google.com/file/d/${driveOpenMatch[1]}/preview`,
      openUrl: trimmed,
      isGoogleDrive: true,
    };
  }
  return {
    embedUrl: trimmed,
    openUrl: trimmed,
    isGoogleDrive: false,
  };
}

export const PlanningModal: React.FC<PlanningModalProps> = ({
  planning,
  onClose,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const { language, t } = useLanguage();

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isFullscreen) {
          setIsFullscreen(false);
        } else {
          onClose();
        }
      }
      if (e.key === 'ArrowLeft' && onPrev && hasPrev) onPrev();
      if (e.key === 'ArrowRight' && onNext && hasNext) onNext();
      if (e.key === 'f' || e.key === 'F') setIsFullscreen((prev) => !prev);
    },
    [onClose, onPrev, onNext, hasPrev, hasNext, isFullscreen]
  );

  useEffect(() => {
    if (planning) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [planning, handleKeyDown]);

  // Convert DataURL PDF into a Blob URL so browsers render & open it reliably
  useEffect(() => {
    if (!planning?.pdfUrl) {
      setBlobUrl(null);
      return;
    }

    const url = planning.pdfUrl.trim();
    if (!url.startsWith('data:')) {
      setBlobUrl(null);
      return;
    }

    let createdUrl: string | null = null;
    try {
      const parts = url.split(',');
      if (parts.length === 2) {
        const mimeMatch = parts[0].match(/:(.*?);/);
        const mime = mimeMatch ? mimeMatch[1] : 'application/pdf';
        const bstr = atob(parts[1]);
        const u8arr = new Uint8Array(bstr.length);
        for (let i = 0; i < bstr.length; i++) {
          u8arr[i] = bstr.charCodeAt(i);
        }
        const blob = new Blob([u8arr], { type: mime });
        createdUrl = URL.createObjectURL(blob);
        setBlobUrl(createdUrl);
      }
    } catch (e) {
      console.warn('PDF blob conversion notice:', e);
      setBlobUrl(null);
    }

    return () => {
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [planning?.pdfUrl]);

  const resolvedUrls = useMemo(() => {
    if (!planning) return { embedUrl: '', openUrl: '', isGoogleDrive: false };
    const normalized = normalizePdfUrls(planning.pdfUrl);
    if (blobUrl) {
      return {
        embedUrl: blobUrl,
        openUrl: blobUrl,
        isGoogleDrive: false,
      };
    }
    return normalized;
  }, [planning, blobUrl]);

  if (!planning) return null;

  const downloadFileName =
    planning.fileName ||
    `${planning.title.replace(/[^a-zA-Z0-9가-힣._-]/g, '_') || 'document'}.pdf`;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-white/95 backdrop-blur-xl"
    >
      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 z-20 flex h-16 items-center justify-between border-b border-[#E5E5E5] bg-white/90 px-4 sm:px-6 backdrop-blur-md">
        <div className="flex items-center gap-2 sm:gap-3 text-xs font-medium tracking-wide text-[#666666] min-w-0">
          <span className="text-[#111111] font-semibold shrink-0">{planning.archiveCode || 'PLAN'}</span>
          <span className="shrink-0">/</span>
          <span className="hidden sm:inline truncate">{getCategoryLabel(planning.category, language)}</span>
          {planning.pageCount && (
            <span className="hidden md:inline rounded border border-[#D4D4D8] px-1.5 py-0.5 text-[10px] text-[#52525B]">
              {planning.pageCount}
            </span>
          )}
          {planning.isSample ? (
            <span className="rounded border border-[#E4E4E7] bg-[#F4F4F5] px-2 py-0.5 text-[10px] text-[#52525B] shrink-0">
              {t.modal.sampleTag}
            </span>
          ) : (
            <span className="rounded bg-[#111111] px-2 py-0.5 text-[10px] text-white shrink-0">
              {t.modal.archiveTag}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 sm:gap-3.5 shrink-0">
          {/* Mobile Prev / Next */}
          <div className="flex items-center sm:hidden gap-1 mr-1">
            {hasPrev && (
              <button
                onClick={onPrev}
                className="rounded-full p-1.5 text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#111111]"
                aria-label="Previous Document"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}
            {hasNext && (
              <button
                onClick={onNext}
                className="rounded-full p-1.5 text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#111111]"
                aria-label="Next Document"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>

          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="flex items-center gap-1.5 rounded p-1.5 text-xs font-medium text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#111111] transition-colors"
            title={isFullscreen ? '기본 화면으로 전환' : '전체 화면으로 보기'}
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            <span className="hidden md:inline">
              {isFullscreen ? (language === 'ko' ? '정보 보기' : 'Details') : (language === 'ko' ? '전체 화면' : 'Fullscreen')}
            </span>
          </button>

          <a
            href={resolvedUrls.openUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded border border-[#D4D4D8] bg-white px-2.5 py-1.5 text-xs font-medium text-[#111111] hover:border-[#111111] hover:bg-[#FAFAFA] transition-colors"
            title={t.modal.openNewTab}
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t.modal.openNewTab}</span>
          </a>

          {!resolvedUrls.isGoogleDrive && (
            <a
              href={resolvedUrls.openUrl}
              download={downloadFileName}
              className="flex items-center gap-1.5 rounded border border-[#111111] bg-[#111111] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#27272A] transition-colors"
              title={t.modal.downloadPdf}
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.modal.downloadPdf}</span>
            </a>
          )}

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
          aria-label="Previous Document"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
      )}

      {hasNext && (
        <button
          onClick={onNext}
          className="hidden sm:flex absolute right-4 top-1/2 z-20 -translate-y-1/2 rounded-full border border-[#E4E4E7] bg-white/90 p-3 text-[#111111] shadow-sm backdrop-blur-md transition-all hover:border-[#111111] hover:bg-[#F4F4F5] focus:outline-none"
          aria-label="Next Document"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      )}

      {/* Main Content Modal Body */}
      <div
        className={`flex h-full w-full flex-col pt-16 ${
          isFullscreen ? 'overflow-hidden' : 'lg:flex-row overflow-y-auto lg:overflow-hidden'
        }`}
      >
        {/* Left / Center PDF Stage */}
        <motion.div
          initial={{ scale: 0.97, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.97, opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className={`relative flex flex-col w-full bg-[#F4F4F5] ${
            isFullscreen
              ? 'flex-1 h-full min-h-0 p-2 sm:p-4'
              : 'shrink-0 h-[60vh] lg:h-auto lg:flex-1 p-3 sm:p-6 lg:p-8'
          }`}
        >
          <div className="relative flex-1 w-full overflow-hidden rounded-xs border border-[#E4E4E7] bg-white shadow-lg">
            <iframe
              key={`${planning.id}-${resolvedUrls.embedUrl}`}
              src={resolvedUrls.embedUrl}
              title={planning.title}
              className="h-full w-full border-0 bg-white"
              allow="autoplay"
            />
          </div>

          {/* Mobile Friendly PDF Hint */}
          <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-[#666666] sm:hidden">
            <span className="truncate">{t.modal.mobilePdfHint}</span>
            <a
              href={resolvedUrls.openUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 font-semibold text-[#111111] underline"
            >
              {t.modal.openNewTab}
            </a>
          </div>
        </motion.div>

        {/* Right Info Drawer (Desktop) / Bottom Details (Mobile) */}
        {!isFullscreen && (
          <div className="w-full border-t border-[#E5E5E5] bg-[#FAFAFA] p-6 lg:w-96 lg:border-t-0 lg:border-l lg:p-8 flex flex-col justify-between shrink-0">
            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-medium text-[#666666] uppercase tracking-wider">
                  <span>{getCategoryLabel(planning.category, language)}</span>
                  {planning.pageCount && <span>• {planning.pageCount}</span>}
                </div>
                <h2 className="mt-1 text-xl font-bold tracking-tight text-[#111111] lg:text-2xl">
                  {planning.title}
                </h2>
              </div>

              {planning.description && (
                <p className="text-xs leading-relaxed text-[#52525B] whitespace-pre-line border-t border-[#E5E5E5] pt-4">
                  {planning.description}
                </p>
              )}

              {/* Document Metadata Matrix */}
              <div className="space-y-3 border-t border-[#E5E5E5] pt-5 text-xs">
                <div className="text-[10px] uppercase tracking-wider font-medium text-[#71717A]">
                  {t.modal.planningSpecs}
                </div>

                <div className="flex items-center justify-between text-[#52525B]">
                  <span className="flex items-center gap-2 text-[#71717A]">
                    <Calendar className="h-3.5 w-3.5" />
                    {t.modal.date}
                  </span>
                  <span className="text-[#111111] font-medium">{planning.creationDate}</span>
                </div>

                {planning.documentFormat && (
                  <div className="flex items-center justify-between text-[#52525B]">
                    <span className="flex items-center gap-2 text-[#71717A]">
                      <FileText className="h-3.5 w-3.5" />
                      {t.modal.docFormat}
                    </span>
                    <span className="text-[#111111] font-medium">{planning.documentFormat}</span>
                  </div>
                )}

                {planning.pageCount && (
                  <div className="flex items-center justify-between text-[#52525B]">
                    <span className="flex items-center gap-2 text-[#71717A]">
                      <BookOpen className="h-3.5 w-3.5" />
                      {t.modal.pageCount}
                    </span>
                    <span className="text-[#111111] font-medium">{planning.pageCount}</span>
                  </div>
                )}

                {planning.role && (
                  <div className="flex items-center justify-between text-[#52525B]">
                    <span className="flex items-center gap-2 text-[#71717A]">
                      <User className="h-3.5 w-3.5" />
                      {t.modal.role}
                    </span>
                    <span className="text-[#111111] font-medium">{planning.role}</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-[#52525B]">
                  <span className="text-[#71717A]">{t.modal.identifier}</span>
                  <span className="text-[#111111] font-medium">{planning.id}</span>
                </div>
              </div>
            </div>

            <div className="mt-8 border-t border-[#E5E5E5] pt-4 text-center lg:text-left text-[11px] text-[#71717A]">
              {t.modal.keyboardGuide}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};
