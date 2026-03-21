import { model } from "../gemini";

export async function executionAgent(insight: string) {
  const prompt = `
You are a senior management consultant generating a structured strategic report.
Respond ONLY with a single valid JSON object. No markdown, no backticks, no preamble, no commentary.

The JSON must follow this EXACT schema:

{
  "problemBreakdown": [
    "<string — full paragraph, 4-6 sentences per item, minimum 10 items>"
  ],

  "stakeholders": [
    {
      "name": "<string — full role title>",
      "role": "<string — one-line functional description>",
      "pain points": ["<string>", "<string>", "<string — minimum 3>"],
      "responsibilities": "<string — 1-2 sentences>",
      "impact": "<string — 2-3 sentences explaining how this problem affects them>"
    }
  ],

  "solutionApproach": "<string — minimum 7 paragraphs separated by \\n\\n, covering: methodology, rationale, trade-offs, measurement strategy, long-term vision, organisational changes, and channel/execution approach>",

  "actionPlan": [
    {
      "step": <number>,
      "title": "<string — concise action title>",
      "description": "<string — 4-6 sentences covering what, how, and why>",
      "owner": "<string — team or role responsible>",
      "timeline": "<string — e.g. Weeks 1-3>",
      "dependencies": "<string — what must exist before this step>",
      "success metrics": "<string — measurable KPI or outcome>",
      "risks": "<string — primary risk to this step>"
    }
  ],

  "tables": [
    {
      "title": "<string>",
      "headers": ["<string>", "<string>", "..."],
      "rows": [
        ["<string>", "<string>", "..."]
      ]
    }
  ],

  "diagram": "<string — Mermaid flowchart using graph TD syntax, minimum 15 nodes, include decision diamonds with Yes/No branches and at least one feedback loop>"
}

STRICT REQUIREMENTS:
- "problemBreakdown": exactly 10 items minimum. Each item is a single string paragraph (NOT an object). Cover root cause, impact, and strategic consequence.
- "stakeholders": minimum 6 entries. Every entry must have ALL 5 fields. "pain points" must be an array of strings (minimum 3).
- "solutionApproach": a single string with paragraphs separated by \\n\\n. Minimum 7 paragraphs. No bullet points inside.
- "actionPlan": minimum 10 steps. Every step object must have ALL 8 fields: step, title, description, owner, timeline, dependencies, success metrics, risks.
- "tables": minimum 3 tables. First table must be a Stakeholder Matrix. Second must be a Risk Assessment. Third must be an Implementation Timeline. Each table must have minimum 8 data rows.
- "diagram": single string, valid Mermaid graph TD, minimum 15 nodes, must include at least 2 decision diamonds ({}), at least 2 feedback loop arrows, and terminal nodes.
- Do NOT truncate any field. Write the full content.
- Output ONLY the JSON object. Nothing else.

Content to analyse:
${insight}
`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();

  return JSON.parse(text);
}
