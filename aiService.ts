import { GoogleGenAI, Type } from "@google/genai";
import { Transaction, TransactionType } from "../types";

const aiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (aiKey) {
  ai = new GoogleGenAI({ apiKey: aiKey });
} else {
  console.warn("GEMINI_API_KEY is not set; AI features will be disabled.");
}

export const aiService = {
  async getFinancialInsights(transactions: Transaction[]) {
    if (!ai) {
      return "AI is currently disabled. Set GEMINI_API_KEY in your environment to enable insights.";
    }
    if (transactions.length === 0) return "Add some transactions to get AI-powered financial insights!";

    const dataSummary = transactions.map(t => ({
      amount: t.amount,
      type: t.type,
      category: t.category,
      date: t.date
    }));

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Analyze these transactions and provide 2-3 short, actionable financial tips in a friendly tone. 
        Transactions: ${JSON.stringify(dataSummary)}`,
        config: {
          systemInstruction: "You are a friendly, encouraging financial coach. Provide advice in clear, professional English. Keep advice brief and actionable.",
        }
      });
      return response.text;
    } catch (error) {
      console.error("AI Insight Error:", error);
      return "Unable to get insights right now. Keep tracking!";
    }
  },

  async parseVoiceCommand(text: string): Promise<Partial<Transaction> | null> {
    if (!ai) {
      return null;
    }

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Parse this voice command into a financial transaction. 
        Text: "${text}"
        Return JSON with amount (number), type ("income" or "expense"), and category (one of: Food & Dining, Shopping, Transportation, Entertainment, Utilities, Health & Fitness, Salary, Investment, Other).`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              amount: { type: Type.NUMBER },
              type: { type: Type.STRING, enum: ["income", "expense"] },
              category: { type: Type.STRING },
              description: { type: Type.STRING }
            },
            required: ["amount", "type", "category"]
          }
        }
      });
      
      return JSON.parse(response.text.trim());
    } catch (error) {
      console.error("Voice Parse Error:", error);
      return null;
    }
  }
};
