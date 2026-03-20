import openai from "openai";

export async function plannerAgent(input: string) {
  return await openai.Chat.Completions.caller({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: "Break problem into components" },
      { role: "user", content: input },
    ],
  });
}
