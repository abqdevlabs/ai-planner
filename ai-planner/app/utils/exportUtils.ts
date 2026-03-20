/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * exportUtils.ts
 * Production-grade PDF and DOCX export for AI Planning Report
 *
 * Dependencies (add to package.json):
 *   "jspdf": "^2.5.1",
 *   "jspdf-autotable": "^3.8.2",
 *   "docx": "^8.5.0",
 *   "file-saver": "^2.0.5"   (for DOCX blob download)
 *   "@types/file-saver": "^2.0.7"
 */

// ─────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────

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

// ─────────────────────────────────────────────────────────
// Shared Helpers
// ─────────────────────────────────────────────────────────

/**
 * Normalise any section (string | string[] | object[]) to a flat string[].
 */
export function normaliseSectionToLines(
  value: string | string[] | Record<string, unknown>[] | unknown,
): string[] {
  if (!value) return [];

  if (typeof value === "string") {
    return value
      .split(/\n+/)
      .map((l) => l.trim())
      .filter(Boolean);
  }

  if (Array.isArray(value)) {
    return value.flatMap((item) => {
      if (typeof item === "string") return [item.trim()].filter(Boolean);
      if (typeof item === "object" && item !== null) {
        // Flatten every value of an object row into labelled lines
        return Object.entries(item as Record<string, unknown>).map(
          ([k, v]) => `${k}: ${String(v ?? "").trim()}`,
        );
      }
      return [];
    });
  }

  return [String(value)];
}

// ─────────────────────────────────────────────────────────
// PDF Export  (jsPDF + jspdf-autotable)
// ─────────────────────────────────────────────────────────

export async function exportPDF(data: ReportData): Promise<void> {
  // Dynamic import so bundle-splitting keeps the initial chunk light
  const { default: jsPDF } = await import("jspdf");
  const { default: autoTable } = await import("jspdf-autotable");

  // ── Constants ──────────────────────────────────────────
  const MARGIN = { top: 55, right: 40, bottom: 50, left: 40 };
  const PAGE_W = 612; // US Letter pt
  const PAGE_H = 792;
  const CONTENT_W = PAGE_W - MARGIN.left - MARGIN.right;

  // Palette
  const COLOR = {
    primary: [30, 64, 175] as [number, number, number], // indigo-700
    accent: [220, 38, 38] as [number, number, number], // red-600
    heading: [17, 24, 39] as [number, number, number], // gray-900
    body: [55, 65, 81] as [number, number, number], // gray-700
    muted: [107, 114, 128] as [number, number, number], // gray-500
    white: [255, 255, 255] as [number, number, number],
    border: [209, 213, 219] as [number, number, number], // gray-300
    rowAlt: [249, 250, 251] as [number, number, number], // gray-50
    headerBg: [30, 64, 175] as [number, number, number],
  };

  const pdf = new jsPDF({
    unit: "pt",
    format: "letter",
    orientation: "portrait",
  });
  let pageNum = 0;

  // ── Utilities ──────────────────────────────────────────
  const addPage = () => {
    pdf.addPage();
    pageNum++;
    drawPageFrame();
  };

  const currentY = () => (pdf as any).lastAutoTable?.finalY ?? MARGIN.top;

  const ensureSpace = (needed: number, y: number): number => {
    if (y + needed > PAGE_H - MARGIN.bottom) {
      addPage();
      return MARGIN.top;
    }
    return y;
  };

  // ── Page frame: header bar + footer ───────────────────
  const drawPageFrame = () => {
    // Top accent bar
    pdf.setFillColor(...COLOR.primary);
    pdf.rect(0, 0, PAGE_W, 36, "F");

    // Running header text
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(...COLOR.white);
    pdf.text("AI PLANNING REPORT", MARGIN.left, 22);
    pdf.text(`Page ${pageNum + 1}`, PAGE_W - MARGIN.right, 22, {
      align: "right",
    });

    // Footer rule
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

  // ── Cover page ────────────────────────────────────────
  const drawCover = () => {
    // Full-bleed background
    pdf.setFillColor(...COLOR.primary);
    pdf.rect(0, 0, PAGE_W, PAGE_H, "F");

    // Decorative accent stripe
    pdf.setFillColor(...COLOR.accent);
    pdf.rect(0, PAGE_H * 0.55, PAGE_W, 8, "F");

    // Report title
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(38);
    pdf.setTextColor(...COLOR.white);
    pdf.text("AI PLANNING", PAGE_W / 2, PAGE_H * 0.38, { align: "center" });
    pdf.text("REPORT", PAGE_W / 2, PAGE_H * 0.38 + 46, { align: "center" });

    // Sub-label
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(12);
    pdf.setTextColor(199, 210, 254); // indigo-200
    pdf.text("Interview Assignment Analysis", PAGE_W / 2, PAGE_H * 0.38 + 82, {
      align: "center",
    });

    // Date box
    const dateStr = new Date().toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    pdf.setFillColor(255, 255, 255, 0.12);
    pdf.setDrawColor(255, 255, 255, 0.3);
    pdf.roundedRect(MARGIN.left, PAGE_H * 0.62, CONTENT_W, 44, 4, 4, "FD");
    pdf.setFontSize(10);
    pdf.setTextColor(...COLOR.white);
    pdf.text("Generated on", MARGIN.left + 16, PAGE_H * 0.62 + 16);
    pdf.setFont("helvetica", "bold");
    pdf.text(dateStr, MARGIN.left + 16, PAGE_H * 0.62 + 32);

    // Footer watermark
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(165, 180, 252); // indigo-300
    pdf.text("CONFIDENTIAL", PAGE_W / 2, PAGE_H - 40, { align: "center" });
    pageNum++;
  };

  // ── Section heading ───────────────────────────────────
  const drawSectionHeading = (label: string, y: number): number => {
    y = ensureSpace(44, y);

    pdf.setFillColor(...COLOR.primary);
    pdf.rect(MARGIN.left, y, 4, 24, "F");

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(15);
    pdf.setTextColor(...COLOR.heading);
    pdf.text(label.toUpperCase(), MARGIN.left + 12, y + 16);

    // Underline
    pdf.setDrawColor(...COLOR.border);
    pdf.setLineWidth(0.75);
    pdf.line(MARGIN.left, y + 28, PAGE_W - MARGIN.right, y + 28);

    return y + 40;
  };

  // ── Bullet paragraph ──────────────────────────────────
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

  // ── Table renderer ────────────────────────────────────
  const drawTable = (table: ReportTable, y: number): number => {
    y = ensureSpace(80, y);

    // Table title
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

  // ── Diagram block ─────────────────────────────────────
  const drawDiagram = (mermaid: string, y: number): number => {
    y = drawSectionHeading("System Diagram (Mermaid)", y);

    pdf.setFillColor(248, 250, 252); // slate-50
    pdf.setDrawColor(...COLOR.border);
    pdf.setLineWidth(0.5);
    pdf.roundedRect(MARGIN.left, y, CONTENT_W, 20, 2, 2, "FD");

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(8.5);
    pdf.setTextColor(...COLOR.muted);
    pdf.text("MERMAID FLOWCHART SYNTAX", MARGIN.left + 8, y + 13);
    y += 26;

    const lines = mermaid.split("\n");
    pdf.setFont("courier", "normal");
    pdf.setFontSize(8.5);
    pdf.setTextColor(30, 41, 59); // slate-800

    for (const line of lines) {
      const wrapped = pdf.splitTextToSize(line || " ", CONTENT_W - 16);
      y = ensureSpace(wrapped.length * 13 + 2, y);
      pdf.text(wrapped, MARGIN.left + 8, y);
      y += wrapped.length * 13 + 2;
    }

    // Bottom border
    pdf.setDrawColor(...COLOR.border);
    pdf.line(MARGIN.left, y + 6, PAGE_W - MARGIN.right, y + 6);
    return y + 18;
  };

  // ── BUILD THE PDF ─────────────────────────────────────
  drawCover();

  addPage();
  let y = MARGIN.top;

  // Problem Breakdown
  y = drawSectionHeading("Problem Breakdown", y);
  y = drawBulletLines(normaliseSectionToLines(data.problemBreakdown), y);
  y += 12;

  // Stakeholders
  y = drawSectionHeading("Stakeholders", y);
  y = drawBulletLines(normaliseSectionToLines(data.stakeholders), y);
  y += 12;

  // Solution Approach
  y = drawSectionHeading("Solution Approach", y);
  y = drawBulletLines(normaliseSectionToLines(data.solutionApproach), y);
  y += 12;

  // Action Plan
  y = drawSectionHeading("Action Plan", y);
  y = drawBulletLines(normaliseSectionToLines(data.actionPlan), y);

  // Tables
  if (data.tables?.length) {
    addPage();
    y = MARGIN.top;
    y = drawSectionHeading("Data Tables", y);
    y += 6;
    for (const table of data.tables) {
      y = drawTable(table, y);
    }
  }

  // Diagram
  if (data.diagram) {
    addPage();
    y = MARGIN.top;
    y = drawDiagram(data.diagram, y);
  }

  pdf.save("AI_Plan_Report.pdf");
}

// ─────────────────────────────────────────────────────────
// DOCX Export  (docx v8)
// ─────────────────────────────────────────────────────────

export async function exportDOCX(data: ReportData): Promise<void> {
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
  } = await import("docx");
  const { saveAs } = await import("file-saver");

  // ── Palette (hex, no #) ────────────────────────────────
  const C = {
    primary: "1E40AF", // indigo-700
    accent: "DC2626", // red-600
    heading: "111827", // gray-900
    body: "374151", // gray-700
    muted: "6B7280", // gray-500
    white: "FFFFFF",
    rowAlt: "F9FAFB", // gray-50
    headerBg: "1E40AF",
    border: "D1D5DB", // gray-300
  };

  // ── DXA helpers ────────────────────────────────────────
  // US Letter with 1" margins: 12240 - 1440 - 1440 = 9360 DXA content width
  const CONTENT_DXA = 9360;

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

  // ── Numbering config ────────────────────────────────────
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

  // ── Reusable paragraph factories ───────────────────────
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

  const h2 = (text: string) =>
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 280, after: 120 },
      children: [
        new TextRun({
          text,
          bold: true,
          color: C.heading,
          size: 26,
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

  // ── Table builder ──────────────────────────────────────
  const buildTable = (table: ReportTable) => {
    const colCount = table.headers.length;
    const colWidth = Math.floor(CONTENT_DXA / colCount);
    const colWidths = Array(colCount).fill(colWidth);

    const headerRow = new TableRow({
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
                alignment: AlignmentType.LEFT,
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
    });

    const dataRows = table.rows.map(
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
    );

    return new Table({
      width: { size: CONTENT_DXA, type: WidthType.DXA },
      columnWidths: colWidths,
      rows: [headerRow, ...dataRows],
    });
  };

  // ── Diagram block ──────────────────────────────────────
  const buildDiagramSection = (mermaid: string) => {
    const lines = mermaid.split("\n");
    return [
      h1("System Diagram (Mermaid)"),
      new Paragraph({
        spacing: { after: 80 },
        children: [
          new TextRun({
            text: "The flowchart below is represented in Mermaid syntax. Paste it at https://mermaid.live to render interactively.",
            size: 18,
            italics: true,
            color: C.muted,
            font: "Calibri",
          }),
        ],
      }),
      ...lines.map(
        (line) =>
          new Paragraph({
            spacing: { after: 0 },
            shading: { fill: "F8FAFC", type: ShadingType.CLEAR },
            border: {
              left: {
                style: BorderStyle.SINGLE,
                size: 12,
                color: C.primary,
                space: 8,
              },
            },
            children: [
              new TextRun({
                text: line || " ",
                font: "Courier New",
                size: 17,
                color: "1E293B",
              }),
            ],
          }),
      ),
    ];
  };

  // ── Cover page content ────────────────────────────────
  const coverChildren = [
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
        top: { style: BorderStyle.SINGLE, size: 8, color: C.accent, space: 8 },
      },
      spacing: { before: 160, after: 160 },
      children: [
        new TextRun({
          text: `Generated on ${new Date().toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}`,
          size: 20,
          color: C.muted,
          font: "Calibri",
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: "CONFIDENTIAL",
          bold: true,
          size: 18,
          color: C.accent,
          font: "Calibri",
          allCaps: true,
        }),
      ],
    }),
    pageBreak(),
  ];

  // ── Sections ───────────────────────────────────────────
  const problemLines = normaliseSectionToLines(data.problemBreakdown);
  const stakeholderLines = normaliseSectionToLines(data.stakeholders);
  const solutionLines = normaliseSectionToLines(data.solutionApproach);
  const actionLines = normaliseSectionToLines(data.actionPlan);

  const bodyChildren = [
    // Problem Breakdown
    h1("Problem Breakdown"),
    ...problemLines.map(bulletPara),
    spacer(),

    // Stakeholders
    h1("Stakeholders"),
    ...stakeholderLines.map(bulletPara),
    spacer(),

    // Solution Approach
    h1("Solution Approach"),
    ...solutionLines.map(bulletPara),
    spacer(),

    // Action Plan
    h1("Action Plan"),
    ...actionLines.map(numberedPara),
    spacer(),
  ];

  // Tables
  if (data.tables?.length) {
    bodyChildren.push(pageBreak(), h1("Data Tables"));
    for (const table of data.tables) {
      bodyChildren.push(h2(table.title));
      bodyChildren.push(buildTable(table));
      bodyChildren.push(spacer(240));
    }
  }

  // Diagram
  if (data.diagram) {
    bodyChildren.push(pageBreak(), ...buildDiagramSection(data.diagram));
  }

  // ── Header / Footer ────────────────────────────────────
  const docHeader = {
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
  };

  const docFooter = {
    default: new Footer({
      children: [
        new Paragraph({
          border: {
            top: {
              style: BorderStyle.SINGLE,
              size: 4,
              color: C.border,
              space: 4,
            },
          },
          spacing: { before: 80 },
          alignment: AlignmentType.RIGHT,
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
  };

  // ── Assemble document ──────────────────────────────────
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
        {
          id: "Heading2",
          name: "Heading 2",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          run: { size: 26, bold: true, font: "Calibri", color: C.heading },
          paragraph: { spacing: { before: 280, after: 120 }, outlineLevel: 1 },
        },
      ],
    },
    sections: [
      // Cover — no header/footer
      {
        properties: {
          page: {
            size: { width: 12240, height: 15840 },
            margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
          },
        },
        children: coverChildren,
      },
      // Body — header + footer
      {
        headers: docHeader,
        footers: docFooter,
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
