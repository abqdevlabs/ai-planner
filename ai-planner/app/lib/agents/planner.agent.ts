import { model } from "../gemini";

export async function plannerAgent(problem: string) {
  const prompt = `
  Break this problem into clear components:
  ${problem}
  `;

  const result = await model.generateContent({
    contents: [
      {
        role: "user",
        parts: [{ text: prompt }],
      },
    ],
  });

  return result.response.text();
}
