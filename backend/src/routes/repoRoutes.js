const express = require('express');
const repoController = require('../controllers/repoController');
const { authenticate } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validateMiddleware');
const { addRepositorySchema } = require('../validators/repoValidator');

const router = express.Router();

router.use(authenticate);

router.post('/', validate(addRepositorySchema), repoController.addRepository);
router.get('/', repoController.listRepositories);
router.get('/:id', repoController.getRepository);
router.post('/:id/index', repoController.indexRepository);
router.delete('/:id', repoController.deleteRepository);

module.exports = router;
