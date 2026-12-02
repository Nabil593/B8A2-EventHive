import { pool } from "../../config/db";
import { IEvent } from "./event.interface";

const createEventService = async (eventData: IEvent, organizerId: number) => {
  const { title, description, category, date, location, total_seats, price } =
    eventData;

  const result = await pool.query(
    `INSERT INTO events (
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING *`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizerId,
    ],
  );

  return result.rows[0];
};

const getAllEventsFromDB = async (search?: string) => {
  let query = `SELECT * FROM events`;
  const values: string[] = [];

  if (search) {
    query += ` WHERE title ILIKE $1 OR description ILIKE $1`;
    values.push(`%${search}%`);
  }

  query += ` ORDER BY created_at DESC`;

  const result = await pool.query(query, values);

  return result.rows;
};

const getSingleEventFromDB = async (id: number) => {
  const result = await pool.query(
    `SELECT 
      events.*,
      json_build_object(
        'id', users.id,
        'name', users.name,
        'email', users.email
      ) AS organizer
    FROM events
    JOIN users ON events.organizer_id = users.id
    WHERE events.id = $1`,
    [id],
  );

  return result.rows[0];
};

const updateEventIntoDB = async (
  id: number,
  payload: Partial<IEvent>,
  organizerId: number,
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Check event ownership
    const eventResult = await client.query(
      `SELECT * FROM events
       WHERE id = $1 AND organizer_id = $2
       FOR UPDATE`,
      [id, organizerId],
    );

    if (eventResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    // Recalculate available seats if total_seats is updated
    if (payload.total_seats !== undefined) {
      const bookingResult = await client.query(
        `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
         FROM bookings
         WHERE event_id = $1 AND status = 'confirmed'`,
        [id],
      );

      const sold = Number(bookingResult.rows[0].sold);

      if (payload.total_seats < sold) {
        await client.query("ROLLBACK");
        throw new Error("Total seats cannot be less than confirmed tickets");
      }

      (
        payload as Partial<IEvent> & { available_seats?: number }
      ).available_seats = payload.total_seats - sold;
    }

    const fields = Object.keys(payload) as (keyof IEvent | "available_seats")[];

    if (fields.length === 0) {
      await client.query("ROLLBACK");
      throw new Error("At least one field is required to update");
    }

    const setValues = fields.map((field, index) => `${field} = $${index + 1}`);

    const values = fields.map((field) => (payload as any)[field]);

    values.push(id, organizerId);

    const result = await client.query(
      `UPDATE events
       SET ${setValues.join(", ")}, updated_at = NOW()
       WHERE id = $${values.length - 1}
       AND organizer_id = $${values.length}
       RETURNING *`,
      values,
    );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const deleteEventFromDB = async (id: number, organizerId: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query(
      `SELECT id FROM events
       WHERE id = $1 AND organizer_id = $2
       FOR UPDATE`,
      [id, organizerId],
    );

    if (eventResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return "not_found";
    }

    const bookingResult = await client.query(
      `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
       FROM bookings
       WHERE event_id = $1 AND status = 'confirmed'`,
      [id],
    );

    if (Number(bookingResult.rows[0].sold) > 0) {
      await client.query("ROLLBACK");
      return "has_bookings";
    }

    await client.query(`DELETE FROM events WHERE id = $1`, [id]);

    await client.query("COMMIT");

    return "deleted";
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const eventService = {
  createEventService,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventIntoDB,
  deleteEventFromDB,
};
