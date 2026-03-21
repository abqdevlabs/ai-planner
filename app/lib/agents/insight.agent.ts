import { model } from "../gemini";

export async function insightAgent(plan: string) {
  const prompt = `
  Add detailed reasoning, context, and insights for:

  ${plan}
  `;

  const result = await model.generateContent(prompt);
  return result.response.text();
}
