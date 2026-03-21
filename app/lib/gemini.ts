import { GoogleGenerativeAI } from "@google/generative-ai";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("Missing GEMINI_API_KEY");
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY ?? "");

export const model = genAI.getGenerativeModel({
  model: "gemini-3.1-flash-lite-preview", // ✅ NEW working model
});
