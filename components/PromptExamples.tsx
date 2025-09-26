import React from 'react';

interface PromptExamplesProps {
  onSelectExample: (prompt: string) => void;
}

const postureExamples = [
  { label: 'Standing straight and confident', value: 'standing straight and confident' },
  { label: 'Leaning forward slightly', value: 'leaning forward slightly' },
  { label: 'Sitting upright in the chair', value: 'sitting upright in the chair' },
  { label: 'Leaning back, relaxed', value: 'leaning back in the chair, relaxed' },
];

const expressionExamples = [
  { label: 'Smiling gently', value: 'smiling gently' },
  { label: 'Blushing lightly, shy expression', value: 'blushing lightly with a shy expression' },
  { label: 'Laughing with an open mouth, joyful', value: 'laughing with an open mouth, looking joyful' },
  { label: 'Looking surprised, with wide eyes', value: 'looking surprised, with wide eyes' },
  { label: 'A thoughtful and curious expression', value: 'a thoughtful and curious expression' },
  { label: 'Winking playfully', value: 'winking playfully at the camera' },
  { label: 'Gently biting lower lip', value: 'gently biting her lower lip, with a playful and seductive expression' },
];

const actionExamples = [
  { label: 'Pointing a finger at the camera', value: 'pointing a finger directly at the camera' },
  { label: 'Raising both arms in celebration', value: 'raising both arms in celebration' },
  { label: 'Shrugging, with a questioning look', value: 'shrugging with a questioning look' },
  { label: 'Holding a pen, about to write', value: 'holding a pen and about to write' },
  { label: 'Waving hello to the viewer', value: 'waving hello to the viewer' },
];

const PromptExamples: React.FC<PromptExamplesProps> = ({ onSelectExample }) => {
  const handleSelect = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value;
    if (value) {
      onSelectExample(value);
      event.target.value = ''; // Reset dropdown after selection
    }
  };

  const renderSelect = (id: string, label: string, examples: { label: string; value: string }[]) => (
    <div className="flex flex-col">
      <label htmlFor={id} className="text-sm font-medium text-gray-300 mb-1">{label}</label>
      <select
        id={id}
        onChange={handleSelect}
        className="w-full p-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
        defaultValue=""
      >
        <option value="" disabled>— Select a {label} —</option>
        {examples.map((ex) => (
          <option key={ex.value} value={ex.value}>{ex.label}</option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
      {renderSelect('posture-select', 'Posture', postureExamples)}
      {renderSelect('expression-select', 'Expression', expressionExamples)}
      {renderSelect('action-select', 'Action', actionExamples)}
    </div>
  );
};

export default PromptExamples;