const router = require('express').Router();
const mongoose = require('mongoose');
const Task = require('../dbmodels/Task');
const { requireAuthApi } = require('../middleware/auth');

router.use(requireAuthApi);

router.get('/get', async (req, res) => {
  const userId = req.session.userId;
  const { subjectId } = req.query;

  try {
    const filter = { userId };
    if (subjectId) filter.subjectId = subjectId;

    const tasks = await Task.find(filter);
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.post('/create', async (req, res) => {
  const userId = req.session.userId;
  const { subjectId, title, description, images, dueDate, priority } = req.body;

  try {
    const task = await Task.create({
      userId,
      subjectId,
      title,
      description,
      images,
      dueDate,
      priority
    });

    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.put('/modify/:id', async (req, res) => {
  const userId = req.session.userId;
  const { title, description, images, dueDate, priority, completed } = req.body;

  try {
    const updates = {
      title,
      description,
      images,
      dueDate,
      priority,
      completed
    };

    if (completed) {
      updates.completedAt = new Date();
    }

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId },
      updates,
      { new: true }
    );

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json(task);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.delete('/delete/:id', async (req, res) => {
  const userId = req.session.userId;

  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      userId
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    await mongoose.model('TaskItem').deleteMany({
      taskId: task._id,
      userId
    });

    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
