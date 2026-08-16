const db = require('../config/db');

// POST /api/logs
exports.createLog = async (req, res) => {
  try {
    const {
      log_date, water_glasses, sleep_hours, weight_kg,
      steps, exercise_type, exercise_minutes, mood, note
    } = req.body;

    if (!log_date) return res.status(400).json({ message: 'log_date is required.' });

    const [result] = await db.query(
      `INSERT INTO health_logs
       (user_id, log_date, water_glasses, sleep_hours, weight_kg, steps, exercise_type, exercise_minutes, mood, note)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         water_glasses = VALUES(water_glasses), sleep_hours = VALUES(sleep_hours),
         weight_kg = VALUES(weight_kg), steps = VALUES(steps),
         exercise_type = VALUES(exercise_type), exercise_minutes = VALUES(exercise_minutes),
         mood = VALUES(mood), note = VALUES(note)`,
      [req.user.id, log_date, water_glasses || 0, sleep_hours || 0, weight_kg || null,
       steps || 0, exercise_type || null, exercise_minutes || 0, mood || null, note || null]
    );

    res.status(201).json({ message: 'Health log saved.', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error saving log.' });
  }
};

// GET /api/logs?search=&from=&to=&page=&limit=
exports.getLogs = async (req, res) => {
  try {
    const { search, from, to, page = 1, limit = 10 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    let query = 'SELECT * FROM health_logs WHERE user_id = ?';
    const params = [req.user.id];

    if (from) { query += ' AND log_date >= ?'; params.push(from); }
    if (to) { query += ' AND log_date <= ?'; params.push(to); }
    if (search) {
      query += ' AND (note LIKE ? OR exercise_type LIKE ? OR mood LIKE ?)';
      const term = `%${search}%`;
      params.push(term, term, term);
    }

    query += ' ORDER BY log_date DESC LIMIT ? OFFSET ?';
    params.push(Number(limit), offset);

    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching logs.' });
  }
};

// PUT /api/logs/:id
exports.updateLog = async (req, res) => {
  try {
    const { id } = req.params;
    const fields = ['water_glasses', 'sleep_hours', 'weight_kg', 'steps', 'exercise_type', 'exercise_minutes', 'mood', 'note'];
    const updates = [];
    const params = [];

    fields.forEach((f) => {
      if (req.body[f] !== undefined) {
        updates.push(`${f} = ?`);
        params.push(req.body[f]);
      }
    });
    if (updates.length === 0) return res.status(400).json({ message: 'No fields to update.' });

    params.push(id, req.user.id);
    const [result] = await db.query(
      `UPDATE health_logs SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`,
      params
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Log not found.' });
    res.json({ message: 'Log updated successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error updating log.' });
  }
};

// DELETE /api/logs/:id
exports.deleteLog = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await db.query('DELETE FROM health_logs WHERE id = ? AND user_id = ?', [id, req.user.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Log not found.' });
    res.json({ message: 'Log deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error deleting log.' });
  }
};

// GET /api/logs/reports/weekly
exports.weeklyReport = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT log_date, water_glasses, sleep_hours, steps, weight_kg
       FROM health_logs
       WHERE user_id = ? AND log_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
       ORDER BY log_date ASC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error generating weekly report.' });
  }
};

// GET /api/logs/reports/monthly
exports.monthlyReport = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT log_date, water_glasses, sleep_hours, steps, weight_kg
       FROM health_logs
       WHERE user_id = ? AND log_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
       ORDER BY log_date ASC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error generating monthly report.' });
  }
};

// GET /api/logs/reports/weight  -> line chart data for weight-loss journey analysis
exports.weightAnalysis = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT log_date, weight_kg FROM health_logs
       WHERE user_id = ? AND weight_kg IS NOT NULL
       ORDER BY log_date ASC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error generating weight analysis.' });
  }
};

// GET /api/logs/reports/steps  -> bar chart data, average steps over the last 7 days
exports.stepsReport = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT log_date, steps FROM health_logs
       WHERE user_id = ? AND log_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
       ORDER BY log_date ASC`,
      [req.user.id]
    );
    const avgSteps = rows.length
      ? Math.round(rows.reduce((sum, r) => sum + r.steps, 0) / rows.length)
      : 0;
    res.json({ daily: rows, averageSteps: avgSteps });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error generating steps report.' });
  }
};
