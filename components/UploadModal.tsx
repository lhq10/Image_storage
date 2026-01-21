
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, ImageIcon, MapPin, Calendar, Layers, Trash2, Check, Github, Info } from 'lucide-react';
import { Photo } from '../types';

interface PendingPhoto {
  id: string;
  url: string;
  file: File;
  title: string;
}

interface UploadModalProps {
  onClose: () => void;
  onUpload: (photos: Photo[]) => void;
}

const UploadModal: React.FC<UploadModalProps> = ({ onClose, onUpload }) => {
  const [step, setStep] = useState<'upload' | 'details' | 'success'>('upload');
  const [pendingPhotos, setPendingPhotos] = useState<PendingPhoto[]>([]);
  const [commonData, setCommonData] = useState({
    location: '',
    date: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
    description: ''
  });

  const handleFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []) as File[];
    if (files.length > 0) {
      const newPending = files.map(file => ({
        id: Math.random().toString(36).substr(2, 9),
        url: URL.createObjectURL(file),
        file,
        title: file.name.split('.')[0]
      }));
      setPendingPhotos(prev => [...prev, ...newPending]);
      setStep('details');
    }
  };

  const removePhoto = (id: string) => {
    setPendingPhotos(prev => {
      const filtered = prev.filter(p => p.id !== id);
      if (filtered.length === 0) setStep('upload');
      return filtered;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Chuyển đổi ảnh sang Base64 để lưu vào LocalStorage (chỉ dùng cho demo/tạm thời)
    const photosToUpload: Photo[] = await Promise.all(pendingPhotos.map(async (p) => {
      return new Promise<Photo>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve({
            id: p.id,
            url: reader.result as string,
            title: p.title,
            location: commonData.location || 'Unknown',
            date: commonData.date,
            description: commonData.description || 'New memory added locally.'
          });
        };
        reader.readAsDataURL(p.file);
      });
    }));

    onUpload(photosToUpload);
    setStep('success');
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-background-dark/80 backdrop-blur-xl">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-2xl bg-background-dark border border-white/10 rounded-[2rem] overflow-hidden shadow-2xl relative flex flex-col"
      >
        <button onClick={onClose} className="absolute top-6 right-6 text-white/40 hover:text-white z-20">
          <X className="w-5 h-5" />
        </button>

        <div className="p-8 md:p-10">
          {step === 'upload' && (
            <div className="space-y-8">
              <div className="flex flex-col items-center text-center gap-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <Layers className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-2xl font-bold">Add New Moments</h3>
                <p className="text-white/40 text-sm max-w-sm">
                  Images added here are saved to your browser's local storage. To save vĩnh viễn on GitHub, update <b>constants.ts</b>.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <label className="cursor-pointer group">
                  <input type="file" className="hidden" accept="image/*" multiple onChange={handleFilesChange} />
                  <div className="border-2 border-dashed border-white/10 group-hover:border-primary/50 rounded-2xl p-10 flex flex-col items-center gap-3 transition-all">
                    <ImageIcon className="w-8 h-8 text-white/20 group-hover:text-primary" />
                    <span className="text-sm font-bold text-white/40 group-hover:text-white">Select Images</span>
                  </div>
                </label>
                
                <div className="bg-white/5 p-4 rounded-xl flex gap-3 items-start">
                  <Info className="w-4 h-4 text-primary mt-1 shrink-0" />
                  <div className="text-[10px] text-white/50 leading-relaxed uppercase tracking-wider">
                    Tip: For best performance on GitHub, host your images on <b>Imgur</b> or <b>PostImages</b> and paste URLs into the code.
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 'details' && (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto p-2">
                {pendingPhotos.map((photo) => (
                  <div key={photo.id} className="relative w-20 h-20 rounded-lg overflow-hidden shrink-0">
                    <img src={photo.url} className="w-full h-full object-cover" />
                    <button type="button" onClick={() => removePhoto(photo.id)} className="absolute top-1 right-1 p-1 bg-red-500 rounded-md">
                      <Trash2 className="w-2 h-2 text-white" />
                    </button>
                  </div>
                ))}
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest text-white/40 ml-2">Location</label>
                  <input required placeholder="e.g. Da Lat, Vietnam" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm" value={commonData.location} onChange={(e) => setCommonData({ ...commonData, location: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest text-white/40 ml-2">Date</label>
                  <input required placeholder="e.g. Feb 2024" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm" value={commonData.date} onChange={(e) => setCommonData({ ...commonData, date: e.target.value })} />
                </div>
              </div>

              <button type="submit" className="w-full bg-primary text-background-dark font-black py-4 rounded-xl shadow-xl hover:scale-[1.02] transition-transform">
                Preview in Gallery
              </button>
            </form>
          )}

          {step === 'success' && (
            <div className="flex flex-col items-center text-center gap-6 py-10">
              <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center">
                <Check className="w-8 h-8 text-green-500" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold">Added to Preview!</h3>
                <p className="text-white/40 text-xs">These photos will stay here as long as you use this browser.</p>
              </div>
              <div className="w-full border-t border-white/10 pt-6 mt-4">
                <p className="text-[10px] uppercase tracking-widest text-primary mb-4">How to save permanently?</p>
                <div className="flex items-center gap-3 bg-white/5 p-4 rounded-xl text-left">
                  <Github className="w-5 h-5 text-white/60" />
                  <p className="text-[11px] text-white/70 leading-relaxed">
                    1. Open your <b>constants.ts</b> file.<br/>
                    2. Add a new object to <b>INITIAL_PHOTOS</b>.<br/>
                    3. Commit and Push to GitHub.
                  </p>
                </div>
              </div>
              <button onClick={onClose} className="text-white/40 hover:text-white text-xs font-bold uppercase tracking-widest mt-4">Close Window</button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default UploadModal;
