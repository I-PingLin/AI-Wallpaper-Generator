
import { Injectable, signal } from '@angular/core';
import { GoogleGenAI, GenerateContentResponse, ContentPart } from '@google/genai';

// This is a placeholder for the environment variable.
// In a real Applet environment, this would be provided.
const process = {
    env: {
        API_KEY: 'YOUR_API_KEY_HERE'
    }
};

export type AspectRatio = "1:1" | "3:4" | "4:3" | "9:16" | "16:9";
export type ImageQuality = "HD" | "4K";

@Injectable({
  providedIn: 'root'
})
export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    // IMPORTANT: You must obtain your own API key from Google AI Studio.
    // The key provided here is a placeholder and will not work.
    // In a real application, use a secure way to manage API keys.
    if (process.env.API_KEY === 'YOUR_API_KEY_HERE') {
        console.error("Please replace 'YOUR_API_KEY_HERE' with your actual Google AI API key in gemini.service.ts");
    }
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async generateWallpapers(
    prompt: string,
    aspectRatio: AspectRatio,
    quality: ImageQuality,
    remixImageBase64: string | null = null
  ): Promise<string[]> {
    
    // The generateImages API doesn't support image input for remixing.
    // As a workaround, we'll use generateContent if a remix image is provided,
    // which can take both text and image, but it's not specialized for image generation.
    // The best approach for high-quality image generation is using the prompt only with generateImages.
    // For this app, we will stick to generateImages and let "Remix" just re-use the prompt.
    // The API call for image+text to a vision model would look different.

    const qualityPrompt = {
      'HD': 'high definition, sharp focus, vibrant colors',
      '4K': '4k resolution, photorealistic, ultra-detailed, professional photography'
    };

    const fullPrompt = `${prompt}, phone wallpaper, ${qualityPrompt[quality]}`;

    try {
      const response = await this.ai.models.generateImages({
          model: 'imagen-4.0-generate-001',
          prompt: fullPrompt,
          config: {
            numberOfImages: 4,
            outputMimeType: 'image/jpeg',
            aspectRatio: aspectRatio,
          },
      });

      return response.generatedImages.map(img => `data:image/jpeg;base64,${img.image.imageBytes}`);
    } catch (error) {
      console.error('Error generating images:', error);
      const err = error as Error;
      if (err.message.includes('API key not valid')) {
          throw new Error('Invalid API Key. Please check your API key in gemini.service.ts.');
      }
      throw new Error('Failed to generate wallpapers. Please try again.');
    }
  }
}
