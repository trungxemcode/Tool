import React from 'react';
import { GenerationOptions, BackgroundMode, QualityMode } from '../types';
import { Layers, Zap, Star, Sun, Moon, Palette } from 'lucide-react';

interface OptionsPanelProps {
  options: GenerationOptions;
  onChange: (newOptions: GenerationOptions) => void;
}

export const OptionsPanel: React.FC<OptionsPanelProps> = ({ options, onChange }) => {
  
  const toggleShadow = () => onChange({ ...options, hasShadow: !options.hasShadow });
  
  const setQuality = (q: QualityMode) => onChange({ ...options, quality: q });
  
  const setBackground = (bg: BackgroundMode) => onChange({ ...options, background: bg });

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg space-y-5">
      
      {/* Label */}
      <div className="flex items-center gap-2 text-brand-400 font-semibold uppercase tracking-wider text-xs border-b border-slate-800 pb-2">
         <span className="bg-brand-500/10 px-2 py-1 rounded">Tùy chỉnh</span>
         <span>Cấu hình Render</span>
      </div>

      {/* 1. Quality & Shadow Row */}
      <div className="grid grid-cols-2 gap-4">
        
        {/* Quality */}
        <div className="space-y-2">
          <span className="text-xs text-slate-500 font-medium ml-1">Chất lượng</span>
          <div className="flex p-1 bg-slate-950 rounded-lg border border-slate-800">
            <button
              onClick={() => setQuality('standard')}
              className={`flex-1 py-1.5 px-2 rounded-md text-xs font-medium flex items-center justify-center gap-1 transition-all ${
                options.quality === 'standard' 
                  ? 'bg-slate-700 text-white shadow' 
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Zap size={12} /> Nhanh
            </button>
            <button
              onClick={() => setQuality('hd')}
              className={`flex-1 py-1.5 px-2 rounded-md text-xs font-medium flex items-center justify-center gap-1 transition-all ${
                options.quality === 'hd' 
                  ? 'bg-brand-600 text-white shadow' 
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Star size={12} /> HD
            </button>
          </div>
        </div>

        {/* Shadow */}
        <div className="space-y-2">
          <span className="text-xs text-slate-500 font-medium ml-1">Đổ bóng</span>
          <button
            onClick={toggleShadow}
            className={`w-full h-[34px] rounded-lg border flex items-center justify-center gap-2 text-xs font-medium transition-all ${
              options.hasShadow
                ? 'bg-slate-700 border-slate-600 text-white shadow-inner'
                : 'bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700'
            }`}
          >
            {options.hasShadow ? (
               <>
                 <Layers size={14} className="text-brand-400" /> Có bóng
               </>
            ) : (
               <>
                 <Layers size={14} className="opacity-50" /> Không bóng
               </>
            )}
          </button>
        </div>
      </div>

      {/* 2. Background Selector */}
      <div className="space-y-2">
        <span className="text-xs text-slate-500 font-medium ml-1 flex items-center gap-1">
          <Palette size={12} /> Màu nền
        </span>
        <div className="grid grid-cols-4 gap-2">
          {[
            { id: 'studio', label: 'Studio', color: 'bg-gradient-to-br from-slate-700 to-slate-900' },
            { id: 'white', label: 'Trắng', color: 'bg-white' },
            { id: 'gray', label: 'Xám', color: 'bg-gray-500' },
            { id: 'black', label: 'Đen', color: 'bg-black' },
          ].map((bg) => (
            <button
              key={bg.id}
              onClick={() => setBackground(bg.id as BackgroundMode)}
              className={`group relative h-10 rounded-lg border-2 overflow-hidden transition-all ${
                options.background === bg.id
                  ? 'border-brand-500 shadow-[0_0_10px_rgba(14,165,233,0.3)] scale-105 z-10'
                  : 'border-slate-800 hover:border-slate-600 opacity-70 hover:opacity-100'
              }`}
              title={bg.label}
            >
              <div className={`w-full h-full ${bg.color}`}></div>
              {options.background === bg.id && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-brand-500 shadow border border-white"></div>
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

    </div>
  );
};
