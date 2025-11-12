import React from 'react';
import { AspectRatio } from '../types.ts';

interface GeneratedImageProps {
    src: string;
    prompt: string;
    index: number;
    aspectRatio: AspectRatio;
}

const getAspectRatioClass = (ratio: AspectRatio) => {
    switch (ratio) {
        case '1:1': return 'aspect-square';
        case '16:9': return 'aspect-video';
        case '9:16': return 'aspect-[9/16]';
        case '4:3': return 'aspect-[4/3]';
        case '3:4': return 'aspect-[3/4]';
        default: return 'aspect-square';
    }
};

const GeneratedImage: React.FC<GeneratedImageProps> = ({ src, prompt, index, aspectRatio }) => {
    const safePrompt = prompt.slice(0, 30).replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const filename = `${safePrompt}_${index + 1}.jpeg`;

    return (
        <div className={`group relative w-full rounded-lg overflow-hidden ${getAspectRatioClass(aspectRatio)}`}>
            <img
                src={src}
                alt={`${prompt} - variation ${index + 1}`}
                className="w-full h-full object-cover animate-fade-in"
            />
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-300 flex items-center justify-center">
                <a
                    href={src}
                    download={filename}
                    className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-3 bg-white/20 hover:bg-white/30 rounded-full text-white backdrop-blur-sm"
                    aria-label="Download image"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                </a>
            </div>
        </div>
    );
};

export default GeneratedImage;