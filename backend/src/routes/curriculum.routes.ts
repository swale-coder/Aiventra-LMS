import { Router } from "express";
import { createModule, deleteModule, addItem, deleteItem } from "../controllers/curriculum.controller";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

router.use(authenticate, authorize("SUPER_ADMIN", "TRAINER"));
router.post("/modules", createModule);
router.delete("/modules/:id", deleteModule);
router.post("/modules/:id/items", addItem);
router.delete("/items/:id", deleteItem);

export default router;
