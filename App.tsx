import React, { useState } from 'react';
import CameraCapture from './components/CameraCapture';
import AnalysisLoader from './components/AnalysisLoader';
import Results from './components/Results';
import DetailView from './components/DetailView';
import { AppState, HairstyleSuggestion, AnalysisResult, UserPreferences } from './types';
import { analyzeFace, getHairstyleSuggestions, generateHairstylePreview } from './services/geminiService';
import { Settings, Scissors, Clock, Sparkles } from 'lucide-react';

const DEFAULT_PREFERENCES: UserPreferences = {
  hairLength: 'Medium',
  maintenance: 'Medium',
  count: 8
};

function App() {
  const [state, setState] = useState<AppState>({
    currentScreen: 'landing',
    userImage: null,
    analysis: null,
    suggestions: [],
    selectedSuggestion: null,
    preferences: (() => {
      try {
        const saved = localStorage.getItem('saloon_preferences');
        if (saved) return { ...DEFAULT_PREFERENCES, ...JSON.parse(saved) };
      } catch (e) {
        console.error("Failed to load preferences", e);
      }
      return DEFAULT_PREFERENCES;
    })(),
    generatedViewImages: [],
    isGeneratingImage: false,
    generatedPreviews: {}
  });

  const handleImageCaptured = (base64: string) => {
    setState(prev => ({ 
      ...prev, 
      userImage: base64, 
      currentScreen: 'analyzing',
      generatedPreviews: {}, 
      generatedViewImages: [] 
    }));
    performAnalysis(base64);
  };

  const performAnalysis = async (image: string) => {
    try {
      const analysis = await analyzeFace(image);
      setState(prev => ({ ...prev, analysis, currentScreen: 'preferences' }));
    } catch (error) {
      alert("Analysis failed. Please try a clearer photo.");
      setState(prev => ({ ...prev, currentScreen: 'upload' }));
    }
  };

  const updatePreference = (key: keyof UserPreferences, value: any) => {
    setState(prev => {
      const newPreferences = { ...prev.preferences, [key]: value };
      localStorage.setItem('saloon_preferences', JSON.stringify(newPreferences));
      return {
        ...prev,
        preferences: newPreferences
      };
    });
  };

  const handlePreferenceSubmit = async () => {
    if (!state.analysis) return;
    
    setState(prev => ({ ...prev, currentScreen: 'analyzing' }));

    try {
      const suggestions = await getHairstyleSuggestions(state.analysis, state.preferences);
      setState(prev => ({ ...prev, suggestions, currentScreen: 'results' }));
    } catch (error) {
      alert("Could not generate suggestions. Please try again.");
      setState(prev => ({ ...prev, currentScreen: 'preferences' }));
    }
  };

  const handlePreviewGenerated = (id: string, url: string) => {
    setState(prev => ({
      ...prev,
      generatedPreviews: { ...prev.generatedPreviews, [id]: url }
    }));
  };

  const handleSelectStyle = async (style: HairstyleSuggestion) => {
    setState(prev => ({ 
      ...prev, 
      selectedSuggestion: style, 
      currentScreen: 'detail',
      generatedViewImages: [],
      isGeneratingImage: true 
    }));

    if (state.analysis && state.userImage) {
        try {
            const images = await generateHairstylePreview(style, state.analysis, state.userImage);
            setState(prev => ({ ...prev, generatedViewImages: images, isGeneratingImage: false }));
        } catch (e) {
            setState(prev => ({ ...prev, isGeneratingImage: false }));
        }
    }
  };

  return (
    <div className="min-h-screen font-sans selection:bg-orange-500 selection:text-white relative text-slate-900 dark:text-slate-50">
      
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/70 dark:bg-slate-950/70 backdrop-blur-xl border-b border-orange-100/50 dark:border-orange-900/30">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setState(s => ({...s, currentScreen: 'landing'}))}>
            <div className="w-10 h-10 bg-gradient-to-tr from-orange-500 to-red-600 rounded-xl flex items-center justify-center font-display font-bold text-white text-2xl shadow-lg shadow-orange-500/30">S</div>
            <span className="text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-white">SALOON <span className="text-orange-600 dark:text-orange-500">AI</span></span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-28 pb-12 w-full px-4 relative z-10">
        
        {state.currentScreen === 'landing' && (
          <div className="flex flex-col items-center justify-center min-h-[70vh] text-center space-y-10 animate-fade-in">
             <div className="inline-flex items-center space-x-2 px-6 py-2 rounded-full border border-orange-200 dark:border-orange-800 bg-white/60 dark:bg-slate-900/60 text-orange-600 dark:text-orange-400 text-sm font-bold tracking-wide backdrop-blur-md shadow-sm">
               <Sparkles size={14} className="animate-pulse text-orange-500" />
               <span>The Future of Personal Styling</span>
             </div>
             
             <h1 className="text-6xl md:text-8xl font-display font-bold leading-tight drop-shadow-sm text-slate-900 dark:text-white">
               Find Your <br />
               <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 via-red-500 to-orange-500 bg-[length:200%_auto] animate-pulse">
                 Signature Look
               </span>
             </h1>
             
             <p className="max-w-xl text-slate-600 dark:text-slate-400 text-xl font-light leading-relaxed">
               Eliminate the guesswork. Our AI analyzes your unique face shape to suggest hairstyles that guarantee confidence.
             </p>
             
             <button 
               onClick={() => setState(s => ({ ...s, currentScreen: 'upload' }))}
               className="group relative px-10 py-5 bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xl font-bold font-display rounded-2xl overflow-hidden transition-all hover:scale-105 hover:shadow-[0_0_40px_rgba(249,115,22,0.3)]"
             >
               <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-red-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
               <span className="relative z-10 group-hover:text-white transition-colors">Start Your Makeover</span>
             </button>
          </div>
        )}

        {state.currentScreen === 'upload' && (
          <div className="animate-fade-in">
            <CameraCapture onImageCaptured={handleImageCaptured} />
          </div>
        )}

        {state.currentScreen === 'analyzing' && (
          <AnalysisLoader />
        )}

        {state.currentScreen === 'preferences' && (
            <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
              <div className="text-center space-y-4">
                <h2 className="text-4xl font-display font-bold text-slate-900 dark:text-white">Customize Your Look</h2>
                <div className="glass-panel px-6 py-3 rounded-full inline-flex items-center space-x-4 text-sm shadow-xl bg-white/80 dark:bg-slate-900/80">
                   <span className="text-slate-500 dark:text-slate-400 uppercase tracking-widest text-xs font-semibold">Analysis Complete</span>
                   <div className="w-px h-4 bg-slate-300 dark:bg-slate-700"></div>
                   <span className="text-orange-600 dark:text-orange-400 font-bold">{state.analysis?.gender}</span>
                   <span className="w-1.5 h-1.5 bg-slate-400 rounded-full"></span>
                   <span className="text-slate-900 dark:text-white font-bold">{state.analysis?.faceShape} Face</span>
                </div>
              </div>

              {/* Preference Form */}
              <div className="glass-panel p-8 rounded-[2rem] space-y-10 border border-white/50 dark:border-slate-800 relative overflow-hidden bg-white/70 dark:bg-slate-900/70">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-orange-500 to-transparent opacity-80"></div>
                
                {/* Length */}
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 text-orange-600 dark:text-orange-400 mb-2">
                    <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg"><Scissors size={20} /></div>
                    <h3 className="font-bold text-xl font-display text-slate-900 dark:text-white">Preferred Length</h3>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    {(['Short', 'Medium', 'Long'] as const).map((len) => (
                      <button
                        key={len}
                        onClick={() => updatePreference('hairLength', len)}
                        className={`py-4 rounded-2xl border font-bold transition-all duration-300 ${
                          state.preferences.hairLength === len 
                            ? 'bg-gradient-to-br from-orange-500 to-red-500 text-white border-transparent shadow-lg shadow-orange-500/30 scale-105' 
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-orange-300 dark:hover:border-orange-700 hover:text-orange-600 dark:hover:text-orange-400'
                        }`}
                      >
                        {len}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Maintenance */}
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 text-orange-600 dark:text-orange-400 mb-2">
                    <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg"><Clock size={20} /></div>
                    <h3 className="font-bold text-xl font-display text-slate-900 dark:text-white">Maintenance Level</h3>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    {(['Low', 'Medium', 'High'] as const).map((level) => (
                      <button
                        key={level}
                        onClick={() => updatePreference('maintenance', level)}
                        className={`py-4 rounded-2xl border font-bold transition-all duration-300 ${
                          state.preferences.maintenance === level
                            ? 'bg-gradient-to-br from-orange-500 to-red-500 text-white border-transparent shadow-lg shadow-orange-500/30 scale-105' 
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-orange-300 dark:hover:border-orange-700 hover:text-orange-600 dark:hover:text-orange-400'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Count */}
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 text-orange-600 dark:text-orange-400 mb-2">
                    <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg"><Settings size={20} /></div>
                    <h3 className="font-bold text-xl font-display text-slate-900 dark:text-white">Number of Styles</h3>
                  </div>
                  <div className="grid grid-cols-4 gap-4">
                    {[4, 6, 8, 12].map((num) => (
                      <button
                        key={num}
                        onClick={() => updatePreference('count', num)}
                        className={`py-4 rounded-2xl border font-bold transition-all duration-300 ${
                          state.preferences.count === num
                            ? 'bg-gradient-to-br from-orange-500 to-red-500 text-white border-transparent shadow-lg shadow-orange-500/30 scale-105' 
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-orange-300 dark:hover:border-orange-700 hover:text-orange-600 dark:hover:text-orange-400'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>
                
                <button
                  onClick={handlePreferenceSubmit}
                  className="w-full py-5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-display font-bold text-xl rounded-2xl hover:bg-slate-800 dark:hover:bg-slate-200 transition shadow-xl mt-6 active:scale-95"
                >
                  Generate Makeovers
                </button>
              </div>
            </div>
        )}

        {state.currentScreen === 'results' && state.analysis && (
          <Results 
            analysis={state.analysis} 
            suggestions={state.suggestions} 
            userImage={state.userImage}
            generatedPreviews={state.generatedPreviews}
            onPreviewGenerated={handlePreviewGenerated}
            onSelectStyle={handleSelectStyle}
            onRestart={() => setState(s => ({ ...s, currentScreen: 'upload', userImage: null, analysis: null, generatedPreviews: {} }))}
          />
        )}

        {state.currentScreen === 'detail' && state.selectedSuggestion && state.analysis && (
          <DetailView 
            style={state.selectedSuggestion}
            analysis={state.analysis}
            images={state.generatedViewImages}
            isGenerating={state.isGeneratingImage}
            onBack={() => setState(s => ({ ...s, currentScreen: 'results' }))}
          />
        )}
      </main>
    </div>
  );
}

export default App;