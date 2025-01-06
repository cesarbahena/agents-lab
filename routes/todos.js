const express = require('express');
const router = express.Router();
const todoController = require('../controllers/todoController');
const auth = require('../middleware/auth');
const { validateTodo } = require('../middleware/validate');

router.get('/', auth, todoController.getTodos);
router.post('/', auth, validateTodo, todoController.createTodo);
router.put('/:id', auth, validateTodo, todoController.updateTodo);
router.delete('/:id', auth, todoController.deleteTodo);

module.exports = router;
