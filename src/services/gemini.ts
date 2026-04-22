import { GoogleGenAI, Type } from "@google/genai";

export interface TravelDetails {
  source: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget: 'low' | 'medium' | 'luxury' | string;
  travelType: 'solo' | 'couple' | 'family' | 'friends';
  interests: string[];
}

export interface Place {
  name: string;
  description: string;
  coordinates?: { lat: number; lng: number };
}

export interface DayPlan {
  day: number;
  title: string;
  activities: {
    time: string;
    place: string;
    description: string;
  }[];
}

export interface Hotel {
  name: string;
  description: string;
  priceRange: string;
  rating: string;
}

export interface Itinerary {
  destination: string;
  duration: string;
  budgetSummary: string;
  days: DayPlan[];
  hotels: Hotel[];
  foodRecommendations: {
    dish: string;
    description: string;
    bestPlace?: string;
  }[];
  transportTips: string[];
  totalEstimatedBudget: string;
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateItinerary(details: TravelDetails): Promise<Itinerary> {
  const prompt = `Generate a detailed day-wise travel itinerary for a trip from ${details.source} to ${details.destination}.
  Dates: ${details.startDate} to ${details.endDate}.
  Budget: ${details.budget}.
  Type: ${details.travelType}.
  Interests: ${details.interests.join(', ')}.
  
  Provide:
  1. Day-wise plan (Day 1, Day 2, etc.) with specific activities, times, and descriptions.
  2. 3 Recommended hotels suitable for a ${details.budget} budget.
  3. Local must-try food recommendations with descriptions.
  4. Transport tips for local travel.
  5. An overall budget summary.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          destination: { type: Type.STRING },
          duration: { type: Type.STRING },
          budgetSummary: { type: Type.STRING },
          totalEstimatedBudget: { type: Type.STRING },
          days: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                day: { type: Type.INTEGER },
                title: { type: Type.STRING },
                activities: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      time: { type: Type.STRING },
                      place: { type: Type.STRING },
                      description: { type: Type.STRING },
                    }
                  }
                }
              }
            }
          },
          hotels: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                description: { type: Type.STRING },
                priceRange: { type: Type.STRING },
                rating: { type: Type.STRING },
              }
            }
          },
          foodRecommendations: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                dish: { type: Type.STRING },
                description: { type: Type.STRING },
                bestPlace: { type: Type.STRING },
              }
            }
          },
          transportTips: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["destination", "duration", "days", "hotels", "foodRecommendations", "transportTips", "totalEstimatedBudget"]
      }
    }
  });

  return JSON.parse(response.text);
}
