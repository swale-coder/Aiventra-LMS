import { Router } from "express";
import {
  createQuiz,
  listQuizzes,
  myQuizzes,
  getQuizForAttempt,
  submitQuiz,
  quizLeaderboard,
  deleteQuiz,
} from "../controllers/quiz.controller";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

router.use(authenticate);

router.get("/me", authorize("STUDENT"), myQuizzes);
router.get("/", authorize("SUPER_ADMIN", "TRAINER"), listQuizzes);
router.post("/", authorize("SUPER_ADMIN", "TRAINER"), createQuiz);
router.get("/:id/take", authorize("STUDENT"), getQuizForAttempt);
router.post("/:id/submit", authorize("STUDENT"), submitQuiz);
router.get("/:id/leaderboard", quizLeaderboard);
router.delete("/:id", authorize("SUPER_ADMIN", "TRAINER"), deleteQuiz);

export default router;
