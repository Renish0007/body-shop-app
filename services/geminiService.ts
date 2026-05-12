import { GoogleGenAI, Type } from "@google/genai";
import { Warehouse, PurchaseOrder } from "../types";

const getAiClient = () => {
  if (!process.env.API_KEY) {
    console.error("API_KEY is missing");
    throw new Error("API_KEY is missing from environment variables");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

// 1. COMPLEX REASONING (Thinking Mode)
// Decides which warehouse takes the job and plans the logistics
export const optimizeWorkflowLogistics = async (
  warehouses: Warehouse[],
  newPO: PurchaseOrder
) => {
  const ai = getAiClient();
  
  const systemInstruction = `
    You are an expert logistics manager for an auto body shop network.
    Your goal is to assign a new repair job (Purchase Order) to the optimal warehouse.
    
    Consider:
    1. Current Load vs Capacity (Don't overload a busy shop).
    2. Specialties (e.g., Frame damage goes to shops with frame machines).
    3. Location is a factor, but load balancing is critical for rental fleets (speed is money).
    
    Output a structured JSON decision plan.
  `;

  const prompt = `
    Current Warehouses Status:
    ${JSON.stringify(warehouses, null, 2)}

    New Purchase Order Request:
    ${JSON.stringify(newPO, null, 2)}

    Analyze the situation deeply. 
    - If a shop is near capacity (>80%), avoid it unless necessary.
    - If damage is 'Frame' or 'Major', ensure the shop has that specialty.
    
    Provide a decision.
  `;

  try {
    // Using Gemini 3 Pro Preview with Thinking Budget for complex reasoning
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        // The maximum thinking budget for 3 Pro is 32768.
        thinkingConfig: { thinkingBudget: 32768 }, 
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendedWarehouseId: { type: Type.STRING },
            reasoning: { type: Type.STRING },
            estimatedTimeline: { type: Type.STRING },
            priorityLevel: { type: Type.STRING, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] },
            actionPlan: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["recommendedWarehouseId", "reasoning", "actionPlan", "priorityLevel"]
        }
      }
    });

    return response.text ? JSON.parse(response.text) : null;
  } catch (error) {
    console.error("Optimization Error:", error);
    throw error;
  }
};

// 2. MAPS GROUNDING
// Verifies the location for pickup to ensure drivers go to the right place
export const verifyPickupLocation = async (locationDescription: string) => {
  const ai = getAiClient();

  const prompt = `
    Find the specific address and details for this location description: "${locationDescription}".
    If it's a generic name like "Airport", find the rental car return center nearby.
    Return the address and any relevant navigation notes.
  `;

  try {
    // Using Gemini 2.5 Flash for Google Maps Tool support
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }],
      }
    });

    // Extract grounding chunks
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const text = response.text;

    return {
      text,
      groundingChunks
    };
  } catch (error) {
    console.error("Location Verification Error:", error);
    throw error;
  }
};

// 3. ACTION AUTOMATION
// Drafts a notification to the driver
export const draftDriverNotification = async (
  driverName: string,
  vehicleInfo: string,
  pickupAddress: string,
  dropoffWarehouse: string
) => {
  const ai = getAiClient();

  const prompt = `
    Write a short, professional SMS dispatch message for driver ${driverName}.
    Instructions: Pick up ${vehicleInfo} at ${pickupAddress}. 
    Deliver to: ${dropoffWarehouse}.
    Keep it under 160 characters if possible, but ensure clarity.
  `;

  // Fix: Use gemini-3-flash-preview as the standard model for basic text tasks
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview', 
    contents: prompt,
  });

  return response.text;
};