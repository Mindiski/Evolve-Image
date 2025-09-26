// components/CustomPromptManager.tsx
import React from 'react';
import { CustomPrompt } from '../types';

interface CustomPromptManagerProps {
  customPrompts: CustomPrompt[];
  onInsertPrompt: (prompt: string) => void;
  onDeletePrompt: (id: string) => void;
  onSaveRequest: () => void;
}

const CustomPromptManager: React.FC<CustomPromptManagerProps> = ({ customPrompts, onInsertPrompt, onDeletePrompt, onSaveRequest }) => {
  return (
    <div className="mb-4">
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-sm font-medium text-gray-300">My Saved Prompts</h3>
        <button 
          onClick={onSaveRequest}
          className="py-1 px-3 bg-gray-700 hover:bg-gray-600 rounded-full text-xs font-semibold transition-colors"
        >
          Save Current Prompt
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {customPrompts.length > 0 ? customPrompts.map((prompt) => (
          <div key={prompt.id} className="group relative bg-gray-700 rounded-full text-sm font-medium text-white transition-colors flex items-center">
            <span 
              className="py-1.5 pl-4 pr-2 cursor-pointer hover:text-cyan-300" 
              onClick={() => onInsertPrompt(prompt.prompt)}
              title={`Insert: "${prompt.prompt}"`}
            >
              {prompt.name}
            </span>
            <button
              onClick={() => onDeletePrompt(prompt.id)}
              className="right-1 top-1/2 w-6 h-6 flex items-center justify-center bg-gray-800/50 text-gray-400 rounded-full hover:bg-red-500 hover:text-white transition-all mr-1"
              aria-label={`Delete prompt: ${prompt.name}`}
            >
              <svg xmlns="http://www.w.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )) : (
          <p className="text-xs text-gray-500 italic">No prompts saved yet.</p>
        )}
      </div>
    </div>
  );
};

export default CustomPromptManager;