import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, Upload, Loader2, X, AlertCircle, HelpCircle, Zap, ZapOff, RefreshCw, Image as ImageIcon } from 'lucide-react';
import { analyzeAnswerSheet } from '../services/geminiService';
import { ScanResponse } from '../types';
import { ScanningGuide } from './ScanningGuide';

interface ScannerProps {
  onScanComplete: (data: ScanResponse, image: string) => void;
  onCancel: () => void;
}

export const Scanner: React.FC<ScannerProps> = ({ onScanComplete, onCancel }) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [flashOn, setFlashOn] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize Camera
  const startCamera = useCallback(async () => {
    try {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      
      const constraints = {
        video: {
          facingMode: facingMode,
          width: { ideal: 1920 },
          height: { ideal: 1080 } // Aim for HD
        }
      };
      
      const newStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(newStream);
      setCameraActive(true);
      setError(null);
      
      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
      }
    } catch (err) {
      console.error("Camera Access Error:", err);
      setCameraActive(false);
      setError("Camera access denied. Please allow permissions or use upload.");
    }
  }, [facingMode]);

  // Handle Torch/Flash
  const toggleFlash = async () => {
    if (!stream) return;
    const track = stream.getVideoTracks()[0];
    try {
        // @ts-ignore - torch is not in standard types yet
        const capabilities = track.getCapabilities();
        // @ts-ignore
        if (capabilities.torch) {
            await track.applyConstraints({
                // @ts-ignore
                advanced: [{ torch: !flashOn }]
            });
            setFlashOn(!flashOn);
        } else {
            // Fallback UI indication if torch not available
            alert("Flash not supported on this device/camera");
        }
    } catch (e) {
        console.error("Flash error", e);
    }
  };

  const switchCamera = () => {
    setFacingMode(prev => prev === 'environment' ? 'user' : 'environment');
    setFlashOn(false); // Reset flash on switch
  };

  // Mount/Unmount Cleanup
  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [startCamera]); // Re-run when startCamera changes (which depends on facingMode)

  const stopCameraStream = () => {
     if (stream) {
        stream.getTracks().forEach(track => track.stop());
        setCameraActive(false);
     }
  };

  const handleCapture = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    setIsAnalyzing(true);
    setError(null);
    
    // 1. Capture Frame
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const base64 = canvas.toDataURL('image/jpeg', 0.9);
    
    // 2. Freeze Video for UX
    video.pause();

    try {
      const result = await analyzeAnswerSheet(base64);
      onScanComplete(result, base64);
    } catch (err) {
      console.error(err);
      setError("Analysis failed. Try adjusting lighting or alignment.");
      video.play(); // Resume video on error
      setIsAnalyzing(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAnalyzing(true);
    setError(null);
    stopCameraStream(); // Stop live view

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        try {
          const result = await analyzeAnswerSheet(base64);
          onScanComplete(result, base64);
        } catch (err) {
          console.error(err);
          setError("Could not read file. Please try again.");
          startCamera(); // Resume camera
        } finally {
          setIsAnalyzing(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setError("Error reading file.");
      setIsAnalyzing(false);
      startCamera();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center animate-fade-in">
      
      {showGuide && <ScanningGuide onClose={() => setShowGuide(false)} />}

      <canvas ref={canvasRef} className="hidden" />
      <input
        type="file"
        accept="image/*"
        className="hidden"
        ref={fileInputRef}
        onChange={handleFileChange}
      />

      {/* --- Top Controls --- */}
      <div className="absolute top-0 left-0 right-0 z-30 p-6 flex justify-between items-start bg-gradient-to-b from-black/80 to-transparent pt-8 pb-12">
         <button 
           onClick={() => { stopCameraStream(); onCancel(); }}
           className="p-3 rounded-full bg-black/20 backdrop-blur-md border border-white/10 text-white hover:bg-white/20 transition-all"
         >
           <X size={24} />
         </button>

         <div className="flex gap-4">
            <button 
               onClick={toggleFlash}
               className={`p-3 rounded-full backdrop-blur-md border transition-all ${flashOn ? 'bg-white text-black border-white' : 'bg-black/20 border-white/10 text-white'}`}
            >
               {flashOn ? <Zap size={24} fill="currentColor" /> : <ZapOff size={24} />}
            </button>
            <button 
               onClick={switchCamera}
               className="p-3 rounded-full bg-black/20 backdrop-blur-md border border-white/10 text-white hover:bg-white/20 transition-all"
            >
               <RefreshCw size={24} />
            </button>
            <button 
               onClick={() => setShowGuide(true)}
               className="p-3 rounded-full bg-black/20 backdrop-blur-md border border-white/10 text-white hover:bg-white/20 transition-all"
            >
               <HelpCircle size={24} />
            </button>
         </div>
      </div>

      {/* --- Main Camera View --- */}
      <div className="flex-1 w-full relative overflow-hidden bg-zinc-900">
         {!cameraActive && !isAnalyzing && (
            <div className="absolute inset-0 flex items-center justify-center">
               <div className="text-center space-y-4">
                  <p className="text-zinc-500">Initializing Camera...</p>
                  {error && (
                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="px-6 py-2 bg-white text-black rounded-full font-bold"
                      >
                        Upload Image Instead
                      </button>
                  )}
               </div>
            </div>
         )}
         
         <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            muted 
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${isAnalyzing ? 'opacity-50 blur-sm' : 'opacity-100'}`}
         />

         {/* Viewfinder Overlay */}
         <div className="absolute inset-0 pointer-events-none z-10 flex items-center justify-center p-8">
             <div className="w-full aspect-[3/4] max-w-sm relative">
                {/* Corners */}
                <div className="absolute top-0 left-0 w-12 h-12 border-l-[3px] border-t-[3px] border-white rounded-tl-xl shadow-[0_0_10px_rgba(0,0,0,0.5)]" />
                <div className="absolute top-0 right-0 w-12 h-12 border-r-[3px] border-t-[3px] border-white rounded-tr-xl shadow-[0_0_10px_rgba(0,0,0,0.5)]" />
                <div className="absolute bottom-0 left-0 w-12 h-12 border-l-[3px] border-b-[3px] border-white rounded-bl-xl shadow-[0_0_10px_rgba(0,0,0,0.5)]" />
                <div className="absolute bottom-0 right-0 w-12 h-12 border-r-[3px] border-b-[3px] border-white rounded-br-xl shadow-[0_0_10px_rgba(0,0,0,0.5)]" />
                
                {/* Center Crosshair (subtle) */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 opacity-50">
                    <div className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-white"></div>
                    <div className="absolute left-0 right-0 top-1/2 h-[1px] bg-white"></div>
                </div>

                {/* Scan Animation Line */}
                {isAnalyzing && (
                    <div className="absolute left-0 right-0 h-[2px] bg-white shadow-[0_0_20px_white] animate-scan z-20" />
                )}
             </div>
         </div>

         {/* Loading/Error State Overlay */}
         {(isAnalyzing || error) && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
                {isAnalyzing && (
                    <div className="flex flex-col items-center gap-4">
                        <div className="relative">
                             <div className="absolute inset-0 bg-white/20 blur-xl rounded-full animate-pulse-slow"></div>
                             <Loader2 size={48} className="text-white animate-spin relative" />
                        </div>
                        <p className="text-white font-bold tracking-widest text-sm uppercase">Analyzing Sheet...</p>
                    </div>
                )}
                {error && !isAnalyzing && (
                    <div className="bg-zinc-900 border border-red-500/30 p-6 rounded-2xl flex flex-col items-center text-center gap-3 max-w-xs shadow-2xl animate-slide-up">
                         <AlertCircle className="text-red-400" size={32} />
                         <h3 className="text-white font-bold">Scanning Failed</h3>
                         <p className="text-zinc-400 text-sm">{error}</p>
                         <button 
                            onClick={() => { setError(null); videoRef.current?.play(); }}
                            className="mt-2 px-6 py-2 bg-white text-black rounded-full text-sm font-bold"
                         >
                            Try Again
                         </button>
                    </div>
                )}
            </div>
         )}
      </div>

      {/* --- Bottom Footer Controls --- */}
      <div className="w-full bg-black pb-10 pt-6 px-8 flex items-center justify-around z-30">
          {/* Gallery Upload */}
          <button 
             onClick={() => fileInputRef.current?.click()}
             className="flex flex-col items-center gap-2 text-zinc-400 hover:text-white transition-colors group"
          >
             <div className="w-12 h-12 rounded-full border border-zinc-800 bg-zinc-900 flex items-center justify-center group-hover:border-zinc-600 transition-colors">
                 <ImageIcon size={20} />
             </div>
             <span className="text-[10px] font-medium tracking-wide">GALLERY</span>
          </button>

          {/* Shutter Button */}
          <button 
             onClick={handleCapture}
             disabled={isAnalyzing}
             className="w-20 h-20 rounded-full border-[4px] border-white/30 flex items-center justify-center relative group disabled:opacity-50 transition-all hover:scale-105 active:scale-95"
          >
             <div className="w-16 h-16 bg-white rounded-full group-hover:scale-95 transition-transform duration-300 shadow-[0_0_20px_rgba(255,255,255,0.3)]" />
          </button>

          {/* Placeholder for Balance or Secondary Action */}
          <div className="w-12 flex flex-col items-center gap-2 opacity-0 pointer-events-none">
             <div className="w-12 h-12" />
             <span className="text-[10px]">EMPTY</span>
          </div>
      </div>
    </div>
  );
};
