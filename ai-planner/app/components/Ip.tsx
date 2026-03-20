/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { ArrowUp, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function InputBox({ onGenerate, loading }: any) {
  const [input, setInput] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    onGenerate(input);
  };

  return (
    <motion.div
      initial={{ opacity: 0, filter: "blur(10px)", y: 15 }}
      animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
      transition={{ delay: 0.1, duration: 0.5 }}
      className="mb-12 w-full"
    >
      <div 
        className={`relative transition-all duration-300 rounded-xl overflow-hidden border ${
          isFocused ? "border-black shadow-md" : "border-gray-200 shadow-sm hover:border-gray-300"
        }`}
      >
        <div className="bg-white p-4">
          <form onSubmit={handleSubmit} className="relative flex flex-col items-end gap-3">
            <textarea
              className="w-full bg-transparent text-black placeholder:text-gray-400 text-lg p-2 focus:ring-0 focus:outline-none transition-all resize-none min-h-[100px]"
              placeholder="What do you want to build or plan?"
              value={input}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
            />
            <div className="flex justify-end pr-2">
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="bg-black text-white px-4 py-2 rounded-lg font-semibold flex items-center gap-2 transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-30 disabled:hover:scale-100 disabled:cursor-not-allowed text-sm"
              >
                <AnimatePresence mode="wait">
                  {loading ? (
                    <motion.div
                      key="loading"
                      initial={{ opacity: 0, rotate: -90 }}
                      animate={{ opacity: 1, rotate: 0 }}
                      exit={{ opacity: 0, rotate: 90 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Loader2 className="w-4 h-4 animate-spin" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="arrow"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-center gap-2"
                    >
                      <span>Generate</span>
                      <ArrowUp className="w-4 h-4" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </button>
            </div>
          </form>
        </div>
      </div>
    </motion.div>
  );
}
