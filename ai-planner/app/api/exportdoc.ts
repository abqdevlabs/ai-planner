import { Document, Packer, Paragraph } from "docx";

export async function generateDocx(data: { problemBreakdown: unknown[] }) {
  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph("Problem Breakdown"),
          new Paragraph(data.problemBreakdown.join("\n")),
        ],
      },
    ],
  });

  return await Packer.toBlob(doc);
}
