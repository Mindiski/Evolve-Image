// components/CustomPromptManager.tsx
// This file was previously empty/corrupted.
// It has been populated with the CustomPromptManager component.

import React from 'react';
import { CustomPrompt } from '../types';

interface CustomPromptManagerProps {
  customPrompts: CustomPrompt[];
  onSelectPrompt: (prompt: string) => void;
  onDeletePrompt: (id: string) => void;
}

const CustomPromptManager: React.FC<CustomPromptManagerProps> = ({ customPrompts, onSelectPrompt, onDeletePrompt }) => {

  if (customPrompts.length === 0) {
    return null;
  }

  return (
    <div className="mb-4">
      <h3 className="text-sm font-medium text-gray-300 mb-2">My Saved Prompts</h3>
      <div className="flex flex-wrap gap-2">
        {customPrompts.map((prompt) => (
          <div key={prompt.id} className="group relative bg-gray-700 rounded-full py-1.5 pl-4 pr-8 text-sm font-medium text-white hover:bg-gray-600 transition-colors cursor-pointer" onClick={() => onSelectPrompt(prompt.prompt)}>
            <span>{prompt.label}</span>
            <button
              onClick={(e) => {
                e.stopPropagation(); // Prevent onSelectPrompt from firing
                onDeletePrompt(prompt.id);
              }}
              className="absolute right-1 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center bg-gray-800/50 text-gray-400 rounded-full opacity-0 group-hover:opacity-100 hover:bg-red-500 hover:text-white transition-all"
              aria-label={`Delete prompt: ${prompt.label}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CustomPromptManager;
