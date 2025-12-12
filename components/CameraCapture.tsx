import React, { useRef, useState } from 'react';
import { Camera, Upload, X, Aperture } from 'lucide-react';

interface Props {
  onImageCaptured: (base64: string) => void;
}

const CameraCapture: React.FC<Props> = ({ onImageCaptured }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [error, setError] = useState<string>('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageCaptured(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const startCamera = async () => {
    try {
      setIsCameraOpen(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      setError('Unable to access camera. Please allow permissions or upload a file.');
      setIsCameraOpen(false);
    }
  };

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0);
        const dataUrl = canvas.toDataURL('image/jpeg');
        stopCamera();
        onImageCaptured(dataUrl);
      }
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setIsCameraOpen(false);
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-lg mx-auto space-y-8 animate-fade-in">
      <div className="text-center space-y-3">
        <div className="inline-block p-4 rounded-full bg-orange-100 dark:bg-orange-900/30 mb-2 border border-orange-200 dark:border-orange-800">
          <Aperture className="w-8 h-8 text-orange-600 dark:text-orange-400" />
        </div>
        <h2 className="text-4xl font-display font-bold text-slate-900 dark:text-white">Upload Your Photo</h2>
        <p className="text-slate-500 dark:text-slate-400 font-medium">We need a clear front-facing photo to analyze your face shape.</p>
      </div>

      {error && (
        <div className="w-full p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/50 rounded-xl text-red-600 dark:text-red-400 text-center">
          {error}
        </div>
      )}

      {isCameraOpen ? (
        <div className="relative w-full aspect-[3/4] bg-black rounded-3xl overflow-hidden shadow-2xl border-4 border-orange-500">
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            className="w-full h-full object-cover transform scale-x-[-1]"
          />
          <canvas ref={canvasRef} className="hidden" />
          
          <div className="absolute inset-0 border-[6px] border-orange-500/20 rounded-2xl pointer-events-none"></div>
          
          <div className="absolute bottom-6 left-0 right-0 flex justify-center items-center space-x-6 z-10">
            <button 
              onClick={stopCamera}
              className="p-3 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/30 transition border border-white/20"
            >
              <X size={24} />
            </button>
            <button 
              onClick={takePhoto}
              className="p-1 rounded-full border-4 border-white/50 hover:border-orange-500 transition-all duration-300"
            >
              <div className="w-16 h-16 bg-white rounded-full hover:scale-90 transition-transform duration-200"></div>
            </button>
            <div className="w-12"></div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 w-full">
          <button
            onClick={startCamera}
            className="relative overflow-hidden group flex items-center justify-center p-8 border-2 border-dashed border-orange-200 dark:border-orange-900/50 rounded-3xl bg-white dark:bg-slate-900 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-all duration-300"
          >
            <div className="absolute inset-0 bg-orange-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="flex flex-col items-center space-y-3 relative z-10">
              <Camera className="w-12 h-12 text-orange-500 group-hover:scale-110 transition-transform duration-300 drop-shadow-lg" />
              <span className="font-bold text-lg text-slate-900 dark:text-white">Take a Selfie</span>
              <span className="text-xs text-orange-600 dark:text-orange-400 uppercase tracking-widest font-bold">Recommended</span>
            </div>
          </button>

          <div className="relative">
             <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center justify-center p-6 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-3xl hover:border-slate-400 dark:hover:border-slate-500 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all group"
            >
              <div className="flex items-center space-x-3">
                <Upload className="w-5 h-5 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition" />
                <span className="font-semibold text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200">Upload from Gallery</span>
              </div>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CameraCapture;