const db = require('../config/db');

// GET /api/users/profile
exports.getProfile = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, name, email, role, height_cm, profile_picture, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'User not found.' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching profile.' });
  }
};

// PUT /api/users/profile  (name, height_cm)
exports.updateProfile = async (req, res) => {
  try {
    const { name, height_cm } = req.body;
    await db.query(
      'UPDATE users SET name = COALESCE(?, name), height_cm = COALESCE(?, height_cm) WHERE id = ?',
      [name, height_cm, req.user.id]
    );
    res.json({ message: 'Profile updated successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error updating profile.' });
  }
};

// POST /api/users/profile/picture  (multipart/form-data, field name "picture")
exports.uploadProfilePicture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image file uploaded.' });
    }
    const relativePath = `/uploads/profile/${req.file.filename}`;
    await db.query('UPDATE users SET profile_picture = ? WHERE id = ?', [relativePath, req.user.id]);
    res.json({ message: 'Profile picture updated.', profile_picture: relativePath });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error uploading picture.' });
  }
};

// ---- Admin only ----

// GET /api/admin/users
exports.getAllUsers = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, name, email, role, profile_picture, created_at FROM users ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching users.' });
  }
};

// DELETE /api/admin/users/:id
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    if (Number(id) === req.user.id) {
      return res.status(400).json({ message: 'Admins cannot delete their own account here.' });
    }
    const [result] = await db.query('DELETE FROM users WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'User not found.' });
    res.json({ message: 'User deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error deleting user.' });
  }
};

// GET /api/admin/stats
exports.getStats = async (req, res) => {
  try {
    const [[{ totalUsers }]] = await db.query('SELECT COUNT(*) AS totalUsers FROM users');
    const [[{ totalLogs }]] = await db.query('SELECT COUNT(*) AS totalLogs FROM health_logs');
    const [[{ totalGoals }]] = await db.query('SELECT COUNT(*) AS totalGoals FROM goals');
    const [[{ activeToday }]] = await db.query(
      'SELECT COUNT(DISTINCT user_id) AS activeToday FROM health_logs WHERE log_date = CURDATE()'
    );
    res.json({ totalUsers, totalLogs, totalGoals, activeToday });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching stats.' });
  }
};
