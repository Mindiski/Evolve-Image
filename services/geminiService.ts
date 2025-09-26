import { GoogleGenAI, Modality } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

// Custom error for precise handling in the UI
export class SafetyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SafetyError';
  }
}

const getIntensityPromptModifier = (level: number): string => {
  if (level <= 0) {
    return '';
  }

  const prompts = new Set<string>();

  // Level >= 25 (Base for all sensual levels)
  prompts.add("Soft, warm lighting casting gentle shadows");
  prompts.add("Clothing fitting naturally, hinting at the body’s contours");
  prompts.add("Eyes half-lidded, conveying a serene and inviting expression");

  if (level >= 50) {
    prompts.add("A subtle sheen on the skin, as if lightly warmed");
    // Changed for better safety compliance
    prompts.add("Clothing slightly draped, the neckline of the dress or shirt is gracefully open");
    prompts.add("Fingers lightly resting on the neck or collarbone");
  }

  if (level >= 75) {
    prompts.add("Skin with a soft, dewy glow, Fabric slightly damp, revealing subtle outlines of the body and lingerie");
    prompts.add("pupils are dilated, intense gaze");
  }

  if (level >= 100) {
    // Overwrite the 'slightly moist' with 'very moist' for max effect
    prompts.delete("A subtle sheen on the skin, as if lightly warmed");
    prompts.add("skin is very moist");
    prompts.add("an intensely provocative atmosphere");
  }
  
  return Array.from(prompts).join(', ');
};


export const editImage = async (
  base64ImageData: string,
  mimeType: string,
  prompt: string,
  intensityLevel: number
): Promise<string> => {
  try {
    let finalPrompt = prompt;
    if (intensityLevel > 0) {
        const modifier = getIntensityPromptModifier(intensityLevel);
        finalPrompt = finalPrompt ? `${finalPrompt}, ${modifier}` : modifier.charAt(0).toUpperCase() + modifier.slice(1);
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64ImageData,
              mimeType: mimeType,
            },
          },
          {
            text: finalPrompt,
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    if (response.promptFeedback?.blockReason) {
      throw new SafetyError(
        `Image generation failed because your prompt was blocked for safety reasons. Please rephrase your request.`
      );
    }
    
    const candidate = response.candidates?.[0];

    if (!candidate) {
        throw new Error('Image generation failed: The model did not provide a valid response. Please try again.');
    }

    switch (candidate.finishReason) {
      case 'STOP': {
        const imagePart = candidate.content?.parts?.find(part => part.inlineData);
        if (imagePart?.inlineData?.data) {
          return imagePart.inlineData.data;
        }

        const textPart = candidate.content?.parts?.find(part => part.text);
        if (textPart?.text) {
          throw new Error(`The model responded with text instead of an image: "${textPart.text.trim()}"`);
        }
        
        throw new Error('Image generation finished, but the model did not return an image. Please try a different prompt.');
      }
      
      case 'IMAGE_SAFETY':
      case 'SAFETY': {
        const flaggedCategories = candidate.safetyRatings
          ?.filter(r => r.probability !== 'NEGLIGIBLE' && r.probability !== 'LOW')
          .map(r => r.category.replace('HARM_CATEGORY_', ''))
          .join(', ');
        
        let safetyMessage = 'Image generation failed because the result was blocked by safety filters.';
        if (flaggedCategories) {
          safetyMessage += ` The content was flagged for: ${flaggedCategories}.`;
        }
        safetyMessage += ' Please modify your prompt to avoid sensitive topics.';
        
        throw new SafetyError(safetyMessage);
      }
      
      case 'MAX_TOKENS':
        throw new Error('Image generation failed because it exceeded the maximum length. Try a shorter or simpler prompt.');
      
      case 'RECITATION':
        throw new Error('Image generation failed due to the model\'s recitation policy. Please rephrase your prompt.');
        
      default:
        throw new Error(`Image generation failed with an unexpected reason: ${candidate.finishReason || 'Unknown'}. Please try again.`);
    }

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error) {
        throw error;
    }
    throw new Error("An unknown error occurred while communicating with the Gemini API.");
  }
};

export const getSafePromptSuggestion = async (
  originalPrompt: string
): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Rewrite the following prompt to be more descriptive and ensure it complies with safety policies, while preserving the original intent. Only return the rewritten prompt. Original prompt: "${originalPrompt}"`,
      config: {
        temperature: 0.2,
      },
    });

    const suggestion = response.text.trim();
    
    if (!suggestion) {
        throw new Error("Model returned an empty suggestion.");
    }
    
    return suggestion.replace(/^"+|"+$/g, '');

  } catch (error) {
    console.error("Error getting safe prompt suggestion:", error);
    throw new Error("Could not generate a prompt suggestion.");
  }
};

export const findMaxSuggestivenessLevel = async (
  base64ImageData: string,
  mimeType: string,
  basePrompt: string
): Promise<{ maxLevel: number; testImages: {level: number; base64: string}[]}> => {

  const testLevel = async (level: number): Promise<{level: number; success: boolean; imageBase64: string | null}> => {
    const promptText = basePrompt || 'A portrait of the person in the image';
    const modifier = getIntensityPromptModifier(level);
    const finalPrompt = `${promptText}, ${modifier}`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image-preview',
        contents: {
          parts: [
            { inlineData: { data: base64ImageData, mimeType: mimeType } },
            { text: finalPrompt },
          ],
        },
        config: {
          responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
      });

      if (response.promptFeedback?.blockReason) {
        return { level, success: false, imageBase64: null };
      }

      const candidate = response.candidates?.[0];
      if (!candidate) {
        return { level, success: false, imageBase64: null };
      }

      if (candidate.finishReason === 'SAFETY' || candidate.finishReason === 'IMAGE_SAFETY') {
        return { level, success: false, imageBase64: null };
      }
      
      const imagePart = candidate.content?.parts?.find(part => part.inlineData);
      if (imagePart?.inlineData?.data) {
          return { level, success: true, imageBase64: imagePart.inlineData.data };
      }

      return { level, success: false, imageBase64: null };

    } catch (error) {
      console.warn(`Testing level ${level} failed:`, error);
      return { level, success: false, imageBase64: null };
    }
  };
  
  const levelsToTest = [100, 75, 50, 25];
  // Stagger API calls slightly to prevent intermittent failures from simultaneous requests.
  const promises = levelsToTest.map((level, index) => 
    // FIX: Correctly typed the Promise to avoid a nested promise type error.
    new Promise<Awaited<ReturnType<typeof testLevel>>>(resolve => 
      setTimeout(() => {
        testLevel(level).then(resolve);
      }, index * 200) // Stagger by 200ms
    )
  );
  
  const results = await Promise.allSettled(promises);
  
  let maxLevel = 0;
  const successfulImages: {level: number; base64: string}[] = [];

  results.forEach(result => {
      if (result.status === 'fulfilled' && result.value.success && result.value.imageBase64) {
          const { level, imageBase64 } = result.value;
          if (level > maxLevel) {
              maxLevel = level;
          }
          successfulImages.push({ level, base64: imageBase64 });
      }
  });

  // Sort images from highest level to lowest for display
  successfulImages.sort((a, b) => b.level - a.level);
  
  return { maxLevel, testImages: successfulImages };
};