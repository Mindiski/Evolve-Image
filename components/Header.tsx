
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="w-full max-w-7xl text-center mb-6">
      <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-500">
        AI Image Style Mixer
      </h1>
      <p className="mt-3 text-lg text-gray-300 max-w-3xl mx-auto">
        Modify any image with a text prompt. The AI preserves the original style while applying your changes.
      </p>
    </header>
  );
};

export default Header;
