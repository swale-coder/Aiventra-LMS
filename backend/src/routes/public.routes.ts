import { Router } from "express";
import { listTeam, listTestimonials, submitContact, createTestimonial, deleteTestimonial } from "../controllers/public.controller";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

router.get("/team", listTeam);
router.get("/testimonials", listTestimonials);
router.post("/testimonials", authenticate, authorize("SUPER_ADMIN"), createTestimonial);
router.delete("/testimonials/:id", authenticate, authorize("SUPER_ADMIN"), deleteTestimonial);
router.post("/contact", submitContact);

export default router;
