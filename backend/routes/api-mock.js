const express = require('express');
const router = express.Router();
const { getAIAdvice } = require('../services/aiService');

// In-memory db
const users = [];
const habits = [];
let nextUserId = 1;
let nextHabitId = 1;

router.post('/habits', async (req, res) => {
  const { username, activity } = req.body;
  if (!username || !activity) return res.status(400).json({ error: 'Missing data' });

  let user = users.find(u => u.username === username);
  if (!user) {
    user = { id: nextUserId++, username };
    users.push(user);
  }

  const habit = {
    id: nextHabitId++,
    user_id: user.id,
    activity,
    created_at: new Date().toISOString(),
    advice: await getAIAdvice(activity)
  };
  habits.push(habit);

  res.status(201).json({ message: 'Success', habitId: habit.id, advice: habit.advice });
});

router.get('/habits/:username', (req, res) => {
  const { username } = req.params;
  const user = users.find(u => u.username === username);
  if (!user) return res.json({ history: [] });

  const userHabits = habits
    .filter(h => h.user_id === user.id)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  res.json({ history: userHabits });
});

module.exports = router;
