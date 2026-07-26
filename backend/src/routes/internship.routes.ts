import { Router } from "express";
import {
  listInternships,
  getInternship,
  createInternship,
  updateInternship,
  togglePublishInternship,
  deleteInternship,
} from "../controllers/internship.controller";
import { authenticate, authorize, optionalAuth } from "../middleware/auth";

const router = Router();

router.get("/", optionalAuth, listInternships);
router.get("/:slug", optionalAuth, getInternship);

router.post("/", authenticate, authorize("SUPER_ADMIN"), createInternship);
router.put("/:id", authenticate, authorize("SUPER_ADMIN"), updateInternship);
router.patch("/:id/publish", authenticate, authorize("SUPER_ADMIN"), togglePublishInternship);
router.delete("/:id", authenticate, authorize("SUPER_ADMIN"), deleteInternship);

export default router;
