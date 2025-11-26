import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { GroundingMetadata, WebSource } from '../types';

// Initialize the client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// We use the 2.5 flash model which supports the googleSearch tool efficiently
const MODEL_NAME = 'gemini-2.5-flash';

export const createChatSession = () => {
  return ai.chats.create({
    model: MODEL_NAME,
    config: {
      systemInstruction: "You are YouChat, a helpful AI search assistant. You provide accurate, concise answers based on real-time web data. Always use the googleSearch tool to verify facts. Format your answers nicely with Markdown.",
      tools: [{ googleSearch: {} }], 
    },
  });
};

export const parseGroundingMetadata = (metadata: any): WebSource[] => {
  if (!metadata || !metadata.groundingChunks) return [];
  
  const sources: WebSource[] = [];
  // Using 'any' for chunk temporarily as the SDK types can be nested deeply
  metadata.groundingChunks.forEach((chunk: any) => {
    if (chunk.web) {
      sources.push({
        uri: chunk.web.uri,
        title: chunk.web.title,
      });
    }
  });
  
  // Deduplicate sources based on URI
  return Array.from(new Map(sources.map(s => [s.uri, s])).values());
};
