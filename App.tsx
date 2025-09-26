// App.tsx
// This file was previously empty/corrupted, causing build errors.
// It has been populated with the main application component.

import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import ImageUploader from './components/ImageUploader';
import GeneratedImageDisplay from './components/GeneratedImageDisplay';
import PromptExamples from './components/PromptExamples';
import TestResultsDisplay from './components/TestResultsDisplay';
import ImageModal from './components/ImageModal';
import CustomPromptManager from './components/CustomPromptManager';
import SavePromptModal from './components/SavePromptModal';
import { editImage, getSafePromptSuggestion, findMaxSuggestivenessLevel, SafetyError } from './services/geminiService';
import { CustomPrompt, TestImage } from './types';

// Utility functions as new files are not allowed per project constraints.
const fileToBase64 = (file: File): Promise<{ base64: string; mimeType: string }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      if (!result) {
        reject(new Error("File could not be read."));
        return;
      }
      const [header, data] = result.split(',');
      const mimeType = header?.match(/:(.*?);/)?.[1];
      if (!data || !mimeType) {
        reject(new Error("Invalid file format."));
        return;
      }
      resolve({ base64: data, mimeType });
    };
    reader.onerror = (error) => reject(error);
  });
};

const base64ToFile = (base64: string, filename: string, mimeType = 'image/jpeg'): File => {
  const byteCharacters = atob(base64);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], { type: mimeType });
  return new File([blob], filename, { type: mimeType });
};


const App: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [intensityLevel, setIntensityLevel] = useState<number>(0);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSuggesting, setIsSuggesting] = useState<boolean>(false);
  const [isTestingSafety, setIsTestingSafety] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<TestImage[]>([]);
  const [enlargedImageUrl, setEnlargedImageUrl] = useState<string | null>(null);
  const [customPrompts, setCustomPrompts] = useState<CustomPrompt[]>([]);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);

  useEffect(() => {
    try {
      const savedPrompts = localStorage.getItem('customPrompts');
      if (savedPrompts) {
        setCustomPrompts(JSON.parse(savedPrompts));
      }
    } catch (e) {
      console.error("Failed to load custom prompts from localStorage", e);
    }
  }, []);

  const handleImageUpload = useCallback((file: File) => {
    setImageFile(file);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(URL.createObjectURL(file));
    setGeneratedImageUrl(null);
    setTestResults([]);
    setError(null);
  }, [previewUrl]);

  const handleTestSafety = async () => {
    if (!imageFile || isTestingSafety || isLoading) return;

    setIsTestingSafety(true);
    setError(null);
    setGeneratedImageUrl(null);
    setTestResults([]);

    try {
      const { base64, mimeType } = await fileToBase64(imageFile);
      const { maxLevel, testImages } = await findMaxSuggestivenessLevel(base64, mimeType, prompt);
      setIntensityLevel(maxLevel);
      setTestResults(testImages);
      if (testImages.length === 0) {
        setError("Could not generate any images that passed safety filters, even at the lowest intensity. Please try a different base image or prompt.");
      }
    } catch (e) {
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError('An unknown error occurred during safety testing.');
      }
    } finally {
      setIsTestingSafety(false);
    }
  };

  const handleGenerate = async () => {
    if (!imageFile || isLoading || isTestingSafety) return;
    
    // If no prompt and no intensity are selected, run the safety test instead.
    if (prompt.trim() === '' && intensityLevel === 0) {
      handleTestSafety();
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImageUrl(null);
    setTestResults([]);

    try {
      const { base64, mimeType } = await fileToBase64(imageFile);
      const resultBase64 = await editImage(base64, mimeType, prompt, intensityLevel);
      setGeneratedImageUrl(resultBase64);
    } catch (e) {
      if (e instanceof SafetyError) {
        setError(`${e.message} You can try a lower intensity or request a safer prompt suggestion.`);
      } else if (e instanceof Error) {
        setError(e.message);
      } else {
        setError('An unknown error occurred.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestPrompt = async () => {
    if (!prompt || isSuggesting) return;
    setIsSuggesting(true);
    setError(null);
    try {
      const suggestion = await getSafePromptSuggestion(prompt);
      setPrompt(suggestion);
    } catch (e) {
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError("Failed to get suggestion.");
      }
    } finally {
      setIsSuggesting(false);
    }
  };

  const handleUseAsInput = useCallback((base64: string) => {
    const file = base64ToFile(base64, 'generated-image.jpg', 'image/jpeg');
    handleImageUpload(file);
  }, [handleImageUpload]);

  const handleSavePrompt = (newPrompt: Omit<CustomPrompt, 'id'>) => {
    const fullPrompt = { ...newPrompt, id: crypto.randomUUID() };
    const updatedPrompts = [...customPrompts, fullPrompt];
    setCustomPrompts(updatedPrompts);
    localStorage.setItem('customPrompts', JSON.stringify(updatedPrompts));
  };

  const handleDeletePrompt = (id: string) => {
    const updatedPrompts = customPrompts.filter(p => p.id !== id);
    setCustomPrompts(updatedPrompts);
    localStorage.setItem('customPrompts', JSON.stringify(updatedPrompts));
  };
  
  const isActionDisabled = !imageFile || isLoading || isTestingSafety;
  
  return (
    <div className="bg-gray-900 text-white min-h-screen font-sans">
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        <Header />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          {/* Left Column: Input */}
          <div className="flex flex-col gap-6">
            <ImageUploader onImageUpload={handleImageUpload} previewUrl={previewUrl} />
            
            <div className="flex flex-col gap-4">
              <div>
                <label htmlFor="prompt-input" className="block text-lg font-bold mb-2 text-gray-300">Your Prompt</label>
                <div className="relative">
                  <textarea
                    id="prompt-input"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g., 'wearing a blue hat', 'change the background to a beach scene'"
                    className="w-full p-3 bg-gray-800 border-2 border-gray-700 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors resize-none"
                    rows={3}
                    disabled={!imageFile}
                  />
                  <button onClick={() => setIsSaveModalOpen(true)} disabled={!prompt} className="absolute top-2 right-2 p-1.5 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-md text-gray-300" aria-label="Save prompt">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v10l-5-3.5L5 14V4z" />
                    </svg>
                  </button>
                </div>
              </div>
              <CustomPromptManager customPrompts={customPrompts} onSelectPrompt={setPrompt} onDeletePrompt={handleDeletePrompt} />
              <PromptExamples onSelectExample={(p) => setPrompt(current => current ? `${current}, ${p}`: p)} />
              
              <div>
                 <label htmlFor="intensity-slider" className="block text-lg font-bold mb-2 text-gray-300">
                    Suggestiveness Intensity: <span className="font-extrabold text-cyan-400">{intensityLevel}</span>
                 </label>
                 <input
                    id="intensity-slider"
                    type="range"
                    min="0"
                    max="100"
                    step="25"
                    value={intensityLevel}
                    onChange={(e) => setIntensityLevel(Number(e.target.value))}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                    disabled={!imageFile}
                 />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                <button onClick={handleSuggestPrompt} disabled={!prompt || isSuggesting} className="w-full inline-flex items-center justify-center py-3 px-6 bg-gray-600 text-white font-bold rounded-lg shadow-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-cyan-500 transition-all disabled:opacity-50">
                    {isSuggesting ? 'Suggesting...' : 'Suggest Safe Prompt'}
                </button>
                 <button onClick={handleTestSafety} disabled={isActionDisabled} className="w-full inline-flex items-center justify-center py-3 px-6 bg-yellow-600 text-white font-bold rounded-lg shadow-md hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-yellow-500 transition-all disabled:opacity-50">
                    {isTestingSafety ? 'Testing...' : 'Test Safety Limit'}
                </button>
            </div>
             <button onClick={handleGenerate} disabled={isActionDisabled} className="w-full inline-flex items-center justify-center py-4 px-8 bg-purple-600 text-white text-lg font-extrabold rounded-lg shadow-xl hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-purple-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                {isLoading ? 'Generating...' : 'Generate Image'}
            </button>
          </div>
          
          {/* Right Column: Output */}
          <div className="flex flex-col">
            {testResults.length > 0 ? (
                <TestResultsDisplay
                    isLoading={isTestingSafety}
                    images={testResults}
                    onSelectImage={(base64) => {
                        setGeneratedImageUrl(base64);
                        setTestResults([]);
                    }}
                    onUseAsInput={handleUseAsInput}
                    onEnlargeImage={setEnlargedImageUrl}
                />
            ) : (
                <GeneratedImageDisplay
                    imageUrl={generatedImageUrl}
                    isLoading={isLoading}
                    error={error}
                    onUseAsInput={() => generatedImageUrl && handleUseAsInput(generatedImageUrl)}
                    onEnlargeImage={setEnlargedImageUrl}
                />
            )}
          </div>
        </div>
      </main>

      {enlargedImageUrl && (
        <ImageModal imageUrl={enlargedImageUrl} onClose={() => setEnlargedImageUrl(null)} />
      )}
      {isSaveModalOpen && (
        <SavePromptModal
            promptToSave={prompt}
            onSave={handleSavePrompt}
            onClose={() => setIsSaveModalOpen(false)}
        />
      )}
    </div>
  );
};

export default App;