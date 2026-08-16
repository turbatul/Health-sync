const express = require('express');
const router = express.Router();
const { verifyToken, isAdmin } = require('../middleware/auth');
const { getAllUsers, deleteUser, getStats } = require('../controllers/userController');

router.get('/users', verifyToken, isAdmin, getAllUsers);
router.delete('/users/:id', verifyToken, isAdmin, deleteUser);
router.get('/stats', verifyToken, isAdmin, getStats);

module.exports = router;
