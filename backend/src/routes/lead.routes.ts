import { Router } from "express";
import { submitLead, listLeads, updateLeadStatus } from "../controllers/lead.controller";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

router.post("/", submitLead); // public
router.get("/", authenticate, authorize("SUPER_ADMIN"), listLeads);
router.patch("/:id/status", authenticate, authorize("SUPER_ADMIN"), updateLeadStatus);

export default router;
