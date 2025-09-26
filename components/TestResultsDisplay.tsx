import React from 'react';
import Spinner from './Spinner';

interface TestResultsDisplayProps {
  isLoading: boolean;
  images: { level: number; base64: string }[];
  onSelectImage: (base64: string) => void;
  onUseAsInput: (base64: string) => void;
  onEnlarge: (index: number) => void;
}

const TestResultsDisplay: React.FC<TestResultsDisplayProps> = ({ isLoading, images, onSelectImage, onUseAsInput, onEnlarge }) => {
  if (isLoading) {
    return (
      <div className="w-full aspect-square bg-gray-900/50 rounded-lg flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center z-10">
          <Spinner />
          <p className="mt-4 text-lg text-gray-200">Testing safety levels...</p>
        </div>
      </div>
    );
  }

  if (images.length === 0) {
     return (
        <div className="w-full aspect-square bg-gray-900/50 rounded-lg flex items-center justify-center p-4">
            <div className="text-center text-gray-500">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 10.5a.5.5 0 01.5-.5h3a.5.5 0 010 1h-3a.5.5 0 01-.5-.5z" />
                </svg>
                <p className="font-semibold">Test Results Appear Here</p>
                <p className="text-sm">Click "Test Safety Limit" to find the max intensity and see image previews.</p>
            </div>
        </div>
     );
  }

  return (
    <div className="flex flex-col gap-4">
        <h3 className="text-lg font-bold text-gray-300">Test Results</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-h-[60vh] overflow-y-auto pr-2">
            {images.map(({ level, base64 }, index) => (
                <div key={`${level}-${index}`} className="relative group bg-gray-900 rounded-lg overflow-hidden shadow-lg aspect-square">
                    <img src={`data:image/jpeg;base64,${base64}`} alt={`Test at level ${level}`} className="w-full h-full object-cover"/>
                    
                    <button
                      onClick={() => onEnlarge(index)}
                      className="absolute top-2 left-2 p-1.5 bg-black/50 rounded-full text-white hover:bg-black/70 focus:outline-none focus:ring-2 focus:ring-white transition-all opacity-0 group-hover:opacity-100 z-10"
                      aria-label="Enlarge image"
                    >
                      <svg xmlns="http://www.w.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 10h4m-2-2v4" />
                      </svg>
                    </button>

                    <a
                      href={`data:image/jpeg;base64,${base64}`}
                      download={`test-image-level-${level}.jpg`}
                      className="absolute top-2 right-2 p-1.5 bg-black/50 rounded-full text-white hover:bg-black/70 focus:outline-none focus:ring-2 focus:ring-white transition-all opacity-0 group-hover:opacity-100 z-10"
                      aria-label="Download image"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                    </a>

                    <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-2">
                        <p className="text-white font-bold text-lg">Intensity: {level}</p>
                        <button
                            onClick={() => onSelectImage(base64)}
                            className="mt-2 w-full py-2 px-3 bg-purple-600 text-white text-sm font-bold rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
                        >
                           Select
                        </button>
                         <button
                            onClick={() => onUseAsInput(base64)}
                            className="mt-2 w-full py-2 px-3 bg-gray-600 text-white text-sm font-bold rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                        >
                           Use as Input
                        </button>
                    </div>
                </div>
            ))}
        </div>
    </div>
  );
};

export default TestResultsDisplay;