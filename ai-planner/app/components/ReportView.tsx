/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import DiagramView from "./DiagramView";
import EditableSection from "./EditableSection";
import TableView from "./TableView";
import { Download, Undo2, FileText } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  Document,
  Packer,
  Paragraph,
  HeadingLevel,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
} from "docx";
import { exportDOCX, exportPDF } from "../utils/exportUtils";

export default function ReportView({ data, setData }: any) {
  const [history, setHistory] = useState<any[]>([]);

  const pushHistory = () => {
    setHistory((prev) =>
      [...prev, JSON.parse(JSON.stringify(data))].slice(-10),
    );
  };

  const updateSection = (key: string, value: any) => {
    pushHistory();
    setData((prev: any) => ({ ...prev, [key]: value }));
  };

  const handleUndo = () => {
    if (history.length > 0) {
      const previousState = history[history.length - 1];
      setHistory((prev) => prev.slice(0, -1));
      setData(previousState);
    }
  };

  const formatSectionTexts = (content: any): string[] => {
    if (Array.isArray(content)) {
      return content.map((item) => String(item));
    }
    return String(content).split("\n").filter(Boolean);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="mt-4 space-y-6 pb-20"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white border border-gray-200 p-4 rounded-xl shadow-sm gap-4 transition-all">
        <h2 className="text-sm font-semibold tracking-wider text-gray-500 uppercase">
          Generated Plan
        </h2>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <button
            onClick={handleUndo}
            disabled={history.length === 0}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 py-1.5 border border-gray-200 hover:bg-gray-50 text-gray-700 disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed rounded-lg font-medium transition-colors text-sm"
          >
            <Undo2 className="w-4 h-4" />
            Undo
          </button>

          <button
            onClick={() => exportPDF(data)}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 border border-gray-200 hover:bg-gray-50 text-gray-700 px-3 py-1.5 rounded-lg font-medium transition-colors text-sm"
          >
            <FileText className="w-4 h-4" />
            PDF
          </button>

          <button
            onClick={() => exportDOCX(data)}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 border border-gray-200 hover:bg-gray-50 text-gray-700 px-3 py-1.5 rounded-lg font-medium transition-colors text-sm"
          >
            <Download className="w-4 h-4" />
            DOCX
          </button>
        </div>
      </div>

      <AnimatePresence>
        <div className="flex flex-col gap-6">
          <EditableSection
            title="Problem Breakdown"
            content={data.problemBreakdown}
            onUpdate={(val: any) => updateSection("problemBreakdown", val)}
          />

          <EditableSection
            title="Stakeholders"
            content={data.stakeholders}
            onUpdate={(val: any) => updateSection("stakeholders", val)}
          />

          <EditableSection
            title="Solution Approach"
            content={data.solutionApproach}
            onUpdate={(val: any) => updateSection("solutionApproach", val)}
          />

          <EditableSection
            title="Action Plan"
            content={data.actionPlan}
            onUpdate={(val: any) => updateSection("actionPlan", val)}
          />

          {data.tables?.map((table: any, i: number) => (
            <TableView key={i} table={table} />
          ))}

          {data.diagram && <DiagramView chart={data.diagram} />}
        </div>
      </AnimatePresence>
    </motion.div>
  );
}
