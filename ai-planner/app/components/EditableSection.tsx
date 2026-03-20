"use client";

import { useState } from "react";

export default function EditableSection({
  title,
  content,
  onUpdate,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
}: any) {
  const [instruction, setInstruction] = useState("");
  const [loading, setLoading] = useState(false);

  const handleEdit = async () => {
    setLoading(true);

    const res = await fetch("/api/edit", {
      method: "POST",
      body: JSON.stringify({
        content,
        instruction,
      }),
    });

    const data = await res.json();
    onUpdate(data.updated);

    setLoading(false);
    setInstruction("");
  };

  return (
    <div className="border p-4 rounded-lg shadow-sm">
      <h2 className="text-xl font-semibold mb-2">{title}</h2>

      <div className="mb-3 whitespace-pre-wrap">
        {Array.isArray(content)
          ? content.map((item, i) => <div key={i}>• {item}</div>)
          : content}
      </div>

      <div className="flex gap-2">
        <input
          className="border p-2 flex-1 rounded"
          placeholder="e.g. Make it more professional"
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
        />

        <button
          onClick={handleEdit}
          className="bg-black text-white px-3 py-2 rounded"
        >
          {loading ? "Editing..." : "Edit"}
        </button>
      </div>
    </div>
  );
}
