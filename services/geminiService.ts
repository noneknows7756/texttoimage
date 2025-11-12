
import { GoogleGenAI, Modality } from "@google/genai";
import { AspectRatio, VideoAspectRatio } from "../types.ts";

// In a static deployment like GitHub Pages, process.env is not available.
// API functionality will be handled by gracefully showing an error in the UI
// or using a dynamic key selector for features that support it (like Video).
const API_KEY = process.env.API_KEY;

let ai: GoogleGenAI | undefined;
if (API_KEY) {
    ai = new GoogleGenAI({ apiKey: API_KEY });
}

/**
 * Custom error class for API-related failures.
 * Contains a user-friendly message to be displayed in the UI.
 */
export class ApiError extends Error {
    constructor(message: string, public readonly userFriendlyMessage: string) {
        super(message);
        this.name = 'ApiError';
    }
}

const checkApiKey = () => {
    if (!ai) {
        throw new ApiError(
            "API_KEY is not configured for this environment.",
            "This feature is disabled because an API key has not been configured for this deployment."
        );
    }
};

export const generateImage = async (prompt: string, aspectRatio: AspectRatio, numberOfImages: number): Promise<string[]> => {
    checkApiKey();
    try {
        const response = await ai!.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
                numberOfImages: numberOfImages,
                outputMimeType: 'image/jpeg',
                aspectRatio: aspectRatio,
            },
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
            return response.generatedImages.map(image => `data:image/jpeg;base64,${image.image.imageBytes}`);
        } else {
            throw new Error("No images were generated. The response may have been blocked due to safety policies.");
        }
    } catch (error) {
        console.error("Error generating image:", error);

        if (error instanceof ApiError) throw error;
        
        const originalMessage = error instanceof Error ? error.message : String(error);
        let userMessage = "An unknown error occurred while generating the image.";

        if (originalMessage.toLowerCase().includes('safety') || originalMessage.toLowerCase().includes('blocked')) {
            userMessage = "Your prompt may have violated the content policy. Please adjust your prompt and try again. Avoid requesting sensitive or harmful content.";
        } else if (originalMessage.includes('INVALID_ARGUMENT')) {
            userMessage = "There was a problem with the request parameters. Please ensure your settings are correct.";
        } else if (originalMessage.includes('API_KEY')) {
            userMessage = "The API key is invalid or missing. Please contact support.";
        } else if (originalMessage.includes('Failed to fetch')) {
             userMessage = "Could not connect to the image generation service. Please check your network connection.";
        } else {
            userMessage = `Failed to generate image: ${originalMessage}`;
        }
        
        throw new ApiError(originalMessage, userMessage);
    }
};

interface ImageData {
    base64: string;
    mimeType: string;
}

export const generateFromImageAndText = async (prompt: string, image: ImageData): Promise<string> => {
    checkApiKey();
    try {
        const imagePart = {
            inlineData: {
                data: image.base64,
                mimeType: image.mimeType,
            },
        };

        const textPart = {
            text: prompt,
        };

        const response = await ai!.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts: [imagePart, textPart] },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                const base64ImageBytes: string = part.inlineData.data;
                return `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
            }
        }

        throw new Error("No image was generated in the response. It may have been blocked for safety reasons.");

    } catch (error) {
        console.error("Error generating from image:", error);

        if (error instanceof ApiError) throw error;
        
        const originalMessage = error instanceof Error ? error.message : String(error);
        let userMessage = "An unknown error occurred while generating the image.";

        if (originalMessage.toLowerCase().includes('safety') || originalMessage.toLowerCase().includes('blocked')) {
            userMessage = "Your prompt or uploaded image may have violated the content policy. Please adjust them and try again.";
        } else if (originalMessage.includes('INVALID_ARGUMENT')) {
            userMessage = "There was a problem with the request. Please ensure you have uploaded a valid image and entered a prompt.";
        } else if (originalMessage.includes('Failed to fetch')) {
             userMessage = "Could not connect to the image generation service. Please check your network connection.";
        } else {
            userMessage = `Failed to generate image: ${originalMessage}`;
        }
        
        throw new ApiError(originalMessage, userMessage);
    }
};

interface VideoGenerationParams {
    prompt: string;
    aspectRatio: VideoAspectRatio;
    image?: {
        base64: string;
        mimeType: string;
    };
    onProgress: (message: string) => void;
}

export const generateVideo = async ({ prompt, aspectRatio, image, onProgress }: VideoGenerationParams): Promise<string> => {
    // Per guidelines, create a new instance for Veo models to use the selected API key.
    const dynamicApiKey = process.env.API_KEY;
    if (!dynamicApiKey) {
        throw new ApiError("API_KEY environment variable is not set", "API key is missing. Please select your API key.");
    }
    const videoAi = new GoogleGenAI({ apiKey: dynamicApiKey });

    try {
        onProgress("Initiating video generation...");
        
        const imagePayload = image ? {
            imageBytes: image.base64,
            mimeType: image.mimeType,
        } : undefined;

        let operation = await videoAi.models.generateVideos({
            model: 'veo-3.1-fast-generate-preview',
            prompt: prompt,
            image: imagePayload,
            config: {
                numberOfVideos: 1,
                resolution: '720p',
                aspectRatio: aspectRatio,
            }
        });

        onProgress("Processing video... This may take a few minutes.");

        while (!operation.done) {
            await new Promise(resolve => setTimeout(resolve, 10000)); // Poll every 10 seconds
            operation = await videoAi.operations.getVideosOperation({ operation: operation });
        }

        onProgress("Finalizing video...");

        const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;

        if (!downloadLink) {
            throw new Error("Video generation succeeded, but no download link was found. The response may have been blocked.");
        }
        
        const response = await fetch(`${downloadLink}&key=${dynamicApiKey}`);
        if (!response.ok) {
            const errorBody = await response.text();
            console.error("Failed to fetch video:", errorBody);
            throw new Error(`Failed to fetch the generated video. Status: ${response.statusText}`);
        }
        const videoBlob = await response.blob();
        return URL.createObjectURL(videoBlob);

    } catch (error) {
        console.error("Error generating video:", error);
        
        const originalMessage = error instanceof Error ? error.message : String(error);
        let userMessage = "An unknown error occurred while generating the video.";

        if (originalMessage.toLowerCase().includes('safety') || originalMessage.toLowerCase().includes('blocked')) {
            userMessage = "Your prompt or image may have violated the content policy. Please try again with a different input.";
        } else if (originalMessage.includes('INVALID_ARGUMENT') || originalMessage.includes('entity was not found') || originalMessage.includes('API_KEY') || originalMessage.includes('permission_denied')) {
            userMessage = "The API key is invalid, missing, or not properly configured. Please select a valid key and ensure billing is enabled for your project.";
        } else if (originalMessage.includes('Failed to fetch')) {
             userMessage = "Could not connect to the video generation service. Please check your network connection.";
        } else {
            userMessage = `Failed to generate video: ${originalMessage}`;
        }
        
        throw new ApiError(originalMessage, userMessage);
    }
};