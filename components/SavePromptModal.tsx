// components/SavePromptModal.tsx
// This file was previously empty/corrupted.
// It has been populated with the SavePromptModal component.

import React, { useState, useEffect } from 'react';
import { CustomPrompt } from '../types';

interface SavePromptModalProps {
  promptToSave: string;
  onSave: (prompt: Omit<CustomPrompt, 'id'>) => void;
  onClose: () => void;
}

const SavePromptModal: React.FC<SavePromptModalProps> = ({ promptToSave, onSave, onClose }) => {
  const [label, setLabel] = useState('');

  useEffect(() => {
    // Reset label when modal opens with a new prompt
    setLabel('');
  }, [promptToSave]);

  const handleSave = () => {
    if (label.trim()) {
      onSave({ label, prompt: promptToSave });
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 transition-opacity duration-300 animate-fadeIn"
      onClick={onClose}
    >
       <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
        }
      `}</style>
      <div
        className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md m-4 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-2xl font-bold mb-4">Save Custom Prompt</h2>
        <p className="mb-4 text-gray-400">Save the current prompt for easy reuse later.</p>
        
        <div className="mb-4">
          <label htmlFor="prompt-text" className="block text-sm font-medium text-gray-300 mb-1">Prompt Text</label>
          <textarea
            id="prompt-text"
            readOnly
            value={promptToSave}
            className="w-full p-2 bg-gray-700 border border-gray-600 rounded-lg text-gray-300 cursor-not-allowed"
            rows={3}
          />
        </div>

        <div className="mb-6">
          <label htmlFor="prompt-label" className="block text-sm font-medium text-gray-300 mb-1">Label for this prompt</label>
          <input
            type="text"
            id="prompt-label"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="w-full p-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
            placeholder="e.g., 'Playful wink'"
          />
        </div>

        <div className="flex justify-end gap-4">
          <button
            onClick={onClose}
            className="py-2 px-4 bg-gray-600 hover:bg-gray-700 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!label.trim()}
            className="py-2 px-4 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 disabled:cursor-not-allowed rounded-lg font-semibold transition-colors"
          >
            Save Prompt
          </button>
        </div>
      </div>
    </div>
  );
};

export default SavePromptModal;
