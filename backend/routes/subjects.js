const router = require('express').Router();
const mongoose = require('mongoose');
const Subject = require('../dbmodels/Subject');
const { requireAuthApi } = require('../middleware/auth');

router.use(requireAuthApi);

// GET ALL SUBJECTS (for a user)
router.get('/get', async (req, res) => {
    const userId = req.session.userId;

    try {
        const subjects = await Subject.find({ userId });
        res.json(subjects);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

// CREATE SUBJECT
router.post('/create', async (req, res) => {
    const userId = req.session.userId;
    const { name, description, image, color } = req.body;

    try {
        const subject = await Subject.create({ userId, name, description, image, color });
        res.status(201).json(subject);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

// MODIFY SUBJECT
router.put('/modify/:id', async (req, res) => {
    const userId = req.session.userId;
    const { name, description, image, color } = req.body;

    try {
        const subject = await Subject.findOneAndUpdate(
            { _id: req.params.id, userId },
            { name, description, image, color },
            { new: true }
        );

        if (!subject) return res.status(404).json({ message: 'Subject not found' });

        res.json(subject);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

// DELETE SUBJECT
router.delete('/delete/:id', async (req, res) => {
    const userId = req.session.userId;
    try {
        const subject = await Subject.findOneAndDelete({ _id: req.params.id, userId });

        if (!subject) 
            return res.status(404).json({ message: 'Subject not found' });
        else{
            await mongoose.model('Task').deleteMany({ subjectId: subject._id, userId });
            await mongoose.model('TaskItem').deleteMany({ subjectId: subject._id, userId });
            res.json({ message: 'Subject deleted' });
        }
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

module.exports = router;
