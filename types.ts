export type AspectRatio = "1:1" | "16:9" | "9:16" | "4:3" | "3:4";

export const ASPECT_RATIOS: AspectRatio[] = ["1:1", "16:9", "9:16", "4:3", "3:4"];

// FIX: Add VideoAspectRatio and VIDEO_ASPECT_RATIOS types for video generation.
export type VideoAspectRatio = "16:9" | "9:16";

export const VIDEO_ASPECT_RATIOS: VideoAspectRatio[] = ["16:9", "9:16"];

export const STYLE_PRESETS = [
    "Clean",
    "Micro-detailed",
    "Photorealistic",
    "8K UHD",
    "Cinematic",
    "Vibrant Colors",
    "Anime",
    "Ghibli Style",
    "Disney Style",
    "3D Render",
    "Pixel Art",
    "Fantasy Art",
    "Cyberpunk",
    "Noir Film",
    "Gothic Art",
    "Surrealism",
    "Cosmic Horror"
];
