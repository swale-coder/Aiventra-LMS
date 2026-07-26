import { Router } from "express";
import {
  listCourses,
  getCourse,
  getCourseById,
  createCourse,
  updateCourse,
  togglePublish,
  deleteCourse,
} from "../controllers/course.controller";
import { authenticate, authorize, optionalAuth } from "../middleware/auth";

const router = Router();

router.get("/", optionalAuth, listCourses);
router.get("/id/:id", authenticate, authorize("SUPER_ADMIN", "TRAINER"), getCourseById);
router.get("/:slug", optionalAuth, getCourse);

router.post("/", authenticate, authorize("SUPER_ADMIN"), createCourse);
router.put("/:id", authenticate, authorize("SUPER_ADMIN"), updateCourse);
router.patch("/:id/publish", authenticate, authorize("SUPER_ADMIN"), togglePublish);
router.delete("/:id", authenticate, authorize("SUPER_ADMIN"), deleteCourse);

export default router;
