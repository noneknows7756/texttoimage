
import React, { useState, useCallback } from 'react';
import { generateImage, ApiError } from '../services/geminiService.ts';
import { AspectRatio, ASPECT_RATIOS, STYLE_PRESETS } from '../types.ts';
import LoadingSpinner from './LoadingSpinner.tsx';
import ResolutionSelector from './ResolutionSelector.tsx';
import StyleButton from './StyleButton.tsx';
import GeneratedImage from './GeneratedImage.tsx';

const ImageGenerator: React.FC = () => {
    const [prompt, setPrompt] = useState<string>('');
    const [negativePrompt, setNegativePrompt] = useState<string>('');
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
    const [numberOfImages, setNumberOfImages] = useState<number>(1);
    const [activeStyles, setActiveStyles] = useState<Set<string>>(new Set());
    const [generatedImages, setGeneratedImages] = useState<string[] | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleStyleToggle = (style: string) => {
        setActiveStyles(prev => {
            const newStyles = new Set(prev);
            if (newStyles.has(style)) {
                newStyles.delete(style);
            } else {
                newStyles.add(style);
            }
            return newStyles;
        });
    };

    const handleGenerateClick = useCallback(async () => {
        if (!prompt.trim()) {
            setError("Please enter a prompt to generate an image.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setGeneratedImages(null);

        const stylesPrompt = Array.from(activeStyles).join(', ');
        let finalPrompt = `${prompt.trim()}${stylesPrompt ? `, ${stylesPrompt}` : ''}`;

        if (negativePrompt.trim()) {
            finalPrompt += `. Negative prompt: ${negativePrompt.trim()}`;
        }


        try {
            const imageUrls = await generateImage(finalPrompt, aspectRatio, numberOfImages);
            setGeneratedImages(imageUrls);
        } catch (err) {
            if (err instanceof ApiError) {
                setError(err.userFriendlyMessage);
            } else if (err instanceof Error) {
                setError(err.message);
            } else {
                setError("An unexpected error occurred.");
            }
        } finally {
            setIsLoading(false);
        }
    }, [prompt, negativePrompt, aspectRatio, activeStyles, numberOfImages]);
    
    const getGridCols = (count: number) => {
        if (count <= 1) return 'grid-cols-1';
        return 'grid-cols-2'; // Best for 2, 3, or 4 images
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            {/* Controls Column */}
            <div className="flex flex-col gap-6 p-6 bg-base-200 rounded-2xl shadow-lg">
                <div>
                    <label htmlFor="prompt" className="block text-lg font-semibold mb-2 text-brand-light">Enter Your Prompt</label>
                    <textarea
                        id="prompt"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="e.g., A majestic lion wearing a crown, studio lighting..."
                        className="w-full h-32 p-3 bg-base-300 border border-base-300 rounded-lg focus:ring-2 focus:ring-brand-secondary focus:outline-none transition duration-200 resize-none"
                    />
                </div>
                
                <div>
                    <label htmlFor="negative-prompt" className="block text-lg font-semibold mb-2 text-gray-400">Negative Prompt (Optional)</label>
                    <textarea
                        id="negative-prompt"
                        value={negativePrompt}
                        onChange={(e) => setNegativePrompt(e.target.value)}
                        placeholder="e.g., blurry, deformed hands, watermark, text, grainy..."
                        className="w-full h-24 p-3 bg-base-300 border border-base-300 rounded-lg focus:ring-2 focus:ring-brand-secondary focus:outline-none transition duration-200 resize-none"
                    />
                </div>

                <div>
                    <label className="block text-lg font-semibold mb-2 text-brand-light">Enhance Your Prompt</label>
                    <div className="flex flex-wrap gap-2">
                        {STYLE_PRESETS.map(style => (
                            <StyleButton 
                                key={style}
                                label={style}
                                isActive={activeStyles.has(style)}
                                onClick={() => handleStyleToggle(style)}
                            />
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <ResolutionSelector
                        label="Aspect Ratio"
                        value={aspectRatio}
                        onChange={setAspectRatio}
                        options={ASPECT_RATIOS}
                   />
                   <div>
                        <label htmlFor="num-images" className="block text-lg font-semibold mb-2 text-brand-light">Number of Images</label>
                        <select
                            id="num-images"
                            value={numberOfImages}
                            onChange={(e) => setNumberOfImages(parseInt(e.target.value, 10))}
                            className="w-full p-3 bg-base-300 border border-base-300 rounded-lg focus:ring-2 focus:ring-brand-secondary focus:outline-none transition duration-200 appearance-none bg-no-repeat bg-right pr-8"
                            style={{
                              backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%239ca3af' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                              backgroundPosition: 'right 0.5rem center',
                              backgroundSize: '1.5em 1.5em',
                            }}
                        >
                            {[1, 2, 3, 4].map(num => (
                                <option key={num} value={num}>{num}</option>
                            ))}
                        </select>
                   </div>
                </div>

                <button
                    onClick={handleGenerateClick}
                    disabled={isLoading}
                    className="w-full mt-4 py-3 px-6 bg-brand-primary hover:bg-brand-secondary text-white font-bold text-lg rounded-lg shadow-md transition-all duration-300 disabled:bg-gray-500 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                    {isLoading ? <LoadingSpinner /> : (
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l-1.586-1.586a2 2 0 010-2.828L14 8m-4 10h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    )}
                    <span>{isLoading ? 'Generating...' : 'Generate Image'}</span>
                </button>
            </div>

            {/* Image Display Column */}
            <div className="p-2 bg-base-200 rounded-2xl shadow-lg flex items-center justify-center">
                <div className="w-full bg-base-300 rounded-lg flex items-center justify-center overflow-hidden min-h-[400px] p-4">
                    {isLoading && <LoadingSpinner size="lg" />}
                    {error && !isLoading && (
                        <div className="bg-red-900/50 border border-red-500 text-red-300 p-4 rounded-lg flex items-center gap-3 w-full animate-fade-in">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            <span className="text-left">{error}</span>
                        </div>
                    )}
                    {!isLoading && (!generatedImages || generatedImages.length === 0) && !error && (
                        <div className="text-center text-gray-400 p-4">
                            <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l-1.586-1.586a2 2 0 010-2.828L14 8m-4 10h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            <p className="mt-2">Your generated images will appear here.</p>
                        </div>
                    )}
                    {generatedImages && generatedImages.length > 0 && (
                         <div className={`grid ${getGridCols(generatedImages.length)} gap-2 p-2 w-full`}>
                            {generatedImages.map((src, index) => (
                               <GeneratedImage
                                    key={index}
                                    src={src}
                                    prompt={prompt}
                                    index={index}
                                    aspectRatio={aspectRatio}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ImageGenerator;