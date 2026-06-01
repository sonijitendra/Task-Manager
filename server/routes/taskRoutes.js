const express = require('express');
const router = express.Router();
const { getTasks, createTask, updateTask, deleteTask } = require('../controllers/taskController');
const { taskRules, taskUpdateRules, validate } = require('../middleware/validate');
const auth = require('../middleware/auth');

// All task routes require authentication
router.use(auth);

router.get('/', getTasks);
router.post('/', taskRules, validate, createTask);
router.put('/:id', taskUpdateRules, validate, updateTask);
router.delete('/:id', deleteTask);

module.exports = router;
