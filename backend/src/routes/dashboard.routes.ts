import { Router } from "express";
import { adminStats, studentStats, trainerStats, trainerStudents } from "../controllers/dashboard.controller";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

router.get("/admin", authenticate, authorize("SUPER_ADMIN"), adminStats);
router.get("/trainer", authenticate, authorize("TRAINER"), trainerStats);
router.get("/trainer/students", authenticate, authorize("TRAINER"), trainerStudents);
router.get("/student", authenticate, authorize("STUDENT"), studentStats);

export default router;
