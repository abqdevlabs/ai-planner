/* eslint-disable @typescript-eslint/no-explicit-any */
// exportUtils.ts
// All exports are async and fully browser-guarded — safe for Next.js SSR

import { mermaidToImageBuffer } from "./mermtopng";

export interface ReportTable {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface ReportData {
  problemBreakdown: string | string[] | Record<string, unknown>[];
  stakeholders: string | string[] | Record<string, unknown>[];
  solutionApproach: string | string[] | Record<string, unknown>[];
  actionPlan: string | string[] | Record<string, unknown>[];
  tables?: ReportTable[];
  diagram?: string;
}

export function normaliseSectionToLines(
  value: string | string[] | Record<string, unknown>[] | unknown,
): string[] {
  if (!value) return [];
  if (typeof value === "string")
    return value
      .split(/\n+/)
      .map((l) => l.trim())
      .filter(Boolean);
  if (Array.isArray(value)) {
    return value.flatMap((item) => {
      if (typeof item === "string") return [item.trim()].filter(Boolean);
      if (typeof item === "object" && item !== null)
        return Object.entries(item as Record<string, unknown>).map(
          ([k, v]) => `${k}: ${String(v ?? "").trim()}`,
        );
      return [];
    });
  }
  return [String(value)];
}

// ─────────────────────────────────────────────────────────
// PDF Export
// ─────────────────────────────────────────────────────────
export async function exportPDF(data: ReportData): Promise<void> {
  if (typeof window === "undefined") return;

  const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);

  const MARGIN = { top: 55, right: 40, bottom: 50, left: 40 };
  const PAGE_W = 612;
  const PAGE_H = 792;
  const CONTENT_W = PAGE_W - MARGIN.left - MARGIN.right;

  const COLOR = {
    primary: [30, 64, 175] as [number, number, number],
    accent: [220, 38, 38] as [number, number, number],
    heading: [17, 24, 39] as [number, number, number],
    body: [55, 65, 81] as [number, number, number],
    muted: [107, 114, 128] as [number, number, number],
    white: [255, 255, 255] as [number, number, number],
    border: [209, 213, 219] as [number, number, number],
    rowAlt: [249, 250, 251] as [number, number, number],
    headerBg: [30, 64, 175] as [number, number, number],
  };

  const pdf = new jsPDF({
    unit: "pt",
    format: "letter",
    orientation: "portrait",
  });
  let pageNum = 0;

  // ── Page frame ─────────────────────────────────────────
  const drawPageFrame = () => {
    pdf.setFillColor(...COLOR.primary);
    pdf.rect(0, 0, PAGE_W, 36, "F");
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(...COLOR.white);
    pdf.text("AI PLANNING REPORT", MARGIN.left, 22);
    pdf.text(`Page ${pageNum + 1}`, PAGE_W - MARGIN.right, 22, {
      align: "right",
    });
    pdf.setDrawColor(...COLOR.border);
    pdf.setLineWidth(0.5);
    pdf.line(
      MARGIN.left,
      PAGE_H - MARGIN.bottom + 8,
      PAGE_W - MARGIN.right,
      PAGE_H - MARGIN.bottom + 8,
    );
    pdf.setFontSize(7.5);
    pdf.setTextColor(...COLOR.muted);
    pdf.text(
      "Confidential — AI Planning Report",
      MARGIN.left,
      PAGE_H - MARGIN.bottom + 20,
    );
    pdf.text(
      new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      PAGE_W - MARGIN.right,
      PAGE_H - MARGIN.bottom + 20,
      { align: "right" },
    );
  };

  const addPage = () => {
    pdf.addPage();
    pageNum++;
    drawPageFrame();
  };

  const ensureSpace = (needed: number, y: number): number => {
    if (y + needed > PAGE_H - MARGIN.bottom) {
      addPage();
      return MARGIN.top;
    }
    return y;
  };

  // ── Section heading ────────────────────────────────────
  const drawSectionHeading = (label: string, y: number): number => {
    y = ensureSpace(44, y);
    pdf.setFillColor(...COLOR.primary);
    pdf.rect(MARGIN.left, y, 4, 24, "F");
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(15);
    pdf.setTextColor(...COLOR.heading);
    pdf.text(label.toUpperCase(), MARGIN.left + 12, y + 16);
    pdf.setDrawColor(...COLOR.border);
    pdf.setLineWidth(0.75);
    pdf.line(MARGIN.left, y + 28, PAGE_W - MARGIN.right, y + 28);
    return y + 40;
  };

  // ── Bullet paragraphs ──────────────────────────────────
  const drawBulletLines = (lines: string[], y: number): number => {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10.5);
    pdf.setTextColor(...COLOR.body);
    for (const line of lines) {
      const wrapped = pdf.splitTextToSize(`• ${line}`, CONTENT_W - 14);
      y = ensureSpace(wrapped.length * 15 + 4, y);
      pdf.text(wrapped, MARGIN.left + 14, y);
      y += wrapped.length * 15 + 4;
    }
    return y + 6;
  };

  // ── Generic data table ─────────────────────────────────
  const drawTable = (table: ReportTable, y: number): number => {
    y = ensureSpace(80, y);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    pdf.setTextColor(...COLOR.heading);
    pdf.text(table.title, MARGIN.left, y);
    y += 14;
    autoTable(pdf, {
      startY: y,
      head: [table.headers],
      body: table.rows,
      theme: "grid",
      margin: { left: MARGIN.left, right: MARGIN.right },
      tableWidth: CONTENT_W,
      styles: {
        font: "helvetica",
        fontSize: 9,
        cellPadding: { top: 5, bottom: 5, left: 7, right: 7 },
        textColor: COLOR.body,
        lineColor: COLOR.border,
        lineWidth: 0.4,
        overflow: "linebreak",
      },
      headStyles: {
        fillColor: COLOR.headerBg,
        textColor: COLOR.white,
        fontStyle: "bold",
        fontSize: 9.5,
        halign: "left",
      },
      alternateRowStyles: { fillColor: COLOR.rowAlt },
      didDrawPage: () => drawPageFrame(),
    });
    return (pdf as any).lastAutoTable.finalY + 20;
  };

  // ── Stakeholders table ─────────────────────────────────
  const drawStakeholdersTable = (stakeholders: any[], y: number): number => {
    y = ensureSpace(80, y);
    autoTable(pdf, {
      startY: y,
      head: [["Name", "Role", "Pain Points", "Responsibilities", "Impact"]],
      body: stakeholders.map((s: any) => {
        const painPoints: string[] = Array.isArray(s["pain points"])
          ? s["pain points"]
          : Array.isArray(s.painPoints)
            ? s.painPoints
            : [String(s["pain points"] ?? "")];
        return [
          s.name ?? "",
          s.role ?? "",
          painPoints.map((p: string) => `• ${p.trim()}`).join("\n"),
          s.responsibilities ?? "",
          s.impact ?? "",
        ];
      }),
      theme: "grid",
      margin: { left: MARGIN.left, right: MARGIN.right },
      tableWidth: CONTENT_W,
      columnStyles: {
        0: { cellWidth: 80 }, // Name
        1: { cellWidth: 80 }, // Role
        2: { cellWidth: 110 }, // Pain Points
        3: { cellWidth: 110 }, // Responsibilities
        4: { cellWidth: "auto" }, // Impact
      },
      styles: {
        font: "helvetica",
        fontSize: 8.5,
        cellPadding: { top: 5, bottom: 5, left: 6, right: 6 },
        textColor: COLOR.body,
        lineColor: COLOR.border,
        lineWidth: 0.4,
        overflow: "linebreak",
        valign: "top",
      },
      headStyles: {
        fillColor: COLOR.headerBg,
        textColor: COLOR.white,
        fontStyle: "bold",
        fontSize: 9,
        halign: "left",
      },
      alternateRowStyles: { fillColor: COLOR.rowAlt },
      didDrawPage: () => drawPageFrame(),
    });
    return (pdf as any).lastAutoTable.finalY + 20;
  };

  // ── Action plan table ──────────────────────────────────
  const drawActionPlanTable = (actionPlan: any[], y: number): number => {
    y = ensureSpace(80, y);
    autoTable(pdf, {
      startY: y,
      head: [["#", "Title", "Owner", "Timeline", "Success Metrics", "Risks"]],
      body: actionPlan.map((step: any) => [
        String(step.step ?? ""),
        step.title ?? "",
        step.owner ?? "",
        step.timeline ?? "",
        step["success metrics"] ?? step.successMetrics ?? "",
        step.risks ?? "",
      ]),
      theme: "grid",
      margin: { left: MARGIN.left, right: MARGIN.right },
      tableWidth: CONTENT_W,
      columnStyles: {
        0: { cellWidth: 20 }, // #
        1: { cellWidth: 95 }, // Title
        2: { cellWidth: 75 }, // Owner
        3: { cellWidth: 65 }, // Timeline
        4: { cellWidth: 120 }, // Success Metrics
        5: { cellWidth: "auto" }, // Risks
      },
      styles: {
        font: "helvetica",
        fontSize: 8.5,
        cellPadding: { top: 5, bottom: 5, left: 6, right: 6 },
        textColor: COLOR.body,
        lineColor: COLOR.border,
        lineWidth: 0.4,
        overflow: "linebreak",
        valign: "top",
      },
      headStyles: {
        fillColor: COLOR.headerBg,
        textColor: COLOR.white,
        fontStyle: "bold",
        fontSize: 9,
        halign: "left",
      },
      alternateRowStyles: { fillColor: COLOR.rowAlt },
      // Include description as an expandable sub-row
      didParseCell: (hookData: any) => {
        if (hookData.section === "body" && hookData.column.index === 1) {
          const step = actionPlan[hookData.row.index];
          if (step?.description) {
            hookData.cell.text = [
              hookData.cell.text[0],
              `↳ ${step.description}`,
            ];
          }
        }
      },
      didDrawPage: () => drawPageFrame(),
    });
    return (pdf as any).lastAutoTable.finalY + 20;
  };

  // ── Diagram ────────────────────────────────────────────
  const drawDiagram = async (
    mermaidSyntax: string,
    y: number,
  ): Promise<number> => {
    y = drawSectionHeading("System Diagram", y);

    try {
      const { buffer, width, height } =
        await mermaidToImageBuffer(mermaidSyntax);

      const scale = Math.min(1, CONTENT_W / width);
      const finalW = Math.round(width * scale);
      const finalH = Math.round(height * scale);

      y = ensureSpace(finalH + 20, y);

      // ArrayBuffer → base64
      const uint8 = new Uint8Array(buffer);
      const binary = Array.from(uint8)
        .map((b) => String.fromCharCode(b))
        .join("");
      const dataUrl = `data:image/png;base64,${btoa(binary)}`;

      pdf.addImage(dataUrl, "PNG", MARGIN.left, y, finalW, finalH);
      y += finalH + 16;
    } catch (err) {
      console.warn("PDF diagram image failed, falling back to syntax:", err);

      pdf.setFillColor(248, 250, 252);
      pdf.setDrawColor(...COLOR.border);
      pdf.roundedRect(MARGIN.left, y, CONTENT_W, 20, 2, 2, "FD");
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(8.5);
      pdf.setTextColor(...COLOR.muted);
      pdf.text(
        "MERMAID SYNTAX — render at mermaid.live",
        MARGIN.left + 8,
        y + 13,
      );
      y += 26;

      pdf.setFont("courier", "normal");
      pdf.setFontSize(8.5);
      pdf.setTextColor(30, 41, 59);
      for (const line of mermaidSyntax.split("\n")) {
        const wrapped = pdf.splitTextToSize(line || " ", CONTENT_W - 16);
        y = ensureSpace(wrapped.length * 13 + 2, y);
        pdf.text(wrapped, MARGIN.left + 8, y);
        y += wrapped.length * 13 + 2;
      }
    }

    return y + 18;
  };

  // call site — already async:

  // ── COVER PAGE ─────────────────────────────────────────
  pdf.setFillColor(...COLOR.primary);
  pdf.rect(0, 0, PAGE_W, PAGE_H, "F");
  pdf.setFillColor(...COLOR.accent);
  pdf.rect(0, PAGE_H * 0.55, PAGE_W, 8, "F");
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(38);
  pdf.setTextColor(...COLOR.white);
  pdf.text("AI PLANNING", PAGE_W / 2, PAGE_H * 0.38, { align: "center" });
  pdf.text("REPORT", PAGE_W / 2, PAGE_H * 0.38 + 46, { align: "center" });
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(12);
  pdf.setTextColor(199, 210, 254);
  pdf.text("Interview Assignment Analysis", PAGE_W / 2, PAGE_H * 0.38 + 82, {
    align: "center",
  });
  pdf.setFontSize(8);
  pdf.setTextColor(165, 180, 252);
  pdf.text("CONFIDENTIAL", PAGE_W / 2, PAGE_H - 40, { align: "center" });
  pageNum++;

  // ── PAGE 1: Problem Breakdown ──────────────────────────
  addPage();
  let y = MARGIN.top;
  y = drawSectionHeading("Problem Breakdown", y);
  y = drawBulletLines(normaliseSectionToLines(data.problemBreakdown), y);

  // ── PAGE 2: Stakeholders ───────────────────────────────
  addPage();
  y = MARGIN.top;
  y = drawSectionHeading("Stakeholders", y);
  y += 8;
  if (Array.isArray(data.stakeholders) && data.stakeholders.length > 0) {
    y = drawStakeholdersTable(data.stakeholders, y);
  } else {
    y = drawBulletLines(normaliseSectionToLines(data.stakeholders), y);
  }

  // ── PAGE 3: Solution Approach ──────────────────────────
  addPage();
  y = MARGIN.top;
  y = drawSectionHeading("Solution Approach", y);
  y = drawBulletLines(normaliseSectionToLines(data.solutionApproach), y);

  // ── PAGE 4: Action Plan ────────────────────────────────
  addPage();
  y = MARGIN.top;
  y = drawSectionHeading("Action Plan", y);
  y += 8;
  if (Array.isArray(data.actionPlan) && data.actionPlan.length > 0) {
    y = drawActionPlanTable(data.actionPlan, y);
  } else {
    y = drawBulletLines(normaliseSectionToLines(data.actionPlan), y);
  }

  // ── PAGE 5: Data Tables ────────────────────────────────
  if (data.tables?.length) {
    addPage();
    y = MARGIN.top;
    y = drawSectionHeading("Data Tables", y);
    y += 6;
    for (const table of data.tables) y = drawTable(table, y);
  }

  // ── PAGE 6: Diagram ────────────────────────────────────
  if (data.diagram) {
    addPage();
    y = MARGIN.top;
    y = await drawDiagram(data.diagram, y);
  }

  pdf.save("AI_Plan_Report.pdf");
}

// ─────────────────────────────────────────────────────────
// DOCX Export
// ─────────────────────────────────────────────────────────
export async function exportDOCX(data: ReportData): Promise<void> {
  if (typeof window === "undefined") return; // SSR guard

  const [docxLib, { saveAs }] = await Promise.all([
    import("docx"),
    import("file-saver"),
  ]);

  const {
    Document,
    Packer,
    Paragraph,
    TextRun,
    Table,
    TableRow,
    TableCell,
    HeadingLevel,
    AlignmentType,
    BorderStyle,
    WidthType,
    ShadingType,
    LevelFormat,
    PageNumber,
    Header,
    Footer,
    PageBreak,
    VerticalAlign,
  } = docxLib;

  const C = {
    primary: "1E40AF",
    accent: "DC2626",
    heading: "111827",
    body: "374151",
    muted: "6B7280",
    white: "FFFFFF",
    rowAlt: "F9FAFB",
    headerBg: "1E40AF",
    border: "D1D5DB",
  };

  const CONTENT_DXA = 9360;

  const numberingConfig = [
    {
      reference: "bullets",
      levels: [
        {
          level: 0,
          format: LevelFormat.BULLET,
          text: "•",
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } },
        },
      ],
    },
    {
      reference: "action-nums",
      levels: [
        {
          level: 0,
          format: LevelFormat.DECIMAL,
          text: "%1.",
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } },
        },
      ],
    },
  ];

  const cellBorder = (color: string) => ({
    style: BorderStyle.SINGLE,
    size: 4,
    color,
  });
  const allBorders = (color: string) => ({
    top: cellBorder(color),
    bottom: cellBorder(color),
    left: cellBorder(color),
    right: cellBorder(color),
  });

  const h1 = (text: string) =>
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      spacing: { before: 400, after: 160 },
      border: {
        bottom: {
          style: BorderStyle.SINGLE,
          size: 8,
          color: C.primary,
          space: 4,
        },
      },
      children: [
        new TextRun({
          text,
          bold: true,
          color: C.primary,
          size: 32,
          font: "Calibri",
        }),
      ],
    });

  const bulletPara = (text: string) =>
    new Paragraph({
      numbering: { reference: "bullets", level: 0 },
      spacing: { after: 100 },
      children: [
        new TextRun({
          text: text.trim(),
          size: 20,
          color: C.body,
          font: "Calibri",
        }),
      ],
    });

  const numberedPara = (text: string) =>
    new Paragraph({
      numbering: { reference: "action-nums", level: 0 },
      spacing: { after: 100 },
      children: [
        new TextRun({
          text: text.trim(),
          size: 20,
          color: C.body,
          font: "Calibri",
        }),
      ],
    });

  const spacer = (pts = 120) =>
    new Paragraph({ spacing: { after: pts }, children: [new TextRun("")] });

  const pageBreak = () => new Paragraph({ children: [new PageBreak()] });

  const buildTable = (table: ReportTable) => {
    const colCount = table.headers.length;
    const colWidth = Math.floor(CONTENT_DXA / colCount);
    return new Table({
      width: { size: CONTENT_DXA, type: WidthType.DXA },
      columnWidths: Array(colCount).fill(colWidth),
      rows: [
        new TableRow({
          tableHeader: true,
          children: table.headers.map(
            (h) =>
              new TableCell({
                borders: allBorders(C.primary),
                width: { size: colWidth, type: WidthType.DXA },
                shading: { fill: C.headerBg, type: ShadingType.CLEAR },
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                verticalAlign: VerticalAlign.CENTER,
                children: [
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: h,
                        bold: true,
                        color: C.white,
                        size: 19,
                        font: "Calibri",
                      }),
                    ],
                  }),
                ],
              }),
          ),
        }),
        ...table.rows.map(
          (row, rowIdx) =>
            new TableRow({
              children: row.map(
                (cell) =>
                  new TableCell({
                    borders: allBorders(C.border),
                    width: { size: colWidth, type: WidthType.DXA },
                    shading: {
                      fill: rowIdx % 2 === 1 ? C.rowAlt : C.white,
                      type: ShadingType.CLEAR,
                    },
                    margins: { top: 70, bottom: 70, left: 120, right: 120 },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: String(cell ?? ""),
                            size: 18,
                            color: C.body,
                            font: "Calibri",
                          }),
                        ],
                      }),
                    ],
                  }),
              ),
            }),
        ),
      ],
    });
  };

  const buildDiagramSection = async (mermaidSyntax: string) => {
    const { ImageRun } = docxLib;

    try {
      const { buffer, width, height } =
        await mermaidToImageBuffer(mermaidSyntax);

      const maxW = 624;
      const scale = Math.min(1, maxW / width);
      const finalWidth = Math.round(width * scale);
      const finalHeight = Math.round(height * scale);

      return [
        h1("System Diagram"),
        new Paragraph({
          spacing: { before: 160, after: 200 },
          alignment: AlignmentType.CENTER,
          children: [
            new ImageRun({
              data: buffer,
              transformation: { width: finalWidth, height: finalHeight },
              type: "png",
            }),
          ],
        }),
      ];
    } catch (err) {
      console.error("Diagram export failed:", err);
      // return syntaxFallback(mermaidSyntax);
    }
  };

  const problemLines = normaliseSectionToLines(data.problemBreakdown);
  const stakeholderLines = normaliseSectionToLines(data.stakeholders);
  const solutionLines = normaliseSectionToLines(data.solutionApproach);
  const actionLines = normaliseSectionToLines(data.actionPlan);

  // utils/exportUtils.ts — add these two builders alongside buildTable()

  const buildActionPlanTable = (actionPlan: any[]) => {
    const headers = [
      "#",
      "Title",
      "Description",
      "Owner",
      "Timeline",
      "Dependencies",
      "Success Metrics",
      "Risks",
    ];
    const colWidths = [400, 900, 2200, 800, 700, 900, 1200, 1260]; // must sum to 9360

    const headerRow = new TableRow({
      tableHeader: true,
      children: headers.map(
        (h, i) =>
          new TableCell({
            borders: allBorders(C.primary),
            width: { size: colWidths[i], type: WidthType.DXA },
            shading: { fill: C.headerBg, type: ShadingType.CLEAR },
            margins: { top: 80, bottom: 80, left: 100, right: 100 },
            verticalAlign: VerticalAlign.CENTER,
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: h,
                    bold: true,
                    color: C.white,
                    size: 16,
                    font: "Calibri",
                  }),
                ],
              }),
            ],
          }),
      ),
    });

    const dataRows = actionPlan.map((step: any, rowIdx: number) => {
      const cells = [
        String(step.step ?? rowIdx + 1),
        step.title ?? "",
        step.description ?? "",
        step.owner ?? "",
        step.timeline ?? "",
        step.dependencies ?? "",
        step["success metrics"] ?? step.successMetrics ?? "",
        step.risks ?? "",
      ];

      return new TableRow({
        children: cells.map(
          (cell, i) =>
            new TableCell({
              borders: allBorders(C.border),
              width: { size: colWidths[i], type: WidthType.DXA },
              shading: {
                fill: rowIdx % 2 === 1 ? C.rowAlt : C.white,
                type: ShadingType.CLEAR,
              },
              margins: { top: 70, bottom: 70, left: 100, right: 100 },
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: String(cell ?? ""),
                      size: 17,
                      color: C.body,
                      font: "Calibri",
                    }),
                  ],
                }),
              ],
            }),
        ),
      });
    });

    return new Table({
      width: { size: CONTENT_DXA, type: WidthType.DXA },
      columnWidths: colWidths,
      rows: [headerRow, ...dataRows],
    });
  };

  const buildStakeholdersTable = (stakeholders: any[]) => {
    const headers = [
      "Name",
      "Role",
      "Pain Points",
      "Responsibilities",
      "Impact",
    ];
    const colWidths = [1300, 1300, 2200, 2200, 2360]; // must sum to 9360

    const headerRow = new TableRow({
      tableHeader: true,
      children: headers.map(
        (h, i) =>
          new TableCell({
            borders: allBorders(C.primary),
            width: { size: colWidths[i], type: WidthType.DXA },
            shading: { fill: C.headerBg, type: ShadingType.CLEAR },
            margins: { top: 80, bottom: 80, left: 100, right: 100 },
            verticalAlign: VerticalAlign.CENTER,
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: h,
                    bold: true,
                    color: C.white,
                    size: 16,
                    font: "Calibri",
                  }),
                ],
              }),
            ],
          }),
      ),
    });

    const dataRows = stakeholders.map((item: any, rowIdx: number) => {
      // pain points is an array — join as bullet lines
      const painPoints = Array.isArray(item["pain points"])
        ? item["pain points"]
        : Array.isArray(item.painPoints)
          ? item.painPoints
          : [String(item["pain points"] ?? "")];

      const cells = [
        item.name ?? "",
        item.role ?? "",
        null, // pain points handled separately below (multi-paragraph)
        item.responsibilities ?? "",
        item.impact ?? "",
      ];

      return new TableRow({
        children: cells.map((cell, i) => {
          // Pain points column — render each as its own paragraph
          if (i === 2) {
            return new TableCell({
              borders: allBorders(C.border),
              width: { size: colWidths[i], type: WidthType.DXA },
              shading: {
                fill: rowIdx % 2 === 1 ? C.rowAlt : C.white,
                type: ShadingType.CLEAR,
              },
              margins: { top: 70, bottom: 70, left: 100, right: 100 },
              children: painPoints.map(
                (p: string) =>
                  new Paragraph({
                    numbering: { reference: "bullets", level: 0 },
                    spacing: { after: 40 },
                    children: [
                      new TextRun({
                        text: p.trim(),
                        size: 17,
                        color: C.body,
                        font: "Calibri",
                      }),
                    ],
                  }),
              ),
            });
          }

          return new TableCell({
            borders: allBorders(C.border),
            width: { size: colWidths[i], type: WidthType.DXA },
            shading: {
              fill: rowIdx % 2 === 1 ? C.rowAlt : C.white,
              type: ShadingType.CLEAR,
            },
            margins: { top: 70, bottom: 70, left: 100, right: 100 },
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: String(cell ?? ""),
                    size: 17,
                    color: C.body,
                    font: "Calibri",
                  }),
                ],
              }),
            ],
          });
        }),
      });
    });

    return new Table({
      width: { size: CONTENT_DXA, type: WidthType.DXA },
      columnWidths: colWidths,
      rows: [headerRow, ...dataRows],
    });
  };
  // Replace the old bodyChildren assembly with this:

  const bodyChildren: any[] = [
    // ── Problem Breakdown (paragraphs, no table needed) ──
    h1("Problem Breakdown"),
    ...normaliseSectionToLines(data.problemBreakdown).map(bulletPara),
    spacer(),

    // ── Stakeholders — structured table ──────────────────
    h1("Stakeholders"),
    spacer(80),
    Array.isArray(data.stakeholders) && data.stakeholders.length > 0
      ? buildStakeholdersTable(data.stakeholders as any[])
      : new Paragraph({
          children: [
            new TextRun({
              text: "No stakeholder data available.",
              color: C.muted,
            }),
          ],
        }),
    spacer(240),

    // ── Solution Approach (paragraphs) ───────────────────
    pageBreak(),
    h1("Solution Approach"),
    ...normaliseSectionToLines(data.solutionApproach).map(bulletPara),
    spacer(),

    // ── Action Plan — structured table ───────────────────
    pageBreak(),
    h1("Action Plan"),
    spacer(80),
    Array.isArray(data.actionPlan) && data.actionPlan.length > 0
      ? buildActionPlanTable(data.actionPlan as any[])
      : new Paragraph({
          children: [
            new TextRun({
              text: "No action plan data available.",
              color: C.muted,
            }),
          ],
        }),
    spacer(240),
  ];

  if (data.tables?.length) {
    bodyChildren.push(pageBreak(), h1("Data Tables"));
    for (const table of data.tables) {
      bodyChildren.push(
        new Paragraph({
          spacing: { before: 200, after: 100 },
          children: [
            new TextRun({
              text: table.title,
              bold: true,
              size: 22,
              font: "Calibri",
            }),
          ],
        }),
        buildTable(table),
        spacer(240),
      );
    }
  }

  if (data.diagram) {
    const diagramNodes = (await buildDiagramSection(data.diagram)) ?? [];
    bodyChildren.push(pageBreak(), ...diagramNodes);
  }

  const doc = new Document({
    numbering: { config: numberingConfig },
    styles: {
      default: {
        document: { run: { font: "Calibri", size: 20, color: C.body } },
      },
      paragraphStyles: [
        {
          id: "Heading1",
          name: "Heading 1",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          run: { size: 32, bold: true, font: "Calibri", color: C.primary },
          paragraph: { spacing: { before: 400, after: 160 }, outlineLevel: 0 },
        },
      ],
    },
    sections: [
      // Cover
      {
        properties: {
          page: {
            size: { width: 12240, height: 15840 },
            margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
          },
        },
        children: [
          spacer(2400),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 80 },
            children: [
              new TextRun({
                text: "AI PLANNING REPORT",
                bold: true,
                size: 72,
                color: C.primary,
                font: "Calibri",
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 240 },
            children: [
              new TextRun({
                text: "Interview Assignment Analysis",
                size: 28,
                color: C.muted,
                font: "Calibri",
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            border: {
              top: {
                style: BorderStyle.SINGLE,
                size: 8,
                color: C.accent,
                space: 8,
              },
            },
            spacing: { before: 160, after: 160 },
            children: [
              new TextRun({
                text: `Generated on ${new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}`,
                size: 20,
                color: C.muted,
                font: "Calibri",
              }),
            ],
          }),
          pageBreak(),
        ],
      },
      // Body
      {
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                border: {
                  bottom: {
                    style: BorderStyle.SINGLE,
                    size: 6,
                    color: C.primary,
                    space: 4,
                  },
                },
                spacing: { after: 80 },
                children: [
                  new TextRun({
                    text: "AI PLANNING REPORT",
                    bold: true,
                    color: C.primary,
                    size: 17,
                    font: "Calibri",
                  }),
                  new TextRun({
                    text: "  |  CONFIDENTIAL",
                    color: C.muted,
                    size: 17,
                    font: "Calibri",
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                border: {
                  top: {
                    style: BorderStyle.SINGLE,
                    size: 4,
                    color: C.border,
                    space: 4,
                  },
                },
                spacing: { before: 80 },
                children: [
                  new TextRun({
                    text: "Page ",
                    size: 16,
                    color: C.muted,
                    font: "Calibri",
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    size: 16,
                    color: C.muted,
                    font: "Calibri",
                  }),
                  new TextRun({
                    text: " of ",
                    size: 16,
                    color: C.muted,
                    font: "Calibri",
                  }),
                  new TextRun({
                    children: [PageNumber.TOTAL_PAGES],
                    size: 16,
                    color: C.muted,
                    font: "Calibri",
                  }),
                ],
              }),
            ],
          }),
        },
        properties: {
          page: {
            size: { width: 12240, height: 15840 },
            margin: { top: 1080, right: 1080, bottom: 1080, left: 1080 },
          },
        },
        children: bodyChildren,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, "AI_Plan_Report.docx");
}
