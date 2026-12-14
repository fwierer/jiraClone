const router = require('express').Router();
const mongoose = require('mongoose');
const User = require('../dbmodels/User');
const bcrypt = require('bcrypt');
const { requireAuthApi, requireOwnUser } = require('../middleware/auth');

// LOGIN
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) return res.status(401).json({ message: 'Invalid credentials' });

        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(401).json({ message: 'Invalid credentials' });

        req.session.regenerate((sessionErr) => {
            if (sessionErr) {
                return res.status(500).json({ message: 'Server error', error: sessionErr.message });
            }

            req.session.userId = user._id;

            res.json({ message: 'Login successful', userId: user._id, username: user.username });
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

// CREATE USER
router.post('/register', async (req, res) => {
    const { email, username, password } = req.body;
    try {
        const hashed = await bcrypt.hash(password, 10);
        const user = await User.create({ email, username, password: hashed });
        res.status(201).json({ message: 'User created', userId: user._id });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

// MODIFY USER
router.put('/edit/:id', requireAuthApi, requireOwnUser, async (req, res) => {
    const { email, username, password } = req.body;
    try {
        const updates = { email, username };
        if (password) updates.password = await bcrypt.hash(password, 10);

        const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true });
        if (!user) return res.status(404).json({ message: 'User not found' });

        res.json({ message: 'User updated', user });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

// DELETE USER
router.delete('/delete/:id', requireAuthApi, requireOwnUser, async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        else {
            await mongoose.model('Subject').deleteMany({ userId: user._id });
            await mongoose.model('Task').deleteMany({ userId: user._id });
            await mongoose.model('TaskItem').deleteMany({ userId: user._id });
            res.json({ message: 'User deleted' });
        }
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

// GET USER BY ID
router.get("/details/:id", requireAuthApi, requireOwnUser, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("username email");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

router.post("/logout", requireAuthApi, (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ message: "Logout failed" });
    }

    res.clearCookie("connect.sid");

    res.json({ message: "Logout successful" });
  });
});



module.exports = router;
