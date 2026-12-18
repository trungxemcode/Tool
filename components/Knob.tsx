import React, { useState, useRef, useEffect, useCallback } from 'react';
import { KnobProps } from '../types';

export const Knob: React.FC<KnobProps> = ({ value, onChange, size = 200 }) => {
  const knobRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const calculateAngle = useCallback((clientX: number, clientY: number) => {
    if (!knobRef.current) return;

    const rect = knobRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const deltaX = clientX - centerX;
    const deltaY = clientY - centerY;

    // atan2 returns angle in radians from -PI to PI
    // We want 0 at top (12 o'clock)
    // Standard atan2 0 is at 3 o'clock (positive X axis)
    
    let angleRad = Math.atan2(deltaY, deltaX);
    let angleDeg = angleRad * (180 / Math.PI);

    // Adjust so 0 is top
    angleDeg = angleDeg + 90;

    // Normalize to 0-360
    if (angleDeg < 0) {
      angleDeg += 360;
    }

    return Math.round(angleDeg);
  }, []);

  const handleStart = () => setIsDragging(true);
  
  const handleEnd = () => setIsDragging(false);

  const handleMove = useCallback((clientX: number, clientY: number) => {
    if (!isDragging) return;
    const newAngle = calculateAngle(clientX, clientY);
    if (newAngle !== undefined) {
      onChange(newAngle);
    }
  }, [isDragging, calculateAngle, onChange]);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => handleMove(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => handleMove(e.touches[0].clientX, e.touches[0].clientY);
    
    if (isDragging) {
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', handleEnd);
      window.addEventListener('touchmove', onTouchMove);
      window.addEventListener('touchend', handleEnd);
    }

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', handleEnd);
    };
  }, [isDragging, handleMove]);

  // Convert value back to visual rotation for the indicator
  // Value 0 is top. CSS rotate 0 is top if we position element at top.
  
  const getLabel = (deg: number) => {
    if (deg >= 337.5 || deg < 22.5) return 'Trước';
    if (deg >= 22.5 && deg < 67.5) return 'Trước Phải';
    if (deg >= 67.5 && deg < 112.5) return 'Phải';
    if (deg >= 112.5 && deg < 157.5) return 'Sau Phải';
    if (deg >= 157.5 && deg < 202.5) return 'Sau';
    if (deg >= 202.5 && deg < 247.5) return 'Sau Trái';
    if (deg >= 247.5 && deg < 292.5) return 'Trái';
    if (deg >= 292.5 && deg < 337.5) return 'Trước Trái';
    return '';
  };

  return (
    <div className="flex flex-col items-center justify-center gap-4 select-none">
      <div 
        className="relative rounded-full shadow-2xl bg-slate-800 border-4 border-slate-700 cursor-pointer touch-none"
        style={{ width: size, height: size }}
        ref={knobRef}
        onMouseDown={handleStart}
        onTouchStart={handleStart}
      >
        {/* Ticks */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <div
            key={deg}
            className="absolute w-1.5 h-3 bg-slate-500 rounded-full"
            style={{
              left: '50%',
              top: '4px',
              marginLeft: '-3px',
              transformOrigin: `50% ${size / 2 - 4}px`,
              transform: `rotate(${deg}deg)`
            }}
          />
        ))}

        {/* Center Display */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center z-10">
            <span className="block text-4xl font-bold text-brand-400 drop-shadow-[0_0_10px_rgba(56,189,248,0.5)]">
              {value}°
            </span>
            <span className="block text-xs text-slate-400 uppercase tracking-wider font-semibold mt-1">
              {getLabel(value)}
            </span>
          </div>
        </div>

        {/* Rotating Indicator */}
        <div 
          className="absolute w-full h-full pointer-events-none transition-transform duration-75 ease-out"
          style={{ transform: `rotate(${value}deg)` }}
        >
          {/* The Dot */}
          <div 
            className="absolute top-6 left-1/2 -ml-3 w-6 h-6 rounded-full bg-brand-500 shadow-[0_0_15px_rgba(14,165,233,0.8)] border-2 border-white"
          />
        </div>
        
        {/* Inner Ring Decor */}
        <div className="absolute inset-8 rounded-full border border-slate-700/50 pointer-events-none"></div>
      </div>
      
      <p className="text-slate-500 text-sm">
        Kéo hoặc chạm để xoay góc nhìn
      </p>
    </div>
  );
};
