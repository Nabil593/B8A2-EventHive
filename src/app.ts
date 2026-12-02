import express from "express";
import cors from "cors";
import { authRouter } from "./modules/auth/auth.route";
import { globalErrorHandler } from "./middleware/error.middleware";
import { eventRoutes } from "./modules/event/event.route";
import { bookingRoutes } from "./modules/booking/booking.route";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "EventHive API is running!",
  });
});

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRoutes);
app.use("/api/v1/bookings", bookingRoutes);

app.use(globalErrorHandler);

export default app;
