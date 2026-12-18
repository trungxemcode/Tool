import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Rotation3DState } from '../types';

interface RotationController3DProps {
  value: Rotation3DState;
  onChange: (value: Rotation3DState) => void;
  size?: number;
}

export const RotationController3D: React.FC<RotationController3DProps> = ({ 
  value, 
  onChange, 
  size = 240 
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const lastPos = useRef({ x: 0, y: 0 });

  // Xử lý kéo thả
  const handleStart = (clientX: number, clientY: number) => {
    setIsDragging(true);
    lastPos.current = { x: clientX, y: clientY };
  };

  const handleMove = useCallback((clientX: number, clientY: number) => {
    if (!isDragging) return;

    const deltaX = clientX - lastPos.current.x;
    const deltaY = clientY - lastPos.current.y;
    lastPos.current = { x: clientX, y: clientY };

    let newAzimuth = value.azimuth + deltaX * 1; 
    let newElevation = value.elevation - deltaY * 1;

    // Normalize Azimuth
    newAzimuth = newAzimuth % 360;
    if (newAzimuth < 0) newAzimuth += 360;

    // Clamp Elevation (-90 to 90)
    newElevation = Math.max(-90, Math.min(90, newElevation));

    onChange({
      azimuth: Math.round(newAzimuth),
      elevation: Math.round(newElevation)
    });
  }, [isDragging, value, onChange]);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => handleMove(e.clientX, e.clientY);
    const onMouseUp = () => setIsDragging(false);
    const onTouchMove = (e: TouchEvent) => handleMove(e.touches[0].clientX, e.touches[0].clientY);
    const onTouchEnd = () => setIsDragging(false);

    if (isDragging) {
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
      window.addEventListener('touchmove', onTouchMove);
      window.addEventListener('touchend', onTouchEnd);
    }
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [isDragging, handleMove]);

  // --- 3D Cube Logic ---
  
  // 3D Point Interface
  interface Point3D { x: number; y: number; z: number; }

  // 1. Define Cube Vertices (Centered at 0,0,0)
  // Size = 1 (unit cube)
  const s = 1.2; // scale factor
  const vertices: Point3D[] = [
    { x: -s, y: -s, z: s }, // 0: Front Bottom Left
    { x: s, y: -s, z: s },  // 1: Front Bottom Right
    { x: s, y: s, z: s },   // 2: Front Top Right
    { x: -s, y: s, z: s },  // 3: Front Top Left
    { x: -s, y: -s, z: -s },// 4: Back Bottom Left
    { x: s, y: -s, z: -s }, // 5: Back Bottom Right
    { x: s, y: s, z: -s },  // 6: Back Top Right
    { x: -s, y: s, z: -s }  // 7: Back Top Left
  ];

  // 2. Define Edges (connecting vertex indices)
  const edges = [
    [0,1], [1,2], [2,3], [3,0], // Front face
    [4,5], [5,6], [6,7], [7,4], // Back face
    [0,4], [1,5], [2,6], [3,7]  // Connecting lines
  ];

  // 3. Define Faces (for filling/shading)
  // Order vertices counter-clockwise for backface culling
  const faces = [
    { v: [0, 1, 2, 3], name: 'FRONT', color: 'rgba(14, 165, 233, 0.3)' }, // Brand Blue
    { v: [1, 5, 6, 2], name: 'RIGHT', color: 'rgba(56, 189, 248, 0.2)' },
    { v: [5, 4, 7, 6], name: 'BACK',  color: 'rgba(100, 116, 139, 0.2)' },
    { v: [4, 0, 3, 7], name: 'LEFT',  color: 'rgba(56, 189, 248, 0.2)' },
    { v: [3, 2, 6, 7], name: 'TOP',   color: 'rgba(14, 165, 233, 0.15)' },
    { v: [4, 5, 1, 0], name: 'BOTTOM',color: 'rgba(100, 116, 139, 0.15)' }
  ];

  // Helper: Rotate Point 3D
  const rotatePoint = (p: Point3D, pitch: number, yaw: number): Point3D => {
    // Convert deg to rad
    const radPitch = pitch * Math.PI / 180;
    const radYaw = yaw * Math.PI / 180;

    // Note: We rotate the OBJECT, so angles are inverted relative to camera orbit
    // Actually, dragging "left" means rotating object around Y axis
    
    // Rotate around X axis (Pitch)
    let y1 = p.y * Math.cos(radPitch) - p.z * Math.sin(radPitch);
    let z1 = p.y * Math.sin(radPitch) + p.z * Math.cos(radPitch);
    let x1 = p.x;

    // Rotate around Y axis (Yaw)
    let x2 = x1 * Math.cos(radYaw) + z1 * Math.sin(radYaw);
    let z2 = -x1 * Math.sin(radYaw) + z1 * Math.cos(radYaw);
    let y2 = y1;

    return { x: x2, y: y2, z: z2 };
  };

  // Helper: Project 3D -> 2D
  const project = (p: Point3D, center: number, scale: number) => {
    // Simple orthographic projection
    // Flip Y because screen Y is down, 3D Y is usually up (but here we define Y up/down consistently)
    return {
      x: p.x * scale + center,
      y: -p.y * scale + center 
    };
  };

  // --- Render Loop ---
  
  const center = size / 2;
  const scale = size / 4; // Zoom level

  // Rotate all vertices
  // We use negative azimuth/elevation to simulate moving the camera around the object
  // But for the cube control itself, we want it to mimic the object orientation.
  // If azimuth = 0 (Front), cube shows Front.
  // If azimuth = 90 (Right), cube rotates to show Right face.
  const rotatedVertices = vertices.map(v => 
    rotatePoint(v, value.elevation, -value.azimuth)
  );

  // Project all vertices
  const projectedVertices = rotatedVertices.map(v => 
    project(v, center, scale)
  );

  // Z-sort faces for painter's algorithm (draw back to front)
  const sortedFaces = faces.map(face => {
    // Calculate center Z of face
    let zSum = 0;
    face.v.forEach(idx => zSum += rotatedVertices[idx].z);
    return { ...face, z: zSum / 4 };
  }).sort((a, b) => a.z - b.z);


  // Get label
  const getLabel = () => {
    const az = value.azimuth;
    let h = 'Front';
    if (az > 45 && az <= 135) h = 'Right';
    else if (az > 135 && az <= 225) h = 'Back';
    else if (az > 225 && az <= 315) h = 'Left';
    
    const el = value.elevation;
    let v = '';
    if (el > 30) v = 'Top';
    if (el < -30) v = 'Bottom';

    return v ? `${v}-${h}` : h;
  };

  return (
    <div className="flex flex-col items-center gap-6 select-none">
      <div 
        ref={containerRef}
        className="relative rounded-xl cursor-grab active:cursor-grabbing touch-none bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden"
        style={{ width: size, height: size }}
        onMouseDown={(e) => handleStart(e.clientX, e.clientY)}
        onTouchStart={(e) => handleStart(e.touches[0].clientX, e.touches[0].clientY)}
      >
        <svg width={size} height={size} className="absolute inset-0 pointer-events-none">
          {/* Background Grid */}
          <defs>
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />

          {/* Render Faces (Sorted) */}
          {sortedFaces.map((face, i) => {
            const path = `M ${face.v.map(idx => `${projectedVertices[idx].x},${projectedVertices[idx].y}`).join(' L ')} Z`;
            // Only draw text if it's a front-facing face (z > 0 ish) or just draw all
            // The sorting handles occlusion roughly.
            
            // Calculate center for text
            let cx = 0, cy = 0;
            face.v.forEach(idx => {
                cx += projectedVertices[idx].x;
                cy += projectedVertices[idx].y;
            });
            cx /= 4;
            cy /= 4;

            return (
              <g key={i}>
                <path d={path} fill={face.color} stroke="rgba(14, 165, 233, 0.5)" strokeWidth="1" />
                {face.z > 0 && ( // Only show label if face is somewhat front-facing
                   <text x={cx} y={cy} textAnchor="middle" dy="4" fill="white" fontSize="10" fontWeight="bold" className="opacity-80">
                      {face.name}
                   </text>
                )}
              </g>
            );
          })}
          
          {/* Axis Indicator */}
          <g transform={`translate(${size - 30}, ${size - 30})`}>
             <line x1="0" y1="0" x2="15" y2="0" stroke="red" strokeWidth="2" />
             <line x1="0" y1="0" x2="0" y2="-15" stroke="green" strokeWidth="2" />
             <circle cx="0" cy="0" r="2" fill="white" />
          </g>

        </svg>

        {/* Info Overlay */}
        <div className="absolute top-2 left-2 text-[10px] font-mono text-brand-400">
          AZ: {value.azimuth}° <br/>
          EL: {value.elevation}°
        </div>
      </div>
      
      <div className="text-center">
        <div className="text-lg font-bold text-white mb-1">
          {getLabel()} View
        </div>
        <p className="text-xs text-slate-500">
          Kéo khối lập phương để chọn hướng
        </p>
      </div>
    </div>
  );
};
