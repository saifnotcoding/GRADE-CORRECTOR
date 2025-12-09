import React from 'react';
import { Check } from 'lucide-react';

interface ScanningGuideProps {
  onClose: () => void;
}

export const ScanningGuide: React.FC<ScanningGuideProps> = ({ onClose }) => {
  return (
    <div className="absolute inset-0 z-50 bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center p-6 animate-fade-in">
       <div className="max-w-md w-full space-y-8 flex flex-col items-center">
          
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold text-white tracking-tight">Best Results</h2>
            <p className="text-zinc-400 text-sm">Follow these tips for accurate grading</p>
          </div>

          {/* 3D Scene */}
          <div className="w-full h-64 relative flex items-center justify-center perspective-1000 my-8">
             {/* Paper Representation */}
             <div className="w-40 h-56 bg-zinc-200 rounded-lg absolute transition-transform duration-700 shadow-2xl flex flex-col p-4 opacity-90 transform rotate-x-60 translate-z-0">
                <div className="w-full h-3 bg-zinc-300 rounded mb-3" />
                <div className="w-2/3 h-3 bg-zinc-300 rounded mb-6" />
                <div className="flex-1 grid grid-cols-4 gap-2 content-start">
                   {[...Array(16)].map((_,i) => <div key={i} className="w-5 h-5 rounded-full bg-zinc-100 border border-zinc-300" />)}
                </div>
             </div>
             
             {/* Phone Representation */}
             <div className="w-28 h-52 rounded-[2rem] border-[4px] border-zinc-700 bg-zinc-900/95 backdrop-blur-md absolute shadow-2xl flex flex-col items-center justify-start pt-4 animate-float z-20">
                 <div className="w-8 h-1 bg-zinc-800 rounded-full mb-6" />
                 <div className="w-20 h-28 border border-white/20 rounded-lg bg-white/5 flex items-center justify-center">
                    <div className="w-16 h-20 border border-white/40 rounded border-dashed" />
                 </div>
                 
                 {/* Scanning Beam on Phone Screen */}
                 <div className="absolute top-16 left-4 right-4 h-[1px] bg-white shadow-[0_0_10px_white] animate-scan opacity-80" />
             </div>
          </div>
          
          <div className="space-y-3 w-full">
             <div className="flex items-center gap-4 p-4 rounded-2xl bg-zinc-900 border border-white/10 shadow-lg">
                <div className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center shrink-0 font-bold text-sm">1</div>
                <div>
                   <h3 className="text-white text-sm font-bold">Good Lighting</h3>
                   <p className="text-zinc-500 text-xs">Ensure even light, avoid shadows.</p>
                </div>
             </div>
             <div className="flex items-center gap-4 p-4 rounded-2xl bg-zinc-900 border border-white/10 shadow-lg">
                <div className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center shrink-0 font-bold text-sm">2</div>
                <div>
                   <h3 className="text-white text-sm font-bold">Align Corners</h3>
                   <p className="text-zinc-500 text-xs">Keep the paper flat and centered.</p>
                </div>
             </div>
          </div>

          <button 
            onClick={onClose} 
            className="w-full py-4 bg-white text-black font-bold rounded-2xl shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:bg-zinc-200 transition-colors flex items-center justify-center gap-2"
          >
             <Check size={20} />
             Start Scanning
          </button>
       </div>
    </div>
  );
};