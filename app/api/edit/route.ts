import { model } from "@//lib/gemini";

export async function POST(req: Request) {
  const { content, instruction } = await req.json();

  const prompt = `
  Edit the following content:

  Instruction: ${instruction}

  Content:
  ${JSON.stringify(content)}

  Return updated content in same format.
  Rules:
  - Output ONLY valid JSON (no markdown, no backticks, no preamble)
  `;

  const result = await model.generateContent(prompt);
  const updated = result.response.text();

  try {
    return Response.json({ updated: JSON.parse(updated).strategic_pillars });
  } catch {
    return Response.json({ updated });
  }
}
