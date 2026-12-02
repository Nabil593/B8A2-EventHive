import { NextFunction, Request, RequestHandler, Response } from "express";
import { authService } from "./auth.service";
import { AppError } from "../../utils/AppError";

const userSignupController: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { name, email, password } = req.body;

    if (!name?.trim() || !email?.trim() || !password?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Validation Error",
        errors: [
          {
            field: "name, email, password",
            message: "Name, email and password are required",
          },
        ],
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Validation Error",
        errors: [
          {
            field: "email",
            message: "Please provide a valid email",
          },
        ],
      });
    }

    const role = req.body.role || "attendee";

    if (!["attendee", "organizer"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Role must be either 'attendee' or 'organizer'.",
      });
    }

    const result = await authService.userSignupService(req.body, role);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: result,
    });
  } catch (error: any) {
    if (error.code === "23505") {
      return next(new AppError(409, "Email already exists"));
    }
    next(error);
  }
};

const userLoginController: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await authService.userLoginService(req.body);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const authController = {
  userSignupController,
  userLoginController,
};
