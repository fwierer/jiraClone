const router = require('express').Router();
const { requireAuthApi } = require('../middleware/auth');

router.post('/', requireAuthApi, (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ message: 'Logout failed' });
        }

        res.clearCookie('connect.sid');

        res.json({ message: 'Logout successful' });
    });
});

module.exports = router;
