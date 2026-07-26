import { Router } from "express";
import { listUsers, createUser, toggleUserStatus } from "../controllers/user.controller";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

router.use(authenticate, authorize("SUPER_ADMIN"));
router.get("/", listUsers);
router.post("/", createUser);
router.patch("/:id/status", toggleUserStatus);

export default router;
