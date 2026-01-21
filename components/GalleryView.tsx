
import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Calendar, ExternalLink } from 'lucide-react';
import { Photo } from '../types';

interface GalleryViewProps {
  photos: Photo[];
  onSelectPhoto: (photo: Photo) => void;
}

const GalleryView: React.FC<GalleryViewProps> = ({ photos, onSelectPhoto }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="w-full h-full overflow-y-auto px-6 md:px-12 pb-32 pt-10 scroll-smooth"
    >
      <div className="max-w-7xl mx-auto space-y-12">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-white/40 text-[10px] uppercase tracking-[0.5em] mb-2 font-bold">Archives</h2>
            <h1 className="text-4xl md:text-5xl font-light tracking-tight">The <span className="font-bold">Collection</span></h1>
          </div>
          <p className="text-white/30 text-xs tracking-widest uppercase">
            {photos.length} Captured Memories
          </p>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
          {photos.map((photo, index) => (
            <motion.div
              key={photo.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ y: -10 }}
              onClick={() => onSelectPhoto(photo)}
              className="group cursor-pointer"
            >
              <div className="relative aspect-[4/5] rounded-2xl overflow-hidden border border-white/10 bg-white/5 shadow-2xl">
                <img 
                  src={photo.url} 
                  alt={photo.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                
                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-background-dark/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                  <div className="space-y-2 translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                    <div className="flex items-center gap-2 text-primary text-[10px] font-bold uppercase tracking-widest">
                      <ExternalLink className="w-3 h-3" />
                      View Details
                    </div>
                    <h3 className="text-xl font-bold text-white">{photo.title}</h3>
                  </div>
                </div>
              </div>
              
              <div className="mt-4 space-y-2">
                <h3 className="text-sm font-semibold text-white/90 group-hover:text-primary transition-colors truncate">
                  {photo.title}
                </h3>
                <div className="flex items-center justify-between text-[10px] text-white/40 uppercase tracking-widest">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {photo.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {photo.date}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default GalleryView;
