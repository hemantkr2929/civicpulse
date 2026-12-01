import React, { useState } from 'react';
import { Eye, EyeOff, Sparkles, Layers } from 'lucide-react';

export const AiDetectionOverlay = ({ imageUrl, detectedObjects = [], className = '' }) => {
  const [showBoxes, setShowBoxes] = useState(true);
  const [hoveredBox, setHoveredBox] = useState(null);

  if (!imageUrl) {
    return (
      <div className={`aspect-video bg-slate-900 rounded-xl flex items-center justify-center border border-slate-800 text-slate-500 text-sm ${className}`}>
        No evidence image attached
      </div>
    );
  }

  return (
    <div className={`relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950 shadow-2xl group ${className}`}>
      {/* Target Image */}
      <img
        src={imageUrl}
        alt="Civic issue evidence"
        className="w-full h-auto object-cover max-h-[480px]"
      />

      {/* YOLO Bounding Boxes Overlay */}
      {showBoxes && detectedObjects && detectedObjects.length > 0 && (
        <div className="absolute inset-0 pointer-events-none">
          {detectedObjects.map((obj, idx) => {
            if (!obj.box_2d || obj.box_2d.length < 4) return null;
            const [ymin, xmin, ymax, xmax] = obj.box_2d;
            const top = `${ymin * 100}%`;
            const left = `${xmin * 100}%`;
            const width = `${(xmax - xmin) * 100}%`;
            const height = `${(ymax - ymin) * 100}%`;

            const isHovered = hoveredBox === idx;

            return (
              <div
                key={idx}
                style={{ top, left, width, height }}
                className={`absolute border-2 transition-all duration-200 pointer-events-auto ${
                  isHovered
                    ? 'border-cyan-300 bg-cyan-500/25 shadow-lg shadow-cyan-500/50 scale-[1.01]'
                    : 'border-cyan-400 bg-cyan-500/10'
                }`}
                onMouseEnter={() => setHoveredBox(idx)}
                onMouseLeave={() => setHoveredBox(null)}
              >
                {/* Defect Label Pill */}
                <div className="absolute -top-6 left-0 bg-slate-900/95 border border-cyan-400 text-cyan-300 text-[10px] font-mono font-bold px-2 py-0.5 rounded shadow-md whitespace-nowrap flex items-center gap-1">
                  <span>{obj.label}</span>
                  <span className="text-emerald-400 font-extrabold">
                    {Math.round(obj.confidence * 100)}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Control Bar Overlay */}
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-auto bg-slate-900/85 backdrop-blur-md px-3.5 py-2 rounded-xl border border-slate-700/60 text-xs shadow-xl">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
          <span className="font-semibold text-slate-200">
            CivicPulse-YOLOv8x Vision Detector
          </span>
          {detectedObjects && (
            <span className="bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded-full font-mono text-[10px] font-bold">
              {detectedObjects.length} defect{detectedObjects.length !== 1 ? 's' : ''} located
            </span>
          )}
        </div>

        {detectedObjects && detectedObjects.length > 0 && (
          <button
            type="button"
            onClick={() => setShowBoxes(!showBoxes)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
          >
            {showBoxes ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showBoxes ? 'Hide Bounding Boxes' : 'Show YOLO Detections'}</span>
          </button>
        )}
      </div>
    </div>
  );
};
