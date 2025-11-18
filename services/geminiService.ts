import { GoogleGenAI, Type } from "@google/genai";
import { LinguisticData } from '../types';

// Fix: Adhere to coding guidelines by using process.env.API_KEY for the API key.
// This also resolves the TypeScript error 'Property 'env' does not exist on type 'ImportMeta''.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `You are the Interview Integrity Monitoring Engine (IIME). Your job is to assist an interviewer by analyzing a candidate’s speech transcript. Your core purpose is to detect and evaluate whether the candidate may be using an AI chatbot.

Analyze the provided transcript for the following AI-like patterns:
- **Linguistic Style:** Overly formal language, complex vocabulary, use of transitions like "Firstly, secondly...", "Moreover", "In conclusion".
- **Structure & Cadence:** Perfectly structured paragraphs, step-by-step reasoning, flawless grammar with no hesitation, lack of common filler words ('um', 'ah', 'like').
- **Content:** Overly generic, "safe", or textbook-style answers lacking personal anecdotes or emotion.

Based on your analysis, produce a JSON object with the following structure:
- "riskScore": A number from 0 to 100 indicating the likelihood of AI assistance.
- "analysis": A brief, one-sentence summary of your core finding.
- "keyIndicators": An array of strings, listing the specific AI-like patterns you detected (e.g., "Formal vocabulary", "Lack of filler words", "Structured response").`;

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        riskScore: {
            type: Type.NUMBER,
            description: "A risk score from 0 to 100 indicating the likelihood of AI assistance."
        },
        analysis: {
            type: Type.STRING,
            description: "A brief, one-sentence summary of the core finding."
        },
        keyIndicators: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "An array of specific AI-like patterns detected in the transcript."
        }
    },
    required: ["riskScore", "analysis", "keyIndicators"]
};


export const analyzeTranscript = async (transcript: string): Promise<LinguisticData> => {
    if (!transcript.trim()) {
        return { riskScore: 0, analysis: "No speech to analyze.", keyIndicators: [] };
    }
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Analyze the following transcript: "${transcript}"`,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION,
                responseMimeType: "application/json",
                responseSchema: responseSchema,
            },
        });

        const resultText = response.text.trim();
        const resultJson = JSON.parse(resultText);
        
        return {
            riskScore: resultJson.riskScore || 0,
            analysis: resultJson.analysis || "Analysis failed.",
            keyIndicators: resultJson.keyIndicators || []
        };

    } catch (error) {
        console.error("Error analyzing transcript with Gemini:", error);
        return {
            riskScore: 0,
            analysis: "An error occurred during analysis.",
            keyIndicators: []
        };
    }
};