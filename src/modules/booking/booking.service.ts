import { pool } from "../../config/db";
import { IBooking } from "./booking.interface";

const bookEventIntoDB = async (payload: IBooking, attendeeId: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Step 1: Find event and lock the row
    const eventResult = await client.query(
      `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
      [payload.event_id],
    );

    if (eventResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return { status: "not_found" };
    }

    const event = eventResult.rows[0];

    // Step 2: Prevent organizer from booking own event
    if (event.organizer_id === attendeeId) {
      await client.query("ROLLBACK");
      return { status: "own_event" };
    }

    // Step 3: Check event date
    if (new Date(event.date) <= new Date()) {
      await client.query("ROLLBACK");
      return { status: "event_passed" };
    }

    // Step 4: Check available seats
    if (event.available_seats < payload.tickets_booked) {
      await client.query("ROLLBACK");
      return { status: "insufficient_seats" };
    }

    // Step 5: Calculate total price
    const totalPrice = Number(event.price) * payload.tickets_booked;

    // Step 6: Decrease available seats
    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1,
           updated_at = NOW()
       WHERE id = $2`,
      [payload.tickets_booked, payload.event_id],
    );

    // Step 7: Create booking
    const bookingResult = await client.query(
      `INSERT INTO bookings (
        event_id,
        attendee_id,
        tickets_booked,
        total_price,
        status
      )
      VALUES ($1, $2, $3, $4, 'confirmed')
      RETURNING *`,
      [payload.event_id, attendeeId, payload.tickets_booked, totalPrice],
    );

    await client.query("COMMIT");

    return {
      status: "success",
      data: bookingResult.rows[0],
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const getMyBookingsFromDB = async (attendeeId: number) => {
  const result = await pool.query(
    `SELECT
      bookings.id,
      bookings.tickets_booked,
      bookings.total_price,
      bookings.status,
      bookings.created_at,
      json_build_object(
        'id', events.id,
        'title', events.title,
        'date', events.date,
        'location', events.location
      ) AS event
    FROM bookings
    JOIN events ON bookings.event_id = events.id
    WHERE bookings.attendee_id = $1
    ORDER BY bookings.created_at DESC`,
    [attendeeId],
  );

  return result.rows;
};

const cancelBookingFromDB = async (bookingId: number, attendeeId: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Find booking and lock it
    const bookingResult = await client.query(
      `SELECT * FROM bookings
       WHERE id = $1
       FOR UPDATE`,
      [bookingId],
    );

    if (bookingResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return { status: "not_found" };
    }

    const booking = bookingResult.rows[0];

    // Check booking ownership
    if (booking.attendee_id !== attendeeId) {
      await client.query("ROLLBACK");
      return { status: "forbidden" };
    }

    // Check already cancelled
    if (booking.status === "cancelled") {
      await client.query("ROLLBACK");
      return { status: "already_cancelled" };
    }

    // Continue in next step
    // Find event and lock the row
    const eventResult = await client.query(
      `SELECT * FROM events
   WHERE id = $1
   FOR UPDATE`,
      [booking.event_id],
    );

    const event = eventResult.rows[0];

    // Check event date
    if (new Date(event.date) <= new Date()) {
      await client.query("ROLLBACK");
      return { status: "event_passed" };
    }

    // Update booking status
    const updateBooking = await client.query(
      `UPDATE bookings
   SET status = 'cancelled',
       updated_at = NOW()
   WHERE id = $1
   RETURNING *`,
      [bookingId],
    );

    // Return tickets to event
    await client.query(
      `UPDATE events
   SET available_seats = available_seats + $1,
       updated_at = NOW()
   WHERE id = $2`,
      [booking.tickets_booked, booking.event_id],
    );

    await client.query("COMMIT");

    return {
      status: "success",
      data: updateBooking.rows[0],
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookingService = {
  bookEventIntoDB,
  getMyBookingsFromDB,
  cancelBookingFromDB,
};
