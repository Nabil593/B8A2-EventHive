import { Router } from "express";
import { bookingController } from "./booking.controller";
import { authMiddleware } from "../../middleware/auth.middleware";

const router = Router();

router.post(
  "/",
  authMiddleware.verifyToken,
  bookingController.bookEventController,
);
router.get(
  "/",
  authMiddleware.verifyToken,
  bookingController.getMyBookingsController,
);
router.patch(
  "/:id/cancel",
  authMiddleware.verifyToken,
  bookingController.cancelBookingController,
);

export const bookingRoutes = router;
