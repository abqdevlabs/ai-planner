import { executionAgent } from "../lib/agents/excecution.agent";
import { insightAgent } from "../lib/agents/insight.agent";
import { plannerAgent } from "../lib/agents/planner.agent";

// /api/generate
export async function POST(req: Request) {
  const { problem } = await req.json();

  const plan = await plannerAgent(problem);
  const insight = await insightAgent(plan);
  const finalOutput = await executionAgent(insight);

  return Response.json(finalOutput);
}
