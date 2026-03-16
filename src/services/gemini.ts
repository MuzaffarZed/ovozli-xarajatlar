import { GoogleGenAI, Type } from "@google/genai";
import { Expense } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function parseExpenseAudio(base64Audio: string, mimeType: string): Promise<{expense: Omit<Expense, 'id'>, transcript: string}> {
  const today = new Date().toISOString().split('T')[0];
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        inlineData: {
          data: base64Audio,
          mimeType: mimeType
        }
      },
      {
        text: `Listen to the audio in Uzbek and extract expense details. 
        If the date is not specified or relative (like "bugun", "kecha"), calculate it based on today's date: ${today}.
        Return the amount as a number.
        Categorize the expense into one of: Food, Transport, Shopping, Bills, Entertainment, Health, Other.
        Also return the exact transcript of what was said.`
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          transcript: {
            type: Type.STRING,
            description: "The exact transcript of the audio in Uzbek.",
          },
          product: {
            type: Type.STRING,
            description: "The name of the product or service purchased.",
          },
          amount: {
            type: Type.NUMBER,
            description: "The cost of the purchase.",
          },
          date: {
            type: Type.STRING,
            description: "The date of the purchase in YYYY-MM-DD format.",
          },
          category: {
            type: Type.STRING,
            description: "The category of the expense.",
          },
          comment: {
            type: Type.STRING,
            description: "Any additional comments or context about the purchase.",
          },
        },
        required: ["transcript", "product", "amount", "date", "category", "comment"],
      },
    },
  });

  const jsonStr = response.text?.trim() || "{}";
  try {
    const parsed = JSON.parse(jsonStr);
    return {
      transcript: parsed.transcript || "",
      expense: {
        product: parsed.product || "Unknown",
        amount: parsed.amount || 0,
        date: parsed.date || today,
        category: parsed.category || "Other",
        comment: parsed.comment || "",
      }
    };
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    throw new Error("Failed to parse expense from audio.");
  }
}
