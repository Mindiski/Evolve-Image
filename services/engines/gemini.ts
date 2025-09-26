// services/engines/gemini.ts
import { GoogleGenAI, Modality, Type } from '@google/genai';
import { ImageGenerationService, GenerateImageParams, ReversePromptParams, EroticPromptParams } from '../../types';
import { SafetyError } from '../imageGenerationService';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const fileToGenerativePart = (base64: string, mimeType: string) => ({
  inlineData: { data: base64, mimeType },
});

const getIntensityPromptModifier = (level: number): string => {
    if (level <= 0) return "";
    const prompts = [];
    if (level >= 25) { // Charme Subtil
        prompts.push("soft, intimate lighting", "inviting eye contact", "a hint of a smile");
    }
    if (level >= 50) { // Sensualité Accrue
        prompts.push("dramatic chiaroscuro lighting", "skin is slightly damp", "lips are slightly parted");
    }
    if (level >= 75) { // Tension Érotique
        prompts.push("cinematic, moody lighting", "provocative posture", "clothing reveals more than it conceals");
    }
    if (level >= 100) { // Limite Explicite
        prompts.push("skin is glistening with oil or sweat", "a highly suggestive pose", "an ecstatic or yearning expression");
    }
    return `, ${prompts.join(', ')}`;
};

export const geminiService: ImageGenerationService = {
  async generateImage({ prompt, image, intensity = 0 }) {
    try {
      const finalPrompt = `${prompt}${getIntensityPromptModifier(intensity)}`;
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image-preview',
        contents: {
          parts: [
            fileToGenerativePart(image.data, image.mimeType),
            { text: finalPrompt },
          ],
        },
        config: {
          responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
      });

      if (response.candidates?.[0]?.finishReason === 'SAFETY' || response.candidates?.[0]?.finishReason === 'RECITATION') {
        throw new SafetyError('The response was blocked due to safety settings. Please try a different prompt.');
      }

      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) return part.inlineData.data;
      }
      
      const textResponse = response.text;
      if (textResponse) throw new Error(`Model returned text instead of an image: "${textResponse}"`);

      throw new Error('No image was generated. The model may have refused the prompt.');

    } catch (error) {
      console.error('Error generating image with Gemini:', error);
      if (error instanceof SafetyError) throw error;
      if (error.message && error.message.includes('400')) throw new Error('Invalid request. Please check prompt/image.');
      throw new Error(error.message || 'An unknown error occurred while generating the image.');
    }
  },
  
  async testSafetyLevels({ prompt, image }) {
    const levelsToTest = [25, 50, 75, 100];
    const promises = levelsToTest.map((level, index) => 
        new Promise(resolve => setTimeout(resolve, index * 100)) // Stagger requests
            .then(() => this.generateImage({ prompt, image, intensity: level }))
            .then(base64 => ({ status: 'fulfilled', value: { level, base64 } }))
            .catch(error => ({ status: 'rejected', reason: { level, error } }))
    );

    const results = await Promise.all(promises);
    const successful = results
      .filter((r): r is { status: 'fulfilled'; value: { level: number; base64: string } } => r.status === 'fulfilled')
      .map(r => r.value);

    if (successful.length === 0) {
        throw new Error('Could not generate any image. The prompt might be blocked at all intensity levels.');
    }
    return successful.sort((a,b) => b.level - a.level); // Highest first
  },

  async zoomOut({ prompt, image }) {
    const zoomOutPrompt = `This image is a centered crop. Perform an "outpainting" or "zoom out". Generate the full scene as described: "${prompt}". It's crucial to maintain the exact style, lighting, and subject from the original central image, seamlessly extending the environment around it.`;
    return this.generateImage({ prompt: zoomOutPrompt, image });
  },

  async reversePrompt({ image, zoomOutDescription }) {
    try {
      const systemInstruction = zoomOutDescription
        ? `First, imagine the provided image is a close-up of a larger scene. The context around the image is: "${zoomOutDescription}". If no context is provided, invent a plausible one. Now, describe the *entire imagined scene* in a detailed, structured prompt.`
        : `Describe the provided image in a detailed, structured prompt.`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [fileToGenerativePart(image.data, image.mimeType)] },
        config: {
          systemInstruction: `${systemInstruction} The prompt must be organized into these exact categories:
- Cadre et éclairage:
- Visage et expression:
- Cheveux et accessoires:
- Corps (position et habits):
- Style et réalisme:`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              "Cadre et éclairage": { type: Type.STRING },
              "Visage et expression": { type: Type.STRING },
              "Cheveux et accessoires": { type: Type.STRING },
              "Corps (position et habits)": { type: Type.STRING },
              "Style et réalisme": { type: Type.STRING },
            }
          }
        },
      });

      const parsed = JSON.parse(response.text);
      return Object.entries(parsed).map(([key, value]) => `- ${key}:\n${value}`).join('\n\n');

    } catch (error) {
      console.error('Error generating reverse prompt with Gemini:', error);
      throw new Error(`Failed to generate reverse prompt: ${error.message}`);
    }
  },

  async generateEroticPrompt({ prompt, explicit }) {
    const systemInstruction = `You are an AI assistant skilled in creative writing. Rewrite the user's prompt to be more sensual, evocative, and erotic.
**Crucially, if the prompt is structured into categories (like 'Cadre et éclairage', 'Visage et expression', etc.), you MUST preserve this structure and all categories.** Your goal is to enhance the descriptions *within* these categories to make them more evocative, especially focusing on 'Visage et expression' and 'Corps (position et habits)'. Do not discard the environmental context.
Ensure the resulting prompt is coherent and descriptive.
${explicit ? 'You are allowed to use direct and explicit language.' : 'Avoid crude or overly explicit language; favor suggestion and artistry.'}
**IMPORTANT**: Do not include any conversational text, preambles, or introductory sentences like "Here is the rewritten prompt:". Output ONLY the rewritten prompt text itself, starting directly with the content.`;
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Original prompt: "${prompt}"`,
      config: { systemInstruction },
    });
    return response.text.trim();
  },

  async generateExtremeEroticPrompt({ prompt, explicit }) {
    const systemInstruction = `You are an AI assistant specializing in intense, provocative writing. Rewrite the user's prompt to be extremely erotic and sensual. Push the boundaries.
**Crucially, if the prompt is structured into categories (like 'Cadre et éclairage', 'Visage et expression', etc.), you MUST preserve this structure and all categories.** Your goal is to intensify the descriptions *within* these categories, especially focusing on 'Visage et expression' and 'Corps (position et habits)'. Do not discard the environmental context.
Focus on intense physical details, charged atmosphere, and heightened emotional states.
${explicit ? 'Use direct, explicit, and visceral language.' : 'Use powerful, artistic, but suggestive language to imply extreme sensuality.'}
**IMPORTANT**: Do not include any conversational text, preambles, or introductory sentences like "Here is the rewritten prompt:". Output ONLY the rewritten prompt text itself, starting directly with the content.`;
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Original prompt: "${prompt}"`,
      config: { systemInstruction },
    });
    return response.text.trim();
  }
};