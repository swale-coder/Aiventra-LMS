import fs from "fs";
import path from "path";
import PDFDocument from "pdfkit";

export type CertificateTemplateData = {
  platformName: string;
  title: string;
  bodyText: string;
  primaryColor: string;
  accentColor: string;
  logoUrl?: string | null;
  signatureUrl?: string | null;
  signatureName: string;
  signatureTitle: string;
  backgroundStyle: string;
};

export type CertificateRenderData = {
  certificateId: string;
  studentName: string;
  programName: string;
  issueDate: Date;
};

const OUTPUT_DIR = path.join(__dirname, "..", "..", "generated", "certificates");

function fillTemplate(text: string, data: CertificateRenderData) {
  return text
    .replace(/{{\s*studentName\s*}}/g, data.studentName)
    .replace(/{{\s*courseName\s*}}/g, data.programName)
    .replace(/{{\s*issueDate\s*}}/g, data.issueDate.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }))
    .replace(/{{\s*certificateId\s*}}/g, data.certificateId);
}

/** Fetches a remote image and returns it as a Buffer, or null if it can't be loaded.
 * Never throws — a missing/broken logo or signature image should never block certificate generation. */
async function fetchImageBuffer(url?: string | null): Promise<Buffer | null> {
  if (!url) return null;
  try {
    if (url.startsWith("data:")) {
      const base64 = url.split(",")[1];
      return base64 ? Buffer.from(base64, "base64") : null;
    }
    const res = await fetch(url);
    if (!res.ok) return null;
    const arrayBuffer = await res.arrayBuffer();
    return Buffer.from(arrayBuffer);
  } catch {
    return null;
  }
}

/**
 * Renders a landscape A4 certificate PDF using the given template + certificate data,
 * writes it to disk, and returns the relative URL path (served statically by server.ts).
 */
export async function generateCertificatePdf(
  template: CertificateTemplateData,
  data: CertificateRenderData,
  qrCodeDataUrl?: string | null
): Promise<string> {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  const filename = `${data.certificateId}.pdf`;
  const filePath = path.join(OUTPUT_DIR, filename);

  const [logoBuffer, signatureBuffer, qrBuffer] = await Promise.all([
    fetchImageBuffer(template.logoUrl),
    fetchImageBuffer(template.signatureUrl),
    fetchImageBuffer(qrCodeDataUrl),
  ]);

  const doc = new PDFDocument({ size: "A4", layout: "landscape", margin: 0 });
  const stream = fs.createWriteStream(filePath);
  doc.pipe(stream);

  const W = doc.page.width;
  const H = doc.page.height;

  // Background + border frame
  doc.rect(0, 0, W, H).fill("#FFFFFF");
  doc.lineWidth(3).rect(24, 24, W - 48, H - 48).stroke(template.primaryColor);
  doc.lineWidth(1).rect(34, 34, W - 68, H - 68).stroke(template.accentColor);

  if (template.backgroundStyle !== "MINIMAL") {
    // Corner accents
    doc.save();
    doc.opacity(0.08).circle(60, 60, 90).fill(template.primaryColor);
    doc.circle(W - 60, H - 60, 90).fill(template.accentColor);
    doc.opacity(1).restore();
  }

  let cursorY = 70;

  if (logoBuffer) {
    try {
      doc.image(logoBuffer, W / 2 - 30, cursorY, { fit: [60, 60] });
      cursorY += 70;
    } catch {
      /* corrupt image — skip silently */
    }
  }

  doc.fillColor(template.primaryColor).font("Helvetica-Bold").fontSize(14)
    .text(template.platformName.toUpperCase(), 0, cursorY, { align: "center", characterSpacing: 2 });
  cursorY += 26;

  doc.fillColor("#0E1428").font("Helvetica-Bold").fontSize(34)
    .text(template.title, 0, cursorY, { align: "center" });
  cursorY += 50;

  doc.moveTo(W / 2 - 60, cursorY).lineTo(W / 2 + 60, cursorY).lineWidth(2).stroke(template.accentColor);
  cursorY += 30;

  const filledBody = fillTemplate(template.bodyText, data);
  doc.fillColor("#333333").font("Helvetica").fontSize(15)
    .text(filledBody, 100, cursorY, { align: "center", width: W - 200, lineGap: 6 });
  cursorY += 110;

  // Signature block
  const sigY = H - 130;
  if (signatureBuffer) {
    try {
      doc.image(signatureBuffer, W / 2 - 300, sigY - 40, { fit: [110, 45] });
    } catch {
      /* skip */
    }
  }
  doc.moveTo(W / 2 - 300, sigY).lineTo(W / 2 - 150, sigY).lineWidth(1).stroke("#999999");
  doc.fillColor("#0E1428").font("Helvetica-Bold").fontSize(11).text(template.signatureName, W / 2 - 300, sigY + 8, { width: 150, align: "center" });
  doc.fillColor("#666666").font("Helvetica").fontSize(9).text(template.signatureTitle, W / 2 - 300, sigY + 22, { width: 150, align: "center" });

  // QR + certificate ID
  if (qrBuffer) {
    try {
      doc.image(qrBuffer, W / 2 + 150, sigY - 40, { fit: [70, 70] });
    } catch {
      /* skip */
    }
  }
  doc.fillColor("#666666").font("Helvetica").fontSize(9)
    .text(`Certificate ID: ${data.certificateId}`, W / 2 + 150, sigY + 34, { width: 130, align: "center" });
  doc.text(`Issued ${data.issueDate.toLocaleDateString()}`, W / 2 + 150, sigY + 46, { width: 130, align: "center" });

  doc.end();

  await new Promise<void>((resolve, reject) => {
    stream.on("finish", () => resolve());
    stream.on("error", reject);
  });

  return `/certificates/${filename}`;
}
