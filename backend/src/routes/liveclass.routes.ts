import { Router } from "express";
import {
  createLiveClass,
  listLiveClasses,
  myLiveClasses,
  deleteLiveClass,
} from "../controllers/liveclass.controller";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

router.use(authenticate);

router.get("/me", authorize("STUDENT"), myLiveClasses);
router.get("/", authorize("SUPER_ADMIN", "TRAINER"), listLiveClasses);
router.post("/", authorize("SUPER_ADMIN", "TRAINER"), createLiveClass);
router.delete("/:id", authorize("SUPER_ADMIN", "TRAINER"), deleteLiveClass);

export default router;
