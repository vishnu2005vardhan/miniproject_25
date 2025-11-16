// Sample route showing how to use db.query()
import express from 'express';
import { query } from '../db/db.js';
import { getAvailableSlots, bookSlot } from '../db/queryHelper.js';

const router = express.Router();

// GET /api/slots/available - Fetch available slots
router.get('/available', async (req, res) => {
  try {
    const { levelId, sectionName } = req.query;
    const slots = await getAvailableSlots(levelId, sectionName);
    res.json({ success: true, slots });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/slots/book - Book a slot
router.post('/book', async (req, res) => {
  try {
    const { userId, slotId, startTime, endTime } = req.body;
    const bookingId = await bookSlot(userId, slotId, startTime, endTime);
    res.json({ success: true, bookingId, message: 'Slot booked successfully' });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Example of direct query usage
router.get('/levels', async (req, res) => {
  try {
    const levels = await query('SELECT * FROM parking_levels');
    res.json({ success: true, levels });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
