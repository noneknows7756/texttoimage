
import React, { useState, useCallback, useEffect } from 'react';
import { generateVideo, ApiError } from '../services/geminiService.ts';
import { VideoAspectRatio, VIDEO_ASPECT_RATIOS } from '../types.ts';
import LoadingSpinner from './LoadingSpinner.tsx';
import ApiKeySelector from './ApiKeySelector.tsx';

type SubTab = 'text' | 'image';

const VideoGenerator: React.FC = () => {
    const [prompt, setPrompt] = useState<string>('');
    const [aspectRatio, setAspectRatio] = useState<VideoAspectRatio>('16:9');
    const [sourceImage, setSourceImage] = useState<{ file: File; dataUrl: string } | null>(null);
    const [generatedVideo, setGeneratedVideo] = useState<string | null>(null);
    
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [loadingMessage, setLoadingMessage] = useState<string>('');
    const [error, setError] = useState<string | null>(null);
    
    const [activeSubTab, setActiveSubTab] = useState<SubTab>('text');
    const [apiKeySelected, setApiKeySelected] = useState<boolean | null>(null);
    const [isEnvReady, setIsEnvReady] = useState<boolean>(true);


    const checkApiKey = useCallback(async () => {
        if (typeof (window as any).aistudio?.hasSelectedApiKey === 'function') {
            const hasKey = await (window as any).aistudio.hasSelectedApiKey();
            setApiKeySelected(hasKey);
            return hasKey;
        }
        // If the aistudio object isn't available, this feature cannot work as designed.
        setIsEnvReady(false);
        return false;
    }, []);
    
    useEffect(() => {
        checkApiKey();
    }, [checkApiKey]);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setSourceImage({ file, dataUrl: reader.result as string });
                setGeneratedVideo(null); // Clear previous result
                setError(null);
            };
            reader.readAsDataURL(file);
        } else {
            setError("Please select a valid image file.");
        }
    };

    const handleProgressUpdate = (message: string) => {
        setLoadingMessage(message);
    };

    const handleGenerateClick = useCallback(async () => {
        const hasKey = await checkApiKey();
        if (!hasKey) {
            return; // The ApiKeySelector component is already showing or env is not ready
        }
        
        if (!prompt.trim()) {
            setError("Please enter a prompt.");
            return;
        }
        if (activeSubTab === 'image' && !sourceImage) {
            setError("Please upload an image for image-to-video generation.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setGeneratedVideo(null);
        setLoadingMessage("Preparing request...");

        try {
            const imagePayload = activeSubTab === 'image' && sourceImage
                ? { base64: sourceImage.dataUrl.split(',')[1], mimeType: sourceImage.file.type }
                : undefined;
                
            const videoUrl = await generateVideo({
                prompt,
                aspectRatio,
                image: imagePayload,
                onProgress: handleProgressUpdate,
            });
            setGeneratedVideo(videoUrl);
        } catch (err) {
            if (err instanceof ApiError) {
                // If it's a key error, reset the state to prompt the user again.
                if (err.userFriendlyMessage.includes("invalid")) {
                    setApiKeySelected(false);
                }
                setError(err.userFriendlyMessage);
            } else if (err instanceof Error) {
                setError(err.message);
            } else {
                setError("An unexpected error occurred during video generation.");
            }
        } finally {
            setIsLoading(false);
            setLoadingMessage('');
        }
    }, [prompt, aspectRatio, activeSubTab, sourceImage, checkApiKey]);

    const SubTabButton: React.FC<{ tabId: SubTab, children: React.ReactNode }> = ({ tabId, children }) => (
        <button
            onClick={() => {
                setActiveSubTab(tabId);
                setError(null);
                setGeneratedVideo(null);
            }}
            className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors duration-200 w-full ${
                activeSubTab === tabId ? 'bg-brand-secondary text-white' : 'bg-base-300 hover:bg-base-100'
            }`}
        >
            {children}
        </button>
    );
    
    if (!isEnvReady) {
        return (
             <div className="bg-yellow-900/50 border border-yellow-500 text-yellow-200 p-6 rounded-lg text-center animate-fade-in">
                <h3 className="text-xl font-bold mb-2">Video Generation Not Available</h3>
                <p>This feature requires a specific execution environment to manage API keys and is not available in this context.</p>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            {/* Controls Column */}
            <div className="flex flex-col gap-6 p-6 bg-base-200 rounded-2xl shadow-lg">
                <div className="flex items-center gap-2 bg-base-100 p-1 rounded-lg">
                    <SubTabButton tabId="text">From Text</SubTabButton>
                    <SubTabButton tabId="image">From Image</SubTabButton>
                </div>

                {activeSubTab === 'image' && (
                    <div className="animate-fade-in">
                        <label className="block text-lg font-semibold mb-2 text-brand-light">1. Upload Image</label>
                         <div className="mt-2 flex justify-center px-6 pt-5 pb-6 border-2 border-base-300 border-dashed rounded-md">
                            <div className="space-y-1 text-center">
                                {sourceImage ? (
                                    <img src={sourceImage.dataUrl} alt="Preview" className="mx-auto h-24 w-auto rounded-lg"/>
                                ) : (
                                    <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                )}
                                <div className="flex text-sm text-gray-400">
                                    <label htmlFor="video-file-upload" className="relative cursor-pointer bg-base-300 rounded-md font-medium text-brand-light hover:text-brand-secondary focus-within:outline-none px-2">
                                        <span>{sourceImage ? 'Change image' : 'Upload a file'}</span>
                                        <input id="video-file-upload" name="file-upload" type="file" className="sr-only" accept="image/png, image/jpeg, image/webp" onChange={handleFileChange} />
                                    </label>
                                </div>
                                <p className="text-xs text-gray-500">PNG, JPG, WEBP</p>
                            </div>
                        </div>
                    </div>
                )}
                
                <div>
                    <label htmlFor="video-prompt" className="block text-lg font-semibold mb-2 text-brand-light">{activeSubTab === 'image' ? '2. Describe the animation' : 'Enter Your Prompt'}</label>
                    <textarea
                        id="video-prompt"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="e.g., A drone flying through a futuristic city at night..."
                        className="w-full h-32 p-3 bg-base-300 border border-base-300 rounded-lg focus:ring-2 focus:ring-brand-secondary focus:outline-none transition duration-200 resize-none"
                    />
                </div>
                
                <div>
                    <label htmlFor="video-aspect-ratio" className="block text-lg font-semibold mb-2 text-brand-light">Aspect Ratio</label>
                    <select
                        id="video-aspect-ratio"
                        value={aspectRatio}
                        onChange={(e) => setAspectRatio(e.target.value as VideoAspectRatio)}
                        className="w-full p-3 bg-base-300 border border-base-300 rounded-lg focus:ring-2 focus:ring-brand-secondary focus:outline-none transition duration-200 appearance-none bg-no-repeat bg-right pr-8"
                        style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%239ca3af' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.5rem center', backgroundSize: '1.5em 1.5em' }}
                    >
                        {VIDEO_ASPECT_RATIOS.map(option => (
                            <option key={option} value={option}>{option} ({option === '16:9' ? 'Landscape' : 'Portrait'})</option>
                        ))}
                    </select>
                </div>

                <button
                    onClick={handleGenerateClick}
                    disabled={isLoading || apiKeySelected === false}
                    className="w-full mt-4 py-3 px-6 bg-brand-primary hover:bg-brand-secondary text-white font-bold text-lg rounded-lg shadow-md transition-all duration-300 disabled:bg-gray-500 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                    {isLoading ? <LoadingSpinner /> : (
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>
                    )}
                    <span>{isLoading ? 'Generating...' : 'Generate Video'}</span>
                </button>
            </div>

            {/* Video Display Column */}
            <div className="p-2 bg-base-200 rounded-2xl shadow-lg flex items-center justify-center min-h-[400px]">
                <div className="w-full h-full bg-base-300 rounded-lg flex items-center justify-center overflow-hidden p-4">
                    {isLoading && (
                        <div className="text-center text-gray-300 animate-fade-in">
                             <LoadingSpinner size="lg" />
                             <p className="mt-4 font-semibold text-lg animate-pulse">{loadingMessage}</p>
                             <p className="mt-2 text-sm text-gray-400">Please keep this tab open.</p>
                        </div>
                    )}
                    {error && !isLoading && (
                        <div className="bg-red-900/50 border border-red-500 text-red-300 p-4 rounded-lg flex items-center gap-3 w-full animate-fade-in">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            <span className="text-left">{error}</span>
                        </div>
                    )}
                    {apiKeySelected === false && !isLoading && !error && (
                        <ApiKeySelector onKeySelected={checkApiKey} />
                    )}
                    {!isLoading && !generatedVideo && !error && apiKeySelected === true && (
                        <div className="text-center text-gray-400 p-4">
                            <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            <p className="mt-2">Your generated video will appear here.</p>
                        </div>
                    )}
                    {generatedVideo && !isLoading && (
                         <video src={generatedVideo} controls autoPlay loop className="max-w-full max-h-full rounded-md animate-fade-in" />
                    )}
                </div>
            </div>
        </div>
    );
};

export default VideoGenerator;