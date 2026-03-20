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

  // const exportPDF = () => {
  //   const pdf = new jsPDF({ unit: "pt", format: "letter" });
  //   const sections = [
  //     { title: "Problem Breakdown", content: formatSectionTexts(data.problemBreakdown) },
  //     { title: "Stakeholders", content: formatSectionTexts(data.stakeholders) },
  //     { title: "Solution Approach", content: formatSectionTexts(data.solutionApproach) },
  //     { title: "Action Plan", content: formatSectionTexts(data.actionPlan) },
  //   ];

  //   let yPos = 40;
  //   pdf.setFontSize(22);
  //   pdf.setFont("helvetica", "bold");
  //   pdf.text("AI Planning Report", 40, yPos);
  //   yPos += 30;

  //   sections.forEach((sec) => {
  //     pdf.setFontSize(16);
  //     pdf.setFont("helvetica", "bold");
  //     yPos += 15;
  //     if (yPos > 700) { pdf.addPage(); yPos = 50; }
  //     pdf.text(sec.title, 40, yPos);
  //     yPos += 20;

  //     pdf.setFontSize(11);
  //     pdf.setFont("helvetica", "normal");

  //     sec.content.forEach((text) => {
  //       const splitText = pdf.splitTextToSize(`• ${text.trim()}`, 530);
  //       splitText.forEach((line: string) => {
  //         if (yPos > 720) { pdf.addPage(); yPos = 50; }
  //         pdf.text(line, 40, yPos);
  //         yPos += 16;
  //       });
  //     });
  //     yPos += 10;
  //   });

  //   if (data.tables) {
  //     data.tables.forEach((table: any) => {
  //       pdf.setFontSize(16);
  //       pdf.setFont("helvetica", "bold");
  //       if (yPos > 700) { pdf.addPage(); yPos = 50; }
  //       yPos += 10;
  //       pdf.text(table.title, 40, yPos);
  //       yPos += 10;

  //       autoTable(pdf, {
  //         startY: yPos,
  //         head: [table.headers],
  //         body: table.rows,
  //         theme: 'grid',
  //         headStyles: { fillColor: [240, 240, 240], textColor: 0 },
  //         margin: { left: 40, right: 40 },
  //       });
  //       yPos = (pdf as any).lastAutoTable.finalY + 20;
  //     });
  //   }

  //   if (data.diagram) {
  //     pdf.setFontSize(16);
  //     pdf.setFont("helvetica", "bold");
  //     if (yPos > 700) { pdf.addPage(); yPos = 50; }
  //     pdf.text("System Diagram (Mermaid Syntax)", 40, yPos);
  //     yPos += 20;

  //     pdf.setFontSize(10);
  //     pdf.setFont("courier", "normal");
  //     const diagramLines = data.diagram.split("\n");
  //     diagramLines.forEach((line: string) => {
  //       if (yPos > 720) { pdf.addPage(); yPos = 50; }
  //       pdf.text(line, 40, yPos);
  //       yPos += 14;
  //     });
  //   }

  //   pdf.save("AI_Plan_Report.pdf");
  // };

  const exportDOCX = async () => {
    const sections = [
      {
        title: "Problem Breakdown",
        content: formatSectionTexts(data.problemBreakdown),
      },
      { title: "Stakeholders", content: formatSectionTexts(data.stakeholders) },
      {
        title: "Solution Approach",
        content: formatSectionTexts(data.solutionApproach),
      },
      { title: "Action Plan", content: formatSectionTexts(data.actionPlan) },
    ];

    const children: any[] = [
      new Paragraph({
        text: "AI Planning Report",
        heading: HeadingLevel.HEADING_1,
        spacing: { after: 400 },
      }),
    ];

    sections.forEach((sec) => {
      children.push(
        new Paragraph({
          text: sec.title,
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 400, after: 200 },
        }),
      );

      sec.content.forEach((text) => {
        children.push(
          new Paragraph({
            children: [new TextRun(`• ${text.trim()}`)],
            spacing: { after: 120 },
          }),
        );
      });
    });

    if (data.tables) {
      data.tables.forEach((table: any) => {
        children.push(
          new Paragraph({
            text: table.title,
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 400, after: 200 },
          }),
        );

        const docxTable = new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: table.headers.map(
                (h: string) =>
                  new TableCell({
                    children: [
                      new Paragraph({
                        children: [new TextRun({ text: h, bold: true })],
                      }),
                    ],
                    shading: { fill: "f0f0f0" },
                  }),
              ),
            }),
            ...table.rows.map(
              (row: string[]) =>
                new TableRow({
                  children: row.map(
                    (cell: string) =>
                      new TableCell({ children: [new Paragraph(cell)] }),
                  ),
                }),
            ),
          ],
        });
        children.push(docxTable);
      });
    }

    if (data.diagram) {
      children.push(
        new Paragraph({
          text: "System Diagram (Mermaid Syntax)",
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 400, after: 200 },
        }),
        new Paragraph({
          children: data.diagram
            .split("\n")
            .map(
              (line: string) =>
                new TextRun({ text: line, break: 1, font: "Courier New" }),
            ),
        }),
      );
    }

    const doc = new Document({
      sections: [{ children }],
    });

    const blob = await Packer.toBlob(doc);
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "AI_Plan_Report.docx";
    link.click();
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

          {/* <button
            onClick={exportPDF}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 border border-gray-200 hover:bg-gray-50 text-gray-700 px-3 py-1.5 rounded-lg font-medium transition-colors text-sm"
          >
            <FileText className="w-4 h-4" />
            PDF
          </button> */}

          <button
            onClick={exportDOCX}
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
