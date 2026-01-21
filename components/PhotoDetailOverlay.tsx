
import React from 'react';
import { motion } from 'framer-motion';
import { X, MapPin, Calendar, Camera, Share2, Download } from 'lucide-react';
import { Photo } from '../types';

interface PhotoDetailOverlayProps {
  photo: Photo;
  onClose: () => void;
}

const PhotoDetailOverlay: React.FC<PhotoDetailOverlayProps> = ({ photo, onClose }) => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-background-dark/95 backdrop-blur-2xl flex items-center justify-center p-6 md:p-12 overflow-y-auto"
      onClick={onClose}
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.9, y: 20, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="max-w-6xl w-full bg-white/5 border border-white/10 rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 bg-black/40 hover:bg-black/60 text-white/70 hover:text-white rounded-full transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Image Container */}
        <div className="flex-1 min-h-[300px] md:min-h-0 bg-neutral-900 flex items-center justify-center overflow-hidden">
          <motion.img 
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            src={photo.url} 
            alt={photo.title}
            className="w-full h-full object-cover md:object-contain select-none"
          />
        </div>

        {/* Content Section */}
        <div className="w-full md:w-[400px] p-8 md:p-12 flex flex-col justify-center gap-8 border-l border-white/5">
          <div className="space-y-4">
            <motion.h3 
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-4xl font-bold tracking-tight text-white leading-tight"
            >
              {photo.title}
            </motion.h3>
            
            <motion.div 
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col gap-3 text-primary text-sm font-medium"
            >
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                {photo.location}
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                {photo.date}
              </div>
            </motion.div>
          </div>

          <motion.p 
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-white/60 text-sm leading-relaxed"
          >
            {photo.description}
          </motion.p>

          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex flex-wrap gap-4 pt-4"
          >
            <button className="flex-1 bg-primary text-background-dark font-bold py-3 px-6 rounded-xl hover:brightness-110 transition-all flex items-center justify-center gap-2 text-sm shadow-lg shadow-primary/20">
              <Download className="w-4 h-4" />
              High Res
            </button>
            <button className="p-3 border border-white/20 hover:bg-white/5 rounded-xl transition-all text-white/70 hover:text-white">
              <Share2 className="w-5 h-5" />
            </button>
            <button className="p-3 border border-white/20 hover:bg-white/5 rounded-xl transition-all text-white/70 hover:text-white">
              <Camera className="w-5 h-5" />
            </button>
          </motion.div>

          <div className="pt-8 mt-auto border-t border-white/5 flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-white/20">
            <span>ISO 100 • 50mm • f/1.8</span>
            <span>Metadata: EXIF 2.3</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default PhotoDetailOverlay;
