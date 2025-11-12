import React from 'react';

interface ApiKeySelectorProps {
    onKeySelected: () => void;
}

const ApiKeySelector: React.FC<ApiKeySelectorProps> = ({ onKeySelected }) => {
    const handleSelectKey = async () => {
        if (window.aistudio) {
            await window.aistudio.openSelectKey();
            // Assume success and let the parent component re-trigger the check
            onKeySelected();
        }
    };

    return (
        <div className="bg-blue-900/50 border border-blue-500 text-blue-200 p-6 rounded-lg text-center animate-fade-in">
            <h3 className="text-xl font-bold mb-2">API Key Required for Video Generation</h3>
            <p className="mb-4">
                The Veo model for video generation requires you to select your own API key.
                This allows Google to associate usage with your project for billing purposes.
                <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-brand-light underline ml-1">Learn more about billing.</a>
            </p>
            <button
                onClick={handleSelectKey}
                className="py-2 px-5 bg-brand-secondary hover:bg-brand-primary text-white font-bold rounded-lg shadow-md transition-all duration-300"
            >
                Select API Key
            </button>
        </div>
    );
};

export default ApiKeySelector;
