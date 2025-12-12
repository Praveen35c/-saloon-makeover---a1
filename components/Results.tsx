import React, { useEffect } from 'react';
import { HairstyleSuggestion, AnalysisResult } from '../types';
import { ArrowRight, Star, Sparkles, Loader2, ArrowUpRight } from 'lucide-react';
import { generateStyleImage } from '../services/geminiService';

interface Props {
  analysis: AnalysisResult;
  suggestions: HairstyleSuggestion[];
  userImage: string | null;
  generatedPreviews: Record<string, string>;
  onPreviewGenerated: (id: string, url: string) => void;
  onSelectStyle: (style: HairstyleSuggestion) => void;
  onRestart: () => void;
}

const Results: React.FC<Props> = ({ 
  analysis, 
  suggestions, 
  userImage, 
  generatedPreviews,
  onPreviewGenerated,
  onSelectStyle, 
  onRestart 
}) => {

  useEffect(() => {
    let isMounted = true;

    const generateImagesSequentially = async () => {
      for (const style of suggestions) {
        if (!isMounted) return;
        if (generatedPreviews[style.id]) continue;

        if (userImage) {
          try {
            const imageUrl = await generateStyleImage(userImage, style.name, analysis.gender);
            if (isMounted) {
              onPreviewGenerated(style.id, imageUrl);
              await new Promise(resolve => setTimeout(resolve, 2500));
            }
          } catch (e) {
            console.error(`Failed to load image for ${style.name}`);
          }
        }
      }
    };

    generateImagesSequentially();

    return () => { isMounted = false; };
  }, [suggestions, userImage, analysis.gender, generatedPreviews, onPreviewGenerated]);

  return (
    <div className="w-full max-w-[1400px] mx-auto px-6 pb-20 animate-fade-in">
      <div className="mb-10 flex flex-col md:flex-row justify-between items-end border-b border-slate-200 dark:border-slate-800 pb-6 gap-6">
        <div>
          <h2 className="text-4xl md:text-5xl font-display font-bold text-slate-900 dark:text-white mb-4">Your Makeover</h2>
          <div className="flex flex-wrap gap-3">
            {[analysis.gender, `${analysis.faceShape} Face`, analysis.skinColor].map((tag, i) => (
              <span key={i} className="px-4 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-sm font-bold text-orange-600 dark:text-orange-400 shadow-sm">
                {tag}
              </span>
            ))}
          </div>
        </div>
        <button 
          onClick={onRestart}
          className="text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-orange-600 dark:hover:text-orange-400 transition border-b border-transparent hover:border-orange-600 pb-0.5"
        >
          Start Over
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {suggestions.map((style, index) => (
          <div 
            key={style.id}
            className="group glass-card rounded-3xl overflow-hidden flex flex-col h-full hover:-translate-y-2 duration-500 bg-white dark:bg-slate-900"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            {/* Image Preview */}
            <div className="relative w-full aspect-[3/4] bg-slate-100 dark:bg-slate-800 overflow-hidden">
               {generatedPreviews[style.id] ? (
                 <>
                   <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent z-10 opacity-60 group-hover:opacity-30 transition-opacity"></div>
                   <img 
                     src={generatedPreviews[style.id]} 
                     alt={style.name}
                     className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                   />
                 </>
               ) : (
                 <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-800 text-gray-500 space-y-4">
                    <div className="relative">
                      <div className="absolute inset-0 bg-orange-500/20 blur-xl rounded-full animate-pulse"></div>
                      <Loader2 className="w-8 h-8 text-orange-500 animate-spin relative z-10" />
                    </div>
                    <span className="text-xs font-bold tracking-widest uppercase text-orange-400">Generating...</span>
                 </div>
               )}
               
               <div className="absolute top-4 right-4 z-20 flex items-center space-x-1 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-white dark:border-slate-700 shadow-sm">
                   <Star size={12} className={style.maintenance === 'Low' ? 'text-green-500' : style.maintenance === 'Medium' ? 'text-yellow-500' : 'text-red-500'} fill="currentColor" />
                   <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{style.maintenance}</span>
               </div>
            </div>

            <div className="p-6 flex-grow flex flex-col relative bg-white dark:bg-slate-900">
              <div className="mb-4">
                <h3 className="text-2xl font-display font-bold text-slate-900 dark:text-white group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors leading-tight mb-2">{style.name}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium leading-relaxed line-clamp-3">
                  {style.reasonForSuggestion}
                </p>
              </div>
              
              <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800">
                <button 
                  onClick={() => onSelectStyle(style)}
                  className="w-full py-4 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-bold rounded-xl transition-all flex items-center justify-center space-x-2 group-hover:bg-gradient-to-r group-hover:from-orange-500 group-hover:to-red-500 group-hover:text-white group-hover:shadow-lg hover:brightness-110"
                >
                  <span>View Details</span>
                  <ArrowUpRight size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Results;