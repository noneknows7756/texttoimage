
import React, { useState, useCallback } from 'react';
import { generateFromImageAndText, ApiError } from '../services/geminiService.ts';
import LoadingSpinner from './LoadingSpinner.tsx';
import GeneratedImage from './GeneratedImage.tsx';

const ImageToImageGenerator: React.FC = () => {
    const [prompt, setPrompt] = useState<string>('');
    const [sourceImage, setSourceImage] = useState<{ file: File; dataUrl: string } | null>(null);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setSourceImage({ file, dataUrl: reader.result as string });
                setGeneratedImage(null); // Clear previous result
                setError(null);
            };
            reader.readAsDataURL(file);
        } else {
            setError("Please select a valid image file.");
        }
    };

    const handleGenerateClick = useCallback(async () => {
        if (!prompt.trim()) {
            setError("Please enter a prompt to describe the changes.");
            return;
        }
        if (!sourceImage) {
            setError("Please upload an image to edit.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setGeneratedImage(null);

        try {
            const base64Data = sourceImage.dataUrl.split(',')[1];
            const mimeType = sourceImage.file.type;
            const imageUrl = await generateFromImageAndText(prompt, { base64: base64Data, mimeType });
            setGeneratedImage(imageUrl);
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
    }, [prompt, sourceImage]);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            {/* Controls Column */}
            <div className="flex flex-col gap-6 p-6 bg-base-200 rounded-2xl shadow-lg">
                <div>
                    <label htmlFor="image-upload" className="block text-lg font-semibold mb-2 text-brand-light">1. Upload Your Image</label>
                    <div className="mt-2 flex justify-center px-6 pt-5 pb-6 border-2 border-base-300 border-dashed rounded-md">
                        <div className="space-y-1 text-center">
                            {sourceImage ? (
                                <img src={sourceImage.dataUrl} alt="Preview" className="mx-auto h-32 w-auto rounded-lg"/>
                            ) : (
                                <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                            )}
                            <div className="flex text-sm text-gray-400">
                                <label htmlFor="file-upload" className="relative cursor-pointer bg-base-300 rounded-md font-medium text-brand-light hover:text-brand-secondary focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-brand-secondary px-2">
                                    <span>{sourceImage ? 'Change image' : 'Upload a file'}</span>
                                    <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/png, image/jpeg, image/webp" onChange={handleFileChange} />
                                </label>
                                <p className="pl-1">or drag and drop</p>
                            </div>
                            <p className="text-xs text-gray-500">PNG, JPG, WEBP up to 10MB</p>
                        </div>
                    </div>
                    <div className="mt-2 text-xs text-gray-500 text-center space-y-1">
                        <p>
                            Your image is processed locally and is not stored.
                        </p>
                        <p>
                            <strong>Note:</strong> The output resolution is determined by the AI model and may not match the original image.
                        </p>
                    </div>
                </div>
                <div>
                    <label htmlFor="edit-prompt" className="block text-lg font-semibold mb-2 text-brand-light">2. Describe Your Edit</label>
                    <textarea
                        id="edit-prompt"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="e.g., Change the background to a sunny beach..."
                        className="w-full h-32 p-3 bg-base-300 border border-base-300 rounded-lg focus:ring-2 focus:ring-brand-secondary focus:outline-none transition duration-200 resize-none"
                        disabled={!sourceImage}
                    />
                </div>
                <button
                    onClick={handleGenerateClick}
                    disabled={isLoading || !sourceImage || !prompt}
                    className="w-full mt-4 py-3 px-6 bg-brand-primary hover:bg-brand-secondary text-white font-bold text-lg rounded-lg shadow-md transition-all duration-300 disabled:bg-gray-500 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                    {isLoading ? <LoadingSpinner /> : (
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2 1M4 7l2-1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" /></svg>
                    )}
                    <span>{isLoading ? 'Generating...' : 'Generate Image'}</span>
                </button>
            </div>

            {/* Image Display Column */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-2 bg-base-200 rounded-2xl shadow-lg min-h-[400px]">
                <div className="flex flex-col items-center justify-center bg-base-300 rounded-lg p-2">
                    <h3 className="font-semibold text-gray-400 mb-2">Original</h3>
                    {sourceImage ? (
                         <img src={sourceImage.dataUrl} alt="Original" className="w-full h-full object-contain rounded-md animate-fade-in" />
                    ) : (
                         <div className="text-center text-gray-500">Upload an image to start.</div>
                    )}
                </div>
                 <div className="flex flex-col items-center justify-center bg-base-300 rounded-lg p-2">
                    <h3 className="font-semibold text-gray-400 mb-2">Generated</h3>
                    {isLoading && <LoadingSpinner size="lg" />}
                    {error && !isLoading && (
                        <div className="bg-red-900/50 border border-red-500 text-red-300 p-4 rounded-lg flex items-center gap-3 w-full animate-fade-in">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            <span className="text-left">{error}</span>
                        </div>
                    )}
                    {generatedImage && !isLoading && (
                        <GeneratedImage src={generatedImage} prompt={prompt} index={0} aspectRatio="1:1" />
                    )}
                     {!isLoading && !generatedImage && !error && (
                         <div className="text-center text-gray-500">Your edited image will appear here.</div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ImageToImageGenerator;