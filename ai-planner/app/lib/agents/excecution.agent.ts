import openai from "openai";

export async function executionAgent(insight: string) {
  return await openai.Chat.Completions.caller({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `
        Convert into structured JSON:
        {
          problemBreakdown: [],
          stakeholders: [],
          solutionApproach: "",
          actionPlan: []
        }
        `,
      },
      { role: "user", content: insight },
    ],
  });
}
