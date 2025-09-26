import React from 'react';
import Spinner from './Spinner';

interface GeneratedImageDisplayProps {
  imageUrl: string | null;
  isLoading: boolean;
  error: string | null;
  onUseAsInput: () => void;
  onEnlargeImage: (base64: string) => void;
}

const GeneratedImageDisplay: React.FC<GeneratedImageDisplayProps> = ({ imageUrl, isLoading, error, onUseAsInput, onEnlargeImage }) => {
  return (
    <div className="flex flex-col gap-4">
      <div className="w-full aspect-square bg-gray-900/50 rounded-lg flex items-center justify-center relative overflow-hidden group">
        {isLoading && (
          <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center z-10">
            <Spinner />
            <p className="mt-4 text-lg text-gray-200">AI is creating...</p>
          </div>
        )}
        {error && !isLoading && (
          <div className="text-center text-red-400 p-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="font-semibold">An Error Occurred</p>
            <p className="text-sm">{error}</p>
          </div>
        )}
        {!isLoading && !error && !imageUrl && (
          <div className="text-center text-gray-500 p-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            <p className="font-semibold">Your generated image will appear here</p>
            <p className="text-sm">Upload an image and enter a prompt to start.</p>
          </div>
        )}
        {imageUrl && !isLoading && !error && (
          <>
            <img src={`data:image/jpeg;base64,${imageUrl}`} alt="Generated" className="w-full h-full object-contain" />
            <button
              onClick={() => onEnlargeImage(imageUrl)}
              className="absolute top-2 left-2 p-2 bg-black/50 rounded-full text-white hover:bg-black/70 focus:outline-none focus:ring-2 focus:ring-white transition-all opacity-0 group-hover:opacity-100 z-10"
              aria-label="Enlarge image"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 10h4m-2-2v4" />
              </svg>
            </button>
          </>
        )}
      </div>

      {imageUrl && !isLoading && !error && (
        <div className="flex flex-col sm:flex-row gap-4">
          <a
            href={`data:image/jpeg;base64,${imageUrl}`}
            download="generated-image.jpg"
            className="w-full inline-flex items-center justify-center py-3 px-6 bg-purple-600 text-white font-bold rounded-lg shadow-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-purple-500 transition-all duration-300 ease-in-out"
            aria-label="Download generated image"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download Image
          </a>
          <button
            onClick={onUseAsInput}
            className="w-full inline-flex items-center justify-center py-3 px-6 bg-gray-600 text-white font-bold rounded-lg shadow-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-cyan-500 transition-all duration-300 ease-in-out"
            aria-label="Use this image as the new input"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
            Use as Input
          </button>
        </div>
      )}
    </div>
  );
};

export default GeneratedImageDisplay;