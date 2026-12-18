import React, { useRef, useState } from 'react';
import { Upload, Image as ImageIcon, X } from 'lucide-react';

interface ImageUploaderProps {
  currentImage: string | null;
  onImageSelect: (base64: string) => void;
  onClear: () => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ currentImage, onImageSelect, onClear }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    processFile(file);
  };

  const processFile = (file: File | undefined) => {
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      alert('Vui lòng chỉ tải lên file ảnh.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      onImageSelect(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    processFile(file);
  };

  return (
    <div className="w-full">
      {!currentImage ? (
        <div
          className={`border-2 border-dashed rounded-2xl h-64 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 ${
            isDragging 
              ? 'border-brand-500 bg-brand-500/10' 
              : 'border-slate-600 hover:border-brand-400 hover:bg-slate-800'
          }`}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*"
            onChange={handleFileChange}
          />
          <div className="bg-slate-700 p-4 rounded-full mb-4">
            <Upload className="w-8 h-8 text-brand-400" />
          </div>
          <p className="text-lg font-medium text-slate-200">Tải ảnh gốc lên</p>
          <p className="text-sm text-slate-500 mt-2">Kéo thả hoặc nhấp để chọn (JPG, PNG)</p>
        </div>
      ) : (
        <div className="relative group rounded-2xl overflow-hidden border border-slate-700 bg-slate-900">
          <img 
            src={currentImage} 
            alt="Original" 
            className="w-full h-64 object-contain"
          />
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <button 
              onClick={onClear}
              className="bg-red-500/90 text-white px-4 py-2 rounded-full flex items-center gap-2 hover:bg-red-600 transition-colors"
            >
              <X size={18} /> Xóa ảnh
            </button>
          </div>
          <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold text-white flex items-center gap-2 border border-white/10">
            <ImageIcon size={14} /> Ảnh gốc
          </div>
        </div>
      )}
    </div>
  );
};
