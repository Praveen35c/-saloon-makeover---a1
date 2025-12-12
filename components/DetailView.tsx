import React, { useEffect, useState } from 'react';
import { HairstyleSuggestion, AnalysisResult } from '../types';
import { 
  ArrowLeft, Download, Share2, Loader2, Scissors, Sparkles, AlertCircle,
  Volume2, Square, Ruler, Waves, Maximize2, X, RefreshCw, Droplet, Zap, CheckCircle2, Circle, Trophy
} from 'lucide-react';

interface Props {
  style: HairstyleSuggestion;
  analysis: AnalysisResult;
  images: string[];
  isGenerating: boolean;
  onBack: () => void;
}

const GLOSSARY: Record<string, string> = {
  "pomade": "A waxy substance used to create a shiny, slick look with flexible hold.",
  "clay": "A styling product that adds texture and volume with a matte (non-shiny) finish.",
  "matte clay": "A styling product that adds texture and volume with a matte (non-shiny) finish.",
  "sea salt spray": "Adds gritty texture and volume, mimicking the effect of ocean water.",
  "diffuser": "A blow dryer attachment that disperses air to reduce frizz and define curls.",
  "blow dry": "Using a hairdryer to style and dry hair simultaneously, usually for volume.",
  "blow dryer": "A tool used to dry and style hair with hot air.",
  "towel dry": "Gently removing excess water with a towel to leave hair damp, not dripping.",
  "round brush": "A cylindrical brush used with a hairdryer to create volume and smooth waves.",
  "wide-tooth comb": "A comb with wide spacing to detangle wet hair without breakage.",
  "mousse": "A foam that adds volume and shine without weighing hair down.",
  "wax": "A thick product for strong hold and texture, good for messy styles.",
  "gel": "A jelly-like product for strong hold and a 'wet' shiny look.",
  "texturizing spray": "Adds grip and volume to dry hair for a lived-in look.",
  "heat protectant": "A spray or serum that shields hair from damage caused by heat styling tools.",
  "conditioner": "A moisturizing product applied after shampooing to soften and detangle hair.",
  "damp hair": "Hair that is wet but not dripping, usually after towel drying.",
  "roots": "The part of the hair closest to the scalp."
};

const TermTooltip = ({ term, definition }: { term: string, definition: string }) => {
  const [show, setShow] = useState(false);
  return (
    <span 
      className="relative inline-block border-b border-dashed border-orange-400 cursor-help mx-1 group/tooltip"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
      onClick={(e) => { e.stopPropagation(); setShow(!show); }}
    >
      <span className="text-orange-600 dark:text-orange-400 font-bold">{term}</span>
      <div className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-3 bg-slate-800 text-white text-xs rounded-lg shadow-xl z-50 transition-all duration-200 pointer-events-none ${show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}>
        {definition}
        <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-800"></div>
      </div>
    </span>
  );
};

const ParsedInstruction = ({ text }: { text: string }) => {
  const keys = Object.keys(GLOSSARY).sort((a, b) => b.length - a.length);
  const pattern = new RegExp(`\\b(${keys.join('|')})\\b`, 'gi');
  const parts = text.split(pattern);
  
  return (
    <span>
      {parts.map((part, i) => {
        const lower = part.toLowerCase();
        if (GLOSSARY[lower]) {
          return <TermTooltip key={i} term={part} definition={GLOSSARY[lower]} />;
        }
        return <span key={i}>{part}</span>;
      })}
    </span>
  );
};

interface AccessibleSectionProps {
  title: string;
  content: string;
  icon: React.ElementType;
  iconColor: string;
  extraInfo?: React.ReactNode;
  speechContent?: string;
}

const AccessibleSection: React.FC<AccessibleSectionProps> = ({ 
  title, 
  content, 
  icon: Icon, 
  iconColor, 
  extraInfo,
  speechContent
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    return () => { window.speechSynthesis.cancel(); };
  }, []);

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      window.speechSynthesis.cancel();
      const textToSpeak = speechContent || content;
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    }
  };

  return (
    <div className="glass-panel rounded-2xl overflow-hidden transition-all duration-300 group hover:border-orange-200 dark:hover:border-orange-800 bg-white dark:bg-slate-900">
      <div className="w-full flex items-center justify-between p-6 select-none border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
        <div className={`flex items-center space-x-3 ${iconColor}`}>
          <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-700 shadow-sm">
            <Icon size={20} />
          </div>
          <h3 className="font-bold font-display uppercase tracking-wider text-sm text-slate-900 dark:text-white">{title}</h3>
        </div>
        
        <button
          onClick={handleSpeak}
          className={`p-2 rounded-full transition ${isSpeaking ? 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400' : 'text-slate-400 hover:text-orange-600 dark:hover:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/20'}`}
          title={isSpeaking ? "Stop reading" : "Read aloud"}
        >
          {isSpeaking ? <Square size={16} fill="currentColor" /> : <Volume2 size={18} />}
        </button>
      </div>
      
      <div className="p-6">
        {extraInfo && <div className="mb-6">{extraInfo}</div>}
        <div className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm whitespace-pre-line font-medium">
          {content}
        </div>
      </div>
    </div>
  );
};

const InteractiveStylingGuide: React.FC<{ steps: string[], speechContent: string, extraInfo?: React.ReactNode }> = ({ steps, speechContent, extraInfo }) => {
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);

  const toggleStep = (index: number) => {
    const newSet = new Set(completedSteps);
    if (newSet.has(index)) {
        newSet.delete(index);
        setShowCompletion(false);
    } else {
        newSet.add(index);
        if (newSet.size === steps.length) {
            setShowCompletion(true);
        }
    }
    setCompletedSteps(newSet);
  };

  const progress = Math.round((completedSteps.size / steps.length) * 100);

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(speechContent);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    }
  };

  return (
    <div className="glass-panel rounded-2xl overflow-hidden transition-all duration-300 group hover:border-orange-200 dark:hover:border-orange-800 bg-white dark:bg-slate-900 relative">
      <div className="w-full flex items-center justify-between p-6 select-none border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
        <div className="flex items-center space-x-3 text-orange-600 dark:text-orange-400">
          <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-700 shadow-sm">
            <Scissors size={20} />
          </div>
          <div className="flex flex-col">
            <h3 className="font-bold font-display uppercase tracking-wider text-sm text-slate-900 dark:text-white">Styling Guide</h3>
            <span className="text-[10px] font-bold text-slate-400">{progress}% Complete</span>
          </div>
        </div>
        
        <button
          onClick={handleSpeak}
          className={`p-2 rounded-full transition ${isSpeaking ? 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400' : 'text-slate-400 hover:text-orange-600 dark:hover:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/20'}`}
          title={isSpeaking ? "Stop reading" : "Read aloud"}
        >
          {isSpeaking ? <Square size={16} fill="currentColor" /> : <Volume2 size={18} />}
        </button>
      </div>

      <div className="p-6">
        {extraInfo && <div className="mb-8">{extraInfo}</div>}
        
        {/* Progress Bar */}
        <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full mb-8 overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-orange-500 to-red-500 transition-all duration-500 ease-out relative"
            style={{ width: `${progress}%` }}
          >
            <div className="absolute right-0 top-0 bottom-0 w-2 bg-white/30 animate-pulse"></div>
          </div>
        </div>

        {showCompletion && (
             <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800 rounded-xl flex items-center space-x-3 animate-fade-in">
                <div className="p-2 bg-green-100 dark:bg-green-900/40 rounded-full text-green-600 dark:text-green-400">
                    <Trophy size={20} />
                </div>
                <div>
                    <h4 className="font-bold text-green-700 dark:text-green-400 text-sm">You're all set!</h4>
                    <p className="text-xs text-green-600 dark:text-green-500">You've completed the styling routine.</p>
                </div>
             </div>
        )}

        <div className="space-y-4 relative">
          {/* Vertical Line */}
          <div className="absolute left-[15px] top-4 bottom-4 w-0.5 bg-slate-100 dark:bg-slate-800 -z-10"></div>
          
          {steps.map((step, idx) => {
             const isCompleted = completedSteps.has(idx);
             return (
               <div 
                 key={idx} 
                 onClick={() => toggleStep(idx)}
                 className={`group/step flex items-start space-x-4 cursor-pointer p-3 -mx-3 rounded-xl transition-all duration-300 ${isCompleted ? 'bg-green-50/50 dark:bg-green-900/10' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}
               >
                 <div className={`mt-0.5 relative z-10 bg-white dark:bg-slate-900 rounded-full transition-all duration-300 shadow-sm ${isCompleted ? 'text-green-500 scale-110' : 'text-slate-300 dark:text-slate-600 group-hover/step:text-orange-400'}`}>
                   {isCompleted ? <CheckCircle2 size={32} fill="currentColor" className="text-white dark:text-slate-900" /> : <Circle size={32} />}
                   {!isCompleted && <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-slate-500 dark:text-slate-400">{idx + 1}</span>}
                 </div>
                 
                 <div className={`flex-1 pt-1 transition-all duration-300 ${isCompleted ? 'opacity-50' : 'opacity-100'}`}>
                   <p className={`text-sm font-medium leading-relaxed ${isCompleted ? 'text-slate-500 dark:text-slate-500 line-through' : 'text-slate-800 dark:text-slate-200'}`}>
                     <ParsedInstruction text={step} />
                   </p>
                 </div>
               </div>
             );
          })}
        </div>
      </div>
    </div>
  );
};

const DetailView: React.FC<Props> = ({ style, analysis, images, isGenerating, onBack }) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [sliderValue, setSliderValue] = useState(0);

  useEffect(() => {
    if (images.length > 0 && selectedImageIndex >= images.length) {
      setSelectedImageIndex(0);
      setSliderValue(0);
    }
  }, [images, selectedImageIndex]);

  // Sync slider when image is selected via thumbnail
  useEffect(() => {
    if (selectedImageIndex < 6) {
      setSliderValue(selectedImageIndex);
    }
  }, [selectedImageIndex]);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value);
    setSliderValue(val);
    setSelectedImageIndex(val);
  };

  const handleDownload = () => {
    const currentImage = images[selectedImageIndex];
    if (currentImage) {
      const link = document.createElement('a');
      link.href = currentImage;
      link.download = `SaloonAI-${style.name.replace(/\s+/g, '-')}-${selectedImageIndex}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleShare = async () => {
    const text = `Check out this ${style.name} haircut suggested for me by Saloon AI Makeover!`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'My New Look', text: text, url: window.location.href });
      } catch (err) { console.log('Share canceled'); }
    } else {
      navigator.clipboard.writeText(`${text} \n\n ${window.location.href}`);
      alert('Link copied to clipboard!');
    }
  };
  
  const getImageLabel = (index: number) => {
      const labels = ['Front', 'Right 45°', 'Right', 'Back', 'Left', 'Left 45°', 'Top'];
      return labels[index] || `View ${index + 1}`;
  };

  const stylingTTSContent = `
    Technical Specifications for ${style.name}:
    Front Length: ${style.frontLength || 'Not specified'}. 
    Side Length: ${style.sideLength || 'Not specified'}. 
    Recommended Texture: ${style.suggestedTexture || 'Not specified'}. 
    
    Why it suits you: ${style.reasonForSuggestion}

    Styling Instructions: ${Array.isArray(style.stylingInstructions) ? style.stylingInstructions.join('. ') : style.stylingInstructions}
  `;

  const SpecsDisplay = (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
      {[
        { label: 'Front Length', val: style.frontLength, icon: Ruler, rot: 0 },
        { label: 'Side Length', val: style.sideLength, icon: Ruler, rot: 90 },
        { label: 'Texture', val: style.suggestedTexture, icon: Waves, rot: 0 },
      ].map((spec, i) => (
        <div key={i} className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-100 dark:border-slate-700 flex flex-col items-start hover:border-orange-200 dark:hover:border-orange-700 transition-colors">
          <div className="flex items-center space-x-2 text-orange-600 dark:text-orange-400 uppercase tracking-wider mb-2 font-bold">
            <spec.icon size={14} className={spec.rot ? 'rotate-90' : ''} />
            <span>{spec.label}</span>
          </div>
          <span className="font-semibold text-slate-900 dark:text-white text-sm">{spec.val || 'N/A'}</span>
        </div>
      ))}
    </div>
  );

  const AfterCareExtras = (
    <div className="flex flex-col space-y-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-900/30 mb-4">
      <div className="flex items-center space-x-2 text-blue-700 dark:text-blue-300 font-bold text-sm uppercase tracking-wide">
        <Sparkles size={14} /> <span>Pro Tips for Longevity</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-medium">
        <div className="flex items-start space-x-2">
           <Droplet size={14} className="text-blue-500 mt-0.5" />
           <span className="text-slate-600 dark:text-slate-300">Use sulfate-free shampoo to maintain texture.</span>
        </div>
        <div className="flex items-start space-x-2">
           <Zap size={14} className="text-yellow-500 mt-0.5" />
           <span className="text-slate-600 dark:text-slate-300">Heat protectant is mandatory before blow drying.</span>
        </div>
        <div className="flex items-start space-x-2">
           <RefreshCw size={14} className="text-green-500 mt-0.5" />
           <span className="text-slate-600 dark:text-slate-300">Visit stylist every 3-4 weeks for trims.</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full max-w-6xl mx-auto px-6 pb-20 animate-fade-in relative">
      <button onClick={onBack} className="mb-8 flex items-center text-slate-500 dark:text-slate-400 hover:text-orange-600 dark:hover:text-orange-400 transition group">
        <div className="p-2 rounded-full bg-white dark:bg-slate-900 shadow-sm border border-slate-100 dark:border-slate-800 group-hover:border-orange-200 dark:group-hover:border-orange-700 mr-3 transition-colors">
          <ArrowLeft size={20} />
        </div>
        <span className="font-medium">Back to suggestions</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column: Visual Gallery */}
        <div className="lg:col-span-5 space-y-6">
          <div className="relative group">
            <div 
              className="relative w-full bg-slate-100 dark:bg-slate-800 rounded-3xl overflow-hidden border border-white dark:border-slate-700 aspect-[3/4] shadow-2xl cursor-zoom-in"
              onClick={() => images.length > 0 && setIsLightboxOpen(true)}
            >
              {isGenerating && images.length === 0 ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center space-y-6 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md z-10">
                  <div className="relative">
                    <div className="absolute inset-0 bg-orange-500/30 blur-xl rounded-full animate-pulse"></div>
                    <Loader2 className="w-12 h-12 text-orange-500 animate-spin relative z-10" />
                  </div>
                  <p className="text-slate-900 dark:text-white font-display font-bold px-6 text-center">
                    Generating 360° Views...
                    <span className="block text-xs text-slate-500 dark:text-slate-400 mt-2 font-sans font-medium tracking-wide">Front • Sides • Back • Top</span>
                  </p>
                </div>
              ) : images.length > 0 ? (
                 <>
                   <img 
                    src={images[selectedImageIndex]} 
                    alt={`${style.name} view`} 
                    className="w-full h-full object-contain bg-slate-100 dark:bg-slate-800 transition-transform duration-500"
                  />
                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 dark:bg-slate-900/80 p-2.5 rounded-full backdrop-blur-md border border-white dark:border-slate-700 shadow-sm text-slate-800 dark:text-white">
                    <Maximize2 size={20} />
                  </div>
                 </>
              ) : (
                <div className="flex items-center justify-center h-full text-slate-400 font-medium">Image unavailable</div>
              )}
            </div>
            
            {/* 360 Slider Control */}
            {images.length >= 6 && (
              <div className="absolute bottom-4 left-4 right-4 z-20 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 shadow-lg flex items-center space-x-3">
                 <RefreshCw size={16} className="text-orange-600 dark:text-orange-400 animate-[spin_10s_linear_infinite]" />
                 <input 
                   type="range" 
                   min="0" 
                   max="5" 
                   step="1"
                   value={sliderValue}
                   onChange={handleSliderChange}
                   className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
                 />
                 <span className="text-xs font-bold text-slate-600 dark:text-slate-400 w-8 text-center">360°</span>
              </div>
            )}
          </div>

          {/* Thumbnails */}
          {images.length > 0 && (
            <div className="flex space-x-3 overflow-x-auto pb-4 no-scrollbar">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`relative w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden border-2 transition-all ${
                    selectedImageIndex === idx ? 'border-orange-500 shadow-md scale-105 z-10' : 'border-transparent opacity-60 hover:opacity-100 grayscale hover:grayscale-0'
                  }`}
                >
                  <img src={img} alt={`View ${idx}`} className="w-full h-full object-cover" />
                  <div className="absolute bottom-0 inset-x-0 bg-black/70 text-[9px] text-white text-center py-0.5 font-bold uppercase tracking-wider">
                    {getImageLabel(idx)}
                  </div>
                </button>
              ))}
            </div>
          )}

          <div className="flex space-x-4">
            <button 
              onClick={handleDownload}
              disabled={isGenerating || images.length === 0}
              className="flex-1 py-4 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-900 dark:text-white rounded-2xl font-bold flex items-center justify-center space-x-2 transition disabled:opacity-50 border border-slate-200 dark:border-slate-700 shadow-sm"
            >
              <Download size={18} />
              <span>Save Look</span>
            </button>
            <button 
              onClick={handleShare}
              className="flex-1 py-4 bg-gradient-to-r from-green-500 to-emerald-600 hover:brightness-110 text-white rounded-2xl font-bold flex items-center justify-center space-x-2 transition shadow-lg shadow-green-500/20"
            >
              <Share2 size={18} />
              <span>Share</span>
            </button>
          </div>
        </div>

        {/* Right Column: Details */}
        <div className="lg:col-span-7 space-y-8">
          <div>
            <h1 className="text-5xl font-display font-bold text-slate-900 dark:text-white mb-4 leading-tight">{style.name}</h1>
            <p className="text-slate-600 dark:text-slate-300 text-lg leading-relaxed mb-6 font-medium border-l-4 border-orange-500 pl-4 bg-orange-50/50 dark:bg-orange-900/20 py-2 rounded-r-lg">{style.description}</p>
            
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-orange-50 to-red-50 dark:from-slate-800 dark:to-slate-900 border border-orange-100 dark:border-orange-900/30 p-6">
               <div className="absolute top-0 right-0 p-3 opacity-10 text-orange-500"><Sparkles size={100} /></div>
               <h4 className="text-orange-600 dark:text-orange-400 font-bold text-sm uppercase tracking-wide mb-3 flex items-center relative z-10">
                 <Sparkles size={16} className="mr-2" /> Why it suits you
               </h4>
               <p className="text-slate-800 dark:text-slate-200 text-base leading-relaxed relative z-10 font-semibold">
                 {style.reasonForSuggestion}
               </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="glass-panel p-5 rounded-2xl flex items-center justify-between">
              <span className="text-sm text-slate-500 dark:text-slate-400 uppercase tracking-wide font-bold">Maintenance</span>
              <span className={`px-3 py-1 rounded-full text-sm font-bold ${style.maintenance === 'Low' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : style.maintenance === 'High' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'}`}>
                {style.maintenance}
              </span>
            </div>
            <div className="glass-panel p-5 rounded-2xl flex items-center justify-between">
               <span className="text-sm text-slate-500 dark:text-slate-400 uppercase tracking-wide font-bold">Face Match</span>
               <span className="text-slate-900 dark:text-white font-bold">{analysis.faceShape}</span>
            </div>
          </div>

          <div className="space-y-6">
            <InteractiveStylingGuide 
              steps={Array.isArray(style.stylingInstructions) ? style.stylingInstructions : [style.stylingInstructions]} 
              speechContent={stylingTTSContent}
              extraInfo={SpecsDisplay}
            />
            
            <AccessibleSection 
              title="After Care & Maintenance" 
              content={style.afterCare}
              icon={Droplet}
              iconColor="text-blue-500 dark:text-blue-400"
              extraInfo={AfterCareExtras}
            />
            <div className="flex items-start space-x-3 text-sm text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
              <AlertCircle size={16} className="mt-0.5 flex-shrink-0 text-orange-500" />
              <p>Note: AI generated visualization. Show this reference to your professional stylist for best results.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {isLightboxOpen && images.length > 0 && (
        <div className="fixed inset-0 z-[100] bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl flex items-center justify-center p-4 animate-fade-in">
          <button 
            onClick={() => setIsLightboxOpen(false)}
            className="absolute top-6 right-6 p-3 text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 shadow-md hover:text-orange-600 rounded-full transition-colors"
          >
            <X size={24} />
          </button>
          
          <img 
            src={images[selectedImageIndex]} 
            alt="Full screen view" 
            className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl"
          />
          
          <div className="absolute bottom-8 flex space-x-3 bg-white dark:bg-slate-900 p-3 rounded-full shadow-lg border border-slate-100 dark:border-slate-800">
            {images.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedImageIndex(idx)}
                className={`w-3 h-3 rounded-full transition-all ${selectedImageIndex === idx ? 'bg-orange-500 scale-125' : 'bg-slate-300 dark:bg-slate-700 hover:bg-slate-400'}`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DetailView;