import { Router } from "express";
import {
  issueCertificate,
  myCertificates,
  verifyCertificate,
  listCertificates,
  getTemplate,
  updateTemplate,
  previewTemplate,
  regenerateCertificate,
} from "../controllers/certificate.controller";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

router.get("/template", authenticate, authorize("SUPER_ADMIN", "TRAINER"), getTemplate);
router.put("/template", authenticate, authorize("SUPER_ADMIN"), updateTemplate);
router.post("/template/preview", authenticate, authorize("SUPER_ADMIN"), previewTemplate);

router.get("/", authenticate, authorize("SUPER_ADMIN", "TRAINER"), listCertificates);
router.post("/", authenticate, authorize("SUPER_ADMIN", "TRAINER"), issueCertificate);
router.post("/:id/regenerate", authenticate, authorize("SUPER_ADMIN"), regenerateCertificate);
router.get("/me", authenticate, authorize("STUDENT"), myCertificates);
router.get("/verify/:certificateId", verifyCertificate); // public

export default router;
