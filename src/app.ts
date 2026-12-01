import express from "express";
import cors from "cors";
import { authRouter } from "./modules/auth/auth.route";
import { globalErrorHandler } from "./middleware/error.middleware";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "EventHive API is running!"
  })
});

app.use("/api/v1/auth", authRouter);

app.use(globalErrorHandler);

export default app;