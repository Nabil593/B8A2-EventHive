import { Router } from "express";
import { eventController } from "./event.controller";
import { authMiddleware } from "../../middleware/auth.middleware";

const router = Router();

router.post(
  "/",
  authMiddleware.verifyToken,
  authMiddleware.verifyRole("organizer"),
  eventController.createEventController,
);
router.get("/", eventController.getAllEventsController);
router.get("/:id", eventController.getSingleEventController);
router.patch(
  "/:id",
  authMiddleware.verifyToken,
  authMiddleware.verifyRole("organizer"),
  eventController.updateEventController,
);
router.delete(
  "/:id",
  authMiddleware.verifyToken,
  authMiddleware.verifyRole("organizer"),
  eventController.deleteEventController,
);

export const eventRoutes = router;
