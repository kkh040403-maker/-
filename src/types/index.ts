export interface PhotoItem {
  id: string;
  title: string;
  description: string;
  category: string;
  imageUrl: string;
  thumbnailUrl?: string;
  creationDate: string;
  camera?: string;
  lens?: string;
  archiveCode?: string;
  isFeatured?: boolean;
  order?: number;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
  isSample?: boolean;
}

export interface VideoItem {
  id: string;
  title: string;
  description: string;
  category: string;
  videoUrl: string;
  thumbnailUrl: string;
  creationDate: string;
  duration?: string;
  resolution?: string;
  client?: string;
  archiveCode?: string;
  isFeatured?: boolean;
  order?: number;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
  isSample?: boolean;
}

export interface PlanningItem {
  id: string;
  title: string;
  description: string;
  category: string;
  pdfUrl: string;
  thumbnailUrl?: string;
  creationDate: string;
  pageCount?: string;
  documentFormat?: string;
  role?: string;
  fileName?: string;
  archiveCode?: string;
  isFeatured?: boolean;
  order?: number;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
  isSample?: boolean;
}

export interface CustomCategories {
  photo: string[];
  video: string[];
  planning: string[];
  updatedAt?: string;
}

export type CategorySection = 'photo' | 'video' | 'planning';

export interface ProcessStep {
  title: string;
  description: string;
}

export interface ProfileData {
  name: string;
  title: string;
  bio: string;
  email: string;
  location: string;
  disciplines: string[];
  software: string[];
  videoDisciplines?: string[];
  videoTools?: string[];
  photoDisciplines?: string[];
  photoTools?: string[];
  videoProcessSteps?: ProcessStep[];
  photoProcessSteps?: ProcessStep[];
  exhibitions: {
    year: string;
    title: string;
    roleOrPlace: string;
  }[];
  socialLinks?: {
    instagram?: string;
    vimeo?: string;
    youtube?: string;
    github?: string;
  };
  updatedAt?: string;
}

export type PageTab = 'HOME' | 'PHOTO' | 'VIDEO' | 'PLANNING' | 'ABOUT' | 'ADMIN';
export type Language = 'ko' | 'en';

export type InquiryCategory = 'video' | 'planning' | 'photo';
export type InquiryStatus = 'new' | 'reviewed' | 'replied';
export type InquirySourcePage = 'video' | 'planning' | 'photo' | 'about';

export interface ProjectInquiry {
  id: string;
  category: InquiryCategory;
  name: string;
  email: string;
  phone?: string;
  timeline?: string;
  budget?: string;
  message: string;
  status: InquiryStatus;
  sourcePage: InquirySourcePage;
  createdAt: string;
  updatedAt?: string;
}
