import { Router } from "express";
import { authController } from "./auth.controller";

const router = Router();

router.post("/signup", authController.userSignupController);
router.post("/login", authController.userLoginController);

export const authRouter = router;