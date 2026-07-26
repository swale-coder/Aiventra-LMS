import { Router } from "express";
import { getRoster, markAttendance, myAttendance } from "../controllers/attendance.controller";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

router.use(authenticate);

router.get("/me", authorize("STUDENT"), myAttendance);
router.get("/live-class/:liveClassId/roster", authorize("SUPER_ADMIN", "TRAINER"), getRoster);
router.post("/live-class/:liveClassId/mark", authorize("SUPER_ADMIN", "TRAINER"), markAttendance);

export default router;
