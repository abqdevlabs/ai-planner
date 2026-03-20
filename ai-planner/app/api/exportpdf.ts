import jsPDF from "jspdf";

export function generatePDF(data: { problemBreakdown: unknown[] }) {
  const pdf = new jsPDF();
  pdf.text("Problem Breakdown", 10, 10);
  pdf.text(data.problemBreakdown.join("\n"), 10, 20);
  pdf.save("report.pdf");
}
