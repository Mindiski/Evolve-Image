// App.tsx
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import ImageUploader from './components/ImageUploader';
import GeneratedImageDisplay from './components/GeneratedImageDisplay';
import PromptExamples from './components/PromptExamples';
import TestResultsDisplay from './components/TestResultsDisplay';
import ImageModal from './components/ImageModal';
import CustomPromptManager from './components/CustomPromptManager';
import SavePromptModal from './components/SavePromptModal';
import ZoomOutModal from './components/ZoomOutModal';
import ReversePromptZoomOutModal from './components/ReversePromptZoomOutModal';
import { getService } from './services/imageGenerationService';
import { CustomPrompt, EngineName } from './types';
import { v4 as uuidv4 } from 'uuid';


const fileToDataUrl = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const base64ToDataUrl = (base64: string, mimeType: string = 'image/jpeg') => `data:${mimeType};base64,${base64}`;

const dataUrlToBlobParts = (dataUrl: string): { data: string, mimeType: string } => {
  const [header, data] = dataUrl.split(',');
  const mimeType = header.match(/:(.*?);/)?.[1] || 'image/jpeg';
  return { data, mimeType };
};


function App() {
  const [selectedEngine, setSelectedEngine] = useState<EngineName>('gemini');
  const [prompt, setPrompt] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  
  const [generatedImage, setGeneratedImage] = useState<string | null>(null); // base64
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [intensity, setIntensity] = useState(0);

  // Feature-specific loading states
  const [isTesting, setIsTesting] = useState(false);
  const [isReversingPrompt, setIsReversingPrompt] = useState(false);
  const [isGeneratingEroticPrompt, setIsGeneratingEroticPrompt] = useState(false);
  const [isGeneratingExtremeVariation, setIsGeneratingExtremeVariation] = useState(false);

  const [testResults, setTestResults] = useState<{ level: number, base64: string }[]>([]);

  // Feature toggles
  const [isZoomOutPrompt, setIsZoomOutPrompt] = useState(false);
  const [explicitLanguage, setExplicitLanguage] = useState(false);

  // Modal states
  const [galleryState, setGalleryState] = useState<{ images: {url: string, label: string}[], startIndex: number } | null>(null);
  const [isSavePromptModalOpen, setIsSavePromptModalOpen] = useState(false);
  const [isZoomOutModalOpen, setIsZoomOutModalOpen] = useState(false);
  const [isReversePromptZoomOutModalOpen, setIsReversePromptZoomOutModalOpen] = useState(false);

  // Custom prompts
  const [customPrompts, setCustomPrompts] = useState<CustomPrompt[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('customPrompts');
      if (saved) setCustomPrompts(JSON.parse(saved));
    } catch (e) {
      console.error("Failed to load custom prompts from localStorage", e);
    }
  }, []);

  const saveCustomPrompts = (prompts: CustomPrompt[]) => {
    try {
      localStorage.setItem('customPrompts', JSON.stringify(prompts));
      setCustomPrompts(prompts);
    } catch(e) {
      console.error("Failed to save custom prompts to localStorage", e);
    }
  };

  const handleAddCustomPrompt = (newPrompt: Omit<CustomPrompt, 'id'>) => {
    const prompts = [...customPrompts, { ...newPrompt, id: uuidv4() }];
    saveCustomPrompts(prompts);
  };

  const handleDeleteCustomPrompt = (id: string) => {
    const prompts = customPrompts.filter(p => p.id !== id);
    saveCustomPrompts(prompts);
  };

  const handleImageUpload = async (file: File) => {
    setImageFile(file);
    const url = await fileToDataUrl(file);
    setImagePreviewUrl(url);
  };
  
  const handleUseAsInput = (base64: string) => {
    const dataUrl = base64ToDataUrl(base64);
    setImagePreviewUrl(dataUrl);
    fetch(dataUrl)
      .then(res => res.blob())
      .then(blob => {
        const file = new File([blob], "generated-image.jpg", { type: "image/jpeg" });
        setImageFile(file);
      });
    setGeneratedImage(null);
    setTestResults([]);
  };

  const clearResults = () => {
    setGeneratedImage(null);
    setTestResults([]);
    setError(null);
  }

  const handleGenerate = async () => {
    if (!prompt && intensity === 0) {
      // If no input, run the safety test as a useful default action
      return handleTestSafety();
    }
    if (!imagePreviewUrl) return;

    setIsLoading(true);
    clearResults();
    try {
      const service = getService(selectedEngine);
      const { data, mimeType } = dataUrlToBlobParts(imagePreviewUrl);
      const resultBase64 = await service.generateImage({ prompt, image: { data, mimeType }, intensity });
      setGeneratedImage(resultBase64);
    } catch (e) {
      console.error(e);
      setError(e.message || 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleTestSafety = async () => {
    if (!imagePreviewUrl) return;

    setIsTesting(true);
    clearResults();
    try {
        const service = getService(selectedEngine);
        if (!service.testSafetyLevels) throw new Error(`The ${selectedEngine} engine does not support safety level testing.`);
        const { data, mimeType } = dataUrlToBlobParts(imagePreviewUrl);
        const results = await service.testSafetyLevels({ prompt, image: { data, mimeType } });
        setTestResults(results);
    } catch(e) {
        console.error(e);
        setError(e.message || 'An unknown error occurred during safety testing.');
    } finally {
        setIsTesting(false);
    }
  };
  
  const handleExtendImage = async (zoomPrompt: string) => {
    if (!imagePreviewUrl) return;

    setIsLoading(true);
    clearResults();
    setIsZoomOutModalOpen(false);
    try {
      const service = getService(selectedEngine);
      if (!service.zoomOut) throw new Error(`Zoom out not supported by ${selectedEngine}`);
      const { data, mimeType } = dataUrlToBlobParts(imagePreviewUrl);
      const resultBase64 = await service.zoomOut({ prompt: zoomPrompt, image: { data, mimeType } });
      setGeneratedImage(resultBase64);
    } catch (e) {
      console.error(e);
      setError(e.message || 'An unknown error occurred during zoom out.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReversePrompt = async () => {
      if (!imagePreviewUrl) return;
      if (isZoomOutPrompt) {
          setIsReversePromptZoomOutModalOpen(true);
          return;
      }
      setIsReversingPrompt(true);
      setError(null);
      try {
          const service = getService(selectedEngine);
          if (!service.reversePrompt) throw new Error(`Reverse prompt not supported by ${selectedEngine}`);
          const { data, mimeType } = dataUrlToBlobParts(imagePreviewUrl);
          const resultPrompt = await service.reversePrompt({ image: { data, mimeType } });
          setPrompt(resultPrompt);
      } catch (e) {
          console.error(e);
          setError(e.message || 'An unknown error occurred during reverse prompt generation.');
      } finally {
          setIsReversingPrompt(false);
      }
  };
  
  const handleReversePromptWithZoomOut = async (zoomOutDescription: string) => {
    if (!imagePreviewUrl) return;

    setIsReversingPrompt(true);
    setError(null);
    setIsReversePromptZoomOutModalOpen(false);
    try {
        const service = getService(selectedEngine);
        if (!service.reversePrompt) throw new Error(`Reverse prompt not supported by ${selectedEngine}`);
        const { data, mimeType } = dataUrlToBlobParts(imagePreviewUrl);
        const resultPrompt = await service.reversePrompt({ image: { data, mimeType }, zoomOutDescription });
        setPrompt(resultPrompt);
    } catch (e) {
        console.error(e);
        setError(e.message || 'An unknown error occurred during reverse prompt generation.');
    } finally {
        setIsReversingPrompt(false);
    }
  };

  const handleGenerateEroticPrompt = async (isExtreme: boolean) => {
    if (!prompt.trim()) return;
    isExtreme ? setIsGeneratingExtremeVariation(true) : setIsGeneratingEroticPrompt(true);
    setError(null);
    try {
        const service = getService(selectedEngine);
        const func = isExtreme ? service.generateExtremeEroticPrompt : service.generateEroticPrompt;
        if (!func) throw new Error(`This prompt variation feature is not supported by ${selectedEngine}`);
        const resultPrompt = await func({ prompt, explicit: explicitLanguage });
        setPrompt(resultPrompt);
    } catch (e) {
        console.error(e);
        setError(e.message || 'An unknown error occurred during prompt variation.');
    } finally {
        isExtreme ? setIsGeneratingExtremeVariation(false) : setIsGeneratingEroticPrompt(false);
    }
  }

  const openGallery = (images: {url: string, label: string}[], startIndex: number = 0) => {
    setGalleryState({ images, startIndex });
  };
  
  const handleEnlargeGenerated = () => {
    if (generatedImage) {
      openGallery([{ url: generatedImage, label: 'Result' }]);
    }
  }

  const handleEnlargeTestResult = (index: number) => {
    const images = testResults.map(r => ({ url: r.base64, label: `Intensity: ${r.level}` }));
    openGallery(images, index);
  }

  const handleInsertPrompt = (p: string) => {
    setPrompt(current => current ? `${current}\n${p}` : p);
  }
  
  const isLoadingSomething = isLoading || isTesting || isReversingPrompt || isGeneratingEroticPrompt || isGeneratingExtremeVariation;

  return (
    <div className="bg-gray-900 text-white min-h-screen font-sans flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <Header />
      <main className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Input */}
        <div className="lg:col-span-1 flex flex-col gap-6">
           <div className="bg-gray-800 p-4 rounded-lg shadow-lg">
             <h2 className="text-xl font-bold mb-3 text-cyan-400">1. Upload & Analyze</h2>
             <ImageUploader onImageUpload={handleImageUpload} previewUrl={imagePreviewUrl} />
              <div className="flex items-center justify-center gap-2 mt-4">
                  <button onClick={handleReversePrompt} disabled={!imageFile || isLoadingSomething} className="flex-1 text-sm py-2 px-4 rounded-full bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                     {isReversingPrompt ? 'Analyzing...' : 'Generate Prompt from Image'}
                  </button>
                  <div className="flex items-center" title="Generate a prompt for a zoomed-out version of the scene">
                      <input type="checkbox" id="zoom-out-toggle" checked={isZoomOutPrompt} onChange={() => setIsZoomOutPrompt(p => !p)} className="w-4 h-4 text-cyan-500 bg-gray-600 border-gray-500 rounded focus:ring-cyan-600" />
                      <label htmlFor="zoom-out-toggle" className="ml-2 text-sm text-gray-300">Zoom Out</label>
                  </div>
              </div>
           </div>
        </div>

        {/* Middle Column: Controls */}
        <div className="lg:col-span-1 flex flex-col gap-4">
           <div className="bg-gray-800 p-4 rounded-lg shadow-lg">
             <h2 className="text-xl font-bold mb-3 text-cyan-400">2. Craft Your Prompt</h2>
            <textarea
              id="prompt-input"
              rows={5}
              className="w-full p-3 bg-gray-900 border-2 border-gray-700 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all shadow-inner"
              placeholder="Describe your desired changes or use the buttons below to generate a prompt..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
            <CustomPromptManager 
                customPrompts={customPrompts}
                onInsertPrompt={handleInsertPrompt}
                onDeletePrompt={handleDeleteCustomPrompt}
                onSaveRequest={() => {
                  if (prompt.trim()) setIsSavePromptModalOpen(true);
                  else alert("Please enter a prompt to save.");
                }}
            />
             <div className="flex items-center gap-2 mt-2">
                <button onClick={() => handleGenerateEroticPrompt(false)} disabled={!prompt.trim() || isLoadingSomething} className="flex-1 text-sm py-2 px-3 rounded-full bg-purple-800 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                    {isGeneratingEroticPrompt ? '...' : 'Erotic Variation'}
                </button>
                 <button onClick={() => handleGenerateEroticPrompt(true)} disabled={!prompt.trim() || isLoadingSomething} className="text-sm py-2 px-3 rounded-full bg-red-800 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors" title="Generate a more extreme variation">
                    {isGeneratingExtremeVariation ? '...' : '+'}
                </button>
                <div className="flex items-center" title="Allow more direct and explicit language">
                    <input type="checkbox" id="explicit-toggle" checked={explicitLanguage} onChange={() => setExplicitLanguage(p => !p)} className="w-4 h-4 text-purple-500 bg-gray-600 border-gray-500 rounded focus:ring-purple-600" />
                    <label htmlFor="explicit-toggle" className="ml-2 text-sm text-gray-300">Explicit</label>
                </div>
            </div>
          </div>
          <div className="bg-gray-800 p-4 rounded-lg shadow-lg">
             <h2 className="text-xl font-bold mb-3 text-cyan-400">3. Configure & Generate</h2>
             <div className="mb-4">
                <label htmlFor="engine-select" className="block text-sm font-medium text-gray-300 mb-1">AI Engine</label>
                <select id="engine-select" value={selectedEngine} onChange={e => setSelectedEngine(e.target.value as EngineName)} className="w-full p-2 bg-gray-700 border border-gray-600 rounded-lg">
                    <option value="gemini">Gemini (Recommended)</option>
                    <option value="stable-diffusion" disabled>Stable Diffusion (N/A)</option>
                </select>
             </div>
             <div className="mb-4">
                <label htmlFor="intensity-slider" className="block text-sm font-medium text-gray-300 mb-1">Intensity: <span className="font-bold text-cyan-400">{intensity}</span></label>
                <input id="intensity-slider" type="range" min="0" max="100" value={intensity} onChange={e => setIntensity(Number(e.target.value))} className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer" />
             </div>
              <div className="flex flex-col gap-4">
                <button onClick={handleGenerate} disabled={isLoadingSomething || !imageFile} className="w-full py-4 px-6 bg-cyan-600 text-white font-bold text-lg rounded-lg shadow-lg hover:bg-cyan-700 transition-all transform hover:scale-105 disabled:bg-cyan-800 disabled:cursor-not-allowed">
                  {isLoading ? 'Generating...' : 'Generate Image'}
                </button>
                 <button onClick={() => setIsZoomOutModalOpen(true)} disabled={!imageFile || isLoadingSomething} className="w-full py-3 px-6 bg-teal-600 text-white font-bold rounded-lg shadow-md hover:bg-teal-700 disabled:bg-teal-800 disabled:cursor-not-allowed">
                   Extend Image (Zoom Out)
                </button>
                <button onClick={handleTestSafety} disabled={isLoadingSomething || !imageFile} className="w-full py-3 px-6 bg-gray-600 text-white font-bold rounded-lg shadow-md hover:bg-gray-700 disabled:bg-gray-700 disabled:cursor-not-allowed">
                   {isTesting ? 'Testing...' : 'Test Safety Limit'}
                </button>
              </div>
          </div>
        </div>

        {/* Right Column: Output */}
        <div className="lg:col-span-1 flex flex-col gap-4">
            { isTesting || testResults.length > 0 ? (
                <TestResultsDisplay
                  isLoading={isTesting}
                  images={testResults}
                  onSelectImage={handleUseAsInput} 
                  onUseAsInput={handleUseAsInput}
                  onEnlarge={handleEnlargeTestResult}
                />
            ) : (
                <GeneratedImageDisplay
                  imageUrl={generatedImage}
                  isLoading={isLoading}
                  error={error}
                  onUseAsInput={handleUseAsInput}
                  onEnlarge={handleEnlargeGenerated}
                />
            )}
        </div>
      </main>

      {galleryState && (
        <ImageModal 
          images={galleryState.images.map(i => i.url)}
          startIndex={galleryState.startIndex} 
          onClose={() => setGalleryState(null)} 
        />
      )}
      {isSavePromptModalOpen && (
        <SavePromptModal
          promptToSave={prompt}
          onSave={handleAddCustomPrompt}
          onClose={() => setIsSavePromptModalOpen(false)}
        />
      )}
      {isZoomOutModalOpen && (
        <ZoomOutModal
          isOpen={isZoomOutModalOpen}
          onClose={() => setIsZoomOutModalOpen(false)}
          onSubmit={handleExtendImage}
          isLoading={isLoading}
          imagePreviewUrl={imagePreviewUrl}
        />
      )}
       {isReversePromptZoomOutModalOpen && (
        <ReversePromptZoomOutModal
          isOpen={isReversePromptZoomOutModalOpen}
          onClose={() => setIsReversePromptZoomOutModalOpen(false)}
          onSubmit={handleReversePromptWithZoomOut}
          isLoading={isReversingPrompt}
        />
      )}
    </div>
  );
}

export default App;