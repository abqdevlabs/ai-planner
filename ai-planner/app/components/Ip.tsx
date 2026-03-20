"use client";

import { useState } from "react";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function InputBox({ onGenerate, loading }: any) {
  const [input, setInput] = useState("");

  return (
    <div className="mb-6">
      <textarea
        className="w-full border p-3 rounded-md"
        rows={4}
        placeholder="Enter your problem..."
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />

      <button
        onClick={() => onGenerate(input)}
        className="mt-3 bg-black text-white px-4 py-2 rounded"
      >
        {loading ? "Generating..." : "Generate Plan"}
      </button>
    </div>
  );
}
