import { RequestHandler } from "express";
import { bookingService } from "./booking.service";

const bookEventController: RequestHandler = async (req, res, next) => {
  try {
    const { event_id, tickets_booked } = req.body;

    // Validate input
    // Validate input
    const errors: { field: string; message: string }[] = [];

    if (!Number.isInteger(event_id) || event_id <= 0) {
      errors.push({
        field: "event_id",
        message: "Must be a valid positive integer",
      });
    }

    if (!Number.isInteger(tickets_booked) || tickets_booked < 1) {
      errors.push({
        field: "tickets_booked",
        message: "Must be at least 1",
      });
    }

    if (errors.length > 0) {
      res.status(400).json({
        success: false,
        message: "Validation Error",
        errors,
      });
      return;
    }

    const result = await bookingService.bookEventIntoDB(
      { event_id, tickets_booked },
      req.user!.id,
    );

    if (result.status === "not_found") {
      res.status(404).json({
        success: false,
        message: "Event not found!",
      });
      return;
    }

    if (result.status === "own_event") {
      res.status(403).json({
        success: false,
        message: "You cannot book your own event!",
      });
      return;
    }

    if (result.status === "event_passed") {
      res.status(400).json({
        success: false,
        message: "Cannot book an event that has already passed!",
      });
      return;
    }

    if (result.status === "insufficient_seats") {
      res.status(400).json({
        success: false,
        message: "Not enough available seats!",
      });
      return;
    }

    res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result.data,
    });
  } catch (error) {
    next(error);
  }
};

const getMyBookingsController: RequestHandler = async (req, res, next) => {
  try {
    const result = await bookingService.getMyBookingsFromDB(req.user!.id);

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const cancelBookingController: RequestHandler = async (req, res, next) => {
  try {
    const bookingId = Number(req.params.id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid booking ID!",
      });
      return;
    }

    const result = await bookingService.cancelBookingFromDB(
      bookingId,
      req.user!.id,
    );

    if (result.status === "not_found") {
      res.status(404).json({
        success: false,
        message: "Booking not found!",
      });
      return;
    }

    if (result.status === "forbidden") {
      res.status(403).json({
        success: false,
        message: "You cannot cancel someone else's booking!",
      });
      return;
    }

    if (result.status === "already_cancelled") {
      res.status(409).json({
        success: false,
        message: "Booking is already cancelled!",
      });
      return;
    }

    if (result.status === "event_passed") {
      res.status(400).json({
        success: false,
        message: "Cannot cancel booking after the event has passed!",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result.data,
    });
  } catch (error) {
    next(error);
  }
};

export const bookingController = {
  bookEventController,
  getMyBookingsController,
  cancelBookingController,
};
