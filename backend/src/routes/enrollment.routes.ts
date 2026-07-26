import { Router } from "express";
import { enroll, myEnrollments, updateProgress } from "../controllers/enrollment.controller";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

router.post("/", authenticate, authorize("STUDENT"), enroll);
router.get("/me", authenticate, authorize("STUDENT"), myEnrollments);
router.patch("/:id/progress", authenticate, updateProgress);

export default router;
