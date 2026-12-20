import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PageTab, PhotoItem, VideoItem, PlanningItem } from './types';
import { useArchiveStore } from './lib/store';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { PhotoView } from './components/PhotoView';
import { VideoView } from './components/VideoView';
import { PlanningView } from './components/PlanningView';
import { AboutView } from './components/AboutView';
import { AdminView } from './components/AdminView';
import { PhotoModal } from './components/PhotoModal';
import { VideoModal } from './components/VideoModal';
import { PlanningModal } from './components/PlanningModal';

export default function App() {
  const [currentTab, setCurrentTab] = useState<PageTab>('HOME');

  const {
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
  } = useArchiveStore();

  // Active Lightbox / Theater / Document Modals
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoItem | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);
  const [selectedPlanning, setSelectedPlanning] = useState<PlanningItem | null>(null);

  // Photo Navigation in Modal
  const activePhotoIndex = selectedPhoto
    ? photos.findIndex((p) => p.id === selectedPhoto.id)
    : -1;
  const hasPrevPhoto = activePhotoIndex > 0;
  const hasNextPhoto = activePhotoIndex !== -1 && activePhotoIndex < photos.length - 1;

  const handlePrevPhoto = () => {
    if (hasPrevPhoto) {
      setSelectedPhoto(photos[activePhotoIndex - 1]);
    }
  };

  const handleNextPhoto = () => {
    if (hasNextPhoto) {
      setSelectedPhoto(photos[activePhotoIndex + 1]);
    }
  };

  // Video Navigation in Modal
  const activeVideoIndex = selectedVideo
    ? videos.findIndex((v) => v.id === selectedVideo.id)
    : -1;
  const hasPrevVideo = activeVideoIndex > 0;
  const hasNextVideo = activeVideoIndex !== -1 && activeVideoIndex < videos.length - 1;

  const handlePrevVideo = () => {
    if (hasPrevVideo) {
      setSelectedVideo(videos[activeVideoIndex - 1]);
    }
  };

  const handleNextVideo = () => {
    if (hasNextVideo) {
      setSelectedVideo(videos[activeVideoIndex + 1]);
    }
  };

  // Planning Navigation in Modal
  const activePlanningIndex = selectedPlanning
    ? plannings.findIndex((p) => p.id === selectedPlanning.id)
    : -1;
  const hasPrevPlanning = activePlanningIndex > 0;
  const hasNextPlanning = activePlanningIndex !== -1 && activePlanningIndex < plannings.length - 1;

  const handlePrevPlanning = () => {
    if (hasPrevPlanning) {
      setSelectedPlanning(plannings[activePlanningIndex - 1]);
    }
  };

  const handleNextPlanning = () => {
    if (hasNextPlanning) {
      setSelectedPlanning(plannings[activePlanningIndex + 1]);
    }
  };

  const handleSelectTab = (tab: PageTab) => {
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const totalWorks = photos.length + videos.length + plannings.length;

  return (
    <div className="min-h-screen bg-white text-[#111111] flex flex-col font-sans selection:bg-[#111111] selection:text-white">
      {/* Top Header */}
      <Header
        currentTab={currentTab}
        onSelectTab={handleSelectTab}
        isAdmin={isAdmin}
        totalItems={totalWorks}
        onLogout={logout}
      />

      {/* Main View Router with Smooth Cross-Fade */}
      <main className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="w-full h-full"
          >
            {currentTab === 'HOME' && (
              <HomeView
                photos={photos}
                videos={videos}
                plannings={plannings}
                onSelectTab={handleSelectTab}
                onSelectPhoto={(photo) => setSelectedPhoto(photo)}
                onSelectVideo={(video) => setSelectedVideo(video)}
                onSelectPlanning={(planning) => setSelectedPlanning(planning)}
              />
            )}

            {currentTab === 'PHOTO' && (
              <PhotoView
                photos={photos}
                onSelectPhoto={(photo) => setSelectedPhoto(photo)}
                onGoToUpload={() => handleSelectTab('ADMIN')}
                isAdmin={isAdmin}
                contactEmail={profile.email}
                onSubmitInquiry={submitInquiry}
              />
            )}

            {currentTab === 'VIDEO' && (
              <VideoView
                videos={videos}
                onSelectVideo={(video) => setSelectedVideo(video)}
                onGoToUpload={() => handleSelectTab('ADMIN')}
                isAdmin={isAdmin}
                contactEmail={profile.email}
                onSubmitInquiry={submitInquiry}
              />
            )}

            {currentTab === 'PLANNING' && (
              <PlanningView
                plannings={plannings}
                onSelectPlanning={(planning) => setSelectedPlanning(planning)}
                onGoToUpload={() => handleSelectTab('ADMIN')}
                isAdmin={isAdmin}
                contactEmail={profile.email}
                onSubmitInquiry={submitInquiry}
              />
            )}

            {currentTab === 'ABOUT' && (
              <AboutView
                profile={profile}
                isAdmin={isAdmin}
                videoCount={videos.length}
                planningCount={plannings.length}
                photoCount={photos.length}
                onSelectTab={handleSelectTab}
                onGoToEditProfile={() => handleSelectTab('ADMIN')}
                onSubmitInquiry={submitInquiry}
              />
            )}

            {currentTab === 'ADMIN' && (
              <AdminView
                isAdmin={isAdmin}
                isGoogleAdmin={isGoogleAdmin}
                currentUserEmail={currentUser?.email}
                photos={photos}
                videos={videos}
                plannings={plannings}
                customCategories={customCategories}
                profile={profile}
                inquiries={inquiries}
                onLoginGoogle={loginWithGoogle}
                onLoginPasscode={loginWithPasscode}
                onLogout={logout}
                onAddPhoto={addPhoto}
                onUpdatePhoto={updatePhoto}
                onDeletePhoto={deletePhoto}
                onAddVideo={addVideo}
                onUpdateVideo={updateVideo}
                onDeleteVideo={deleteVideo}
                onAddPlanning={addPlanning}
                onUpdatePlanning={updatePlanning}
                onDeletePlanning={deletePlanning}
                onAddCustomCategory={addCustomCategory}
                onRemoveCustomCategory={removeCustomCategory}
                onUpdateProfile={updateProfile}
                onUpdateInquiryStatus={updateInquiryStatus}
                onDeleteInquiry={deleteInquiry}
                onResetSamples={resetToSampleData}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Modals with Smooth Cinematic Fade & Scale */}
      <AnimatePresence>
        {selectedPhoto && (
          <PhotoModal
            photo={selectedPhoto}
            onClose={() => setSelectedPhoto(null)}
            onPrev={handlePrevPhoto}
            onNext={handleNextPhoto}
            hasPrev={hasPrevPhoto}
            hasNext={hasNextPhoto}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedVideo && (
          <VideoModal
            video={selectedVideo}
            onClose={() => setSelectedVideo(null)}
            onPrev={handlePrevVideo}
            onNext={handleNextVideo}
            hasPrev={hasPrevVideo}
            hasNext={hasNextVideo}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedPlanning && (
          <PlanningModal
            planning={selectedPlanning}
            onClose={() => setSelectedPlanning(null)}
            onPrev={handlePrevPlanning}
            onNext={handleNextPlanning}
            hasPrev={hasPrevPlanning}
            hasNext={hasNextPlanning}
          />
        )}
      </AnimatePresence>

      {/* Footer */}
      <Footer onSelectTab={handleSelectTab} isAdmin={isAdmin} />
    </div>
  );
}
