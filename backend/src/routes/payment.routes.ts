import { Router } from "express";
import { createOrder, verifyPayment, myPayments, allPayments } from "../controllers/payment.controller";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

// Note: the webhook route is mounted separately in server.ts (it needs express.raw(), not json()).
router.post("/create-order", authenticate, authorize("STUDENT"), createOrder);
router.post("/verify", authenticate, authorize("STUDENT"), verifyPayment);
router.get("/me", authenticate, authorize("STUDENT"), myPayments);
router.get("/", authenticate, authorize("SUPER_ADMIN"), allPayments);

export default router;
