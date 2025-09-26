// components/ReversePromptZoomOutModal.tsx
import React, { useState, useEffect } from 'react';
import Spinner from './Spinner';

interface ReversePromptZoomOutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (description: string) => void;
  isLoading: boolean;
}

const ReversePromptZoomOutModal: React.FC<ReversePromptZoomOutModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  isLoading
}) => {
  const [description, setDescription] = useState('');

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if(isOpen) {
        setDescription('');
    }
  }, [isOpen])

  const handleSubmit = () => {
    if (!isLoading) {
      // Pass the description, even if it's empty, so the AI can imagine the context.
      onSubmit(description);
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 transition-opacity duration-300 animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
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
        className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-lg m-4 text-white flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
          <h2 className="text-2xl font-bold">Zoom Out Prompt</h2>
          <p className="text-gray-400 text-sm">
            Optionally, describe the scene you want the AI to imagine around your image. 
            If you leave this blank, the AI will invent a context on its own.
          </p>
        
          <textarea
            id="zoom-out-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
            placeholder="e.g., on a beach at sunset, in a crowded city street at night..."
            rows={3}
            autoFocus
          />
          <div className="flex justify-end gap-4 mt-2">
            <button
              onClick={onClose}
              disabled={isLoading}
              className="py-2 px-4 bg-gray-600 hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={isLoading}
              className="py-2 px-6 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-800 disabled:cursor-not-allowed rounded-lg font-semibold transition-colors inline-flex items-center justify-center"
            >
              {isLoading ? <><Spinner /> <span className="ml-2">Generating...</span></> : 'Generate Prompt'}
            </button>
          </div>
      </div>
    </div>
  );
};

export default ReversePromptZoomOutModal;