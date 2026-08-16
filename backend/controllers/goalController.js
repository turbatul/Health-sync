const db = require('../config/db');

// POST /api/goals
exports.createGoal = async (req, res) => {
  try {
    const { goal_type, target_value, deadline } = req.body;
    if (!goal_type || !target_value) {
      return res.status(400).json({ message: 'goal_type and target_value are required.' });
    }
    const [result] = await db.query(
      'INSERT INTO goals (user_id, goal_type, target_value, deadline) VALUES (?, ?, ?, ?)',
      [req.user.id, goal_type, target_value, deadline || null]
    );
    res.status(201).json({ message: 'Goal created.', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error creating goal.' });
  }
};

// GET /api/goals
exports.getGoals = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM goals WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching goals.' });
  }
};

// PUT /api/goals/:id
exports.updateGoal = async (req, res) => {
  try {
    const { id } = req.params;
    const { current_value, status, target_value, deadline } = req.body;
    const [result] = await db.query(
      `UPDATE goals SET
         current_value = COALESCE(?, current_value),
         status = COALESCE(?, status),
         target_value = COALESCE(?, target_value),
         deadline = COALESCE(?, deadline)
       WHERE id = ? AND user_id = ?`,
      [current_value, status, target_value, deadline, id, req.user.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Goal not found.' });
    res.json({ message: 'Goal updated.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error updating goal.' });
  }
};

// DELETE /api/goals/:id
exports.deleteGoal = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await db.query('DELETE FROM goals WHERE id = ? AND user_id = ?', [id, req.user.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Goal not found.' });
    res.json({ message: 'Goal deleted.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error deleting goal.' });
  }
};
