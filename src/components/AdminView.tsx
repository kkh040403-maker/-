import React, { useState, useMemo } from 'react';
import {
  PhotoItem,
  VideoItem,
  PlanningItem,
  CustomCategories,
  CategorySection,
  ProfileData,
  ProcessStep,
  ProjectInquiry,
  InquiryCategory,
  InquiryStatus,
} from '../types';
import { uploadMediaFile } from '../lib/firebase';
import {
  DEFAULT_PHOTO_CATEGORIES,
  DEFAULT_VIDEO_CATEGORIES,
  DEFAULT_PLANNING_CATEGORIES,
} from '../lib/store';
import { useLanguage, getCategoryLabel, translations } from '../lib/i18n';
import { getSplitProfileParts } from '../lib/profileParts';
import {
  Lock,
  Unlock,
  Upload,
  Image,
  Video,
  Edit2,
  Trash2,
  Plus,
  Check,
  X,
  RefreshCw,
  LogOut,
  Save,
  Download,
  UploadCloud,
  FileText,
  AlertCircle,
  Sparkles,
  ExternalLink,
  Mail,
} from 'lucide-react';

interface AdminViewProps {
  isAdmin: boolean;
  isGoogleAdmin?: boolean;
  currentUserEmail?: string | null;
  photos: PhotoItem[];
  videos: VideoItem[];
  plannings: PlanningItem[];
  customCategories: CustomCategories;
  profile: ProfileData;
  inquiries: ProjectInquiry[];
  onLoginGoogle: () => Promise<any>;
  onLoginPasscode: (code: string) => boolean;
  onLogout: () => void;
  onAddPhoto: (photo: Omit<PhotoItem, 'id'>) => Promise<PhotoItem>;
  onUpdatePhoto: (id: string, updates: Partial<PhotoItem>) => Promise<void>;
  onDeletePhoto: (id: string) => Promise<void>;
  onAddVideo: (video: Omit<VideoItem, 'id'>) => Promise<VideoItem>;
  onUpdateVideo: (id: string, updates: Partial<VideoItem>) => Promise<void>;
  onDeleteVideo: (id: string) => Promise<void>;
  onAddPlanning: (planning: Omit<PlanningItem, 'id'>) => Promise<PlanningItem>;
  onUpdatePlanning: (id: string, updates: Partial<PlanningItem>) => Promise<void>;
  onDeletePlanning: (id: string) => Promise<void>;
  onAddCustomCategory: (section: CategorySection, categoryName: string) => Promise<void>;
  onRemoveCustomCategory: (section: CategorySection, categoryName: string) => Promise<void>;
  onUpdateProfile: (profile: ProfileData) => Promise<void>;
  onUpdateInquiryStatus: (id: string, status: InquiryStatus) => Promise<void>;
  onDeleteInquiry: (id: string) => Promise<void>;
  onResetSamples: () => void;
}

type AdminTab =
  | 'UPLOAD_PHOTO'
  | 'UPLOAD_VIDEO'
  | 'UPLOAD_PLANNING'
  | 'MANAGE_WORKS'
  | 'EDIT_ABOUT'
  | 'INQUIRIES'
  | 'BACKUP';

export const AdminView: React.FC<AdminViewProps> = ({
  isAdmin,
  isGoogleAdmin = false,
  currentUserEmail,
  photos,
  videos,
  plannings,
  customCategories,
  profile,
  inquiries,
  onLoginGoogle,
  onLoginPasscode,
  onLogout,
  onAddPhoto,
  onUpdatePhoto,
  onDeletePhoto,
  onAddVideo,
  onUpdateVideo,
  onDeleteVideo,
  onAddPlanning,
  onUpdatePlanning,
  onDeletePlanning,
  onAddCustomCategory,
  onRemoveCustomCategory,
  onUpdateProfile,
  onUpdateInquiryStatus,
  onDeleteInquiry,
  onResetSamples,
}) => {
  const { language, t } = useLanguage();
  // Login State
  const [passcode, setPasscode] = useState('');
  const [loginError, setLoginError] = useState('');

  // Active Admin Tab
  const [activeTab, setActiveTab] = useState<AdminTab>('UPLOAD_PHOTO');
  const [inquiryFilter, setInquiryFilter] = useState<'all' | InquiryCategory>('all');
  const [googleAuthError, setGoogleAuthError] = useState('');

  // Merged dynamic category options (Defaults + Saved Custom Categories + Categories already used on items)
  const buildCategoryOptions = (
    defaults: string[],
    savedCustom: string[],
    itemCategories: string[]
  ) => {
    const map = new Map<string, string>();
    [...defaults, ...savedCustom, ...itemCategories].forEach((cat) => {
      const trimmed = (cat || '').trim();
      if (!trimmed || trimmed === 'Custom' || trimmed === 'ALL') return;
      const key = trimmed.toLowerCase();
      if (!map.has(key)) {
        map.set(key, trimmed);
      }
    });
    return Array.from(map.values());
  };

  const photoCategoryOptions = useMemo(
    () =>
      buildCategoryOptions(
        DEFAULT_PHOTO_CATEGORIES,
        customCategories.photo || [],
        photos.map((p) => p.category)
      ),
    [customCategories.photo, photos]
  );

  const videoCategoryOptions = useMemo(
    () =>
      buildCategoryOptions(
        DEFAULT_VIDEO_CATEGORIES,
        customCategories.video || [],
        videos.map((v) => v.category)
      ),
    [customCategories.video, videos]
  );

  const planningCategoryOptions = useMemo(
    () =>
      buildCategoryOptions(
        DEFAULT_PLANNING_CATEGORIES,
        customCategories.planning || [],
        plannings.map((p) => p.category)
      ),
    [customCategories.planning, plannings]
  );

  const formatCategoryOption = (cat: string) => {
    const localized = getCategoryLabel(cat, language);
    return localized !== cat ? `${cat} (${localized})` : cat;
  };

  // Photo Upload Form State
  const [photoForm, setPhotoForm] = useState({
    title: '',
    description: '',
    category: 'Architecture',
    customCategory: '',
    imageUrl: '',
    thumbnailUrl: '',
    creationDate: new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
    camera: 'Sony α7R V',
    lens: 'FE 24-70mm f/2.8 GM II',
    archiveCode: `ARCH-P${(photos.length + 1).toString().padStart(2, '0')}`,
    isFeatured: false,
  });
  const [photoFileUploading, setPhotoFileUploading] = useState(false);

  // Video Upload Form State
  const [videoForm, setVideoForm] = useState({
    title: '',
    description: '',
    category: 'Cinematic',
    customCategory: '',
    videoUrl: '',
    thumbnailUrl: '',
    creationDate: new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
    duration: '02:30',
    resolution: '4K DCI',
    client: '',
    archiveCode: `CINE-V${(videos.length + 1).toString().padStart(2, '0')}`,
    isFeatured: false,
  });
  const [videoFileUploading, setVideoFileUploading] = useState(false);
  const [videoThumbUploading, setVideoThumbUploading] = useState(false);

  // Planning / PDF Upload Form State
  const [planningForm, setPlanningForm] = useState({
    title: '',
    description: '',
    category: 'Scenario',
    customCategory: '',
    pdfUrl: '',
    thumbnailUrl: '',
    creationDate: new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
    pageCount: '',
    documentFormat: 'PDF / Document',
    role: '',
    fileName: '',
    archiveCode: `PLAN-D${(plannings.length + 1).toString().padStart(2, '0')}`,
    isFeatured: false,
  });
  const [planningPdfUploading, setPlanningPdfUploading] = useState(false);
  const [planningThumbUploading, setPlanningThumbUploading] = useState(false);

  // Status feedback toast
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showFeedback = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 4500);
  };

  // Editing Item Modal State
  const [editingPhoto, setEditingPhoto] = useState<PhotoItem | null>(null);
  const [editingPhotoCustomCat, setEditingPhotoCustomCat] = useState('');
  const [editingVideo, setEditingVideo] = useState<VideoItem | null>(null);
  const [editingVideoCustomCat, setEditingVideoCustomCat] = useState('');
  const [editingPlanning, setEditingPlanning] = useState<PlanningItem | null>(null);
  const [editingPlanningCustomCat, setEditingPlanningCustomCat] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // About Form State (split Video / Photo parts with legacy fallback)
  const initialSplitParts = getSplitProfileParts(profile);
  const defaultVideoSteps: ProcessStep[] = translations.ko.aboutView.videoSteps.map((s) => ({
    title: s.title,
    description: s.desc,
  }));
  const defaultPhotoSteps: ProcessStep[] = translations.ko.aboutView.photoSteps.map((s) => ({
    title: s.title,
    description: s.desc,
  }));

  const [aboutForm, setAboutForm] = useState({
    name: profile.name,
    title: profile.title,
    bio: profile.bio,
    email: profile.email,
    location: profile.location,
    videoDisciplinesStr: initialSplitParts.videoDisciplines.join('\n'),
    videoToolsStr: initialSplitParts.videoTools.join('\n'),
    photoDisciplinesStr: initialSplitParts.photoDisciplines.join('\n'),
    photoToolsStr: initialSplitParts.photoTools.join('\n'),
    videoProcessSteps:
      profile.videoProcessSteps && profile.videoProcessSteps.length > 0
        ? profile.videoProcessSteps.map((s, i) => ({
            title: s.title || defaultVideoSteps[i]?.title || '',
            description: s.description ?? defaultVideoSteps[i]?.description ?? '',
          }))
        : defaultVideoSteps,
    photoProcessSteps:
      profile.photoProcessSteps && profile.photoProcessSteps.length > 0
        ? profile.photoProcessSteps.map((s, i) => ({
            title: s.title || defaultPhotoSteps[i]?.title || '',
            description: s.description ?? defaultPhotoSteps[i]?.description ?? '',
          }))
        : defaultPhotoSteps,
    exhibitionsStr: profile.exhibitions
      .map((e) => `${e.year} | ${e.title} | ${e.roleOrPlace}`)
      .join('\n'),
  });

  // Handle Passcode Login
  const handlePasscodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const success = onLoginPasscode(passcode);
    if (!success) {
      setLoginError('비밀번호가 일치하지 않습니다. 다시 확인해 주세요.');
    }
  };

  // Photo File Input Handler
  const handlePhotoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPhotoFileUploading(true);
    try {
      const uploadedUrl = await uploadMediaFile(file, 'photos');
      setPhotoForm((prev) => ({
        ...prev,
        imageUrl: uploadedUrl,
        thumbnailUrl: uploadedUrl,
      }));
      showFeedback('success', `사진 파일 (${file.name})이 성공적으로 로드되었습니다.`);
    } catch (err) {
      showFeedback('error', '사진 파일 로드 중 오류가 발생했습니다.');
    } finally {
      setPhotoFileUploading(false);
    }
  };

  // Video File Input Handler
  const handleVideoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setVideoFileUploading(true);
    try {
      const uploadedUrl = await uploadMediaFile(file, 'videos');
      setVideoForm((prev) => ({
        ...prev,
        videoUrl: uploadedUrl,
      }));
      showFeedback('success', `영상 파일 (${file.name})이 성공적으로 로드되었습니다.`);
    } catch (err) {
      showFeedback('error', '영상 파일 로드 중 오류가 발생했습니다.');
    } finally {
      setVideoFileUploading(false);
    }
  };

  // Video Poster Input Handler
  const handleVideoThumbUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setVideoThumbUploading(true);
    try {
      const uploadedUrl = await uploadMediaFile(file, 'thumbnails');
      setVideoForm((prev) => ({
        ...prev,
        thumbnailUrl: uploadedUrl,
      }));
      showFeedback('success', `영상 썸네일 포스터 (${file.name})가 등록되었습니다.`);
    } catch (err) {
      showFeedback('error', '썸네일 등록 중 오류가 발생했습니다.');
    } finally {
      setVideoThumbUploading(false);
    }
  };

  // Planning PDF Upload Handler
  const handlePlanningPdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPlanningPdfUploading(true);
    try {
      const uploadedUrl = await uploadMediaFile(file, 'documents');
      setPlanningForm((prev) => ({
        ...prev,
        pdfUrl: uploadedUrl,
        fileName: file.name,
      }));
      showFeedback('success', `PDF 문서 (${file.name})가 성공적으로 로드되었습니다.`);
    } catch (err: any) {
      const msg =
        err instanceof Error && err.message.includes('STORAGE_SIZE_LIMIT')
          ? err.message.replace('STORAGE_SIZE_LIMIT: ', '')
          : 'PDF 파일 로드 중 오류가 발생했습니다. 용량을 확인하거나 PDF URL을 입력해 주세요.';
      showFeedback('error', msg);
    } finally {
      setPlanningPdfUploading(false);
    }
  };

  // Planning Cover Thumbnail Handler
  const handlePlanningThumbUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPlanningThumbUploading(true);
    try {
      const uploadedUrl = await uploadMediaFile(file, 'thumbnails');
      setPlanningForm((prev) => ({
        ...prev,
        thumbnailUrl: uploadedUrl,
      }));
      showFeedback('success', `커버 이미지 (${file.name})가 등록되었습니다.`);
    } catch (err) {
      showFeedback('error', '커버 이미지 등록 중 오류가 발생했습니다.');
    } finally {
      setPlanningThumbUploading(false);
    }
  };

  // Helper to immediately save and select a new custom category
  const handleSaveCustomCategory = async (
    section: CategorySection,
    rawName: string,
    onSelect: (savedName: string) => void
  ) => {
    const trimmed = rawName.trim();
    if (!trimmed || trimmed === 'Custom' || trimmed === 'ALL') {
      showFeedback('error', '저장할 카테고리 이름을 입력해 주세요.');
      return;
    }
    await onAddCustomCategory(section, trimmed);
    onSelect(trimmed);
    showFeedback('success', `새 카테고리 "${trimmed}"이(가) 저장되어 선택 목록에 추가되었습니다.`);
  };

  // Submit Photo
  const handlePhotoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoForm.title.trim() || !photoForm.imageUrl.trim()) {
      showFeedback('error', '작품 제목과 사진 파일(또는 이미지 URL)을 입력해 주세요.');
      return;
    }

    const finalCategory =
      photoForm.category === 'Custom'
        ? photoForm.customCategory.trim() || 'General'
        : photoForm.category;

    try {
      if (photoForm.category === 'Custom' && photoForm.customCategory.trim()) {
        await onAddCustomCategory('photo', finalCategory);
      }

      await onAddPhoto({
        title: photoForm.title.trim(),
        description: photoForm.description.trim(),
        category: finalCategory,
        imageUrl: photoForm.imageUrl.trim(),
        thumbnailUrl: photoForm.thumbnailUrl.trim() || photoForm.imageUrl.trim(),
        creationDate: photoForm.creationDate.trim(),
        camera: photoForm.camera.trim(),
        lens: photoForm.lens.trim(),
        archiveCode: photoForm.archiveCode.trim(),
        isFeatured: photoForm.isFeatured,
      });

      showFeedback('success', `사진 작품 "${photoForm.title}"이(가) 성공적으로 아카이브에 등록되었습니다.`);
      // Reset form while preserving selected/created category
      setPhotoForm({
        title: '',
        description: '',
        category: finalCategory,
        customCategory: '',
        imageUrl: '',
        thumbnailUrl: '',
        creationDate: new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
        camera: 'Sony α7R V',
        lens: 'FE 24-70mm f/2.8 GM II',
        archiveCode: `ARCH-P${(photos.length + 2).toString().padStart(2, '0')}`,
        isFeatured: false,
      });
    } catch (err) {
      showFeedback('error', '사진 등록 중 오류가 발생했습니다.');
    }
  };

  // Submit Video
  const handleVideoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoForm.title.trim() || !videoForm.videoUrl.trim() || !videoForm.thumbnailUrl.trim()) {
      showFeedback('error', '영상 제목, 영상 소스(파일 또는 URL), 썸네일 포스터를 모두 입력해 주세요.');
      return;
    }

    const finalCategory =
      videoForm.category === 'Custom'
        ? videoForm.customCategory.trim() || 'General'
        : videoForm.category;

    try {
      if (videoForm.category === 'Custom' && videoForm.customCategory.trim()) {
        await onAddCustomCategory('video', finalCategory);
      }

      await onAddVideo({
        title: videoForm.title.trim(),
        description: videoForm.description.trim(),
        category: finalCategory,
        videoUrl: videoForm.videoUrl.trim(),
        thumbnailUrl: videoForm.thumbnailUrl.trim(),
        creationDate: videoForm.creationDate.trim(),
        duration: videoForm.duration.trim(),
        resolution: videoForm.resolution.trim(),
        client: videoForm.client.trim(),
        archiveCode: videoForm.archiveCode.trim(),
        isFeatured: videoForm.isFeatured,
      });

      showFeedback('success', `영상 작품 "${videoForm.title}"이(가) 성공적으로 아카이브에 등록되었습니다.`);
      // Reset form while preserving selected/created category
      setVideoForm({
        title: '',
        description: '',
        category: finalCategory,
        customCategory: '',
        videoUrl: '',
        thumbnailUrl: '',
        creationDate: new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
        duration: '02:30',
        resolution: '4K DCI',
        client: '',
        archiveCode: `CINE-V${(videos.length + 2).toString().padStart(2, '0')}`,
        isFeatured: false,
      });
    } catch (err) {
      showFeedback('error', '영상 등록 중 오류가 발생했습니다.');
    }
  };

  // Submit Planning / PDF
  const handlePlanningSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!planningForm.title.trim() || !planningForm.pdfUrl.trim()) {
      showFeedback('error', '기획 제목과 PDF 파일(또는 PDF 링크)을 입력해 주세요.');
      return;
    }

    const finalCategory =
      planningForm.category === 'Custom'
        ? planningForm.customCategory.trim() || 'Scenario'
        : planningForm.category;

    try {
      if (planningForm.category === 'Custom' && planningForm.customCategory.trim()) {
        await onAddCustomCategory('planning', finalCategory);
      }

      await onAddPlanning({
        title: planningForm.title.trim(),
        description: planningForm.description.trim(),
        category: finalCategory,
        pdfUrl: planningForm.pdfUrl.trim(),
        thumbnailUrl: planningForm.thumbnailUrl.trim() || undefined,
        creationDate: planningForm.creationDate.trim(),
        pageCount: planningForm.pageCount.trim() || undefined,
        documentFormat: planningForm.documentFormat.trim() || 'PDF / Document',
        role: planningForm.role.trim() || undefined,
        fileName: planningForm.fileName.trim() || undefined,
        archiveCode: planningForm.archiveCode.trim(),
        isFeatured: planningForm.isFeatured,
      });

      showFeedback('success', `기획 문서 "${planningForm.title}"이(가) 성공적으로 아카이브에 등록되었습니다.`);
      setPlanningForm({
        title: '',
        description: '',
        category: finalCategory,
        customCategory: '',
        pdfUrl: '',
        thumbnailUrl: '',
        creationDate: new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
        pageCount: '',
        documentFormat: 'PDF / Document',
        role: '',
        fileName: '',
        archiveCode: `PLAN-D${(plannings.length + 2).toString().padStart(2, '0')}`,
        isFeatured: false,
      });
    } catch (err) {
      showFeedback('error', '기획 문서 등록 중 오류가 발생했습니다. PDF 파일 용량이 너무 크면 외부 링크(Google Drive 등)를 이용해 주세요.');
    }
  };

  // Save About Profile
  const handleAboutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parseLines = (raw: string) =>
      raw
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

    const videoDisciplines = parseLines(aboutForm.videoDisciplinesStr);
    const videoTools = parseLines(aboutForm.videoToolsStr);
    const photoDisciplines = parseLines(aboutForm.photoDisciplinesStr);
    const photoTools = parseLines(aboutForm.photoToolsStr);

    const disciplines = [...videoDisciplines, ...photoDisciplines];
    const software = [...videoTools, ...photoTools];

    const exhibitions = aboutForm.exhibitionsStr
      .split('\n')
      .map((line) => {
        const parts = line.split('|').map((p) => p.trim());
        return {
          year: parts[0] || '2025',
          title: parts[1] || 'Exhibition',
          roleOrPlace: parts[2] || 'Gallery',
        };
      })
      .filter((e) => e.title);

    const videoProcessSteps: ProcessStep[] = aboutForm.videoProcessSteps.map((step) => ({
      title: step.title.trim(),
      description: step.description.trim(),
    }));
    const photoProcessSteps: ProcessStep[] = aboutForm.photoProcessSteps.map((step) => ({
      title: step.title.trim(),
      description: step.description.trim(),
    }));

    try {
      await onUpdateProfile({
        name: aboutForm.name.trim(),
        title: aboutForm.title.trim(),
        bio: aboutForm.bio.trim(),
        email: aboutForm.email.trim(),
        location: aboutForm.location.trim(),
        disciplines,
        software,
        videoDisciplines,
        videoTools,
        photoDisciplines,
        photoTools,
        videoProcessSteps,
        photoProcessSteps,
        exhibitions,
      });
      showFeedback('success', 'ABOUT 프로필 및 영상/사진 파트 정보가 성공적으로 업데이트되었습니다.');
    } catch (err) {
      showFeedback('error', '프로필 업데이트 중 오류가 발생했습니다.');
    }
  };

  // Export JSON Backup
  const handleExportJSON = () => {
    const data = {
      version: '1.1',
      exportDate: new Date().toISOString(),
      photos,
      videos,
      plannings,
      customCategories,
      profile,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfolio_archive_backup_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showFeedback('success', '아카이브 전체 데이터가 JSON 백업 파일로 다운로드되었습니다.');
  };

  // IF NOT LOGGED IN AS ADMIN: SHOW LOGIN FORM
  if (!isAdmin) {
    return (
      <div className="flex min-h-[85vh] items-center justify-center bg-white px-6 py-16 text-[#111111]">
        <div className="w-full max-w-md rounded-xs border border-[#E5E5E5] bg-[#FAFAFA] p-8 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-5">
            <div className="flex items-center gap-2 font-mono-archive text-xs tracking-widest text-[#52525B]">
              <Lock className="h-4 w-4 text-[#111111]" />
              <span>{t.admin.gateTitle}</span>
            </div>
            <span className="font-mono-archive text-[10px] text-[#71717A]">SECURE</span>
          </div>

          <div className="mt-6">
            <h2 className="text-2xl font-bold tracking-tight text-[#111111]">
              {t.admin.consoleTitle}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#52525B]">
              {t.admin.consoleDesc}
            </p>
          </div>

          {loginError && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xs border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
              <span>{loginError}</span>
            </div>
          )}

          {/* Admin Passcode Form */}
          <form onSubmit={handlePasscodeSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                {t.admin.passcodeLabel}
              </label>
              <input
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder={t.admin.passcodePlaceholder}
                autoFocus
                className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white px-3.5 py-2.5 font-mono-archive text-xs text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full border border-[#111111] bg-[#111111] py-2.5 font-mono-archive text-xs font-semibold tracking-wider text-white transition-all hover:bg-[#27272A]"
            >
              {t.admin.loginBtn}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // LOGGED IN AS ADMIN: WORKSPACE
  return (
    <div className="min-h-screen bg-white text-[#111111] px-6 py-10 lg:px-12 lg:py-16">
      <div className="mx-auto max-w-7xl">
        {/* Admin Header Bar */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#E5E5E5] pb-6 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-emerald-600" />
              <span className="font-mono-archive text-xs tracking-widest text-[#52525B]">
                {t.admin.workspaceTitle}
              </span>
              <span className="text-[#D4D4D8]">|</span>
              <span className="font-mono-archive text-xs text-[#71717A]">
                {currentUserEmail || 'admin@portfolio-archive'}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
              {t.admin.workspaceTitle}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onLogout}
              className="flex items-center gap-2 rounded-xs border border-red-200 bg-red-50 px-4 py-2 text-xs font-mono-archive text-red-700 hover:bg-red-100 hover:text-red-900 transition-colors"
              title="관리자 세션 종료 및 로그아웃"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{t.admin.logoutBtn}</span>
            </button>
          </div>
        </div>

        {/* Global Feedback Toast */}
        {feedback && (
          <div
            className={`mt-6 flex items-center justify-between rounded-xs border p-4 text-xs font-mono-archive ${
              feedback.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-red-200 bg-red-50 text-red-800'
            }`}
          >
            <span>{feedback.message}</span>
            <button onClick={() => setFeedback(null)} className="text-[#71717A] hover:text-[#111111]">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Admin Navigation Tabs */}
        <div className="mt-8 flex flex-wrap gap-2 border-b border-[#E5E5E5] pb-4">
          <button
            onClick={() => setActiveTab('UPLOAD_PHOTO')}
            className={`flex items-center gap-2 rounded-xs px-4 py-2.5 text-xs font-mono-archive tracking-wider transition-all ${
              activeTab === 'UPLOAD_PHOTO'
                ? 'bg-[#111111] text-white font-semibold'
                : 'bg-[#F4F4F5] text-[#52525B] hover:bg-[#E4E4E7] hover:text-[#111111]'
            }`}
          >
            <Image className="h-3.5 w-3.5" />
            <span>{t.admin.tabUploadPhoto}</span>
          </button>

          <button
            onClick={() => setActiveTab('UPLOAD_VIDEO')}
            className={`flex items-center gap-2 rounded-xs px-4 py-2.5 text-xs font-mono-archive tracking-wider transition-all ${
              activeTab === 'UPLOAD_VIDEO'
                ? 'bg-[#111111] text-white font-semibold'
                : 'bg-[#F4F4F5] text-[#52525B] hover:bg-[#E4E4E7] hover:text-[#111111]'
            }`}
          >
            <Video className="h-3.5 w-3.5" />
            <span>{t.admin.tabUploadVideo}</span>
          </button>

          <button
            onClick={() => setActiveTab('UPLOAD_PLANNING')}
            className={`flex items-center gap-2 rounded-xs px-4 py-2.5 text-xs font-mono-archive tracking-wider transition-all ${
              activeTab === 'UPLOAD_PLANNING'
                ? 'bg-[#111111] text-white font-semibold'
                : 'bg-[#F4F4F5] text-[#52525B] hover:bg-[#E4E4E7] hover:text-[#111111]'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>{t.admin.tabUploadPlanning}</span>
          </button>

          <button
            onClick={() => setActiveTab('MANAGE_WORKS')}
            className={`flex items-center gap-2 rounded-xs px-4 py-2.5 text-xs font-mono-archive tracking-wider transition-all ${
              activeTab === 'MANAGE_WORKS'
                ? 'bg-[#111111] text-white font-semibold'
                : 'bg-[#F4F4F5] text-[#52525B] hover:bg-[#E4E4E7] hover:text-[#111111]'
            }`}
          >
            <Edit2 className="h-3.5 w-3.5" />
            <span>{t.admin.tabManage} ({photos.length + videos.length + plannings.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('EDIT_ABOUT')}
            className={`flex items-center gap-2 rounded-xs px-4 py-2.5 text-xs font-mono-archive tracking-wider transition-all ${
              activeTab === 'EDIT_ABOUT'
                ? 'bg-[#111111] text-white font-semibold'
                : 'bg-[#F4F4F5] text-[#52525B] hover:bg-[#E4E4E7] hover:text-[#111111]'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>{t.admin.tabAbout}</span>
          </button>

          <button
            onClick={() => setActiveTab('INQUIRIES')}
            className={`flex items-center gap-2 rounded-xs px-4 py-2.5 text-xs font-mono-archive tracking-wider transition-all ${
              activeTab === 'INQUIRIES'
                ? 'bg-[#111111] text-white font-semibold'
                : 'bg-[#F4F4F5] text-[#52525B] hover:bg-[#E4E4E7] hover:text-[#111111]'
            }`}
          >
            <Mail className="h-3.5 w-3.5" />
            <span>
              {t.admin.tabInquiries} ({inquiries.length})
            </span>
          </button>

          <button
            onClick={() => setActiveTab('BACKUP')}
            className={`flex items-center gap-2 rounded-xs px-4 py-2.5 text-xs font-mono-archive tracking-wider transition-all ${
              activeTab === 'BACKUP'
                ? 'bg-[#111111] text-white font-semibold'
                : 'bg-[#F4F4F5] text-[#52525B] hover:bg-[#E4E4E7] hover:text-[#111111]'
            }`}
          >
            <Download className="h-3.5 w-3.5" />
            <span>{t.admin.tabBackup}</span>
          </button>
        </div>

        {/* TAB 1: UPLOAD PHOTO */}
        {activeTab === 'UPLOAD_PHOTO' && (
          <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
            <form onSubmit={handlePhotoSubmit} className="space-y-6 lg:col-span-8">
              <div className="rounded-xs border border-[#E5E5E5] bg-[#FAFAFA] p-6 lg:p-8 space-y-6">
                <div className="border-b border-[#E5E5E5] pb-4">
                  <h2 className="text-lg font-bold text-[#111111]">사진 작품 등록</h2>
                  <p className="text-xs text-[#52525B] mt-1">
                    사진 이미지 파일 또는 고해상도 이미지 URL과 함께 작품 상세 정보를 입력합니다.
                  </p>
                </div>

                {/* Title */}
                <div>
                  <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                    작품 제목 (TITLE) *
                  </label>
                  <input
                    type="text"
                    required
                    value={photoForm.title}
                    onChange={(e) => setPhotoForm({ ...photoForm, title: e.target.value })}
                    placeholder="예: Monolith in Fog (안개 속의 모놀리스)"
                    className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-sm text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
                  />
                </div>

                {/* Category & Date */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                      카테고리 (CATEGORY) *
                    </label>
                    <select
                      value={photoForm.category}
                      onChange={(e) => setPhotoForm({ ...photoForm, category: e.target.value })}
                      className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2.5 font-mono-archive text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                    >
                      {photoCategoryOptions.map((cat) => (
                        <option key={cat} value={cat}>
                          {formatCategoryOption(cat)}
                        </option>
                      ))}
                      <option value="Custom">+ 직접 입력 (새 카테고리 추가)</option>
                    </select>

                    {photoForm.category === 'Custom' && (
                      <div className="mt-2 flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="새 카테고리명 입력"
                          value={photoForm.customCategory}
                          onChange={(e) => setPhotoForm({ ...photoForm, customCategory: e.target.value })}
                          className="flex-1 rounded-xs border border-[#D4D4D8] bg-white px-3 py-1.5 text-xs text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            handleSaveCustomCategory('photo', photoForm.customCategory, (saved) =>
                              setPhotoForm((prev) => ({
                                ...prev,
                                category: saved,
                                customCategory: '',
                              }))
                            )
                          }
                          className="shrink-0 rounded-xs border border-[#111111] bg-[#111111] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#27272A]"
                        >
                          추가
                        </button>
                      </div>
                    )}

                    {(customCategories.photo || []).length > 0 && (
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] text-[#71717A]">내 카테고리:</span>
                        {customCategories.photo.map((cat) => (
                          <span
                            key={cat}
                            className="inline-flex items-center gap-1 rounded bg-white border border-[#E4E4E7] px-2 py-0.5 text-[10px] text-[#111111]"
                          >
                            <button
                              type="button"
                              onClick={() => setPhotoForm((prev) => ({ ...prev, category: cat }))}
                              className="hover:underline"
                            >
                              {cat}
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemoveCustomCategory('photo', cat)}
                              className="text-[#71717A] hover:text-red-600"
                              title="목록에서 제거"
                            >
                              <X className="h-2.5 w-2.5" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                      제작 날짜 (CREATION DATE) *
                    </label>
                    <input
                      type="text"
                      required
                      value={photoForm.creationDate}
                      onChange={(e) => setPhotoForm({ ...photoForm, creationDate: e.target.value })}
                      placeholder="2025.10.14"
                      className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white px-3.5 py-2.5 font-mono-archive text-xs text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Image Upload or URL */}
                <div className="space-y-4">
                  <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                    사진 이미지 소스 (FILE UPLOAD OR URL) *
                  </label>

                  {/* File upload drag drop input */}
                  <div className="flex items-center gap-4">
                    <label className="flex-1 cursor-pointer rounded-xs border border-dashed border-[#D4D4D8] bg-white p-5 text-center transition-all hover:border-[#111111]">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoFileUpload}
                        className="hidden"
                      />
                      <UploadCloud className="mx-auto h-6 w-6 text-[#52525B]" />
                      <span className="mt-2 block text-xs font-mono-archive text-[#111111]">
                        {photoFileUploading ? '이미지 업로드 처리 중...' : '클릭하여 사진 파일 선택 (JPG, PNG, WEBP)'}
                      </span>
                      <span className="mt-1 block text-[10px] text-[#71717A]">
                        Firebase Storage 및 브라우저 영구 캐시 연동
                      </span>
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono-archive text-[#71717A]">또는 직접 이미지 URL 입력:</span>
                    <input
                      type="url"
                      value={photoForm.imageUrl}
                      onChange={(e) =>
                        setPhotoForm({ ...photoForm, imageUrl: e.target.value, thumbnailUrl: e.target.value })
                      }
                      placeholder="https://images.unsplash.com/..."
                      className="flex-1 rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 font-mono-archive text-xs text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Technical Specs */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                      카메라 (CAMERA)
                    </label>
                    <input
                      type="text"
                      value={photoForm.camera}
                      onChange={(e) => setPhotoForm({ ...photoForm, camera: e.target.value })}
                      placeholder="Sony α7R V"
                      className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 text-xs text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                      렌즈 (LENS)
                    </label>
                    <input
                      type="text"
                      value={photoForm.lens}
                      onChange={(e) => setPhotoForm({ ...photoForm, lens: e.target.value })}
                      placeholder="FE 24-70mm f/2.8 GM II"
                      className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 text-xs text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                      아카이브 코드 (CODE)
                    </label>
                    <input
                      type="text"
                      value={photoForm.archiveCode}
                      onChange={(e) => setPhotoForm({ ...photoForm, archiveCode: e.target.value })}
                      placeholder="ARCH-P07"
                      className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 font-mono-archive text-xs text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                    작품 설명 및 제작 노트 (DESCRIPTION)
                  </label>
                  <textarea
                    rows={4}
                    value={photoForm.description}
                    onChange={(e) => setPhotoForm({ ...photoForm, description: e.target.value })}
                    placeholder="작업 의도, 피사체와의 교감, 조명 세팅이나 촬영 현장 노트를 적어주세요."
                    className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white p-3 text-xs leading-relaxed text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
                  />
                </div>

                {/* Featured Checkbox */}
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={photoForm.isFeatured}
                    onChange={(e) => setPhotoForm({ ...photoForm, isFeatured: e.target.checked })}
                    className="h-4 w-4 rounded border-[#D4D4D8] bg-white text-[#111111] accent-[#111111] focus:ring-0"
                  />
                  <span className="text-xs text-[#27272A]">
                    홈(HOME) 메인 대표 작품으로 추천 표시
                  </span>
                </label>

                <button
                  type="submit"
                  className="w-full border border-[#111111] bg-[#111111] py-3.5 font-mono-archive text-xs font-semibold tracking-wider text-white transition-all hover:bg-[#27272A]"
                >
                  사진 아카이브 등록하기
                </button>
              </div>
            </form>

            {/* Preview Card */}
            <div className="lg:col-span-4">
              <div className="sticky top-28 rounded-xs border border-[#E5E5E5] bg-[#FAFAFA] p-5">
                <div className="font-mono-archive text-[11px] text-[#71717A] uppercase tracking-wider">
                  LIVE PREVIEW
                </div>

                <div className="relative mt-4 aspect-[4/5] w-full overflow-hidden rounded-xs border border-[#E4E4E7] bg-[#F5F5F7] flex items-center justify-center p-2">
                  {photoForm.imageUrl ? (
                    <>
                      <div
                        className="absolute inset-0 bg-cover bg-center blur-lg opacity-15 scale-110 pointer-events-none"
                        style={{ backgroundImage: `url(${photoForm.imageUrl})` }}
                      />
                      <img
                        src={photoForm.imageUrl}
                        alt="Preview"
                        className="relative z-10 max-h-full max-w-full w-auto h-auto object-contain shadow-sm"
                      />
                    </>
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-[#71717A]">
                      <Image className="h-8 w-8 text-[#A1A1AA]" />
                      <span className="mt-2 text-xs font-mono-archive">이미지 등록 시 미리보기가 표시됩니다</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 space-y-1">
                  <div className="text-[10px] font-mono-archive text-[#71717A]">
                    {photoForm.archiveCode || 'ARCH-P'} • {photoForm.category}
                  </div>
                  <h3 className="text-sm font-semibold text-[#111111] truncate">
                    {photoForm.title || '작품 제목 미입력'}
                  </h3>
                  <div className="text-[11px] font-mono-archive text-[#71717A]">
                    {photoForm.creationDate}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: UPLOAD VIDEO */}
        {activeTab === 'UPLOAD_VIDEO' && (
          <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
            <form onSubmit={handleVideoSubmit} className="space-y-6 lg:col-span-8">
              <div className="rounded-xs border border-[#E5E5E5] bg-[#FAFAFA] p-6 lg:p-8 space-y-6">
                <div className="border-b border-[#E5E5E5] pb-4">
                  <h2 className="text-lg font-bold text-[#111111]">영상 작품 등록</h2>
                  <p className="text-xs text-[#52525B] mt-1">
                    동영상 파일 또는 스트리밍 링크(MP4, YouTube, Vimeo)와 썸네일 포스터를 등록합니다.
                  </p>
                </div>

                {/* Title */}
                <div>
                  <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                    영상 작품 제목 (TITLE) *
                  </label>
                  <input
                    type="text"
                    required
                    value={videoForm.title}
                    onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })}
                    placeholder="예: Steel & Resonance (강철과 공명)"
                    className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-sm text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
                  />
                </div>

                {/* Category & Date */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                      장르 및 카테고리 (GENRE) *
                    </label>
                    <select
                      value={videoForm.category}
                      onChange={(e) => setVideoForm({ ...videoForm, category: e.target.value })}
                      className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2.5 font-mono-archive text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                    >
                      {videoCategoryOptions.map((cat) => (
                        <option key={cat} value={cat}>
                          {formatCategoryOption(cat)}
                        </option>
                      ))}
                      <option value="Custom">+ 직접 입력 (새 카테고리 추가)</option>
                    </select>

                    {videoForm.category === 'Custom' && (
                      <div className="mt-2 flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="새 장르 입력"
                          value={videoForm.customCategory}
                          onChange={(e) => setVideoForm({ ...videoForm, customCategory: e.target.value })}
                          className="flex-1 rounded-xs border border-[#D4D4D8] bg-white px-3 py-1.5 text-xs text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            handleSaveCustomCategory('video', videoForm.customCategory, (saved) =>
                              setVideoForm((prev) => ({
                                ...prev,
                                category: saved,
                                customCategory: '',
                              }))
                            )
                          }
                          className="shrink-0 rounded-xs border border-[#111111] bg-[#111111] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#27272A]"
                        >
                          추가
                        </button>
                      </div>
                    )}

                    {(customCategories.video || []).length > 0 && (
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] text-[#71717A]">내 카테고리:</span>
                        {customCategories.video.map((cat) => (
                          <span
                            key={cat}
                            className="inline-flex items-center gap-1 rounded bg-white border border-[#E4E4E7] px-2 py-0.5 text-[10px] text-[#111111]"
                          >
                            <button
                              type="button"
                              onClick={() => setVideoForm((prev) => ({ ...prev, category: cat }))}
                              className="hover:underline"
                            >
                              {cat}
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemoveCustomCategory('video', cat)}
                              className="text-[#71717A] hover:text-red-600"
                              title="목록에서 제거"
                            >
                              <X className="h-2.5 w-2.5" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                      제작 날짜 (CREATION DATE) *
                    </label>
                    <input
                      type="text"
                      required
                      value={videoForm.creationDate}
                      onChange={(e) => setVideoForm({ ...videoForm, creationDate: e.target.value })}
                      placeholder="2025.11.02"
                      className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white px-3.5 py-2.5 font-mono-archive text-xs text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Video Media Source */}
                <div className="space-y-4">
                  <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                    영상 소스 (VIDEO FILE OR STREAMING URL) *
                  </label>

                  {/* File upload */}
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xs border border-dashed border-[#D4D4D8] bg-white p-5 text-center transition-all hover:border-[#111111]">
                    <input
                      type="file"
                      accept="video/mp4,video/webm"
                      onChange={handleVideoFileUpload}
                      className="hidden"
                    />
                    <Video className="h-6 w-6 text-[#52525B]" />
                    <span className="mt-2 block text-xs font-mono-archive text-[#111111]">
                      {videoFileUploading ? '영상 파일 로딩 중...' : '클릭하여 MP4 / WebM 비디오 파일 업로드'}
                    </span>
                  </label>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono-archive text-[#71717A]">또는 영상 링크 입력:</span>
                    <input
                      type="url"
                      value={videoForm.videoUrl}
                      onChange={(e) => setVideoForm({ ...videoForm, videoUrl: e.target.value })}
                      placeholder="https://...mp4 또는 YouTube/Vimeo 링크"
                      className="flex-1 rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 font-mono-archive text-xs text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Thumbnail Poster */}
                <div className="space-y-4">
                  <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                    썸네일 포스터 이미지 (POSTER THUMBNAIL) *
                  </label>

                  <div className="flex items-center gap-4">
                    <label className="cursor-pointer rounded-xs border border-[#D4D4D8] bg-white px-4 py-2 text-xs font-mono-archive text-[#111111] hover:border-[#111111] transition-colors">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleVideoThumbUpload}
                        className="hidden"
                      />
                      <span>{videoThumbUploading ? '포스터 업로드 중...' : '포스터 파일 선택'}</span>
                    </label>

                    <input
                      type="url"
                      value={videoForm.thumbnailUrl}
                      onChange={(e) => setVideoForm({ ...videoForm, thumbnailUrl: e.target.value })}
                      placeholder="썸네일 이미지 URL 직접 입력"
                      className="flex-1 rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 font-mono-archive text-xs text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Duration, Resolution, Client */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                      재생 시간 (DURATION)
                    </label>
                    <input
                      type="text"
                      value={videoForm.duration}
                      onChange={(e) => setVideoForm({ ...videoForm, duration: e.target.value })}
                      placeholder="03:15"
                      className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 font-mono-archive text-xs text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                      해상도 (RESOLUTION)
                    </label>
                    <input
                      type="text"
                      value={videoForm.resolution}
                      onChange={(e) => setVideoForm({ ...videoForm, resolution: e.target.value })}
                      placeholder="4K DCI, UHD"
                      className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 font-mono-archive text-xs text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                      클라이언트 / 협업사
                    </label>
                    <input
                      type="text"
                      value={videoForm.client}
                      onChange={(e) => setVideoForm({ ...videoForm, client: e.target.value })}
                      placeholder="Brand X 또는 독립 아카이브"
                      className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 text-xs text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                    영상 시놉시스 및 연출 노트 (SYNOPSIS)
                  </label>
                  <textarea
                    rows={4}
                    value={videoForm.description}
                    onChange={(e) => setVideoForm({ ...videoForm, description: e.target.value })}
                    placeholder="프로젝트 기획 배경, 촬영 장비, 컬러 그레이딩 및 사운드 디자인 노트를 입력하세요."
                    className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white p-3 text-xs leading-relaxed text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
                  />
                </div>

                {/* Featured Checkbox */}
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={videoForm.isFeatured}
                    onChange={(e) => setVideoForm({ ...videoForm, isFeatured: e.target.checked })}
                    className="h-4 w-4 rounded border-[#D4D4D8] bg-white text-[#111111] accent-[#111111] focus:ring-0"
                  />
                  <span className="text-xs text-[#27272A]">
                    홈(HOME) 메인 대표 영상으로 추천 노출
                  </span>
                </label>

                <button
                  type="submit"
                  className="w-full border border-[#111111] bg-[#111111] py-3.5 font-mono-archive text-xs font-semibold tracking-wider text-white transition-all hover:bg-[#27272A]"
                >
                  영상 아카이브 등록하기
                </button>
              </div>
            </form>

            {/* Video Preview Card */}
            <div className="lg:col-span-4">
              <div className="sticky top-28 rounded-xs border border-[#E5E5E5] bg-[#FAFAFA] p-5">
                <div className="font-mono-archive text-[11px] text-[#71717A] uppercase tracking-wider">
                  POSTER PREVIEW
                </div>

                <div className="mt-4 aspect-video w-full overflow-hidden rounded-xs border border-[#E4E4E7] bg-[#F4F4F5]">
                  {videoForm.thumbnailUrl ? (
                    <img
                      src={videoForm.thumbnailUrl}
                      alt="Thumbnail Preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-[#71717A]">
                      <Video className="h-8 w-8 text-[#A1A1AA]" />
                      <span className="mt-2 text-xs font-mono-archive">썸네일 등록 시 미리보기가 표시됩니다</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 space-y-1">
                  <div className="text-[10px] font-mono-archive text-[#71717A]">
                    {videoForm.archiveCode || 'CINE-V'} • {videoForm.category}
                  </div>
                  <h3 className="text-sm font-semibold text-[#111111] truncate">
                    {videoForm.title || '영상 제목 미입력'}
                  </h3>
                  <div className="flex items-center justify-between text-[11px] font-mono-archive text-[#71717A]">
                    <span>{videoForm.creationDate}</span>
                    <span>{videoForm.duration}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2-B: UPLOAD PLANNING / PDF */}
        {activeTab === 'UPLOAD_PLANNING' && (
          <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
            <form onSubmit={handlePlanningSubmit} className="space-y-6 lg:col-span-8">
              <div className="rounded-xs border border-[#E5E5E5] bg-[#FAFAFA] p-6 lg:p-8 space-y-6">
                <div className="border-b border-[#E5E5E5] pb-4">
                  <h2 className="text-lg font-bold text-[#111111]">기획 작품 / PDF 문서 등록</h2>
                  <p className="text-xs text-[#52525B] mt-1">
                    시나리오, 작가 노트, 트리트먼트, 프로젝트 기획서 등 PDF 문서 파일 또는 링크를 등록합니다.
                  </p>
                </div>

                {/* Title */}
                <div>
                  <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                    문서 / 프로젝트 제목 (TITLE) *
                  </label>
                  <input
                    type="text"
                    required
                    value={planningForm.title}
                    onChange={(e) => setPlanningForm({ ...planningForm, title: e.target.value })}
                    placeholder="예: 단편영화 <빛의 잔향> 시나리오 초고"
                    className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-sm text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
                  />
                </div>

                {/* Category & Date */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                      카테고리 (CATEGORY) *
                    </label>
                    <select
                      value={planningForm.category}
                      onChange={(e) => setPlanningForm({ ...planningForm, category: e.target.value })}
                      className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2.5 font-mono-archive text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                    >
                      {planningCategoryOptions.map((cat) => (
                        <option key={cat} value={cat}>
                          {formatCategoryOption(cat)}
                        </option>
                      ))}
                      <option value="Custom">+ 직접 입력 (새 카테고리 추가)</option>
                    </select>

                    {planningForm.category === 'Custom' && (
                      <div className="mt-2 flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="새 카테고리명 입력"
                          value={planningForm.customCategory}
                          onChange={(e) => setPlanningForm({ ...planningForm, customCategory: e.target.value })}
                          className="flex-1 rounded-xs border border-[#D4D4D8] bg-white px-3 py-1.5 text-xs text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            handleSaveCustomCategory('planning', planningForm.customCategory, (saved) =>
                              setPlanningForm((prev) => ({
                                ...prev,
                                category: saved,
                                customCategory: '',
                              }))
                            )
                          }
                          className="shrink-0 rounded-xs border border-[#111111] bg-[#111111] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#27272A]"
                        >
                          추가
                        </button>
                      </div>
                    )}

                    {(customCategories.planning || []).length > 0 && (
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] text-[#71717A]">내 카테고리:</span>
                        {customCategories.planning.map((cat) => (
                          <span
                            key={cat}
                            className="inline-flex items-center gap-1 rounded bg-white border border-[#E4E4E7] px-2 py-0.5 text-[10px] text-[#111111]"
                          >
                            <button
                              type="button"
                              onClick={() => setPlanningForm((prev) => ({ ...prev, category: cat }))}
                              className="hover:underline"
                            >
                              {cat}
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemoveCustomCategory('planning', cat)}
                              className="text-[#71717A] hover:text-red-600"
                              title="목록에서 제거"
                            >
                              <X className="h-2.5 w-2.5" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                      작성 날짜 (CREATION DATE) *
                    </label>
                    <input
                      type="text"
                      required
                      value={planningForm.creationDate}
                      onChange={(e) => setPlanningForm({ ...planningForm, creationDate: e.target.value })}
                      placeholder="2026.03.15"
                      className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white px-3.5 py-2.5 font-mono-archive text-xs text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                </div>

                {/* PDF Upload or External Link */}
                <div className="space-y-4">
                  <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                    PDF 문서 파일 또는 링크 (PDF FILE OR URL) *
                  </label>

                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xs border border-dashed border-[#D4D4D8] bg-white p-5 text-center transition-all hover:border-[#111111]">
                    <input
                      type="file"
                      accept="application/pdf,.pdf"
                      onChange={handlePlanningPdfUpload}
                      className="hidden"
                    />
                    <FileText className="h-6 w-6 text-[#52525B]" />
                    <span className="mt-2 block text-xs font-mono-archive text-[#111111]">
                      {planningPdfUploading
                        ? 'PDF 파일 업로드 처리 중...'
                        : planningForm.fileName
                        ? `선택된 파일: ${planningForm.fileName}`
                        : '클릭하여 PDF 파일 선택 (.pdf)'}
                    </span>
                    <span className="mt-1 block text-[10px] text-[#71717A]">
                      Firebase Storage 업로드 또는 Google Drive 공유 링크 연동 지원
                    </span>
                  </label>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono-archive text-[#71717A]">또는 PDF / Drive URL 입력:</span>
                    <input
                      type="url"
                      value={planningForm.pdfUrl}
                      onChange={(e) => setPlanningForm({ ...planningForm, pdfUrl: e.target.value })}
                      placeholder="https://...pdf 또는 https://drive.google.com/file/d/..."
                      className="flex-1 rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 font-mono-archive text-xs text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Optional Cover Thumbnail */}
                <div className="space-y-3">
                  <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                    커버 썸네일 이미지 (선택 사항 - 미등록 시 문서 카드 디자인 적용)
                  </label>
                  <div className="flex items-center gap-4">
                    <label className="cursor-pointer rounded-xs border border-[#D4D4D8] bg-white px-4 py-2 text-xs font-mono-archive text-[#111111] hover:border-[#111111] transition-colors">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePlanningThumbUpload}
                        className="hidden"
                      />
                      <span>{planningThumbUploading ? '업로드 중...' : '커버 이미지 선택'}</span>
                    </label>
                    <input
                      type="url"
                      value={planningForm.thumbnailUrl}
                      onChange={(e) => setPlanningForm({ ...planningForm, thumbnailUrl: e.target.value })}
                      placeholder="커버 이미지 URL (선택)"
                      className="flex-1 rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 font-mono-archive text-xs text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Metadata: Page Count, Format, Role, Code */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                  <div>
                    <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                      분량 (PAGES)
                    </label>
                    <input
                      type="text"
                      value={planningForm.pageCount}
                      onChange={(e) => setPlanningForm({ ...planningForm, pageCount: e.target.value })}
                      placeholder="12 Pages"
                      className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 font-mono-archive text-xs text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                      문서 형식 (FORMAT)
                    </label>
                    <input
                      type="text"
                      value={planningForm.documentFormat}
                      onChange={(e) => setPlanningForm({ ...planningForm, documentFormat: e.target.value })}
                      placeholder="PDF / Scenario"
                      className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 font-mono-archive text-xs text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                      역할 / 크레딧 (ROLE)
                    </label>
                    <input
                      type="text"
                      value={planningForm.role}
                      onChange={(e) => setPlanningForm({ ...planningForm, role: e.target.value })}
                      placeholder="Writer & Director"
                      className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 text-xs text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                      아카이브 코드 (CODE)
                    </label>
                    <input
                      type="text"
                      value={planningForm.archiveCode}
                      onChange={(e) => setPlanningForm({ ...planningForm, archiveCode: e.target.value })}
                      placeholder="PLAN-D01"
                      className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 font-mono-archive text-xs text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                    기획 의도 / 시놉시스 요약 (DESCRIPTION)
                  </label>
                  <textarea
                    rows={4}
                    value={planningForm.description}
                    onChange={(e) => setPlanningForm({ ...planningForm, description: e.target.value })}
                    placeholder="시나리오의 로그라인, 작가 노트 핵심 메시지, 기획 배경을 요약해 주세요."
                    className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white p-3 text-xs leading-relaxed text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
                  />
                </div>

                {/* Featured Checkbox */}
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={planningForm.isFeatured}
                    onChange={(e) => setPlanningForm({ ...planningForm, isFeatured: e.target.checked })}
                    className="h-4 w-4 rounded border-[#D4D4D8] bg-white text-[#111111] accent-[#111111] focus:ring-0"
                  />
                  <span className="text-xs text-[#27272A]">
                    상단 우선 노출 (Featured)
                  </span>
                </label>

                <button
                  type="submit"
                  className="w-full border border-[#111111] bg-[#111111] py-3.5 font-mono-archive text-xs font-semibold tracking-wider text-white transition-all hover:bg-[#27272A]"
                >
                  기획 / PDF 문서 등록하기
                </button>
              </div>
            </form>

            {/* Planning Preview Card */}
            <div className="lg:col-span-4">
              <div className="sticky top-28 rounded-xs border border-[#E5E5E5] bg-[#FAFAFA] p-5">
                <div className="font-mono-archive text-[11px] text-[#71717A] uppercase tracking-wider">
                  DOCUMENT PREVIEW
                </div>

                <div className="mt-4 aspect-[16/10] w-full overflow-hidden rounded-xs border border-[#E4E4E7] bg-white">
                  {planningForm.thumbnailUrl ? (
                    <img
                      src={planningForm.thumbnailUrl}
                      alt="Cover Preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col justify-between p-4 bg-[radial-gradient(#E4E4E7_1px,transparent_1px)] [background-size:14px_14px]">
                      <div className="flex items-center justify-between text-[10px] text-[#52525B]">
                        <span className="inline-flex items-center gap-1 rounded border border-[#D4D4D8] bg-[#FAFAFA] px-2 py-0.5 text-[#111111]">
                          <FileText className="h-3 w-3" />
                          <span>PDF</span>
                        </span>
                        <span>{planningForm.pageCount || 'DOCUMENT'}</span>
                      </div>
                      <div className="text-sm font-bold text-[#111111] line-clamp-2">
                        {planningForm.title || '기획 문서 제목 미입력'}
                      </div>
                      <div className="text-[10px] text-[#71717A] truncate">
                        {planningForm.pdfUrl ? 'PDF 소스 연결됨' : 'PDF 파일 또는 URL을 등록하세요'}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-4 space-y-1">
                  <div className="text-[10px] font-mono-archive text-[#71717A]">
                    {planningForm.archiveCode || 'PLAN-D'} • {planningForm.category}
                  </div>
                  <h3 className="text-sm font-semibold text-[#111111] truncate">
                    {planningForm.title || '문서 제목 미입력'}
                  </h3>
                  <div className="flex items-center justify-between text-[11px] font-mono-archive text-[#71717A]">
                    <span>{planningForm.creationDate}</span>
                    <span>{planningForm.pageCount}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: MANAGE WORKS (LIST, EDIT, DELETE) */}
        {activeTab === 'MANAGE_WORKS' && (
          <div className="mt-8 space-y-12">
            {/* Photos Management List */}
            <div className="rounded-xs border border-[#E5E5E5] bg-[#FAFAFA] p-6 lg:p-8">
              <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
                <div>
                  <h2 className="text-lg font-bold text-[#111111]">등록된 사진 목록 ({photos.length})</h2>
                  <p className="text-xs text-[#52525B] mt-1">
                    기존 사진의 제목, 카테고리, 추천 여부를 수정하거나 삭제할 수 있습니다.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('UPLOAD_PHOTO')}
                  className="flex items-center gap-1.5 border border-[#D4D4D8] bg-white px-3 py-1.5 text-xs font-mono-archive text-[#111111] hover:border-[#111111]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>새 사진 등록</span>
                </button>
              </div>

              <div className="mt-6 divide-y divide-[#E5E5E5]">
                {photos.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={item.thumbnailUrl || item.imageUrl}
                        alt={item.title}
                        className="h-14 w-14 rounded-xs object-cover border border-[#E4E4E7] bg-[#F5F5F7] shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono-archive text-[#71717A]">
                          <span>{item.archiveCode || 'ARCH-P'}</span>
                          <span>•</span>
                          <span>{item.category}</span>
                          <span>•</span>
                          <span>{item.creationDate}</span>
                          {item.isSample ? (
                            <span className="rounded border border-[#E4E4E7] bg-[#F4F4F5] px-1.5 py-0.5 text-[#52525B]">
                              SAMPLE
                            </span>
                          ) : (
                            <span className="rounded bg-[#111111] px-1.5 py-0.5 text-white">
                              CUSTOM
                            </span>
                          )}
                          {item.isFeatured && (
                            <span className="rounded bg-amber-50 border border-amber-300 px-1.5 py-0.5 text-amber-800">
                              FEATURED
                            </span>
                          )}
                        </div>
                        <h4 className="mt-1 truncate text-sm font-medium text-[#111111]">{item.title}</h4>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <button
                        onClick={() => {
                          setEditingPhoto(item);
                          setEditingPhotoCustomCat('');
                        }}
                        className="flex items-center gap-1 border border-[#D4D4D8] bg-white px-3 py-1.5 text-xs font-mono-archive text-[#111111] hover:border-[#111111] transition-colors"
                      >
                        <Edit2 className="h-3 w-3" />
                        <span>수정</span>
                      </button>

                      <button
                        onClick={async () => {
                          if (confirm(`정말로 "${item.title}" 사진을 삭제하시겠습니까?`)) {
                            await onDeletePhoto(item.id);
                            showFeedback('success', `사진 "${item.title}"이(가) 삭제되었습니다.`);
                          }
                        }}
                        className="flex items-center gap-1 border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-mono-archive text-red-700 hover:bg-red-100 transition-colors"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>삭제</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Videos Management List */}
            <div className="rounded-xs border border-[#E5E5E5] bg-[#FAFAFA] p-6 lg:p-8">
              <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
                <div>
                  <h2 className="text-lg font-bold text-[#111111]">등록된 영상 목록 ({videos.length})</h2>
                  <p className="text-xs text-[#52525B] mt-1">
                    기존 영상의 제목, 링크, 썸네일, 클라이언트 정보를 수정하거나 삭제할 수 있습니다.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('UPLOAD_VIDEO')}
                  className="flex items-center gap-1.5 border border-[#D4D4D8] bg-white px-3 py-1.5 text-xs font-mono-archive text-[#111111] hover:border-[#111111]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>새 영상 등록</span>
                </button>
              </div>

              <div className="mt-6 divide-y divide-[#E5E5E5]">
                {videos.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={item.thumbnailUrl}
                        alt={item.title}
                        className="h-14 w-20 rounded-xs object-cover border border-[#E4E4E7] bg-[#F5F5F7] shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono-archive text-[#71717A]">
                          <span>{item.archiveCode || 'CINE-V'}</span>
                          <span>•</span>
                          <span>{item.category}</span>
                          <span>•</span>
                          <span>{item.duration || '00:00'}</span>
                          {item.isSample ? (
                            <span className="rounded border border-[#E4E4E7] bg-[#F4F4F5] px-1.5 py-0.5 text-[#52525B]">
                              SAMPLE
                            </span>
                          ) : (
                            <span className="rounded bg-[#111111] px-1.5 py-0.5 text-white">
                              CUSTOM
                            </span>
                          )}
                          {item.isFeatured && (
                            <span className="rounded bg-amber-50 border border-amber-300 px-1.5 py-0.5 text-amber-800">
                              FEATURED
                            </span>
                          )}
                        </div>
                        <h4 className="mt-1 truncate text-sm font-medium text-[#111111]">{item.title}</h4>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <button
                        onClick={() => {
                          setEditingVideo(item);
                          setEditingVideoCustomCat('');
                        }}
                        className="flex items-center gap-1 border border-[#D4D4D8] bg-white px-3 py-1.5 text-xs font-mono-archive text-[#111111] hover:border-[#111111] transition-colors"
                      >
                        <Edit2 className="h-3 w-3" />
                        <span>수정</span>
                      </button>

                      <button
                        onClick={async () => {
                          if (confirm(`정말로 "${item.title}" 영상을 삭제하시겠습니까?`)) {
                            await onDeleteVideo(item.id);
                            showFeedback('success', `영상 "${item.title}"이(가) 삭제되었습니다.`);
                          }
                        }}
                        className="flex items-center gap-1 border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-mono-archive text-red-700 hover:bg-red-100 transition-colors"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>삭제</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Plannings Management List */}
            <div className="rounded-xs border border-[#E5E5E5] bg-[#FAFAFA] p-6 lg:p-8">
              <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
                <div>
                  <h2 className="text-lg font-bold text-[#111111]">등록된 기획 / 문서 목록 ({plannings.length})</h2>
                  <p className="text-xs text-[#52525B] mt-1">
                    시나리오, 작가 노트, 기획서 등 등록된 PDF 문서를 수정하거나 삭제할 수 있습니다.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('UPLOAD_PLANNING')}
                  className="flex items-center gap-1.5 border border-[#D4D4D8] bg-white px-3 py-1.5 text-xs font-mono-archive text-[#111111] hover:border-[#111111]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>새 기획 / PDF 등록</span>
                </button>
              </div>

              {plannings.length > 0 ? (
                <div className="mt-6 divide-y divide-[#E5E5E5]">
                  {plannings.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-4">
                        {item.thumbnailUrl ? (
                          <img
                            src={item.thumbnailUrl}
                            alt={item.title}
                            className="h-14 w-20 rounded-xs object-cover border border-[#E4E4E7] bg-[#F5F5F7] shrink-0"
                          />
                        ) : (
                          <div className="flex h-14 w-14 items-center justify-center rounded-xs border border-[#E4E4E7] bg-white text-[#52525B] shrink-0">
                            <FileText className="h-5 w-5" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono-archive text-[#71717A]">
                            <span>{item.archiveCode || 'PLAN-D'}</span>
                            <span>•</span>
                            <span>{item.category}</span>
                            {item.pageCount && (
                              <>
                                <span>•</span>
                                <span>{item.pageCount}</span>
                              </>
                            )}
                            <span>•</span>
                            <span>{item.creationDate}</span>
                          </div>
                          <h4 className="mt-1 truncate text-sm font-medium text-[#111111]">{item.title}</h4>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <button
                          onClick={() => {
                            setEditingPlanning(item);
                            setEditingPlanningCustomCat('');
                          }}
                          className="flex items-center gap-1 border border-[#D4D4D8] bg-white px-3 py-1.5 text-xs font-mono-archive text-[#111111] hover:border-[#111111] transition-colors"
                        >
                          <Edit2 className="h-3 w-3" />
                          <span>수정</span>
                        </button>

                        <button
                          onClick={async () => {
                            if (confirm(`정말로 "${item.title}" 문서를 삭제하시겠습니까?`)) {
                              await onDeletePlanning(item.id);
                              showFeedback('success', `기획 문서 "${item.title}"이(가) 삭제되었습니다.`);
                            }
                          }}
                          className="flex items-center gap-1 border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-mono-archive text-red-700 hover:bg-red-100 transition-colors"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>삭제</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-6 py-8 text-center text-xs text-[#666666]">
                  아직 등록된 기획 / PDF 문서가 없습니다.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: EDIT ABOUT */}
        {activeTab === 'EDIT_ABOUT' && (
          <div className="mt-8">
            <form onSubmit={handleAboutSubmit} className="rounded-xs border border-[#E5E5E5] bg-[#FAFAFA] p-6 lg:p-8 space-y-6">
              <div className="border-b border-[#E5E5E5] pb-4">
                <h2 className="text-lg font-bold text-[#111111]">소개글 (ABOUT) 및 연락처 수정</h2>
                <p className="text-xs text-[#52525B] mt-1">
                  포트폴리오의 작가 소개, 사용하는 소프트웨어 도구, 작업 분야, 이메일 주소를 직접 편집합니다.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                    작가 이름 (NAME)
                  </label>
                  <input
                    type="text"
                    value={aboutForm.name}
                    onChange={(e) => setAboutForm({ ...aboutForm, name: e.target.value })}
                    className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                    직함 및 역할 (TITLE)
                  </label>
                  <input
                    type="text"
                    value={aboutForm.title}
                    onChange={(e) => setAboutForm({ ...aboutForm, title: e.target.value })}
                    className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                    연락처 이메일 (EMAIL)
                  </label>
                  <input
                    type="email"
                    value={aboutForm.email}
                    onChange={(e) => setAboutForm({ ...aboutForm, email: e.target.value })}
                    className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                    활동 지역 (LOCATION)
                  </label>
                  <input
                    type="text"
                    value={aboutForm.location}
                    onChange={(e) => setAboutForm({ ...aboutForm, location: e.target.value })}
                    className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                  작가 소개 및 철학 (BIO STATEMENT)
                </label>
                <textarea
                  rows={5}
                  value={aboutForm.bio}
                  onChange={(e) => setAboutForm({ ...aboutForm, bio: e.target.value })}
                  className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white p-3 text-xs leading-relaxed text-[#111111] focus:border-[#111111] focus:outline-none"
                />
              </div>

              {/* Video Part */}
              <div className="space-y-5 border-t border-[#E5E5E5] pt-6">
                <div className="text-xs font-semibold text-[#111111]">
                  01 · 영상 제작 과정 (Video Production Process)
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {aboutForm.videoProcessSteps.map((step, idx) => (
                    <div
                      key={idx}
                      className="rounded-xs border border-[#E4E4E7] bg-white p-4 space-y-2.5"
                    >
                      <div className="font-mono-archive text-[10px] font-semibold text-[#71717A]">
                        STEP 0{idx + 1}
                      </div>
                      <input
                        type="text"
                        value={step.title}
                        onChange={(e) => {
                          const next = [...aboutForm.videoProcessSteps];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setAboutForm({ ...aboutForm, videoProcessSteps: next });
                        }}
                        placeholder="단계 제목"
                        className="w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 text-xs font-semibold text-[#111111] focus:border-[#111111] focus:outline-none"
                      />
                      <textarea
                        rows={3}
                        value={step.description}
                        onChange={(e) => {
                          const next = [...aboutForm.videoProcessSteps];
                          next[idx] = { ...next[idx], description: e.target.value };
                          setAboutForm({ ...aboutForm, videoProcessSteps: next });
                        }}
                        placeholder="이 단계에 대한 설명을 입력하세요."
                        className="w-full rounded-xs border border-[#D4D4D8] bg-white p-2.5 text-xs leading-relaxed text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
                      />
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                      영상 담당 분야 (줄 단위로 구분)
                    </label>
                    <textarea
                      rows={4}
                      value={aboutForm.videoDisciplinesStr}
                      onChange={(e) => setAboutForm({ ...aboutForm, videoDisciplinesStr: e.target.value })}
                      className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white p-3 font-mono-archive text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                      영상 프로그램 및 장비 (줄 단위로 구분)
                    </label>
                    <textarea
                      rows={4}
                      value={aboutForm.videoToolsStr}
                      onChange={(e) => setAboutForm({ ...aboutForm, videoToolsStr: e.target.value })}
                      className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white p-3 font-mono-archive text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Photo Part */}
              <div className="space-y-5 border-t border-[#E5E5E5] pt-6">
                <div className="text-xs font-semibold text-[#111111]">
                  02 · 사진 제작 과정 (Photography Production Process)
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {aboutForm.photoProcessSteps.map((step, idx) => (
                    <div
                      key={idx}
                      className="rounded-xs border border-[#E4E4E7] bg-white p-4 space-y-2.5"
                    >
                      <div className="font-mono-archive text-[10px] font-semibold text-[#71717A]">
                        STEP 0{idx + 1}
                      </div>
                      <input
                        type="text"
                        value={step.title}
                        onChange={(e) => {
                          const next = [...aboutForm.photoProcessSteps];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setAboutForm({ ...aboutForm, photoProcessSteps: next });
                        }}
                        placeholder="단계 제목"
                        className="w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 text-xs font-semibold text-[#111111] focus:border-[#111111] focus:outline-none"
                      />
                      <textarea
                        rows={3}
                        value={step.description}
                        onChange={(e) => {
                          const next = [...aboutForm.photoProcessSteps];
                          next[idx] = { ...next[idx], description: e.target.value };
                          setAboutForm({ ...aboutForm, photoProcessSteps: next });
                        }}
                        placeholder="이 단계에 대한 설명을 입력하세요."
                        className="w-full rounded-xs border border-[#D4D4D8] bg-white p-2.5 text-xs leading-relaxed text-[#111111] placeholder-[#A1A1AA] focus:border-[#111111] focus:outline-none"
                      />
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                      사진 담당 분야 (줄 단위로 구분)
                    </label>
                    <textarea
                      rows={4}
                      value={aboutForm.photoDisciplinesStr}
                      onChange={(e) => setAboutForm({ ...aboutForm, photoDisciplinesStr: e.target.value })}
                      className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white p-3 font-mono-archive text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                      사진 프로그램 및 장비 (줄 단위로 구분)
                    </label>
                    <textarea
                      rows={4}
                      value={aboutForm.photoToolsStr}
                      onChange={(e) => setAboutForm({ ...aboutForm, photoToolsStr: e.target.value })}
                      className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white p-3 font-mono-archive text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-mono-archive text-[11px] text-[#52525B] uppercase tracking-wider">
                  전시 및 프로젝트 이력 (형식: 연도 | 전시명 | 장소/역할)
                </label>
                <textarea
                  rows={4}
                  value={aboutForm.exhibitionsStr}
                  onChange={(e) => setAboutForm({ ...aboutForm, exhibitionsStr: e.target.value })}
                  placeholder="2025 | Monolith: Shadows in Silence | Solo Exhibition, Seoul"
                  className="mt-1.5 w-full rounded-xs border border-[#D4D4D8] bg-white p-3 font-mono-archive text-xs text-[#111111] placeholder-[#9CA3AF] focus:border-[#111111] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full border border-[#111111] bg-[#111111] py-3.5 font-mono-archive text-xs font-semibold tracking-wider text-white transition-all hover:bg-[#27272A]"
              >
                소개글 정보 저장하기
              </button>
            </form>
          </div>
        )}

        {/* TAB: RECEIVED INQUIRIES */}
        {activeTab === 'INQUIRIES' && (
          <div className="mt-8 space-y-6">
            <div className="rounded-xs border border-[#E5E5E5] bg-[#FAFAFA] p-6 lg:p-8">
              <div className="flex flex-col gap-4 border-b border-[#E5E5E5] pb-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-bold text-[#111111]">받은 프로젝트 문의</h2>
                  <p className="mt-1 text-xs text-[#52525B]">
                    영상, 기획, 사진, 소개 페이지에서 일반 방문자가 접수한 문의를 확인하고 관리합니다.
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { key: 'all', label: '전체' },
                      { key: 'video', label: '영상' },
                      { key: 'planning', label: '기획' },
                      { key: 'photo', label: '사진' },
                    ] as const
                  ).map((item) => {
                    const count =
                      item.key === 'all'
                        ? inquiries.length
                        : inquiries.filter((inq) => inq.category === item.key).length;
                    const active = inquiryFilter === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setInquiryFilter(item.key)}
                        className={`rounded-xs px-3 py-1.5 text-xs font-medium transition-colors ${
                          active
                            ? 'bg-[#111111] text-white'
                            : 'bg-white border border-[#E4E4E7] text-[#52525B] hover:border-[#111111] hover:text-[#111111]'
                        }`}
                      >
                        {item.label} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              {!isGoogleAdmin && (
                <div className="mt-5 flex flex-col gap-3 rounded-xs border border-[#E4E4E7] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="text-xs leading-relaxed text-[#52525B]">
                    개인정보 보호를 위해 방문자 문의 내역은 관리자 Google 계정 인증 후 서버에서 실시간 동기화됩니다.
                    {googleAuthError && (
                      <span className="mt-1 block text-red-600">{googleAuthError}</span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      setGoogleAuthError('');
                      try {
                        await onLoginGoogle();
                        showFeedback('success', '관리자 Google 인증이 완료되어 문의 내역을 동기화합니다.');
                      } catch {
                        setGoogleAuthError('Google 인증 창이 취소되었거나 실패했습니다. 다시 시도해 주세요.');
                      }
                    }}
                    className="shrink-0 border border-[#111111] bg-[#111111] px-4 py-2 text-xs font-semibold text-white hover:bg-[#27272A]"
                  >
                    Google 인증으로 문의 불러오기
                  </button>
                </div>
              )}

              {(() => {
                const filteredInquiries =
                  inquiryFilter === 'all'
                    ? inquiries
                    : inquiries.filter((inq) => inq.category === inquiryFilter);

                if (filteredInquiries.length === 0) {
                  return (
                    <div className="mt-8 rounded-xs border border-dashed border-[#D4D4D8] bg-white py-16 text-center">
                      <Mail className="mx-auto h-8 w-8 text-[#A1A1AA]" />
                      <p className="mt-3 text-sm font-semibold text-[#111111]">
                        접수된 문의가 없습니다
                      </p>
                      <p className="mt-1 text-xs text-[#71717A]">
                        방문자가 영상·기획·사진 또는 소개 페이지에서 문의를 남기면 이곳에 표시됩니다.
                      </p>
                    </div>
                  );
                }

                const categoryLabelMap: Record<InquiryCategory, string> = {
                  video: '영상 문의',
                  planning: '기획 문의',
                  photo: '사진 문의',
                };
                const sourceLabelMap: Record<string, string> = {
                  video: '영상 페이지',
                  planning: '기획 페이지',
                  photo: '사진 페이지',
                  about: '소개 페이지',
                };
                const statusLabelMap: Record<InquiryStatus, string> = {
                  new: '새 문의',
                  reviewed: '확인 완료',
                  replied: '답변 완료',
                };

                return (
                  <div className="mt-6 space-y-4">
                    {filteredInquiries.map((inq) => (
                      <div
                        key={inq.id}
                        className="rounded-xs border border-[#E4E4E7] bg-white p-5 sm:p-6"
                      >
                        <div className="flex flex-col gap-3 border-b border-[#F0F0F2] pb-4 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="rounded bg-[#111111] px-2 py-0.5 font-semibold text-white">
                              {categoryLabelMap[inq.category]}
                            </span>
                            <span className="rounded bg-[#F4F4F5] px-2 py-0.5 text-[#52525B]">
                              {sourceLabelMap[inq.sourcePage] || inq.sourcePage}
                            </span>
                            <span className="text-[#71717A] tabular-nums">
                              {inq.createdAt.slice(0, 16).replace('T', ' ')}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <select
                              value={inq.status}
                              onChange={async (e) => {
                                const nextStatus = e.target.value as InquiryStatus;
                                await onUpdateInquiryStatus(inq.id, nextStatus);
                                showFeedback('success', `문의 상태가 "${statusLabelMap[nextStatus]}"(으)로 변경되었습니다.`);
                              }}
                              className="rounded-xs border border-[#D4D4D8] bg-white px-2.5 py-1 text-xs font-medium text-[#111111] focus:border-[#111111] focus:outline-none"
                            >
                              <option value="new">새 문의</option>
                              <option value="reviewed">확인 완료</option>
                              <option value="replied">답변 완료</option>
                            </select>

                            <button
                              type="button"
                              onClick={async () => {
                                if (confirm(`"${inq.name}"님의 문의를 삭제하시겠습니까?`)) {
                                  await onDeleteInquiry(inq.id);
                                  showFeedback('success', '문의가 삭제되었습니다.');
                                }
                              }}
                              className="inline-flex items-center gap-1 rounded-xs border border-red-200 bg-red-50 px-2.5 py-1 text-xs text-red-700 hover:bg-red-100"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>삭제</span>
                            </button>
                          </div>
                        </div>

                        <div className="mt-4 grid grid-cols-1 gap-2 text-xs text-[#52525B] sm:grid-cols-2 lg:grid-cols-4">
                          <div>
                            <span className="text-[#71717A]">이름/소속: </span>
                            <span className="font-semibold text-[#111111]">{inq.name}</span>
                          </div>
                          <div>
                            <span className="text-[#71717A]">이메일: </span>
                            <a
                              href={`mailto:${inq.email}`}
                              className="font-medium text-[#111111] underline underline-offset-2"
                            >
                              {inq.email}
                            </a>
                          </div>
                          {inq.phone && (
                            <div>
                              <span className="text-[#71717A]">연락처: </span>
                              <span className="text-[#111111]">{inq.phone}</span>
                            </div>
                          )}
                          {(inq.timeline || inq.budget) && (
                            <div>
                              <span className="text-[#71717A]">일정/예산: </span>
                              <span className="text-[#111111]">
                                {[inq.timeline, inq.budget].filter(Boolean).join(' · ')}
                              </span>
                            </div>
                          )}
                        </div>

                        <p className="mt-4 whitespace-pre-line border-t border-[#F0F0F2] pt-4 text-sm leading-relaxed text-[#27272A]">
                          {inq.message}
                        </p>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* TAB 5: BACKUP & DATA CONTROLS */}
        {activeTab === 'BACKUP' && (
          <div className="mt-8 space-y-8">
            <div className="rounded-xs border border-[#E5E5E5] bg-[#FAFAFA] p-6 lg:p-8">
              <h2 className="text-lg font-bold text-[#111111]">데이터 백업 (JSON Export)</h2>
              <p className="mt-1 text-xs text-[#52525B]">
                현재 등록된 모든 사진, 영상, 기획 문서, 프로필 정보를 단일 JSON 파일로 내려받아 보관할 수 있습니다.
              </p>
              <div className="mt-6">
                <button
                  onClick={handleExportJSON}
                  className="inline-flex items-center gap-2 border border-[#111111] bg-[#111111] px-5 py-3 font-mono-archive text-xs font-semibold text-white hover:bg-[#27272A]"
                >
                  <Download className="h-4 w-4" />
                  <span>아카이브 전체 JSON 다운로드</span>
                </button>
              </div>
            </div>

            <div className="rounded-xs border border-red-200 bg-red-50/60 p-6 lg:p-8">
              <h2 className="text-lg font-bold text-red-800">초기 샘플 데이터 재설정 (Reset)</h2>
              <p className="mt-1 text-xs text-red-700">
                테스트 중 데이터를 초기 샘플 상태(고해상도 사진 및 시네마틱 영상)로 되돌립니다.
              </p>
              <div className="mt-6">
                <button
                  onClick={() => {
                    if (confirm('모든 작품을 초기 샘플 상태로 재설정하시겠습니까?')) {
                      onResetSamples();
                      showFeedback('success', '기본 샘플 아카이브로 초기화되었습니다.');
                    }
                  }}
                  className="inline-flex items-center gap-2 border border-red-600 bg-red-600 px-5 py-3 font-mono-archive text-xs font-semibold text-white hover:bg-red-700"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>샘플 데이터로 재설정</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* EDIT PHOTO MODAL */}
        {editingPhoto && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <div className="w-full max-w-2xl rounded-xs border border-[#E4E4E7] bg-white p-6 sm:p-8 max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
                <h3 className="text-base font-bold text-[#111111]">사진 작품 정보 수정</h3>
                <button onClick={() => setEditingPhoto(null)} className="text-[#71717A] hover:text-[#111111]">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-6 space-y-4">
                <div>
                  <label className="block text-[11px] font-mono-archive text-[#52525B]">제목</label>
                  <input
                    type="text"
                    value={editingPhoto.title}
                    onChange={(e) => setEditingPhoto({ ...editingPhoto, title: e.target.value })}
                    className="mt-1 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono-archive text-[#52525B]">카테고리</label>
                    <select
                      value={
                        photoCategoryOptions.includes(editingPhoto.category)
                          ? editingPhoto.category
                          : 'Custom'
                      }
                      onChange={(e) => {
                        if (e.target.value === 'Custom') {
                          setEditingPhotoCustomCat(editingPhoto.category);
                          setEditingPhoto({ ...editingPhoto, category: 'Custom' });
                        } else {
                          setEditingPhoto({ ...editingPhoto, category: e.target.value });
                        }
                      }}
                      className="mt-1 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                    >
                      {photoCategoryOptions.map((cat) => (
                        <option key={cat} value={cat}>
                          {formatCategoryOption(cat)}
                        </option>
                      ))}
                      <option value="Custom">+ 직접 입력</option>
                    </select>
                    {editingPhoto.category === 'Custom' && (
                      <input
                        type="text"
                        placeholder="새 카테고리명 입력"
                        value={editingPhotoCustomCat}
                        onChange={(e) => setEditingPhotoCustomCat(e.target.value)}
                        className="mt-2 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-1.5 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono-archive text-[#52525B]">제작 날짜</label>
                    <input
                      type="text"
                      value={editingPhoto.creationDate}
                      onChange={(e) => setEditingPhoto({ ...editingPhoto, creationDate: e.target.value })}
                      className="mt-1 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono-archive text-[#52525B]">이미지 URL</label>
                  <input
                    type="url"
                    value={editingPhoto.imageUrl}
                    onChange={(e) => setEditingPhoto({ ...editingPhoto, imageUrl: e.target.value })}
                    className="mt-1 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono-archive text-[#52525B]">카메라</label>
                    <input
                      type="text"
                      value={editingPhoto.camera || ''}
                      onChange={(e) => setEditingPhoto({ ...editingPhoto, camera: e.target.value })}
                      className="mt-1 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono-archive text-[#52525B]">렌즈</label>
                    <input
                      type="text"
                      value={editingPhoto.lens || ''}
                      onChange={(e) => setEditingPhoto({ ...editingPhoto, lens: e.target.value })}
                      className="mt-1 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono-archive text-[#52525B]">설명</label>
                  <textarea
                    rows={3}
                    value={editingPhoto.description}
                    onChange={(e) => setEditingPhoto({ ...editingPhoto, description: e.target.value })}
                    className="mt-1 w-full rounded-xs border border-[#D4D4D8] bg-white p-3 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                  />
                </div>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingPhoto.isFeatured || false}
                    onChange={(e) => setEditingPhoto({ ...editingPhoto, isFeatured: e.target.checked })}
                    className="h-4 w-4 rounded border-[#D4D4D8] bg-white text-[#111111] accent-[#111111]"
                  />
                  <span className="text-xs text-[#111111]">홈(HOME) 메인 대표 작품으로 노출</span>
                </label>
              </div>

              <div className="mt-8 flex justify-end gap-3 border-t border-[#E5E5E5] pt-4">
                <button
                  onClick={() => setEditingPhoto(null)}
                  className="border border-[#D4D4D8] bg-white px-4 py-2 text-xs font-mono-archive text-[#52525B] hover:border-[#111111] hover:text-[#111111]"
                >
                  취소
                </button>
                <button
                  onClick={async () => {
                    const finalCat =
                      editingPhoto.category === 'Custom'
                        ? editingPhotoCustomCat.trim() || 'General'
                        : editingPhoto.category;
                    if (editingPhoto.category === 'Custom' && editingPhotoCustomCat.trim()) {
                      await onAddCustomCategory('photo', finalCat);
                    }
                    await onUpdatePhoto(editingPhoto.id, { ...editingPhoto, category: finalCat });
                    setEditingPhoto(null);
                    showFeedback('success', '사진 정보가 업데이트되었습니다.');
                  }}
                  className="border border-[#111111] bg-[#111111] px-5 py-2 text-xs font-mono-archive font-semibold text-white hover:bg-[#27272A]"
                >
                  수정 사항 저장
                </button>
              </div>
            </div>
          </div>
        )}

        {/* EDIT VIDEO MODAL */}
        {editingVideo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <div className="w-full max-w-2xl rounded-xs border border-[#E4E4E7] bg-white p-6 sm:p-8 max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
                <h3 className="text-base font-bold text-[#111111]">영상 작품 정보 수정</h3>
                <button onClick={() => setEditingVideo(null)} className="text-[#71717A] hover:text-[#111111]">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-6 space-y-4">
                <div>
                  <label className="block text-[11px] font-mono-archive text-[#52525B]">제목</label>
                  <input
                    type="text"
                    value={editingVideo.title}
                    onChange={(e) => setEditingVideo({ ...editingVideo, title: e.target.value })}
                    className="mt-1 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono-archive text-[#52525B]">장르 / 카테고리</label>
                    <select
                      value={
                        videoCategoryOptions.includes(editingVideo.category)
                          ? editingVideo.category
                          : 'Custom'
                      }
                      onChange={(e) => {
                        if (e.target.value === 'Custom') {
                          setEditingVideoCustomCat(editingVideo.category);
                          setEditingVideo({ ...editingVideo, category: 'Custom' });
                        } else {
                          setEditingVideo({ ...editingVideo, category: e.target.value });
                        }
                      }}
                      className="mt-1 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                    >
                      {videoCategoryOptions.map((cat) => (
                        <option key={cat} value={cat}>
                          {formatCategoryOption(cat)}
                        </option>
                      ))}
                      <option value="Custom">+ 직접 입력</option>
                    </select>
                    {editingVideo.category === 'Custom' && (
                      <input
                        type="text"
                        placeholder="새 장르 입력"
                        value={editingVideoCustomCat}
                        onChange={(e) => setEditingVideoCustomCat(e.target.value)}
                        className="mt-2 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-1.5 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono-archive text-[#52525B]">제작 날짜</label>
                    <input
                      type="text"
                      value={editingVideo.creationDate}
                      onChange={(e) => setEditingVideo({ ...editingVideo, creationDate: e.target.value })}
                      className="mt-1 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono-archive text-[#52525B]">영상 스트리밍/파일 URL</label>
                  <input
                    type="url"
                    value={editingVideo.videoUrl}
                    onChange={(e) => setEditingVideo({ ...editingVideo, videoUrl: e.target.value })}
                    className="mt-1 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono-archive text-[#52525B]">썸네일 포스터 URL</label>
                  <input
                    type="url"
                    value={editingVideo.thumbnailUrl}
                    onChange={(e) => setEditingVideo({ ...editingVideo, thumbnailUrl: e.target.value })}
                    className="mt-1 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono-archive text-[#52525B]">러닝타임</label>
                    <input
                      type="text"
                      value={editingVideo.duration || ''}
                      onChange={(e) => setEditingVideo({ ...editingVideo, duration: e.target.value })}
                      className="mt-1 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono-archive text-[#52525B]">해상도</label>
                    <input
                      type="text"
                      value={editingVideo.resolution || ''}
                      onChange={(e) => setEditingVideo({ ...editingVideo, resolution: e.target.value })}
                      className="mt-1 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono-archive text-[#52525B]">클라이언트</label>
                    <input
                      type="text"
                      value={editingVideo.client || ''}
                      onChange={(e) => setEditingVideo({ ...editingVideo, client: e.target.value })}
                      className="mt-1 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono-archive text-[#52525B]">시놉시스</label>
                  <textarea
                    rows={3}
                    value={editingVideo.description}
                    onChange={(e) => setEditingVideo({ ...editingVideo, description: e.target.value })}
                    className="mt-1 w-full rounded-xs border border-[#D4D4D8] bg-white p-3 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                  />
                </div>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingVideo.isFeatured || false}
                    onChange={(e) => setEditingVideo({ ...editingVideo, isFeatured: e.target.checked })}
                    className="h-4 w-4 rounded border-[#D4D4D8] bg-white text-[#111111] accent-[#111111]"
                  />
                  <span className="text-xs text-[#111111]">홈(HOME) 메인 대표 영상으로 노출</span>
                </label>
              </div>

              <div className="mt-8 flex justify-end gap-3 border-t border-[#E5E5E5] pt-4">
                <button
                  onClick={() => setEditingVideo(null)}
                  className="border border-[#D4D4D8] bg-white px-4 py-2 text-xs font-mono-archive text-[#52525B] hover:border-[#111111] hover:text-[#111111]"
                >
                  취소
                </button>
                <button
                  onClick={async () => {
                    const finalCat =
                      editingVideo.category === 'Custom'
                        ? editingVideoCustomCat.trim() || 'General'
                        : editingVideo.category;
                    if (editingVideo.category === 'Custom' && editingVideoCustomCat.trim()) {
                      await onAddCustomCategory('video', finalCat);
                    }
                    await onUpdateVideo(editingVideo.id, { ...editingVideo, category: finalCat });
                    setEditingVideo(null);
                    showFeedback('success', '영상 정보가 업데이트되었습니다.');
                  }}
                  className="border border-[#111111] bg-[#111111] px-5 py-2 text-xs font-mono-archive font-semibold text-white hover:bg-[#27272A]"
                >
                  수정 사항 저장
                </button>
              </div>
            </div>
          </div>
        )}

        {/* EDIT PLANNING MODAL */}
        {editingPlanning && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <div className="w-full max-w-2xl rounded-xs border border-[#E4E4E7] bg-white p-6 sm:p-8 max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
                <h3 className="text-base font-bold text-[#111111]">기획 / PDF 문서 정보 수정</h3>
                <button onClick={() => setEditingPlanning(null)} className="text-[#71717A] hover:text-[#111111]">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-6 space-y-4">
                <div>
                  <label className="block text-[11px] font-mono-archive text-[#52525B]">제목</label>
                  <input
                    type="text"
                    value={editingPlanning.title}
                    onChange={(e) => setEditingPlanning({ ...editingPlanning, title: e.target.value })}
                    className="mt-1 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono-archive text-[#52525B]">카테고리</label>
                    <select
                      value={
                        planningCategoryOptions.includes(editingPlanning.category)
                          ? editingPlanning.category
                          : 'Custom'
                      }
                      onChange={(e) => {
                        if (e.target.value === 'Custom') {
                          setEditingPlanningCustomCat(editingPlanning.category);
                          setEditingPlanning({ ...editingPlanning, category: 'Custom' });
                        } else {
                          setEditingPlanning({ ...editingPlanning, category: e.target.value });
                        }
                      }}
                      className="mt-1 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                    >
                      {planningCategoryOptions.map((cat) => (
                        <option key={cat} value={cat}>
                          {formatCategoryOption(cat)}
                        </option>
                      ))}
                      <option value="Custom">+ 직접 입력</option>
                    </select>
                    {editingPlanning.category === 'Custom' && (
                      <input
                        type="text"
                        placeholder="새 카테고리명 입력"
                        value={editingPlanningCustomCat}
                        onChange={(e) => setEditingPlanningCustomCat(e.target.value)}
                        className="mt-2 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-1.5 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono-archive text-[#52525B]">작성 날짜</label>
                    <input
                      type="text"
                      value={editingPlanning.creationDate}
                      onChange={(e) => setEditingPlanning({ ...editingPlanning, creationDate: e.target.value })}
                      className="mt-1 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono-archive text-[#52525B]">PDF URL</label>
                  <input
                    type="url"
                    value={editingPlanning.pdfUrl}
                    onChange={(e) => setEditingPlanning({ ...editingPlanning, pdfUrl: e.target.value })}
                    className="mt-1 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono-archive text-[#52525B]">분량</label>
                    <input
                      type="text"
                      value={editingPlanning.pageCount || ''}
                      onChange={(e) => setEditingPlanning({ ...editingPlanning, pageCount: e.target.value })}
                      className="mt-1 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono-archive text-[#52525B]">문서 형식</label>
                    <input
                      type="text"
                      value={editingPlanning.documentFormat || ''}
                      onChange={(e) => setEditingPlanning({ ...editingPlanning, documentFormat: e.target.value })}
                      className="mt-1 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono-archive text-[#52525B]">역할</label>
                    <input
                      type="text"
                      value={editingPlanning.role || ''}
                      onChange={(e) => setEditingPlanning({ ...editingPlanning, role: e.target.value })}
                      className="mt-1 w-full rounded-xs border border-[#D4D4D8] bg-white px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono-archive text-[#52525B]">설명 / 시놉시스</label>
                  <textarea
                    rows={3}
                    value={editingPlanning.description}
                    onChange={(e) => setEditingPlanning({ ...editingPlanning, description: e.target.value })}
                    className="mt-1 w-full rounded-xs border border-[#D4D4D8] bg-white p-3 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                  />
                </div>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingPlanning.isFeatured || false}
                    onChange={(e) => setEditingPlanning({ ...editingPlanning, isFeatured: e.target.checked })}
                    className="h-4 w-4 rounded border-[#D4D4D8] bg-white text-[#111111] accent-[#111111]"
                  />
                  <span className="text-xs text-[#111111]">상단 우선 노출 (Featured)</span>
                </label>
              </div>

              <div className="mt-8 flex justify-end gap-3 border-t border-[#E5E5E5] pt-4">
                <button
                  onClick={() => setEditingPlanning(null)}
                  className="border border-[#D4D4D8] bg-white px-4 py-2 text-xs font-mono-archive text-[#52525B] hover:border-[#111111] hover:text-[#111111]"
                >
                  취소
                </button>
                <button
                  onClick={async () => {
                    const finalCat =
                      editingPlanning.category === 'Custom'
                        ? editingPlanningCustomCat.trim() || 'Scenario'
                        : editingPlanning.category;
                    if (editingPlanning.category === 'Custom' && editingPlanningCustomCat.trim()) {
                      await onAddCustomCategory('planning', finalCat);
                    }
                    await onUpdatePlanning(editingPlanning.id, { ...editingPlanning, category: finalCat });
                    setEditingPlanning(null);
                    showFeedback('success', '기획 문서 정보가 업데이트되었습니다.');
                  }}
                  className="border border-[#111111] bg-[#111111] px-5 py-2 text-xs font-mono-archive font-semibold text-white hover:bg-[#27272A]"
                >
                  수정 사항 저장
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
