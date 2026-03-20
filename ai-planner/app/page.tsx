"use client";

import { useState } from "react";
import InputBox from "./components/Ip";
import ReportView from "./components/ReportView";
// import InputBox from "@/components/InputBox";
// import ReportView from "@/components/ReportView";

export default function Home() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async (problem: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        body: JSON.stringify({ problem }),
      });

      const result = await res.json();
      setData(result);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  return (
    <main className="p-6 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">AI Planning Agent</h1>

      <InputBox onGenerate={handleGenerate} loading={loading} />

      {data && <ReportView data={data} setData={setData} />}
    </main>
  );
}
