/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useLayoutEffect, useRef, useState } from "react";
import InputBox from "./components/Ip";
import ReportView from "./components/ReportView";
import { motion } from "framer-motion";
import { mock } from "../mock";

export default function Home() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async (problem: string) => {
    setLoading(true);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ problem }),
      });

      if (!res.ok) {
        throw new Error("Request failed");
      }

      const result = await res.json(); // ✅ only once

      setData(result);
    } catch (err) {
      console.error(err);
      alert("Failed to generate plan. Please try again.");
    }

    setLoading(false);
  };

  const scrollRef = useRef(0);

  const updateData = (newData: any) => {
    scrollRef.current = window.scrollY;
    setData(newData);
  };

  useLayoutEffect(() => {
    window.scrollTo(0, scrollRef.current);
  }, [data]);
  return (
    <div className="min-h-screen py-24 px-4 sm:px-6 lg:px-8 bg-white selection:bg-black selection:text-white">
      <main className="max-w-3xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, filter: "blur(10px)", y: 10 }}
          animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="text-center md:text-left mb-12"
        >
          <div className="flex flex-col items-center md:items-start gap-2">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tighter text-black">
              AI Planner
            </h1>
            <p className="text-lg text-gray-500 font-medium tracking-tight">
              Describe your objective to generate a structured execution plan.
            </p>
          </div>
        </motion.div>

        <InputBox onGenerate={handleGenerate} loading={loading} />

        {data && <ReportView data={data} setData={updateData} />}
      </main>
    </div>
  );
}
