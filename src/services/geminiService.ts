import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const generateSignageContent = async (prompt: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are a digital signage content creator. Create short, punchy, and visually descriptive content for a digital sign based on theFollowing topic: ${prompt}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            headline: { type: Type.STRING, description: "Main short punchy line" },
            body: { type: Type.STRING, description: "Supporting details" },
            suggestedVisuals: { type: Type.STRING, description: "A detailed image generation prompt for the background" }
          },
          required: ["headline", "body", "suggestedVisuals"]
        }
      }
    });

    const jsonStr = response.text?.trim() || "{}";
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("AI Generation Error:", error);
    throw error;
  }
};
