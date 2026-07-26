import { Response } from "express";
import QRCode from "qrcode";
import prisma from "../config/prisma";
import { AuthRequest } from "../middleware/auth";
import { generateCertificatePdf, CertificateTemplateData } from "../utils/certificatePdf";
import { notify } from "../utils/notify";

function generateCertificateId() {
  const year = new Date().getFullYear();
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `IWAY-${year}-${rand}`;
}

// Ensures a template row always exists (id=1 singleton), returning it.
// Ensures a template row always exists (singleton id=1)
async function getOrCreateTemplate() {
  return prisma.certificateTemplate.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      platformName: "IWAY LMS",
      title: "Certificate of Completion",
      bodyText:
        "This is to certify that {{studentName}} has successfully completed the {{courseName}} program on {{issueDate}}.",
      primaryColor: "#2A4DF5",
      accentColor: "#FF7A45",
      logoUrl: null,
      signatureUrl: null,
      signatureName: "Aiventra AI",
      signatureTitle: "Director, IWAY LMS",
      backgroundStyle: "CLASSIC",
    },
  });
}

async function renderAndSavePdf(
  certificateId: string,
  studentName: string,
  programName: string,
  issueDate: Date,
  qrCodeUrl: string
) {
  const template = await getOrCreateTemplate();

  const templateData: CertificateTemplateData = {
    platformName: template.platformName,
    title: template.title,
    bodyText: template.bodyText,
    primaryColor: template.primaryColor,
    accentColor: template.accentColor,
    logoUrl: template.logoUrl,
    signatureUrl: template.signatureUrl,
    signatureName: template.signatureName,
    signatureTitle: template.signatureTitle,
    backgroundStyle: template.backgroundStyle,
  };

  return generateCertificatePdf(
    templateData,
    {
      certificateId,
      studentName,
      programName,
      issueDate,
    },
    qrCodeUrl
  );
}
// GET /api/certificates/template — admin/trainer: fetch the current editable design
export async function getTemplate(req: AuthRequest, res: Response) {
  const template = await getOrCreateTemplate();
  res.json({ template });
}

// PUT /api/certificates/template — admin only: save the editable design
export async function updateTemplate(req: AuthRequest, res: Response) {
  try {
    const {
      platformName, title, bodyText, primaryColor, accentColor,
      logoUrl, signatureUrl, signatureName, signatureTitle, backgroundStyle,
    } = req.body;

    const template = await prisma.certificateTemplate.upsert({
      where: { id: 1 },
      create: {
        id: 1, platformName, title, bodyText, primaryColor, accentColor,
        logoUrl, signatureUrl, signatureName, signatureTitle, backgroundStyle,
      },
      update: {
        platformName, title, bodyText, primaryColor, accentColor,
        logoUrl, signatureUrl, signatureName, signatureTitle, backgroundStyle,
      },
    });
    res.json({ template, message: "Certificate template saved. Existing certificates keep their original PDF until regenerated." });
  } catch (err) {
    res.status(500).json({ message: "Failed to save certificate template", error: (err as Error).message });
  }
}

// POST /api/certificates/template/preview — admin only: render a sample PDF with the given (unsaved) design
export async function previewTemplate(req: AuthRequest, res: Response) {
  try {
    const templateData: CertificateTemplateData = {
      platformName: req.body.platformName || "IWAY LMS",
      title: req.body.title || "Certificate of Completion",
      bodyText: req.body.bodyText || "This is to certify that {{studentName}} has successfully completed the {{courseName}} program on {{issueDate}}.",
      primaryColor: req.body.primaryColor || "#2A4DF5",
      accentColor: req.body.accentColor || "#FF7A45",
      logoUrl: req.body.logoUrl || null,
      signatureUrl: req.body.signatureUrl || null,
      signatureName: req.body.signatureName || "Aiventra AI",
      signatureTitle: req.body.signatureTitle || "Director, IWAY LMS",
      backgroundStyle: req.body.backgroundStyle || "CLASSIC",
    };
    const sampleId = "PREVIEW-0000";
    const verifyUrl = `${process.env.CLIENT_URL || "http://localhost:3000"}/verify-certificate/${sampleId}`;
    const qrCodeUrl = await QRCode.toDataURL(verifyUrl);
    const pdfUrl = await generateCertificatePdf(templateData, {
      certificateId: sampleId,
      studentName: "Jordan Sample",
      programName: "Full Stack Web Development",
      issueDate: new Date(),
    }, qrCodeUrl);
    res.json({ pdfUrl });
  } catch (err) {
    res.status(500).json({ message: "Failed to render preview", error: (err as Error).message });
  }
}

// POST /api/certificates  (admin/trainer) — issue a certificate to a student, rendered from the current template
export async function issueCertificate(req: AuthRequest, res: Response) {
  try {
    const { studentId, courseId, internshipId } = req.body;
    if (!studentId || (!courseId && !internshipId)) {
      return res.status(400).json({ message: "studentId and (courseId or internshipId) are required" });
    }

    const [student, program] = await Promise.all([
      prisma.user.findUnique({ where: { id: Number(studentId) } }),
      courseId
        ? prisma.course.findUnique({ where: { id: Number(courseId) } })
        : prisma.internship.findUnique({ where: { id: Number(internshipId) } }),
    ]);
    if (!student || !program) return res.status(404).json({ message: "Student or program not found" });

    const certificateId = generateCertificateId();
    const verifyUrl = `${process.env.CLIENT_URL || "http://localhost:3000"}/verify-certificate/${certificateId}`;
    const qrCodeUrl = await QRCode.toDataURL(verifyUrl);
    const issueDate = new Date();
    const pdfUrl = await renderAndSavePdf(certificateId, student.name, program.title, issueDate, qrCodeUrl);

    const certificate = await prisma.certificate.create({
      data: {
        certificateId,
        studentId: Number(studentId),
        courseId: courseId ? Number(courseId) : null,
        internshipId: internshipId ? Number(internshipId) : null,
        qrCodeUrl,
        pdfUrl,
        issueDate,
      },
    });

    notify(
      Number(studentId),
      "CERTIFICATE",
      "Certificate issued!",
      `Your certificate for "${program.title}" is ready to download.`,
      "/dashboard/student/certificates"
    );

    res.status(201).json({ certificate });
  } catch (err) {
    res.status(500).json({ message: "Failed to issue certificate", error: (err as Error).message });
  }
}

// POST /api/certificates/:id/regenerate — admin: re-render an existing certificate's PDF with the current template
export async function regenerateCertificate(req: AuthRequest, res: Response) {
  try {
    const id = Number(req.params.id);
    const certificate = await prisma.certificate.findUnique({
      where: { id },
      include: { student: true, course: true, internship: true },
    });
    if (!certificate) return res.status(404).json({ message: "Certificate not found" });

    const programName = certificate.course?.title || certificate.internship?.title || "";
    const qrCodeUrl = certificate.qrCodeUrl || (await QRCode.toDataURL(`${process.env.CLIENT_URL || "http://localhost:3000"}/verify-certificate/${certificate.certificateId}`));
    const pdfUrl = await renderAndSavePdf(certificate.certificateId, certificate.student.name, programName, certificate.issueDate, qrCodeUrl);

    const updated = await prisma.certificate.update({ where: { id }, data: { pdfUrl } });
    res.json({ certificate: updated });
  } catch (err) {
    res.status(500).json({ message: "Failed to regenerate certificate", error: (err as Error).message });
  }
}

// GET /api/certificates — admin/trainer: list all issued certificates
export async function listCertificates(req: AuthRequest, res: Response) {
  const certificates = await prisma.certificate.findMany({
    include: { student: { select: { id: true, name: true, email: true } }, course: true, internship: true },
    orderBy: { issueDate: "desc" },
  });
  res.json({ certificates });
}

// GET /api/certificates/me — student's own certificates
export async function myCertificates(req: AuthRequest, res: Response) {
  const certificates = await prisma.certificate.findMany({
    where: { studentId: req.user!.id },
    include: { course: true, internship: true },
    orderBy: { issueDate: "desc" },
  });
  res.json({ certificates });
}

// GET /api/certificates/verify/:certificateId — public verification (used by QR code)
export async function verifyCertificate(req: AuthRequest, res: Response) {
  const certificate = await prisma.certificate.findUnique({
    where: { certificateId: req.params.certificateId },
    include: { student: { select: { name: true } }, course: true, internship: true },
  });
  if (!certificate) return res.status(404).json({ valid: false, message: "Certificate not found" });
  res.json({ valid: true, certificate });
}
