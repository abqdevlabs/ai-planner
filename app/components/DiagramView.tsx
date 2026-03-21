/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useRef } from "react";
import mermaid from "mermaid";

export default function DiagramView({ chart }: any) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chart && ref.current) {
      mermaid.initialize({
        startOnLoad: true,
        theme: "default", // try "forest" or "dark"
      });

      ref.current.innerHTML = `<div class="mermaid">${chart}</div>`;
      mermaid.run();
    }
  }, [chart]);

  return (
    <div className="bg-white p-6 rounded-xl shadow-md border mt-6 text-black">
      <h3 className="text-lg font-semibold mb-4">
        📊 System Architecture Diagram
      </h3>

      <div className="overflow-x-auto">
        {/* scroll if large */}
        <div ref={ref}></div>
      </div>
    </div>
  );
}
