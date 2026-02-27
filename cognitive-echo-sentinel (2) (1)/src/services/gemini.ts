import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface AnalysisResult {
  phoneticDecay: {
    pauseTimeMs: number;
    vowelClarityScore: number;
    articulationRate: number;
  };
  lexicalDensity: {
    vocabularyRichness: number;
    logicCoherence: number;
    repetitionIndex: number;
  };
  diseaseMarkers: {
    parkinsons: {
      tremorIndex: number;
      monotoneProbability: number;
      hypophoniaScore: number;
    };
    alzheimers: {
      wordFindingDifficulty: number;
      semanticDeterioration: number;
      syntacticComplexityLoss: number;
    };
  };
  diagnosticReasoning: string;
  riskLevel: "Low" | "Moderate" | "High";
}

export async function analyzeSpeechMetrics(audioBase64: string, transcript: string): Promise<Omit<AnalysisResult, 'diagnosticReasoning'>> {
  const model = "gemini-3.1-pro-preview";
  
  const prompt = `
    You are an expert AI Research Engineer specializing in Bio-Acoustics and Neuro-degenerative disease detection.
    Analyze the provided speech audio and transcript for early-stage markers of Parkinson’s and Alzheimer’s.
    
    Acoustic Micro-Biometrics focus:
    1. "Phonetic Decay": Measure minute changes in pause-time (10ms increments) and vowel clarity.
    2. "Parkinson's Specifics": Look for micro-tremors in vocal folds (tremor index), reduced pitch range (monotone), and breathy/quiet voice (hypophonia).
    3. "Alzheimer's Specifics": Analyze word-finding pauses (anomia), semantic errors, and loss of complex sentence structures.
    
    Transcript: "${transcript}"
  `;

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: "audio/wav",
              data: audioBase64,
            },
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          phoneticDecay: {
            type: Type.OBJECT,
            properties: {
              pauseTimeMs: { type: Type.NUMBER },
              vowelClarityScore: { type: Type.NUMBER },
              articulationRate: { type: Type.NUMBER },
            },
            required: ["pauseTimeMs", "vowelClarityScore", "articulationRate"],
          },
          lexicalDensity: {
            type: Type.OBJECT,
            properties: {
              vocabularyRichness: { type: Type.NUMBER },
              logicCoherence: { type: Type.NUMBER },
              repetitionIndex: { type: Type.NUMBER },
            },
            required: ["vocabularyRichness", "logicCoherence", "repetitionIndex"],
          },
          diseaseMarkers: {
            type: Type.OBJECT,
            properties: {
              parkinsons: {
                type: Type.OBJECT,
                properties: {
                  tremorIndex: { type: Type.NUMBER },
                  monotoneProbability: { type: Type.NUMBER },
                  hypophoniaScore: { type: Type.NUMBER },
                },
                required: ["tremorIndex", "monotoneProbability", "hypophoniaScore"],
              },
              alzheimers: {
                type: Type.OBJECT,
                properties: {
                  wordFindingDifficulty: { type: Type.NUMBER },
                  semanticDeterioration: { type: Type.NUMBER },
                  syntacticComplexityLoss: { type: Type.NUMBER },
                },
                required: ["wordFindingDifficulty", "semanticDeterioration", "syntacticComplexityLoss"],
              },
            },
            required: ["parkinsons", "alzheimers"],
          },
          riskLevel: { type: Type.STRING, enum: ["Low", "Moderate", "High"] },
        },
        required: ["phoneticDecay", "lexicalDensity", "diseaseMarkers", "riskLevel"],
      },
    },
  });

  return JSON.parse(response.text || "{}");
}

export async function getFeatherlessReasoning(metrics: any, transcript: string): Promise<string> {
  const response = await fetch("/api/analyze/reasoning", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ metrics, transcript }),
  });
  
  if (!response.ok) {
    throw new Error("Failed to get reasoning from Featherless AI");
  }
  
  const data = await response.json();
  return data.reasoning;
}
