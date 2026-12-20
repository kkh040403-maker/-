import { useState, useEffect, useCallback } from 'react';
import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  deleteDoc,
  updateDoc,
  onSnapshot,
  query,
  orderBy,
  limit,
} from 'firebase/firestore';
import {
  signInWithPopup,
  signOut as fbSignOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import {
  db,
  auth,
  googleProvider,
  testConnection,
  handleFirestoreError,
  OperationType,
} from './firebase';
import {
  PhotoItem,
  VideoItem,
  PlanningItem,
  CustomCategories,
  CategorySection,
  ProfileData,
  ProjectInquiry,
  InquiryCategory,
  InquirySourcePage,
  InquiryStatus,
} from '../types';
import { INITIAL_PHOTOS, INITIAL_VIDEOS, INITIAL_PROFILE } from './initialData';

const ADMIN_EMAIL = 'kkh040403@gmail.com';
const LOCAL_STORAGE_PHOTOS_KEY = 'dark_archive_photos_v1';
const LOCAL_STORAGE_VIDEOS_KEY = 'dark_archive_videos_v1';
const LOCAL_STORAGE_PLANNINGS_KEY = 'dark_archive_plannings_v1';
const LOCAL_STORAGE_CATEGORIES_KEY = 'dark_archive_categories_v1';
const LOCAL_STORAGE_PROFILE_KEY = 'dark_archive_profile_v1';
const LOCAL_STORAGE_INQUIRIES_KEY = 'dark_archive_inquiries_v1';
const LOCAL_STORAGE_ADMIN_SESSION_KEY = 'dark_archive_admin_session';

export const DEFAULT_PHOTO_CATEGORIES = ['Architecture', 'Street', 'Portrait', 'Editorial', 'Landscape'];
export const DEFAULT_VIDEO_CATEGORIES = ['Cinematic', 'Commercial', 'Music Video', 'Short Film', 'Motion'];
export const DEFAULT_PLANNING_CATEGORIES = ['Scenario', 'Artist Note', 'Proposal', 'Treatment', 'Storyboard'];

const EMPTY_CUSTOM_CATEGORIES: CustomCategories = {
  photo: [],
  video: [],
  planning: [],
};

function stripUndefined<T extends Record<string, any>>(obj: T): T {
  const cleaned: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      cleaned[key] = value;
    }
  }
  return cleaned as T;
}

export function useArchiveStore() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    try {
      return localStorage.getItem(LOCAL_STORAGE_ADMIN_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });

  // Synchronously initialize state from localStorage to prevent flash of content
  const [photos, setPhotos] = useState<PhotoItem[]>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_PHOTOS_KEY);
      if (stored !== null) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.warn('Photos read error:', e);
    }
    return [];
  });

  const [videos, setVideos] = useState<VideoItem[]>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_VIDEOS_KEY);
      if (stored !== null) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.warn('Videos read error:', e);
    }
    return [];
  });

  const [plannings, setPlannings] = useState<PlanningItem[]>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_PLANNINGS_KEY);
      if (stored !== null) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.warn('Plannings read error:', e);
    }
    return [];
  });

  const [customCategories, setCustomCategories] = useState<CustomCategories>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_CATEGORIES_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && typeof parsed === 'object') {
          return {
            photo: Array.isArray(parsed.photo) ? parsed.photo : [],
            video: Array.isArray(parsed.video) ? parsed.video : [],
            planning: Array.isArray(parsed.planning) ? parsed.planning : [],
            updatedAt: parsed.updatedAt,
          };
        }
      }
    } catch (e) {
      console.warn('Categories read error:', e);
    }
    return EMPTY_CUSTOM_CATEGORIES;
  });

  const [profile, setProfile] = useState<ProfileData>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_PROFILE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.name) return parsed;
      }
    } catch (e) {
      console.warn('Profile read error:', e);
    }
    return INITIAL_PROFILE;
  });

  const [inquiries, setInquiries] = useState<ProjectInquiry[]>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_INQUIRIES_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.warn('Inquiries read error:', e);
    }
    return [];
  });

  const [loading, setLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'synced' | 'local' | 'syncing'>('local');

  // Local storage persistence helpers
  const persistPhotosLocal = (data: PhotoItem[]) => {
    setPhotos(data);
    try {
      localStorage.setItem(LOCAL_STORAGE_PHOTOS_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('Local storage quota limit reached for photos:', e);
    }
  };

  const persistVideosLocal = (data: VideoItem[]) => {
    setVideos(data);
    try {
      localStorage.setItem(LOCAL_STORAGE_VIDEOS_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('Local storage quota limit reached for videos:', e);
    }
  };

  const persistPlanningsLocal = (data: PlanningItem[]) => {
    setPlannings(data);
    try {
      localStorage.setItem(LOCAL_STORAGE_PLANNINGS_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('Local storage quota limit reached for plannings:', e);
    }
  };

  const persistCategoriesLocal = (data: CustomCategories) => {
    setCustomCategories(data);
    try {
      localStorage.setItem(LOCAL_STORAGE_CATEGORIES_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('Local storage save error for categories:', e);
    }
  };

  const persistProfileLocal = (data: ProfileData) => {
    setProfile(data);
    try {
      localStorage.setItem(LOCAL_STORAGE_PROFILE_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('Local storage save error for profile:', e);
    }
  };

  const persistInquiriesLocal = (data: ProjectInquiry[]) => {
    setInquiries(data);
    try {
      localStorage.setItem(LOCAL_STORAGE_INQUIRIES_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('Local storage save error for inquiries:', e);
    }
  };

  // Auth state listener
  useEffect(() => {
    testConnection();

    if (auth) {
      try {
        const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
          setCurrentUser(user);
          if (user) {
            const isUserAdmin =
              user.email === ADMIN_EMAIL ||
              localStorage.getItem(LOCAL_STORAGE_ADMIN_SESSION_KEY) === 'true';
            setIsAdmin(isUserAdmin);
          } else {
            const localSession = localStorage.getItem(LOCAL_STORAGE_ADMIN_SESSION_KEY) === 'true';
            setIsAdmin(localSession);
          }
        });
        return () => unsubscribeAuth();
      } catch (authError) {
        console.warn('Auth state subscription notice:', authError);
      }
    }
  }, []);

  // Real-time Firestore synchronization across all devices and visitors
  useEffect(() => {
    if (!db) {
      setSyncStatus('local');
      return;
    }

    setSyncStatus('syncing');

    // Helper sorting function for gallery items
    const sortPhotos = (list: PhotoItem[]) => {
      return [...list].sort((a, b) => {
        if (a.isFeatured && !b.isFeatured) return -1;
        if (!a.isFeatured && b.isFeatured) return 1;
        if (a.order !== undefined && b.order !== undefined) return a.order - b.order;
        const dateA = a.createdAt || a.creationDate || '';
        const dateB = b.createdAt || b.creationDate || '';
        return dateB.localeCompare(dateA);
      });
    };

    const sortVideos = (list: VideoItem[]) => {
      return [...list].sort((a, b) => {
        if (a.isFeatured && !b.isFeatured) return -1;
        if (!a.isFeatured && b.isFeatured) return 1;
        if (a.order !== undefined && b.order !== undefined) return a.order - b.order;
        const dateA = a.createdAt || a.creationDate || '';
        const dateB = b.createdAt || b.creationDate || '';
        return dateB.localeCompare(dateA);
      });
    };

    const sortPlannings = (list: PlanningItem[]) => {
      return [...list].sort((a, b) => {
        if (a.isFeatured && !b.isFeatured) return -1;
        if (!a.isFeatured && b.isFeatured) return 1;
        if (a.order !== undefined && b.order !== undefined) return a.order - b.order;
        const dateA = a.createdAt || a.creationDate || '';
        const dateB = b.createdAt || b.creationDate || '';
        return dateB.localeCompare(dateA);
      });
    };

    // 1. Real-time Photos listener
    const photoCol = collection(db, 'photos');
    const unsubscribePhotos = onSnapshot(
      photoCol,
      (snapshot) => {
        const remoteList: PhotoItem[] = [];
        snapshot.forEach((docSnap) => {
          remoteList.push({ ...(docSnap.data() as PhotoItem), id: docSnap.id });
        });
        const sorted = sortPhotos(remoteList);
        persistPhotosLocal(sorted);
        setSyncStatus('synced');
      },
      (error) => {
        console.warn('Real-time photos subscription notice:', error);
        setSyncStatus('local');
      }
    );

    // 2. Real-time Videos listener
    const videoCol = collection(db, 'videos');
    const unsubscribeVideos = onSnapshot(
      videoCol,
      (snapshot) => {
        const remoteList: VideoItem[] = [];
        snapshot.forEach((docSnap) => {
          remoteList.push({ ...(docSnap.data() as VideoItem), id: docSnap.id });
        });
        const sorted = sortVideos(remoteList);
        persistVideosLocal(sorted);
        setSyncStatus('synced');
      },
      (error) => {
        console.warn('Real-time videos subscription notice:', error);
      }
    );

    // 3. Real-time Plannings listener
    const planningCol = collection(db, 'plannings');
    const unsubscribePlannings = onSnapshot(
      planningCol,
      (snapshot) => {
        const remoteList: PlanningItem[] = [];
        snapshot.forEach((docSnap) => {
          remoteList.push({ ...(docSnap.data() as PlanningItem), id: docSnap.id });
        });
        const sorted = sortPlannings(remoteList);
        persistPlanningsLocal(sorted);
        setSyncStatus('synced');
      },
      (error) => {
        console.warn('Real-time plannings subscription notice:', error);
      }
    );

    // 4. Real-time Custom Categories listener
    const categoriesDocRef = doc(db, 'settings', 'categories');
    const unsubscribeCategories = onSnapshot(
      categoriesDocRef,
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data() as Partial<CustomCategories>;
          persistCategoriesLocal({
            photo: Array.isArray(data.photo) ? data.photo : [],
            video: Array.isArray(data.video) ? data.video : [],
            planning: Array.isArray(data.planning) ? data.planning : [],
            updatedAt: data.updatedAt,
          });
        }
      },
      (error) => {
        console.warn('Real-time categories subscription notice:', error);
      }
    );

    // 5. Real-time Profile listener
    const profileDocRef = doc(db, 'settings', 'profile');
    const unsubscribeProfile = onSnapshot(
      profileDocRef,
      async (docSnap) => {
        if (docSnap.exists()) {
          const remoteProfile = docSnap.data() as ProfileData;
          persistProfileLocal(remoteProfile);
        } else {
          // Seed profile document
          try {
            await setDoc(profileDocRef, INITIAL_PROFILE);
          } catch (e) {
            console.warn('Seeding profile notice:', e);
          }
        }
      },
      (error) => {
        console.warn('Real-time profile subscription notice:', error);
      }
    );

    return () => {
      unsubscribePhotos();
      unsubscribeVideos();
      unsubscribePlannings();
      unsubscribeCategories();
      unsubscribeProfile();
    };
  }, []);

  // Admin-only real-time Inquiries listener (runs only when signed in with verified admin Google account)
  const isGoogleAdmin = Boolean(currentUser && currentUser.email === ADMIN_EMAIL);
  useEffect(() => {
    if (!db || !isGoogleAdmin) {
      return;
    }

    const inquiryQuery = query(
      collection(db, 'inquiries'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );

    const unsubscribeInquiries = onSnapshot(
      inquiryQuery,
      (snapshot) => {
        const remoteList: ProjectInquiry[] = [];
        snapshot.forEach((docSnap) => {
          remoteList.push({ ...(docSnap.data() as Omit<ProjectInquiry, 'id'>), id: docSnap.id });
        });
        persistInquiriesLocal(remoteList);
      },
      (error) => {
        console.warn('Real-time inquiries subscription notice:', error);
      }
    );

    return () => {
      unsubscribeInquiries();
    };
  }, [isGoogleAdmin]);

  // Auth Actions
  const loginWithGoogle = async () => {
    if (!auth) {
      throw new Error('인증 서비스 연결 중입니다. 비밀번호로 로그인해 주세요.');
    }
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      setCurrentUser(user);
      setIsAdmin(true);
      localStorage.setItem(LOCAL_STORAGE_ADMIN_SESSION_KEY, 'true');
      return { success: true, user };
    } catch (error: any) {
      console.warn('Google sign-in notice:', error);
      throw error;
    }
  };

  const loginWithPasscode = (code: string) => {
    if (code.trim() === '0192' || code.trim() === 'archive2026' || code.trim() === 'admin' || code.trim() === '040403') {
      setIsAdmin(true);
      localStorage.setItem(LOCAL_STORAGE_ADMIN_SESSION_KEY, 'true');
      return true;
    }
    return false;
  };

  const logout = async () => {
    if (auth) {
      try {
        await fbSignOut(auth);
      } catch (e) {
        console.warn(e);
      }
    }
    setCurrentUser(null);
    setIsAdmin(false);
    localStorage.removeItem(LOCAL_STORAGE_ADMIN_SESSION_KEY);
  };

  // Photo Management
  const addPhoto = async (newPhotoData: Omit<PhotoItem, 'id'>) => {
    const id = `photo_${Date.now()}`;
    const newPhoto: PhotoItem = {
      ...newPhotoData,
      id,
      isSample: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: currentUser?.uid || 'admin',
    };

    const updated = [newPhoto, ...photos];
    persistPhotosLocal(updated);

    if (db) {
      try {
        await setDoc(doc(db, 'photos', id), stripUndefined(newPhoto));
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `photos/${id}`);
      }
    }

    return newPhoto;
  };

  const updatePhoto = async (id: string, updates: Partial<PhotoItem>) => {
    const existing = photos.find((item) => item.id === id);
    const updatedItem: PhotoItem = stripUndefined({
      ...(existing || ({} as PhotoItem)),
      ...updates,
      id,
      updatedAt: new Date().toISOString(),
      isSample: false,
    });

    const updated = photos.map((item) => (item.id === id ? updatedItem : item));
    persistPhotosLocal(updated);

    if (db) {
      try {
        const docRef = doc(db, 'photos', id);
        await setDoc(docRef, updatedItem, { merge: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `photos/${id}`);
      }
    }
  };

  const deletePhoto = async (id: string) => {
    const updated = photos.filter((item) => item.id !== id);
    persistPhotosLocal(updated);

    if (db) {
      try {
        await deleteDoc(doc(db, 'photos', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `photos/${id}`);
      }
    }
  };

  // Video Management
  const addVideo = async (newVideoData: Omit<VideoItem, 'id'>) => {
    const id = `video_${Date.now()}`;
    const newVideo: VideoItem = stripUndefined({
      ...newVideoData,
      id,
      isSample: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: currentUser?.uid || 'admin',
    });

    const updated = [newVideo, ...videos];
    persistVideosLocal(updated);

    if (db) {
      try {
        await setDoc(doc(db, 'videos', id), newVideo);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `videos/${id}`);
      }
    }

    return newVideo;
  };

  const updateVideo = async (id: string, updates: Partial<VideoItem>) => {
    const existing = videos.find((item) => item.id === id);
    const updatedItem: VideoItem = stripUndefined({
      ...(existing || ({} as VideoItem)),
      ...updates,
      id,
      updatedAt: new Date().toISOString(),
      isSample: false,
    });

    const updated = videos.map((item) => (item.id === id ? updatedItem : item));
    persistVideosLocal(updated);

    if (db) {
      try {
        const docRef = doc(db, 'videos', id);
        await setDoc(docRef, updatedItem, { merge: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `videos/${id}`);
      }
    }
  };

  const deleteVideo = async (id: string) => {
    const updated = videos.filter((item) => item.id !== id);
    persistVideosLocal(updated);

    if (db) {
      try {
        await deleteDoc(doc(db, 'videos', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `videos/${id}`);
      }
    }
  };

  // Planning / PDF Document Management
  const addPlanning = async (newPlanningData: Omit<PlanningItem, 'id'>) => {
    const id = `plan_${Date.now()}`;
    const newPlanning: PlanningItem = stripUndefined({
      ...newPlanningData,
      id,
      isSample: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: currentUser?.uid || 'admin',
    });

    const updated = [newPlanning, ...plannings];
    persistPlanningsLocal(updated);

    if (db) {
      try {
        await setDoc(doc(db, 'plannings', id), newPlanning);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `plannings/${id}`);
        throw err;
      }
    }

    return newPlanning;
  };

  const updatePlanning = async (id: string, updates: Partial<PlanningItem>) => {
    const existing = plannings.find((item) => item.id === id);
    const updatedItem: PlanningItem = stripUndefined({
      ...(existing || ({} as PlanningItem)),
      ...updates,
      id,
      updatedAt: new Date().toISOString(),
      isSample: false,
    });

    const updated = plannings.map((item) => (item.id === id ? updatedItem : item));
    persistPlanningsLocal(updated);

    if (db) {
      try {
        const docRef = doc(db, 'plannings', id);
        await setDoc(docRef, updatedItem, { merge: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `plannings/${id}`);
        throw err;
      }
    }
  };

  const deletePlanning = async (id: string) => {
    const updated = plannings.filter((item) => item.id !== id);
    persistPlanningsLocal(updated);

    if (db) {
      try {
        await deleteDoc(doc(db, 'plannings', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `plannings/${id}`);
      }
    }
  };

  // Custom Category Persistence
  const addCustomCategory = async (section: CategorySection, categoryName: string) => {
    const trimmed = categoryName.trim();
    if (!trimmed || trimmed === 'Custom' || trimmed === 'ALL') return;

    const defaults =
      section === 'photo'
        ? DEFAULT_PHOTO_CATEGORIES
        : section === 'video'
        ? DEFAULT_VIDEO_CATEGORIES
        : DEFAULT_PLANNING_CATEGORIES;

    const existsInDefaults = defaults.some((d) => d.toLowerCase() === trimmed.toLowerCase());
    const existingList = customCategories[section] || [];
    const existsInCustom = existingList.some((c) => c.toLowerCase() === trimmed.toLowerCase());

    if (existsInDefaults || existsInCustom) {
      return;
    }

    const updated: CustomCategories = {
      ...customCategories,
      [section]: [...existingList, trimmed],
      updatedAt: new Date().toISOString(),
    };
    persistCategoriesLocal(updated);

    if (db) {
      try {
        await setDoc(doc(db, 'settings', 'categories'), updated, { merge: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'settings/categories');
      }
    }
  };

  const removeCustomCategory = async (section: CategorySection, categoryName: string) => {
    const existingList = customCategories[section] || [];
    const updated: CustomCategories = {
      ...customCategories,
      [section]: existingList.filter((c) => c !== categoryName),
      updatedAt: new Date().toISOString(),
    };
    persistCategoriesLocal(updated);

    if (db) {
      try {
        await setDoc(doc(db, 'settings', 'categories'), updated, { merge: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'settings/categories');
      }
    }
  };

  // Profile Management
  const updateProfile = async (newProfile: ProfileData) => {
    const updated = { ...newProfile, updatedAt: new Date().toISOString() };
    persistProfileLocal(updated);

    if (db) {
      try {
        await setDoc(doc(db, 'settings', 'profile'), updated);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'settings/profile');
      }
    }
  };

  // Public Project Inquiry Submission (callable by anyone without login)
  const submitInquiry = async (input: {
    category: InquiryCategory;
    name: string;
    email: string;
    phone?: string;
    timeline?: string;
    budget?: string;
    message: string;
    sourcePage: InquirySourcePage;
  }): Promise<ProjectInquiry> => {
    const id = `inq_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const now = new Date().toISOString();

    const name = input.name.trim().slice(0, 80);
    const email = input.email.trim().slice(0, 150);
    const message = input.message.trim().slice(0, 2000);
    const phone = input.phone?.trim().slice(0, 60) || '';
    const timeline = input.timeline?.trim().slice(0, 80) || '';
    const budget = input.budget?.trim().slice(0, 80) || '';

    // Strict payload matching firestore.rules isValidInquiry (no `id` inside doc body)
    const firestorePayload: Record<string, string> = {
      category: input.category,
      name,
      email,
      message,
      status: 'new',
      sourcePage: input.sourcePage,
      createdAt: now,
    };
    if (phone) firestorePayload.phone = phone;
    if (timeline) firestorePayload.timeline = timeline;
    if (budget) firestorePayload.budget = budget;

    const record: ProjectInquiry = {
      id,
      category: input.category,
      name,
      email,
      ...(phone ? { phone } : {}),
      ...(timeline ? { timeline } : {}),
      ...(budget ? { budget } : {}),
      message,
      status: 'new',
      sourcePage: input.sourcePage,
      createdAt: now,
    };

    if (db) {
      try {
        await setDoc(doc(db, 'inquiries', id), firestorePayload);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `inquiries/${id}`);
      }
    }

    persistInquiriesLocal([record, ...inquiries]);
    return record;
  };

  const updateInquiryStatus = async (id: string, status: InquiryStatus) => {
    const updatedAt = new Date().toISOString();
    const updated = inquiries.map((item) =>
      item.id === id ? { ...item, status, updatedAt } : item
    );
    persistInquiriesLocal(updated);

    if (db && isGoogleAdmin) {
      try {
        await updateDoc(doc(db, 'inquiries', id), { status, updatedAt });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `inquiries/${id}`);
      }
    }
  };

  const deleteInquiry = async (id: string) => {
    const updated = inquiries.filter((item) => item.id !== id);
    persistInquiriesLocal(updated);

    if (db && isGoogleAdmin) {
      try {
        await deleteDoc(doc(db, 'inquiries', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `inquiries/${id}`);
      }
    }
  };

  // Reset to initial sample data (Only triggered when admin explicitly clicks manual reset in Admin Console)
  const resetToSampleData = async () => {
    persistPhotosLocal(INITIAL_PHOTOS);
    persistVideosLocal(INITIAL_VIDEOS);
    persistProfileLocal(INITIAL_PROFILE);

    if (db) {
      try {
        for (const item of INITIAL_PHOTOS) {
          await setDoc(doc(db, 'photos', item.id), item);
        }
        for (const item of INITIAL_VIDEOS) {
          await setDoc(doc(db, 'videos', item.id), item);
        }
        await setDoc(doc(db, 'settings', 'profile'), INITIAL_PROFILE);
      } catch (e) {
        console.warn('Manual reset sample notice:', e);
      }
    }
  };

  return {
    currentUser,
    isAdmin,
    isGoogleAdmin,
    photos,
    videos,
    plannings,
    customCategories,
    profile,
    inquiries,
    loading,
    syncStatus,
    loginWithGoogle,
    loginWithPasscode,
    logout,
    addPhoto,
    updatePhoto,
    deletePhoto,
    addVideo,
    updateVideo,
    deleteVideo,
    addPlanning,
    updatePlanning,
    deletePlanning,
    addCustomCategory,
    removeCustomCategory,
    updateProfile,
    submitInquiry,
    updateInquiryStatus,
    deleteInquiry,
    resetToSampleData,
  };
}
