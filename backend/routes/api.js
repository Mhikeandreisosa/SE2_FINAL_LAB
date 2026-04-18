const express = require('express');
const router = express.Router();
const Joi = require('joi');
const db = require('../db');
const { getAIAdvice } = require('../services/aiService');

// Validation schema for a habit
const habitSchema = Joi.object({
  username: Joi.string().min(3).max(255).required(),
  activity: Joi.string().min(3).max(255).required()
});

// POST /api/habits - Log a new habit
router.post('/habits', async (req, res, next) => {
  try {
    // 1. Validate Input
    const { error, value } = habitSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { username, activity } = value;

    // 2. Ensure user exists
    let [users] = await db.execute('SELECT id FROM users WHERE username = ?', [username]);
    let userId;
    if (users.length === 0) {
      const [result] = await db.execute('INSERT INTO users (username) VALUES (?)', [username]);
      userId = result.insertId;
    } else {
      userId = users[0].id;
    }

    // 3. Log habit
    const [habitResult] = await db.execute('INSERT INTO habits (user_id, activity) VALUES (?, ?)', [userId, activity]);
    const habitId = habitResult.insertId;

    // 4. Get AI Advice
    const advice = await getAIAdvice(activity);

    // 5. Store AI Advice
    await db.execute('INSERT INTO ai_responses (habit_id, advice) VALUES (?, ?)', [habitId, advice]);

    res.status(201).json({
      message: 'Habit logged successfully',
      habitId,
      advice
    });

  } catch (err) {
    next(err);
  }
});

// GET /api/habits/:username - Get habit history for a user
router.get('/habits/:username', async (req, res, next) => {
  try {
    const { username } = req.params;

    const query = `
      SELECT h.id, h.activity, h.created_at, a.advice
      FROM habits h
      JOIN users u ON h.user_id = u.id
      LEFT JOIN ai_responses a ON h.id = a.habit_id
      WHERE u.username = ?
      ORDER BY h.created_at DESC
    `;
    const [rows] = await db.execute(query, [username]);

    res.json({ history: rows });
  } catch (err) {
    next(err);
  }
});

// POST /api/advice - AI Coach chat (no habit logging, just chat)
const adviceSchema = Joi.object({
  message: Joi.string().min(1).max(1000).required(),
  username: Joi.string().min(3).max(255).optional()
});

router.post('/advice', async (req, res, next) => {
  try {
    const { error, value } = adviceSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { message, username } = value;
    const context = username ? `The user's name is ${username}.` : '';
    const prompt = `${context} The user says: "${message}"`;

    const advice = await getAIAdvice(prompt);

    res.json({ advice });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
