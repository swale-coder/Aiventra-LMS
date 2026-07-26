import { Router } from "express";
import {
  listAlbums,
  createAlbum,
  updateAlbum,
  deleteAlbum,
  addItem,
  deleteItem,
} from "../controllers/gallery.controller";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

router.get("/", listAlbums); // public

router.post("/albums", authenticate, authorize("SUPER_ADMIN"), createAlbum);
router.put("/albums/:id", authenticate, authorize("SUPER_ADMIN"), updateAlbum);
router.delete("/albums/:id", authenticate, authorize("SUPER_ADMIN"), deleteAlbum);

router.post("/items", authenticate, authorize("SUPER_ADMIN"), addItem);
router.delete("/items/:id", authenticate, authorize("SUPER_ADMIN"), deleteItem);

export default router;
