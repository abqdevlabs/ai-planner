import openai from "openai";

export async function insightAgent(plan: string) {
  return await openai.Chat.Completions.caller({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: "Add insights and reasoning" },
      { role: "user", content: plan },
    ],
  });
}
