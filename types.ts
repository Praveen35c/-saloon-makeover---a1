export interface AnalysisResult {
  gender: string;
  skinColor: string;
  faceShape: string;
  headShape: string;
  hairTexture?: string;
  notes: string;
}

export interface HairstyleSuggestion {
  id: string;
  name: string;
  description: string;
  maintenance: 'Low' | 'Medium' | 'High';
  stylingInstructions: string[];
  afterCare: string;
  reasonForSuggestion: string;
  frontLength: string;
  sideLength: string;
  suggestedTexture: string;
}

export interface UserPreferences {
  hairLength: 'Short' | 'Medium' | 'Long';
  maintenance: 'Low' | 'Medium' | 'High';
  count: number;
}

export interface AppState {
  currentScreen: 'landing' | 'upload' | 'analyzing' | 'preferences' | 'results' | 'detail';
  userImage: string | null; // Base64
  analysis: AnalysisResult | null;
  suggestions: HairstyleSuggestion[];
  selectedSuggestion: HairstyleSuggestion | null;
  preferences: UserPreferences;
  generatedViewImages: string[]; // Array of URLs for the gallery (Front, Side, 5-Angle)
  isGeneratingImage: boolean;
  generatedPreviews: Record<string, string>; // Cache for grid images
}