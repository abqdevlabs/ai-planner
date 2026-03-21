"use client";

import { useState } from "react";

interface ActionStep {
  step: number;
  title: string;
  description: string;
  owner: string;
  timeline: string;
  dependencies: string;
  "success metrics": string;
  risks: string;
}

interface Stakeholder {
  name: string;
  role: string;
  "pain points": string[];
  responsibilities: string;
  impact: string;
}

interface ReportTable {
  title: string;
  headers: string[];
  rows: string[][];
}

type SectionContent = ActionStep[] | Stakeholder[] | string[] | string;

export default function EditableSection({
  title,
  content,
  onUpdate,
}: {
  title: string;
  content: SectionContent;
  onUpdate: (updated: SectionContent) => void;
}) {
  const [history, setHistory] = useState<SectionContent[]>([content]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [instruction, setInstruction] = useState("");
  const [loading, setLoading] = useState(false);

  const handleEdit = async () => {
    if (!instruction.trim()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, instruction }),
      });

      const data = await res.json();
      const updated = data.updated;

      // 🧠 Maintain only last 5 versions
      const newHistory = [...history.slice(0, currentIndex + 1), updated].slice(
        -5,
      );

      setHistory(newHistory);
      setCurrentIndex(newHistory.length - 1);

      onUpdate(updated);
      setInstruction("");
    } finally {
      setLoading(false);
    }
  };
  const handleUndo = () => {
    if (currentIndex === 0) return;

    const newIndex = currentIndex - 1;
    setCurrentIndex(newIndex);
    onUpdate(history[newIndex]);
  };

  const handleRedo = () => {
    if (currentIndex >= history.length - 1) return;

    const newIndex = currentIndex + 1;
    setCurrentIndex(newIndex);
    onUpdate(history[newIndex]);
  };
  // ── Type guards ────────────────────────────────────────
  const isActionPlan = (c: SectionContent): c is ActionStep[] =>
    Array.isArray(c) && typeof c[0] === "object" && "step" in c[0];

  const isStakeholders = (c: SectionContent): c is Stakeholder[] =>
    Array.isArray(c) && typeof c[0] === "object" && "role" in c[0];

  const isStringArray = (c: SectionContent): c is string[] =>
    Array.isArray(c) && typeof c[0] === "string";

  return (
    <div className="bg-white p-6 rounded-xl shadow-md border">
      <h2 className="text-xl font-semibold text-black mb-4">{title}</h2>

      <div className="space-y-4 text-gray-700">
        {/* ── ACTION PLAN ───────────────────────────────── */}
        {isActionPlan(content) && (
          <div className="space-y-4">
            {content.map((step) => (
              <div
                key={step.step}
                className="border-l-4 border-blue-500 pl-4 bg-gray-50 p-4 rounded-lg"
              >
                <div className="flex justify-between items-center">
                  <h3 className="font-semibold text-lg">
                    Step {step.step}: {step.title}
                  </h3>
                  <span className="text-sm text-gray-500">{step.timeline}</span>
                </div>

                <p className="text-sm mt-1">
                  <span className="font-medium">{step.owner}</span>
                </p>

                <p className="mt-2 leading-relaxed">{step.description}</p>

                <div className="grid md:grid-cols-2 gap-3 text-sm mt-3">
                  <div>
                    <p className="font-medium">🔗 Dependencies</p>
                    <p>{step.dependencies}</p>
                  </div>

                  <div>
                    <p className="font-medium">📊 Success Metrics</p>
                    {/* ✅ matches "success metrics" key from AI */}
                    <p>{step["success metrics"]}</p>
                  </div>

                  <div className="md:col-span-2">
                    <p className="font-medium">⚠️ Risks</p>
                    <p>{step.risks}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── STAKEHOLDERS ──────────────────────────────── */}
        {isStakeholders(content) && (
          <div className="space-y-4">
            {content.map((item, i) => (
              <div key={i} className="border p-4 rounded-lg bg-gray-50">
                <h3 className="font-semibold text-lg">{item.name}</h3>
                <p className="text-sm text-gray-500 mb-2">{item.role}</p>

                <div className="mb-2">
                  <p className="font-medium">⚠️ Pain Points:</p>
                  <ul className="list-disc pl-5 text-sm space-y-0.5">
                    {/* ✅ matches "pain points" key (array of strings) from AI */}
                    {item["pain points"]?.map((p, idx) => (
                      <li key={idx}>{p}</li>
                    ))}
                  </ul>
                </div>

                <div className="mb-2">
                  <p className="font-medium">🛠 Responsibilities:</p>
                  {/* ✅ responsibilities is a string from AI, not an array */}
                  <p className="text-sm pl-1">{item.responsibilities}</p>
                </div>

                <p className="text-sm">
                  <span className="font-medium">📉 Impact:</span> {item.impact}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* ── PROBLEM BREAKDOWN / STRING ARRAY ─────────── */}
        {isStringArray(content) && (
          <div className="space-y-3">
            {content.map((text, i) => (
              <p key={i} className="leading-relaxed">
                {text}
              </p>
            ))}
          </div>
        )}

        {/* ── SOLUTION APPROACH (plain string) ─────────── */}
        {typeof content === "string" && (
          <div className="space-y-3">
            {content.split("\n\n").map((para, i) => (
              <p key={i} className="leading-relaxed">
                {para}
              </p>
            ))}
          </div>
        )}
      </div>

      {/* ── EDIT BAR ──────────────────────────────────────── */}
      <div className="flex gap-2 mt-5">
        <input
          className="border p-2 flex-1 rounded-md text-sm text-black"
          placeholder="e.g. Make it more concise"
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleEdit()}
        />
        <button
          onClick={handleEdit}
          disabled={loading || !instruction.trim()}
          className="bg-black text-white px-4 py-2 rounded-md text-sm disabled:opacity-50"
        >
          {loading ? "Editing..." : "Edit"}
        </button>
        <div className="flex gap-2 mt-3">
          <button
            onClick={handleUndo}
            disabled={currentIndex === 0}
            className="border p-2 flex-1 rounded-md text-sm text-black"
          >
            Undo
          </button>

          <button
            onClick={handleRedo}
            disabled={currentIndex >= history.length - 1}
            className="border p-2 flex-1 rounded-md text-sm text-black"
          >
            Redo
          </button>
        </div>
      </div>
    </div>
  );
}
