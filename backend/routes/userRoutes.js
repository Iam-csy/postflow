const express = require('express');
const router = express.Router();
const { getUserProfile, toggleFollowUser } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.get('/:id', protect, getUserProfile);
router.put('/:id/follow', protect, toggleFollowUser);

module.exports = router;
