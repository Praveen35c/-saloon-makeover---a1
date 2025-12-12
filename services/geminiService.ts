import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, HairstyleSuggestion, UserPreferences } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getCleanBase64 = (base64: string) => base64.split(',')[1] || base64;

// 1. Analyze the uploaded image
export const analyzeFace = async (base64Image: string): Promise<AnalysisResult> => {
  try {
    const model = "gemini-2.5-flash";
    const cleanBase64 = getCleanBase64(base64Image);

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: cleanBase64
            }
          },
          {
            text: "Analyze this image specifically for hairstyle consultation. Identify the Gender, Skin Color, Face Shape (e.g., Oval, Round, Square), and Head Shape. Be precise."
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            gender: { type: Type.STRING },
            skinColor: { type: Type.STRING },
            faceShape: { type: Type.STRING },
            headShape: { type: Type.STRING },
            hairTexture: { type: Type.STRING },
            notes: { type: Type.STRING, description: "A brief friendly observation about their features." }
          },
          required: ["gender", "skinColor", "faceShape", "headShape"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No analysis returned");
    return JSON.parse(text) as AnalysisResult;

  } catch (error) {
    console.error("Analysis failed:", error);
    throw error;
  }
};

// 2. Suggest hairstyles based on analysis
export const getHairstyleSuggestions = async (
  analysis: AnalysisResult,
  prefs: UserPreferences
): Promise<HairstyleSuggestion[]> => {
  try {
    const prompt = `
      Act as a world-class hair stylist. Based on the following client profile:
      Gender: ${analysis.gender}
      Face Shape: ${analysis.faceShape}
      Head Shape: ${analysis.headShape}
      Skin Tone: ${analysis.skinColor}
      Hair Texture: ${analysis.hairTexture || 'Average'}

      USER PREFERENCES:
      - Preferred Length: ${prefs.hairLength}
      - Preferred Maintenance: ${prefs.maintenance}

      Suggest exactly ${prefs.count} distinct, stylish, and suitable haircuts.
      Prioritize styles that match the user's length and maintenance preferences, but ensure they are flattering.
      
      For each haircut, provide:
      - Maintenance level (Low, Medium, High)
      - Step-by-step styling instructions (Return as a list of 4-6 specific strings. Be concise and actionable, e.g., "Apply mousse to damp hair").
      - After-care advice: Be highly specific. YOU MUST INCLUDE:
        1. Recommended Product Types (e.g., 'sea salt spray', 'matte clay', 'sulfate-free shampoo').
        2. Washing Frequency (e.g., 'every 2-3 days').
        3. Essential Tools (e.g., 'round brush', 'diffuser', 'wide-tooth comb').
      - Why it suits them
      - Recommended Front Length (e.g., "3-4 inches", "Bang length")
      - Recommended Side Length (e.g., "Skin fade", "1/2 inch", "Tucked")
      - Ideal Hair Texture (e.g., "Texturized", "Smooth", "Wavy")
      
      Do NOT include pricing.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              name: { type: Type.STRING },
              description: { type: Type.STRING },
              maintenance: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
              stylingInstructions: { 
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              afterCare: { type: Type.STRING },
              reasonForSuggestion: { type: Type.STRING },
              frontLength: { type: Type.STRING },
              sideLength: { type: Type.STRING },
              suggestedTexture: { type: Type.STRING }
            },
            required: ["name", "maintenance", "stylingInstructions", "afterCare", "reasonForSuggestion", "frontLength", "sideLength", "suggestedTexture"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No suggestions returned");
    const suggestions = JSON.parse(text) as HairstyleSuggestion[];
    
    // Ensure IDs exist
    return suggestions.map((s, index) => ({ ...s, id: s.id || `style-${index}` }));

  } catch (error) {
    console.error("Suggestion failed:", error);
    throw error;
  }
};

// 3. Generate a single view suggestion image using the user's photo
export const generateStyleImage = async (
  base64Image: string,
  styleName: string,
  gender: string
): Promise<string> => {
  try {
    // Explicitly using gemini-2.5-flash-image as requested
    const model = "gemini-2.5-flash-image";
    const cleanBase64 = getCleanBase64(base64Image);

    // Identity preserving prompt
    const prompt = `
      Photo editing task.
      Input: A photo of a person.
      Task: Generate a realistic selfie/portrait of the SAME person in the input image, but wearing a ${styleName} hairstyle.
      Constraints:
      1. PRESERVE IDENTITY: The face, skin tone, facial features, and head shape MUST MATCH the input image exactly. Do not change the person.
      2. Hairstyle: Change only the hair to match a ${styleName}.
      3. Gender: ${gender}.
      4. Quality: Photorealistic, 4k, cinematic lighting.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          { inlineData: { mimeType: "image/jpeg", data: cleanBase64 } },
          { text: prompt }
        ]
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error("No image data returned");
  } catch (error: any) {
    // Graceful handling for 429 Rate Limit
    if (error.status === 429 || error.message?.includes('429')) {
      console.warn(`Rate limit exceeded while generating ${styleName}. Using fallback.`);
    } else {
      console.warn(`Failed to generate image for ${styleName}:`, error);
    }
    // Fallback text image
    return `https://placehold.co/600x800/1e1b4b/FACC15?text=${encodeURIComponent(styleName)}`;
  }
};

// New Helper: Generate a specific view on demand
export const generateSpecificView = async (
  style: HairstyleSuggestion,
  base64Image: string,
  viewDescription: string
): Promise<string> => {
    // Explicitly using gemini-2.5-flash-image
    const model = "gemini-2.5-flash-image";
    const cleanBase64 = getCleanBase64(base64Image);
    
    try {
      const fullPrompt = `
        Task: Photo editing / hairstyle visualization.
        Input Reference: A photo of a person.
        Goal: Show the SAME person with a '${style.name}' hairstyle (${style.description}).
        
        Specific View: ${viewDescription}
        
        Constraints:
        - PRESERVE IDENTITY EXACTLY (Face, Head shape).
        - PRESERVE CLOTHING AND BACKGROUND EXACTLY.
        - Photorealistic, High Definition.
      `;

      const response = await ai.models.generateContent({
        model: model,
        contents: {
          parts: [
            { inlineData: { mimeType: "image/jpeg", data: cleanBase64 } },
            { text: fullPrompt }
          ]
        },
      });
      
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
      return `https://picsum.photos/seed/${style.id}-extra/800/600`;
    } catch (e) {
      console.warn("Generation failed for view", viewDescription);
      return `https://picsum.photos/seed/${style.id}-extra/800/600`;
    }
}

// 4. Generate the Gallery Views (Front, Left, Right, Back, Top)
export const generateHairstylePreview = async (
  style: HairstyleSuggestion,
  analysis: AnalysisResult,
  base64Image: string
): Promise<string[]> => {
  try {
    // Generated in Clockwise Rotation Order for 360 Spin
    const promises = [
      generateSpecificView(style, base64Image, "Front view portrait."), // 0
      generateSpecificView(style, base64Image, "Angled view from the front-right (45 degrees)."), // 1
      generateSpecificView(style, base64Image, "Right side profile view."), // 2
      generateSpecificView(style, base64Image, "Back view of the head."), // 3
      generateSpecificView(style, base64Image, "Left side profile view."), // 4
      generateSpecificView(style, base64Image, "Angled view from the front-left (45 degrees)."), // 5
      generateSpecificView(style, base64Image, "Top-down view."), // 6 (Extra, not in spin)
    ];

    const results = await Promise.all(promises);
    return results;

  } catch (error: any) {
    console.error("Multi-view generation failed:", error);
    return [];
  }
};