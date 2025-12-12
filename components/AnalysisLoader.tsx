import React from 'react';

const AnalysisLoader: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-[60vh] space-y-12 animate-fade-in relative">
      <div className="relative w-48 h-48 flex items-center justify-center">
        {/* Outer glowing ring */}
        <div className="absolute inset-0 rounded-full border border-orange-500/20 animate-ping opacity-20"></div>
        <div className="absolute inset-4 rounded-full border border-orange-500/10 animate-[spin_4s_linear_infinite]"></div>
        
        {/* Rotating segments */}
        <div className="absolute w-full h-full rounded-full border-t-2 border-r-2 border-orange-500 animate-[spin_2s_linear_infinite] shadow-[0_0_20px_rgba(249,115,22,0.3)]"></div>
        <div className="absolute w-3/4 h-3/4 rounded-full border-b-2 border-l-2 border-red-500 animate-[spin_3s_linear_infinite_reverse]"></div>
        
        {/* Center core */}
        <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center relative z-10 border border-orange-100 shadow-xl">
          <span className="text-4xl animate-pulse">✨</span>
        </div>
        
        {/* Glow effect */}
        <div className="absolute inset-0 bg-orange-500/20 blur-3xl -z-10 rounded-full animate-pulse-glow"></div>
      </div>
      
      <div className="text-center space-y-3 z-10">
        <h3 className="text-3xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-600">
          Analyzing Features
        </h3>
        <div className="flex items-center justify-center space-x-1">
          <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
          <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
          <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
        </div>
        <p className="text-slate-500 font-medium">Mapping face geometry and skin tone...</p>
      </div>
    </div>
  );
};

export default AnalysisLoader;