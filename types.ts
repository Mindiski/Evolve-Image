// types.ts

/**
 * Represents a user-saved custom prompt with a name for easy access.
 */
export interface CustomPrompt {
  id: string;
  name: string;
  prompt: string;
}

/**
 * Defines the names of the available image generation engines.
 */
export type EngineName = 'gemini' | 'stable-diffusion';

/**
 * Parameters for the main image generation function.
 */
export interface GenerateImageParams {
  prompt: string;
  image: {
    data: string; // base64 encoded image data
    mimeType: string;
  };
  intensity?: number; // Optional intensity level from 0 to 100
}

/**
 * Parameters for the reverse prompt generation function.
 */
export interface ReversePromptParams {
    image: { data: string, mimeType: string };
    zoomOutDescription?: string; // Optional context for a zoomed-out scene
}

/**
 * Parameters for the erotic prompt variation functions.
 */
export interface EroticPromptParams {
    prompt: string;
    explicit: boolean;
}

/**
 * Defines the contract for an image generation service.
 * Each engine (Gemini, Stable Diffusion, etc.) must implement this interface.
 */
export interface ImageGenerationService {
  /**
   * Generates a new image based on a prompt and an input image.
   * @returns A promise that resolves to the base64 encoded string of the generated image.
   */
  generateImage: (params: GenerateImageParams) => Promise<string>;

  /**
   * Optional: Tests a prompt at various intensity levels to check for safety blocks.
   * @returns A promise that resolves to an array of generated images with their corresponding test levels.
   */
  testSafetyLevels?: (params: GenerateImageParams) => Promise<{ level: number; base64: string }[]>;

  /**
   * Optional: Extends the canvas of an image based on a new descriptive prompt.
   * @returns A promise that resolves to the base64 encoded string of the zoomed-out image.
   */
  zoomOut?: (params: GenerateImageParams) => Promise<string>;

  /**
   * Optional: Generates a descriptive prompt for a given image, with an optional zoom-out context.
   * @returns A promise that resolves to a string prompt describing the image.
   */
  reversePrompt?: (params: ReversePromptParams) => Promise<string>;

  /**
   * Optional: Rewrites a prompt to be more erotic.
   * @returns A promise that resolves to the rewritten prompt string.
   */
  generateEroticPrompt?: (params: EroticPromptParams) => Promise<string>;
  
  /**
   * Optional: Rewrites an erotic prompt to be even more intense.
   * @returns A promise that resolves to the rewritten prompt string.
   */
  generateExtremeEroticPrompt?: (params: EroticPromptParams) => Promise<string>;
}