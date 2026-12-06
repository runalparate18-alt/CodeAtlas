const express = require('express');
const chatController = require('../controllers/chatController');
const { authenticate } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validateMiddleware');
const { askQuestionSchema } = require('../validators/chatValidator');

const router = express.Router();

router.use(authenticate);

router.post('/ask', validate(askQuestionSchema), chatController.askQuestion);
router.get('/history', chatController.listAllUserChats);
router.get('/history/:repositoryId', chatController.getRepositoryChatHistory);

module.exports = router;
