import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'ko' | 'en';

const STORAGE_LANG_KEY = 'dark_archive_language';

export const CATEGORY_MAP: Record<string, { ko: string; en: string }> = {
  ALL: { ko: '전체', en: 'ALL' },
  Architecture: { ko: '건축', en: 'Architecture' },
  Street: { ko: '스트리트', en: 'Street' },
  Portrait: { ko: '인물', en: 'Portrait' },
  Editorial: { ko: '에디토리얼', en: 'Editorial' },
  Landscape: { ko: '풍경', en: 'Landscape' },
  'Fine Art': { ko: '순수 예술', en: 'Fine Art' },
  Cinematic: { ko: '시네마틱', en: 'Cinematic' },
  Commercial: { ko: '광고/커머셜', en: 'Commercial' },
  'Music Video': { ko: '뮤직비디오', en: 'Music Video' },
  'Short Film': { ko: '단편 영화', en: 'Short Film' },
  Motion: { ko: '모션 그래픽', en: 'Motion Art' },
  'Motion Art': { ko: '모션 그래픽', en: 'Motion Art' },
  Documentary: { ko: '다큐멘터리', en: 'Documentary' },
  Experimental: { ko: '실험 영상', en: 'Experimental' },
  Narrative: { ko: '내러티브', en: 'Narrative' },
  Fashion: { ko: '패션', en: 'Fashion' },
  Urban: { ko: '도시/어반', en: 'Urban' },
  General: { ko: '일반', en: 'General' },
  Scenario: { ko: '시나리오', en: 'Scenario' },
  'Artist Note': { ko: '작가 노트', en: 'Artist Note' },
  Proposal: { ko: '기획서', en: 'Proposal' },
  Treatment: { ko: '트리트먼트', en: 'Treatment' },
  Storyboard: { ko: '스토리보드', en: 'Storyboard' },
  Script: { ko: '대본 / 각본', en: 'Script' },
  Essay: { ko: '에세이', en: 'Essay' },
};

export function getCategoryLabel(category: string, lang: Language): string {
  if (!category) return '';
  const trimmed = category.trim();
  const found = CATEGORY_MAP[trimmed];
  if (found) {
    return found[lang];
  }
  const lower = trimmed.toLowerCase();
  for (const [key, val] of Object.entries(CATEGORY_MAP)) {
    if (key.toLowerCase() === lower) {
      return val[lang];
    }
  }
  return trimmed;
}

export const translations = {
  ko: {
    // Nav & Common
    nav: {
      home: '홈',
      photo: '사진',
      video: '영상',
      planning: '기획',
      about: '소개',
      admin: '관리자',
      logout: '로그아웃',
      brand: '포트폴리오',
      adminActive: '관리자 콘솔',
      adminAccess: '관리자',
      language: '언어',
    },
    // Home View
    home: {
      tag: '학생 아카이브 • 시각 예술 & 미디어 [2026]',
      portfolioTitle: '포트폴리오',
      heroDesc:
        '사진, 영상, 그리고 기획과 작가 노트를 아우르며 탐구한 학업 프로젝트와 개인 창작물의 기록입니다. 빛과 그림자의 명암 대비, 공간과 인물의 서사, 치밀한 기획 구성을 통해 고유한 시각 언어를 구축해 나가는 학생 포트폴리오 아카이브입니다.',
      explorePhoto: '사진 탐색',
      watchCinema: '영상 감상',
      explorePlanning: '기획 열람',
      featuredVisual: '주목할 영상',
      featuredPhoto: '주목할 사진',
      fullTheater: '전체 화면 감상',
      totalArchive: '전체 작품',
      stillPhotography: '사진 작품',
      cinematography: '영상 작품',
      planningWorks: '기획 작품',
      monochrome: '촬영 세팅',
      works: '작품',
      frames: '장',
      films: '편',
      docs: '건',
      recentPhotosTitle: '01 / 사진 컬렉션',
      recentPhotosHeading: '최근 사진 작업물',
      viewAllPhotos: '전체 사진 보기',
      recentVideosTitle: '02 / 모션 릴',
      recentVideosHeading: '영상 작업물',
      viewAllVideos: '전체 영상 보기',
      recentPlanningTitle: '03 / 기획 & 작가 노트',
      recentPlanningHeading: '기획 작업물',
      viewAllPlanning: '전체 기획 보기',
      emptyPlanningHome: '등록된 기획서나 작가 노트가 아직 없습니다. 기획 아카이브에서 PDF 문서를 확인하세요.',
      independentArchive: '독립 아카이브',
      view: '상세보기',
      readPdf: 'PDF 열람',
      unmute: '음소거 해제',
      mute: '음소거',
    },
    // Photo View
    photoView: {
      tag: '갤러리 컬렉션 // 02',
      heading: '사진 작품',
      subheading:
        '순간의 빛과 공간의 여백을 절제된 톤으로 포착한 학생 사진 아카이브입니다.',
      archivedFramesSuffix: '개의 보관된 사진',
      filterLabel: '카테고리 필터',
      allCategory: '전체',
      uploadBtn: '사진 등록 (ADMIN)',
      detail: '상세보기',
      sampleBadge: '샘플',
      originalBadge: '오리지널',
      emptyHeading: '등록된 사진 작품이 없습니다',
      emptyDesc:
        '선택한 카테고리에 해당하는 작품이 아직 없습니다. 다른 카테고리를 선택하거나 관리자 페이지에서 새로운 작품을 등록하세요.',
      uploadNewBtn: '새 사진 등록하기',
      viewAllBtn: '전체 목록 보기',
      fitMode: '원본 비율 (FIT)',
      fillMode: '프레임 채우기 (FILL)',
      viewMode: '화면 맞춤',
    },
    // Video View
    videoView: {
      tag: '시네마 릴 // 03',
      heading: '영상 작품',
      subheading:
        '서사와 시각적 연출, 공간의 리듬을 다룬 단편 필름과 시네마틱 영상 작업물입니다.',
      archivedReelsSuffix: '개의 보관된 영상',
      genreLabel: '장르 필터',
      allCategory: '전체',
      uploadBtn: '영상 등록 (ADMIN)',
      play: '재생',
      sampleBadge: '샘플',
      originalBadge: '오리지널',
      emptyHeading: '등록된 영상 작품이 없습니다',
      emptyDesc:
        '해당 장르의 영상물이 아직 등록되지 않았습니다. 관리자 페이지에서 직접 동영상 파일 또는 스트리밍 링크를 등록할 수 있습니다.',
      uploadNewBtn: '새 영상 등록하기',
      viewAllBtn: '전체 목록 보기',
    },
    // Planning View
    planningView: {
      tag: '기획 아카이브 // 04',
      heading: '기획 작품',
      subheading:
        '작품의 출발점이 된 시나리오, 트리트먼트, 작가 노트 및 프로젝트 기획서를 PDF로 열람할 수 있는 아카이브입니다.',
      archivedDocsSuffix: '개의 보관된 기획 문서',
      filterLabel: '카테고리 필터',
      allCategory: '전체',
      uploadBtn: '기획 / PDF 등록 (ADMIN)',
      openPdf: 'PDF 열람',
      sampleBadge: '샘플',
      originalBadge: '오리지널',
      emptyHeading: '등록된 기획 작품이 없습니다',
      emptyDesc:
        '시나리오, 작가 노트, 기획서 등 PDF 문서를 관리자 페이지에서 등록하면 이곳에서 바로 열람할 수 있습니다.',
      uploadNewBtn: '새 기획 / PDF 등록하기',
      viewAllBtn: '전체 목록 보기',
      pdfDocument: 'PDF DOCUMENT',
    },
    // About View
    aboutView: {
      tag: '아키비스트 프로필 // 05',
      editProfile: '프로필 수정 (ADMIN)',
      base: '활동 거점',
      philosophyTag: '작가 철학 및 성명 (STATEMENT & PHILOSOPHY)',
      disciplinesTag: '전문 작업 분야 (DISCIPLINES & SERVICES)',
      workflowTag: '제작 툴 및 워크플로우 (TOOLS & WORKFLOW)',
      exhibitionsTag: '전시 및 주요 프로젝트 (EXHIBITIONS & PROJECTS)',
      collabTag: '협업 및 프로젝트 문의 (COLLABORATION & INQUIRIES)',
      collabHeading: '새로운 프로젝트 문의하기',
      collabDesc:
        '촬영 의뢰, 상업 광고 연출, 전시 기획 및 아카이브 프린트 문의는 아래 이메일로 연락 바랍니다.',
      sendEmail: '이메일 보내기',
      copy: '복사',
      copied: '복사됨',
    },
    // Modals
    modal: {
      viewRaw: '원본 보기',
      source: '소스',
      openNewTab: '새 탭에서 열기',
      downloadPdf: 'PDF 다운로드',
      sampleTag: '샘플',
      archiveTag: '오리지널 아카이브',
      techSpecs: '기술 사양 (TECHNICAL SPECS)',
      cinemaSpecs: '영상 사양 (CINEMA SPECS)',
      planningSpecs: '문서 사양 (DOCUMENT SPECS)',
      date: '제작 일자',
      camera: '카메라',
      lens: '렌즈',
      runningTime: '재생 시간',
      resolution: '해상도',
      client: '클라이언트 / 협업',
      pageCount: '분량 / 페이지',
      docFormat: '문서 형식',
      role: '역할 / 크레딧',
      identifier: '식별 코드',
      streamType: '스트림 형식',
      keyboardGuide: '방향키 [←] [→]로 넘겨보기 • [ESC] 닫기',
      mobilePdfHint: '모바일 환경에서 스크롤이 제한될 경우 위 "새 탭에서 열기"로 전체 페이지를 확인하세요.',
    },
    // Admin
    admin: {
      gateTitle: 'ADMINISTRATOR GATE',
      consoleTitle: '관리자 콘솔 로그인',
      consoleDesc:
        '아카이브 작품 등록, 수정, 삭제 및 프로필 관리는 인증된 관리자만 가능합니다.',
      passcodeLabel: '관리자 비밀번호',
      passcodePlaceholder: '비밀번호 입력',
      loginBtn: '접속하기',
      workspaceTitle: '관리자 워크스페이스',
      logoutBtn: '관리자 로그아웃',
      tabUploadPhoto: '사진 작품 등록',
      tabUploadVideo: '영상 작품 등록',
      tabUploadPlanning: '기획 / PDF 등록',
      tabManage: '작품 목록 및 수정',
      tabAbout: '소개글 (ABOUT) 수정',
      tabBackup: '데이터 백업',
    },
    // Footer
    footer: {
      archiveDesc:
        '빛과 그림자, 서사와 공간을 기록하는 미디어 아트 & 사진 학생 아카이브.',
      navigation: '네비게이션',
      rights: 'ALL RIGHTS RESERVED.',
      studentArchive: 'STUDENT VISUAL ARCHIVE',
    },
  },
  en: {
    // Nav & Common
    nav: {
      home: 'HOME',
      photo: 'PHOTO',
      video: 'VIDEO',
      planning: 'PLANNING',
      about: 'ABOUT',
      admin: 'ADMIN',
      logout: 'LOGOUT',
      brand: 'PORTFOLIO',
      adminActive: 'ADMIN CONSOLE (ACTIVE)',
      adminAccess: 'ADMIN ACCESS',
      language: 'LANGUAGE',
    },
    // Home View
    home: {
      tag: 'STUDENT ARCHIVE • VISUAL ARTS & MEDIA [2026]',
      portfolioTitle: 'PORTFOLIO',
      heroDesc:
        'A curated digital archive of academic projects and personal creative works spanning photography, cinema, and planning notes. Through stark contrast, spatial narratives, and structured concepts, this portfolio shapes an evolving visual language.',
      explorePhoto: 'EXPLORE PHOTO',
      watchCinema: 'WATCH CINEMA',
      explorePlanning: 'VIEW PLANNING',
      featuredVisual: 'FEATURED VISUAL',
      featuredPhoto: 'FEATURED PHOTOGRAPHY',
      fullTheater: 'FULL THEATER',
      totalArchive: 'TOTAL WORKS',
      stillPhotography: 'PHOTO WORKS',
      cinematography: 'VIDEO WORKS',
      planningWorks: 'PLANNING WORKS',
      monochrome: 'SHOOTING SETUP',
      works: 'WORKS',
      frames: 'FRAMES',
      films: 'FILMS',
      docs: 'DOCS',
      recentPhotosTitle: '01 / PHOTO COLLECTION',
      recentPhotosHeading: 'RECENT PHOTOGRAPHY',
      viewAllPhotos: 'VIEW ALL PHOTOS',
      recentVideosTitle: '02 / MOTION REEL',
      recentVideosHeading: 'VIDEO WORKS',
      viewAllVideos: 'VIEW ALL FILMS',
      recentPlanningTitle: '03 / PLANNING & ARTIST NOTES',
      recentPlanningHeading: 'PLANNING WORKS',
      viewAllPlanning: 'VIEW ALL PLANNING',
      emptyPlanningHome: 'No planning documents or artist notes uploaded yet. Explore the Planning archive for PDF works.',
      independentArchive: 'INDEPENDENT ARCHIVE',
      view: 'VIEW',
      readPdf: 'READ PDF',
      unmute: 'Unmute',
      mute: 'Mute',
    },
    // Photo View
    photoView: {
      tag: 'GALLERY COLLECTION // 02',
      heading: 'PHOTO WORKS',
      subheading:
        'A student photographic archive capturing fleeting light, architectural voids, and intimate human expressions.',
      archivedFramesSuffix: 'ARCHIVED FRAMES',
      filterLabel: 'CATEGORY FILTER',
      allCategory: 'ALL',
      uploadBtn: 'UPLOAD PHOTO (ADMIN)',
      detail: 'DETAIL',
      sampleBadge: 'SAMPLE',
      originalBadge: 'ORIGINAL',
      emptyHeading: 'No photography items found',
      emptyDesc:
        'No photography works are currently available in this category. Select another category or register new works in the Admin Console.',
      uploadNewBtn: 'Upload New Photo',
      viewAllBtn: 'View All Photos',
      fitMode: 'FIT (Full)',
      fillMode: 'FILL (Cover)',
      viewMode: 'VIEW RATIO',
    },
    // Video View
    videoView: {
      tag: 'CINEMA REEL // 03',
      heading: 'VIDEO WORKS',
      subheading:
        'Short films, narrative scenes, and commercial moving image projects exploring spatial rhythm and cinematic atmosphere.',
      archivedReelsSuffix: 'ARCHIVED REELS',
      genreLabel: 'GENRE FILTER',
      allCategory: 'ALL',
      uploadBtn: 'UPLOAD VIDEO (ADMIN)',
      play: 'PLAY',
      sampleBadge: 'SAMPLE',
      originalBadge: 'ORIGINAL',
      emptyHeading: 'No video works found',
      emptyDesc:
        'No video works are currently registered in this genre. You can upload video files or stream links in the Admin Console.',
      uploadNewBtn: 'Upload New Video',
      viewAllBtn: 'View All Videos',
    },
    // Planning View
    planningView: {
      tag: 'PLANNING ARCHIVE // 04',
      heading: 'PLANNING WORKS',
      subheading:
        'A document archive of screenplays, treatments, artist statements, and project proposals available as interactive PDFs.',
      archivedDocsSuffix: 'ARCHIVED DOCUMENTS',
      filterLabel: 'CATEGORY FILTER',
      allCategory: 'ALL',
      uploadBtn: 'UPLOAD PDF (ADMIN)',
      openPdf: 'OPEN PDF',
      sampleBadge: 'SAMPLE',
      originalBadge: 'ORIGINAL',
      emptyHeading: 'No planning documents found',
      emptyDesc:
        'Upload PDF scenarios, artist notes, or project proposals in the Admin Console to make them readable here.',
      uploadNewBtn: 'Upload New PDF',
      viewAllBtn: 'View All Documents',
      pdfDocument: 'PDF DOCUMENT',
    },
    // About View
    aboutView: {
      tag: 'ARCHIVIST PROFILE // 05',
      editProfile: 'EDIT PROFILE (ADMIN)',
      base: 'BASE',
      philosophyTag: 'STATEMENT & PHILOSOPHY',
      disciplinesTag: 'DISCIPLINES & SERVICES',
      workflowTag: 'PRODUCTION WORKFLOW & TOOLS',
      exhibitionsTag: 'EXHIBITIONS & SELECTED PROJECTS',
      collabTag: 'COLLABORATION & INQUIRIES',
      collabHeading: "LET'S INITIATE A PROJECT",
      collabDesc:
        'For photographic commissions, cinema directing, exhibition curation, and archival prints, inquiries are welcome via email.',
      sendEmail: 'SEND EMAIL',
      copy: 'COPY',
      copied: 'COPIED',
    },
    // Modals
    modal: {
      viewRaw: 'VIEW RAW',
      source: 'SOURCE',
      openNewTab: 'OPEN IN NEW TAB',
      downloadPdf: 'DOWNLOAD PDF',
      sampleTag: 'SAMPLE',
      archiveTag: 'ORIGINAL ARCHIVE',
      techSpecs: 'TECHNICAL SPECIFICATIONS',
      cinemaSpecs: 'CINEMA SPECIFICATIONS',
      planningSpecs: 'DOCUMENT SPECIFICATIONS',
      date: 'DATE',
      camera: 'CAMERA',
      lens: 'LENS',
      runningTime: 'RUNNING TIME',
      resolution: 'RESOLUTION',
      client: 'CLIENT / COLLAB',
      pageCount: 'PAGES',
      docFormat: 'FORMAT',
      role: 'ROLE / CREDIT',
      identifier: 'IDENTIFIER',
      streamType: 'STREAM TYPE',
      keyboardGuide: 'USE [←] [→] KEYS TO BROWSE • [ESC] TO CLOSE',
      mobilePdfHint: 'On mobile browsers, tap "Open in New Tab" above to scroll multi-page PDFs smoothly.',
    },
    // Admin
    admin: {
      gateTitle: 'ADMINISTRATOR GATE',
      consoleTitle: 'Admin Console Login',
      consoleDesc:
        'Work creation, editing, deletion, and profile management are restricted to authenticated administrators.',
      passcodeLabel: 'Admin Passcode',
      passcodePlaceholder: 'Enter passcode',
      loginBtn: 'Log In',
      workspaceTitle: 'ADMINISTRATOR WORKSPACE',
      logoutBtn: 'Admin Logout',
      tabUploadPhoto: 'Upload Photo',
      tabUploadVideo: 'Upload Video',
      tabUploadPlanning: 'Upload Planning / PDF',
      tabManage: 'Manage Works',
      tabAbout: 'Edit About Profile',
      tabBackup: 'Backup & Reset',
    },
    // Footer
    footer: {
      archiveDesc:
        'Student visual media and photography archive exploring light, shadows, narrative, and space.',
      navigation: 'NAVIGATION',
      rights: 'ALL RIGHTS RESERVED.',
      studentArchive: 'STUDENT VISUAL ARCHIVE',
    },
  },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: typeof translations.ko;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'ko',
  setLanguage: () => {},
  toggleLanguage: () => {},
  t: translations.ko,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LANG_KEY);
      if (saved === 'en' || saved === 'ko') {
        return saved;
      }
    } catch {
      // fallback
    }
    return 'ko';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // ignore
    }
  };

  const toggleLanguage = () => {
    setLanguage(language === 'ko' ? 'en' : 'ko');
  };

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const value: LanguageContextType = {
    language,
    setLanguage,
    toggleLanguage,
    t: translations[language],
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = () => useContext(LanguageContext);
