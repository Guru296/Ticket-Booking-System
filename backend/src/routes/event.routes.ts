import { Router } from "express";
import * as eventController from "../controllers/event.controller";
import { authenticate, requireAdmin } from "../middleware/auth.middleware";

const router = Router();

router.use(authenticate);

router.get("/", eventController.getUpcomingEvents);
router.get("/search", eventController.searchEvents);
router.post("/", requireAdmin, eventController.createEvent);
router.put("/:id", requireAdmin, eventController.updateEvent);
router.delete("/:id", requireAdmin, eventController.deleteEvent);

export default router;
