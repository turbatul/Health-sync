const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const {
  createLog, getLogs, updateLog, deleteLog,
  weeklyReport, monthlyReport, weightAnalysis, stepsReport
} = require('../controllers/logController');

router.post('/', verifyToken, createLog);
router.get('/', verifyToken, getLogs);
router.put('/:id', verifyToken, updateLog);
router.delete('/:id', verifyToken, deleteLog);

router.get('/reports/weekly', verifyToken, weeklyReport);
router.get('/reports/monthly', verifyToken, monthlyReport);
router.get('/reports/weight', verifyToken, weightAnalysis);
router.get('/reports/steps', verifyToken, stepsReport);

module.exports = router;
