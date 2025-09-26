// types.ts
// This file was previously empty/corrupted.
// It has been populated with type definitions used by the application.

export interface CustomPrompt {
  id: string;
  label: string;
  prompt: string;
}

export interface TestImage {
  level: number;
  base64: string;
}
