// services/imageGenerationService.ts
import { ImageGenerationService, EngineName } from '../types';
import { geminiService } from './engines/gemini';
import { stableDiffusionService } from './engines/stableDiffusion';

/**
 * A map of available image generation engines.
 * To add a new engine, create a new service file in the 'engines' directory,
 * ensure it implements the ImageGenerationService interface, and add it here.
 */
export const engines: Record<EngineName, ImageGenerationService> = {
  'gemini': geminiService,
  'stable-diffusion': stableDiffusionService,
};

/**
 * Retrieves the service implementation for the selected engine.
 * @param name The name of the engine to retrieve.
 * @returns The corresponding ImageGenerationService implementation.
 */
export const getService = (name: EngineName): ImageGenerationService => {
  const service = engines[name];
  if (!service) {
    throw new Error(`Service for engine "${name}" not found.`);
  }
  return service;
};

/**
 * Custom error for precise handling of safety-related API responses in the UI.
 * This can be thrown by any service to trigger specific UI behavior.
 */
export class SafetyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SafetyError';
  }
}
