import { NextFunction, Request, RequestHandler, Response } from "express";
import { eventService } from "./event.service";

const createEventController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await eventService.createEventService(
      req.body,
      req.user!.id,
    );

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getAllEventsController: RequestHandler = async (req, res, next) => {
  try {
    const search = req.query.search as string | undefined;

    const result = await eventService.getAllEventsFromDB(search);

    res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getSingleEventController: RequestHandler = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
      return;
    }

    const result = await eventService.getSingleEventFromDB(id);

    if (!result) {
      res.status(404).json({
        success: false,
        message: "Event not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const updateEventController: RequestHandler = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const organizerId = req.user!.id;

    console.log("Event ID:", id);
    console.log("Organizer ID from token:", organizerId);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
      return;
    }

    if (Object.keys(req.body).length === 0) {
      res.status(400).json({
        success: false,
        message: "At least one field is required to update",
      });
      return;
    }

    const result = await eventService.updateEventIntoDB(
      id,
      req.body,
      organizerId,
    );

    if (!result) {
      res.status(404).json({
        success: false,
        message: "Event not found or you are not the owner",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const deleteEventController: RequestHandler = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const organizerId = req.user!.id;

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
      return;
    }

    const result = await eventService.deleteEventFromDB(id, organizerId);

    if (result === "not_found") {
      res.status(404).json({
        success: false,
        message: "Event not found or you are not the owner",
      });
      return;
    }

    if (result === "has_bookings") {
      res.status(400).json({
        success: false,
        message: "Cannot delete event with confirmed bookings",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

export const eventController = {
  createEventController,
  getAllEventsController,
  getSingleEventController,
  updateEventController,
  deleteEventController,
};
