import React, { useState, useEffect } from 'react';
import Spinner from './Spinner';

interface ZoomOutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (prompt: string) => void;
  isLoading: boolean;
  imagePreviewUrl: string | null;
}

const ZoomOutModal: React.FC<ZoomOutModalProps> = ({ isOpen, onClose, onSubmit, isLoading, imagePreviewUrl }) => {
  const [prompt, setPrompt] = useState('');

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

  const handleSubmit = () => {
    if (prompt.trim() && !isLoading) {
      onSubmit(prompt);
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
        className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-2xl m-4 text-white flex flex-col md:flex-row gap-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="md:w-1/3">
          <h2 className="text-2xl font-bold mb-2">Extend Image</h2>
          <p className="text-gray-400 mb-4 text-sm">Describe the scene you want to see around your original image.</p>
          {imagePreviewUrl ? (
            <img src={imagePreviewUrl} alt="Preview for extension" className="w-full aspect-square object-contain rounded-md bg-gray-900" />
          ) : (
             <div className="w-full aspect-square bg-gray-900 rounded-md flex items-center justify-center text-gray-500">
                No Image
             </div>
          )}
        </div>
        
        <div className="md:w-2/3 flex flex-col">
          <label htmlFor="zoom-prompt" className="block text-sm font-medium text-gray-300 mb-1">
            Full Scene Description
          </label>
          <textarea
            id="zoom-prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full flex-grow p-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
            placeholder="e.g., A person sitting in a cozy library, with bookshelves in the background..."
            autoFocus
            rows={6}
          />
          <div className="flex justify-end gap-4 mt-4">
            <button
              onClick={onClose}
              disabled={isLoading}
              className="py-2 px-4 bg-gray-600 hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={!prompt.trim() || isLoading}
              className="py-2 px-6 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-800 disabled:cursor-not-allowed rounded-lg font-semibold transition-colors inline-flex items-center justify-center"
            >
              {isLoading ? <><Spinner /> <span className="ml-2">Extending...</span></> : 'Extend Image'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ZoomOutModal;
