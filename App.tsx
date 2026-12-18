import React, { useState } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { RotationController3D } from './components/RotationController3D';
import { OptionsPanel } from './components/OptionsPanel';
import { generateRotatedImage } from './services/geminiService';
import { GenerationStatus, Rotation3DState, GenerationOptions } from './types';
import { ArrowRight, Loader2, Sparkles, Download, RotateCcw, Info, Box } from 'lucide-react';

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  
  // State
  const [rotation, setRotation] = useState<Rotation3DState>({ azimuth: 0, elevation: 0 });
  const [options, setOptions] = useState<GenerationOptions>({
    hasShadow: true,
    quality: 'hd',
    background: 'studio'
  });
  
  const [description, setDescription] = useState<string>("");
  const [status, setStatus] = useState<GenerationStatus>(GenerationStatus.IDLE);
  const [errorMsg, setErrorMsg] = useState<string>("");

  const handleGenerate = async () => {
    if (!originalImage) return;

    setStatus(GenerationStatus.LOADING);
    setGeneratedImage(null);
    setErrorMsg("");

    try {
      // Pass both rotation and options
      const result = await generateRotatedImage(originalImage, rotation, options, description);
      setGeneratedImage(result);
      setStatus(GenerationStatus.SUCCESS);
    } catch (error: any) {
      console.error(error);
      setStatus(GenerationStatus.ERROR);
      setErrorMsg(error.message || "Đã xảy ra lỗi khi tạo ảnh.");
    }
  };

  const downloadImage = () => {
    if (generatedImage) {
      const link = document.createElement('a');
      link.href = generatedImage;
      link.download = `3d-view-${options.quality}-${options.background}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-brand-500/30">
      
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-400 to-indigo-600 flex items-center justify-center shadow-lg shadow-brand-500/20">
              <Box size={20} className="text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              360° AI Vision 3D
            </h1>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-500 bg-slate-800/50 px-3 py-1.5 rounded-full border border-slate-700">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            Powered by Gemini 2.5
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 pb-20">
        
        {/* Intro */}
        <div className="text-center mb-10 space-y-2">
          <h2 className="text-3xl md:text-4xl font-bold text-white">
            Điều khiển góc nhìn 3D
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Tùy chỉnh góc độ, ánh sáng và phông nền để tạo ra hình ảnh hoàn hảo.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Controls */}
          <div className="lg:col-span-5 space-y-8">
            
            {/* 1. Upload Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-brand-400 font-semibold uppercase tracking-wider text-xs">
                <span className="bg-brand-500/10 px-2 py-1 rounded">Bước 1</span>
                <span>Chọn Hình Ảnh</span>
              </div>
              <ImageUploader 
                currentImage={originalImage} 
                onImageSelect={setOriginalImage}
                onClear={() => {
                  setOriginalImage(null);
                  setGeneratedImage(null);
                  setStatus(GenerationStatus.IDLE);
                }}
              />
            </div>

            {/* 2. Controls Section */}
            <div className={`space-y-6 transition-all duration-500 ${!originalImage ? 'opacity-50 grayscale pointer-events-none' : 'opacity-100'}`}>
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
                 <div className="flex items-center gap-2 text-brand-400 font-semibold uppercase tracking-wider text-xs">
                  <span className="bg-brand-500/10 px-2 py-1 rounded">Bước 2</span>
                  <span>Thiết lập 3D</span>
                </div>

                {/* 3D Controller */}
                <div className="flex justify-center py-2">
                  <RotationController3D 
                    value={rotation} 
                    onChange={setRotation} 
                    size={240} 
                  />
                </div>
                
                {/* Options Panel (Taskbar) */}
                <OptionsPanel options={options} onChange={setOptions} />

                {/* Text Prompt */}
                <div className="space-y-2">
                  <label className="block text-xs font-medium text-slate-400 ml-1">
                    Ghi chú thêm (Optional)
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="VD: Ánh sáng tím neon..."
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all placeholder:text-slate-600"
                    />
                    <Info size={16} className="absolute right-3 top-3.5 text-slate-600" />
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={handleGenerate}
                disabled={status === GenerationStatus.LOADING}
                className={`w-full py-4 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center gap-2 transition-all transform active:scale-95 ${
                  status === GenerationStatus.LOADING
                    ? 'bg-slate-700 cursor-not-allowed text-slate-400'
                    : 'bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white shadow-brand-500/25 hover:shadow-brand-500/40'
                }`}
              >
                {status === GenerationStatus.LOADING ? (
                  <>
                    <Loader2 className="animate-spin" /> Đang Render...
                  </>
                ) : (
                  <>
                    <Sparkles className="fill-current" size={20} /> Tạo Góc Nhìn Mới
                  </>
                )}
              </button>
            </div>

          </div>

          {/* Center Column: Arrow */}
          <div className="hidden lg:flex lg:col-span-1 h-full items-center justify-center pt-64">
             <ArrowRight className={`text-slate-700 transition-all duration-500 ${status === GenerationStatus.LOADING ? 'animate-pulse text-brand-500' : ''}`} size={48} />
          </div>

          {/* Right Column: Result */}
          <div className="lg:col-span-6">
             <div className="flex items-center gap-2 text-brand-400 font-semibold uppercase tracking-wider text-xs mb-4">
                <span className="bg-brand-500/10 px-2 py-1 rounded">Kết Quả</span>
                <span>Ảnh Render</span>
              </div>

            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-2 min-h-[600px] flex flex-col relative overflow-hidden">
              
              {/* Background Pattern */}
              <div className="absolute inset-0 opacity-20 pointer-events-none" 
                   style={{ 
                     backgroundImage: 'linear-gradient(rgba(56,189,248,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.1) 1px, transparent 1px)', 
                     backgroundSize: '40px 40px' 
                   }}>
              </div>

              {generatedImage ? (
                <div className="relative flex-1 rounded-2xl overflow-hidden group bg-black flex items-center justify-center">
                  <img 
                    src={generatedImage} 
                    alt="Generated 3D View" 
                    className="max-h-[700px] w-full object-contain"
                  />
                   <div className="absolute bottom-6 right-6 flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                     <div className="bg-black/60 backdrop-blur text-white px-4 py-2 rounded-lg text-sm font-medium border border-white/10 flex flex-col text-right min-w-[120px]">
                       <span className="text-brand-300 font-bold">{rotation.azimuth}° / {rotation.elevation}°</span>
                       <span className="text-[10px] text-slate-300 uppercase mt-0.5">{options.quality} • {options.background}</span>
                     </div>
                     <button 
                      onClick={downloadImage}
                      className="bg-brand-500 hover:bg-brand-400 text-white px-4 py-2 rounded-lg font-medium shadow-lg flex items-center gap-2 transition-colors h-full"
                     >
                       <Download size={18} />
                     </button>
                   </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-500 gap-4">
                   {status === GenerationStatus.LOADING ? (
                     <div className="text-center space-y-4 z-10">
                       <div className="relative w-24 h-24 mx-auto animate-spin-slow">
                         <Box className="w-full h-full text-brand-500/50" />
                       </div>
                       <p className="animate-pulse font-medium text-brand-400">Đang render góc nhìn mới...</p>
                       <p className="text-xs text-slate-600">Áp dụng: {options.quality === 'hd' ? 'Chất lượng cao' : 'Tiêu chuẩn'} | {options.hasShadow ? 'Có bóng' : 'Không bóng'}</p>
                     </div>
                   ) : status === GenerationStatus.ERROR ? (
                     <div className="text-center max-w-md px-6">
                       <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                         <span className="text-2xl">⚠️</span>
                       </div>
                       <h3 className="text-red-400 font-bold mb-2">Đã xảy ra lỗi</h3>
                       <p className="text-sm">{errorMsg}</p>
                     </div>
                   ) : (
                     <>
                        <div className="w-24 h-24 rounded-full bg-slate-800 flex items-center justify-center mb-2">
                           <Box className="text-slate-600" size={40} />
                        </div>
                        <p>Ảnh kết quả 3D sẽ xuất hiện ở đây</p>
                     </>
                   )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
