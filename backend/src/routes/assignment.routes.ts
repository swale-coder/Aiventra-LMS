import { Router } from "express";
import {
  createAssignment,
  listAssignments,
  myAssignments,
  listSubmissions,
  submitAssignment,
  gradeSubmission,
  deleteAssignment,
} from "../controllers/assignment.controller";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

router.use(authenticate);

router.get("/me", authorize("STUDENT"), myAssignments);
router.get("/", authorize("SUPER_ADMIN", "TRAINER"), listAssignments);
router.post("/", authorize("SUPER_ADMIN", "TRAINER"), createAssignment);
router.get("/:id/submissions", authorize("SUPER_ADMIN", "TRAINER"), listSubmissions);
router.post("/:id/submit", authorize("STUDENT"), submitAssignment);
router.patch("/submissions/:id/grade", authorize("SUPER_ADMIN", "TRAINER"), gradeSubmission);
router.delete("/:id", authorize("SUPER_ADMIN", "TRAINER"), deleteAssignment);

export default router;
