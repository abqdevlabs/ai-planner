/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import EditableSection from "./EditableSection";

export default function ReportView({ data, setData }: any) {
  const updateSection = (key: string, value: any) => {
    setData((prev: any) => ({ ...prev, [key]: value }));
  };

  const exportPDF = async () => {
    const res = await fetch("/api/export-pdf", {
      method: "POST",
      body: JSON.stringify(data),
    });

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    window.open(url);
  };

  const exportDOCX = async () => {
    const res = await fetch("/api/export-docx", {
      method: "POST",
      body: JSON.stringify(data),
    });

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    window.open(url);
  };

  return (
    <div className="space-y-6 mt-8">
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

      <div className="flex gap-4">
        <button
          onClick={exportPDF}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Export PDF
        </button>

        <button
          onClick={exportDOCX}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          Export DOCX
        </button>
      </div>
    </div>
  );
}
