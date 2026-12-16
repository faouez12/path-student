function sanitizePdfText(input: string): string {
  // Basic ASCII-safe PDF text escaping for Helvetica Type1 font
  return input
    .normalize("NFKD")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .trim();
}

export type CvExportInput = {
  fullName: string;
  email: string;
  country: string;
  city: string | null;
  academicLevel: string;
  dreamJobTitle: string;
  readinessPct: number;
  xp: number;
  skills: Array<{
    name: string;
    achievedLevel: number;
    requiredLevel: number;
    verificationStatus: string;
  }>;
  completedCourses: string[];
};

/**
 * Generates a lightweight, self-contained PDF 1.4 buffer for a student's verified CV.
 */
export function buildStudentCvPdf(data: CvExportInput): Buffer {
  const lines: string[] = [
    data.fullName.toUpperCase(),
    `${data.email} | ${data.city ? `${data.city}, ` : ""}${data.country} | Level: ${data.academicLevel.toUpperCase()}`,
    `Target Role: ${data.dreamJobTitle} | Readiness: ${data.readinessPct}% | XP: ${data.xp}`,
    "------------------------------------------------------------------",
    "SKILLS PROFILE:",
    ...data.skills
      .slice(0, 12)
      .map(
        (s) =>
          `- ${s.name}: ${s.achievedLevel}/${s.requiredLevel} (${s.verificationStatus})`
      ),
  ];

  if (data.completedCourses.length > 0) {
    lines.push("------------------------------------------------------------------");
    lines.push("COMPLETED COURSES & CERTIFICATES:");
    for (const c of data.completedCourses.slice(0, 8)) {
      lines.push(`- ${c}`);
    }
  }

  const contentCommands = [
    "BT",
    "/F1 11 Tf",
    "50 760 Td",
    "16 TL",
    ...lines.map((line, index) => {
      const safe = sanitizePdfText(line);
      return index === 0 ? `(${safe}) Tj` : `T* (${safe}) Tj`;
    }),
    "ET",
  ].join("\n");

  const objects: string[] = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj",
    `4 0 obj << /Length ${Buffer.byteLength(contentCommands, "utf8")} >> stream\n${contentCommands}\nendstream endobj`,
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];

  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += `${obj}\n`;
  }

  const xrefOffset = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }

  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf, "utf8");
}
