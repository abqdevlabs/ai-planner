import openai from "openai";

export async function editSection(content: string, instruction: string) {
  return await openai.Chat.Completions.caller({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: "Edit based on instruction" },
      { role: "user", content: `${instruction} \n\n ${content}` },
    ],
  });
}
