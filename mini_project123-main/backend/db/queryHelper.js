// Query helper module for common database operations
import { query, transaction } from './db.js';

// Fetch available slots
const getAvailableSlots = async (levelId = null, sectionName = null) => {
  let sql = 'SELECT id as slot_id, section_id, slot_code as slot_number, slot_type_id, status, color FROM slots WHERE status = ?';
  const params = ['AVAILABLE'];

  if (levelId) {
    sql += ' AND section_id IN (SELECT id FROM sections WHERE level_id = ?)';
    params.push(levelId);
  }

  if (sectionName) {
    sql += ' AND section_id IN (SELECT id FROM sections WHERE section_name = ?)';
    params.push(sectionName);
  }

  return await query(sql, params);
};

// Book a slot (transactional)
const bookSlot = async (userId, slotId, startTime, endTime) => {
  return await transaction(async (connection) => {
    // Check if slot is available
    const [slot] = await connection.execute('SELECT status FROM parking_slots WHERE slot_id = ?', [slotId]);
    if (slot[0].status !== 'AVAILABLE') {
      throw new Error('Slot is not available');
    }

    // Insert booking
    const [bookingResult] = await connection.execute(
      'INSERT INTO bookings (user_id, slot_id, start_time, end_time) VALUES (?, ?, ?, ?)',
      [userId, slotId, startTime, endTime]
    );

    // Update slot status
    await connection.execute('UPDATE parking_slots SET status = ? WHERE slot_id = ?', ['BOOKED', slotId]);

    return bookingResult.insertId;
  });
};

// Update slot status
const updateSlotStatus = async (slotId, status) => {
  return await query('UPDATE parking_slots SET status = ? WHERE slot_id = ?', [status, slotId]);
};

// Get booking history for user
const getBookingHistory = async (userId) => {
  return await query(`
    SELECT b.*, s.slot_number, s.slot_type_id, p.amount, p.status AS payment_status
    FROM bookings b
    JOIN parking_slots s ON b.slot_id = s.slot_id
    LEFT JOIN payments p ON b.booking_id = p.booking_id
    WHERE b.user_id = ?
    ORDER BY b.created_at DESC
  `, [userId]);
};

export {
  getAvailableSlots,
  bookSlot,
  updateSlotStatus,
  getBookingHistory,
};
