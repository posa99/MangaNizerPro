
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { BASE_PROMPT } from "../constants";
import { MangaStyle, StyleOption } from "../types";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async transformToManga(
    base64Image: string,
    mimeType: string,
    style: StyleOption
  ): Promise<string | null> {
    const prompt = `${BASE_PROMPT}\n\nSpecific Art Style: ${style.addOn}`;

    try {
      const aiInstance = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const response: GenerateContentResponse = await aiInstance.models.generateContent({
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

      if (!response.candidates || response.candidates.length === 0) {
        throw new Error("Artist failed to respond. Check your connection.");
      }

      const parts = response.candidates[0].content.parts;
      for (const part of parts) {
        if (part.inlineData) {
          return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }

      throw new Error("No ink output received from model.");
    } catch (error: any) {
      console.error("Mangaizer Engine Error:", error);
      if (error.message?.includes("API_KEY")) {
        throw new Error("Serialization key missing. Please refresh.");
      }
      throw error;
    }
  }
}
