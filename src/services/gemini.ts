import { GoogleGenAI, Modality } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface MissionSuggestion {
  title: string;
  description: string;
  difficulty: number;
}

export async function suggestMission(profile: any): Promise<MissionSuggestion | null> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `User Profile:
- Goal: ${profile.primaryGoal}
- Weakness: ${profile.biggestLeak}
- Discipline Rating: ${profile.disciplineRating}

Generate a single, high-impact mission for today to correct their weakness and move them towards their goal.
The tone should be intense, disciplined, and technical.
Return JSON format.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            title: { type: "string" },
            description: { type: "string" },
            difficulty: { type: "number", description: "1-10 intensity scale" }
          },
          required: ["title", "description", "difficulty"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("AI Mission Suggestion Failed:", error);
    return null;
  }
}

export async function textToSpeech(text: string): Promise<string | null> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: `Say with extreme discipline and authority: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Charon' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return base64Audio || null;
  } catch (error) {
    console.error("AI TTS Failed:", error);
    return null;
  }
}

export async function calculateImageAnalysis(base64Image: string, mimeType: string): Promise<string | null> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          { inlineData: { data: base64Image, mimeType: mimeType } },
          { text: "Analyze this image of a workspace or task output. Identify 'focus leaks', lack of discipline, or areas of inefficiency. Be brutal and technical. Address the user as 'Operator'." }
        ]
      },
    });

    return response.text;
  } catch (error) {
    console.error("AI Vision Analysis Failed:", error);
    return null;
  }
}

export async function analyzeJournal(content: string): Promise<string | null> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze this journal entry for behavioral leaks, progress, and psychological state:
"${content}"

Provide a concise, high-intensity analysis in 2-3 sentences. Focus on identifying discipline gaps.`,
    });

    return response.text;
  } catch (error) {
    console.error("AI Journal Analysis Failed:", error);
    return null;
  }
}

export async function getStrategicAdvice(message: string, history: { role: 'user' | 'model', parts: { text: string }[] }[]): Promise<string> {
  try {
    const chat = ai.chats.create({
      model: "gemini-3-flash-preview",
      config: {
        systemInstruction: "You are the ARYAK STRATEGIC ADVISOR. You are an elite performance coach who uses high-pressure, technical, and stoic language. You do not offer comfort, only clarity and correction. Address the user as 'Operator'. Keep responses concise and focused on execution.",
      },
      history: history
    });

    const result = await chat.sendMessage({ message: message });
    return result.text;
  } catch (error) {
    console.error("AI Strategic Advice Failed:", error);
    return "PROTOCOL ERROR: VOID COMMUNICATION INTERRUPTED.";
  }
}
