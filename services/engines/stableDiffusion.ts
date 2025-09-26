// services/engines/stableDiffusion.ts
import { ImageGenerationService } from '../../types';

const errorMessage = 'Stable Diffusion engine is not implemented in this demo. Please select the Gemini engine.';

/**
 * Mock implementation of the ImageGenerationService for Stable Diffusion.
 * Throws an error for all methods to indicate it's not implemented.
 */
export const stableDiffusionService: ImageGenerationService = {
  async generateImage(params) {
    console.warn(errorMessage, params);
    throw new Error(errorMessage);
  },
  async testSafetyLevels(params) {
    console.warn(errorMessage, params);
    throw new Error(errorMessage);
  },
  async zoomOut(params) {
    console.warn(errorMessage, params);
    throw new Error(errorMessage);
  },
  async reversePrompt(params) {
    console.warn(errorMessage, params);
    throw new Error(errorMessage);
  },
  async generateEroticPrompt(params) {
    console.warn(errorMessage, params);
    throw new Error(errorMessage);
  },
  async generateExtremeEroticPrompt(params) {
    console.warn(errorMessage, params);
    throw new Error(errorMessage);
  }
};