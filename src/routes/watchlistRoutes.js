const express = require('express');
const router = express.Router();
const { addToWatchlist, updateWatchlist, removeWatchlist } = require('../controllers/watchlistController.js');
const authMiddleware = require('../middleware/authMiddleware.js');
const validateRequest = require('../middleware/validateRequest.js');
const { addToWatchlistSchema, updateWatchlistItem } = require('../validators/watchlistValidator.js');

router.use(authMiddleware);

router.post('/', validateRequest(addToWatchlistSchema), addToWatchlist);

router.put('/:id', validateRequest(updateWatchlistItem), updateWatchlist);

router.delete('/:id', removeWatchlist);

module.exports = router;