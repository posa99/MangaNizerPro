
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { BASE_PROMPT } from "../constants";
import { MangaStyle, StyleOption } from "../types";

export class GeminiService {
  async transformToManga(
    base64Image: string,
    mimeType: string,
    style: StyleOption
  ): Promise<string | null> {
    const prompt = `${BASE_PROMPT}
    
Art Style Details: ${style.addOn}

TECHNICAL REQUIREMENTS:
1. Preserve composition and key subject placement from source image exactly.
2. Render in high-contrast black and white only.
3. Use professional screentone patterns (dots/lines) for gradients.
4. If a dialogue was requested in the input prompt, render a stylized manga speech bubble with that text inside the panel.
5. Final output must be sharp ink line art with ZERO color or grey painterly artifacts.`;

    try {
      // Create fresh client for each call as per SDK guidelines for dynamic contexts
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      
      const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              inlineData: {
                data: base64Image.split(',')[1] || base64Image,
                mimeType: mimeType,
              },
            },
            {
              text: prompt,
            },
          ],
        },
      });

      if (!response.candidates?.[0]?.content?.parts) {
        throw new Error("Manga engine returned an invalid response. Please try a different image.");
      }

      const parts = response.candidates[0].content.parts;
      for (const part of parts) {
        if (part.inlineData) {
          return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }

      throw new Error("No ink manuscript was generated. The scene might be too complex.");
    } catch (error: any) {
      console.error("Gemini Service Error:", error);
      if (error.message?.includes("API_KEY")) {
        throw new Error("Deployment context missing API_KEY. Check environment configuration.");
      }
      throw error;
    }
  }
}
