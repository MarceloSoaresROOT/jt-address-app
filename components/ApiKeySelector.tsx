import React from 'react';

interface ApiKeySelectorProps {
    onSelectKey: () => void;
    error: string | null;
}

export const ApiKeySelector: React.FC<ApiKeySelectorProps> = ({ onSelectKey, error }) => {
    return (
        <div className="text-center animate-fade-in">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                Select Your API Key
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mb-6">
                This application requires a Google AI API key to function. Please select your key to continue.
            </p>

            {error && (
                <div className="bg-red-100 dark:bg-red-900/50 border border-red-400 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg relative mb-6 text-left" role="alert">
                    <strong className="font-bold">Error: </strong>
                    <span className="block sm:inline">{error}</span>
                </div>
            )}

            <button
                onClick={onSelectKey}
                className="w-full bg-[#D50000] hover:bg-[#b70000] text-white font-bold py-3 px-4 rounded-lg transition-all duration-300"
            >
                Select API Key
            </button>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-4">
                This app uses the Gemini API. Ensure your key is associated with a project with billing enabled.
                <a 
                    href="https://ai.google.dev/gemini-api/docs/billing" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="underline hover:text-[#D50000] ml-1"
                >
                    Learn more.
                </a>
            </p>
        </div>
    );
};