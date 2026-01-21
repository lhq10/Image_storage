
import React, { useState, Suspense, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, Stars } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe } from 'lucide-react';
import { INITIAL_PHOTOS } from './constants';
import { Photo } from './types';

// Components
import Header from './components/Header';
import PhotoSphere from './components/PhotoSphere';
import PhotoDetailOverlay from './components/PhotoDetailOverlay';
import UploadModal from './components/UploadModal';
import GalleryView from './components/GalleryView';

const AmbientLight = 'ambientLight' as any;
const PointLight = 'pointLight' as any;

type ViewMode = 'sphere' | 'galleries';

const App: React.FC = () => {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('sphere');

  useEffect(() => {
    // Tải dữ liệu từ LocalStorage (ảnh đã upload tạm) + INITIAL_PHOTOS
    const savedPhotos = localStorage.getItem('ethereal_moments_data');
    if (savedPhotos) {
      const localData = JSON.parse(savedPhotos);
      setPhotos([...localData, ...INITIAL_PHOTOS]);
    } else {
      setPhotos(INITIAL_PHOTOS);
    }
    
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleLocalUpload = (newPhotos: Photo[]) => {
    const updatedPhotos = [...newPhotos, ...photos];
    setPhotos(updatedPhotos);
    
    // Lưu những ảnh mới vào LocalStorage để không mất khi F5 (chỉ trên máy này)
    const currentLocal = JSON.parse(localStorage.getItem('ethereal_moments_data') || '[]');
    localStorage.setItem('ethereal_moments_data', JSON.stringify([...newPhotos, ...currentLocal]));
  };

  return (
    <div className="relative h-screen w-full bg-background-dark text-white overflow-hidden font-sans">
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-background-dark flex flex-col items-center justify-center"
          >
            <motion.div
              animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-16 h-16 border-t-2 border-primary rounded-full"
            />
            <h2 className="mt-6 text-primary font-bold tracking-[0.3em] uppercase text-xs">Loading Memories</h2>
          </motion.div>
        )}
      </AnimatePresence>

      <Header 
        onUploadClick={() => setIsUploadOpen(true)} 
        viewMode={viewMode}
        onViewChange={setViewMode}
      />

      <main className="relative w-full h-full pt-20">
        <AnimatePresence mode="wait">
          {viewMode === 'sphere' ? (
            <motion.div 
              key="sphere-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-0"
            >
              <Canvas dpr={[1, 2]} className="bg-transparent">
                <PerspectiveCamera makeDefault position={[0, 0, 15]} fov={50} />
                <Suspense fallback={null}>
                  <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
                  <AmbientLight intensity={0.5} />
                  <PointLight position={[10, 10, 10]} intensity={1} />
                  <Environment preset="city" />
                  
                  {photos.length > 0 && (
                    <PhotoSphere 
                      photos={photos} 
                      onSelectPhoto={(p) => setSelectedPhoto(p)} 
                    />
                  )}

                  <OrbitControls 
                    enablePan={false}
                    enableZoom={true}
                    minDistance={5}
                    maxDistance={25}
                    autoRotate={!selectedPhoto}
                    autoRotateSpeed={0.5}
                  />
                </Suspense>
              </Canvas>

              <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
                <div className="flex items-center gap-3 px-6 py-2 rounded-full bg-white/5 backdrop-blur-md border border-white/10 text-white/40 text-[10px] uppercase tracking-[0.2em]">
                  <Globe className="w-3 h-3 text-primary animate-pulse" />
                  {photos.length} Total Moments
                </div>
              </div>
            </motion.div>
          ) : (
            <GalleryView 
              key="gallery-view" 
              photos={photos} 
              onSelectPhoto={(p) => setSelectedPhoto(p)} 
            />
          )}
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {selectedPhoto && (
          <PhotoDetailOverlay 
            photo={selectedPhoto} 
            onClose={() => setSelectedPhoto(null)} 
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isUploadOpen && (
          <UploadModal 
            onClose={() => setIsUploadOpen(false)} 
            onUpload={handleLocalUpload} 
          />
        )}
      </AnimatePresence>
      
      <footer className="fixed bottom-0 left-0 w-full px-6 py-4 flex flex-col md:flex-row items-center justify-between text-white/30 text-[10px] uppercase tracking-widest bg-gradient-to-t from-background-dark to-transparent pointer-events-none">
        <div className="pointer-events-auto">
          <span className="text-primary/50">GitHub Static Mode</span>
        </div>
        <p className="hidden lg:block">© 2024 Captured on GitHub</p>
      </footer>
    </div>
  );
};

export default App;
