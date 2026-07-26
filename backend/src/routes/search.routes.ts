import { Router } from "express";
import { globalSearch } from "../controllers/search.controller";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

router.get("/", authenticate, authorize("SUPER_ADMIN", "TRAINER"), globalSearch);

export default router;
