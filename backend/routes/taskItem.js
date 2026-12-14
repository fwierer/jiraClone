const router = require('express').Router();
const TsItem = require('../dbmodels/TaskItem');
const Task = require('../dbmodels/Task');
const { requireAuthApi } = require('../middleware/auth');

router.use(requireAuthApi);

// GET ALL TASK ITEMS (for a user, optionally filter by subjectId or taskId)
router.get('/get', async (req, res) => {
    const userId = req.session.userId;
    const { subjectId, taskId } = req.query;
    try {
        const filter = { userId };
        if (subjectId) filter.subjectId = subjectId;
        if (taskId) filter.taskId = taskId;

        const taskItems = await TsItem.find(filter)
        // load color and subjectname from subject
        .populate('subjectId', 'name color');
        res.json(taskItems);
    } catch (err) {
        
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

// CREATE TASK ITEM
router.post('/create', async (req, res) => {
    const userId = req.session.userId;
    const { taskId, date, plannedMinutes, note } = req.body;

    try {
        const task = await Task.findOne({ _id: taskId, userId });

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        const taskItem = await TsItem.create({
            userId,
            taskId,
            subjectId: task.subjectId,
            date,
            plannedMinutes,
            note
        });

        res.status(201).json(taskItem);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

// MODIFY TASK ITEM
// MODIFY TASK ITEM
router.put('/modify/:id', async (req, res) => {
    const { date, plannedMinutes, actualMinutes, completed, note } = req.body;

    try {
        const updates = {};

        if (date !== undefined) updates.date = date;
        if (plannedMinutes !== undefined) updates.plannedMinutes = plannedMinutes;
        if (actualMinutes !== undefined) updates.actualMinutes = actualMinutes;
        if (note !== undefined) updates.note = note;

        if (completed !== undefined) {
            updates.completed = completed;
            updates.completedAt = completed ? new Date() : null;
        }

        const taskItem = await TsItem.findByIdAndUpdate(
            req.params.id,
            updates,
            { new: true }
        );

        if (!taskItem) {
            return res.status(404).json({ message: 'Task item not found' });
        }

        res.json(taskItem);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

// DELETE TASK ITEM
router.delete('/delete/:id', async (req, res) => {
    const userId = req.session.userId;
    try {const taskItem = await TsItem.findOneAndDelete({ _id: req.params.id, userId });
        if (!taskItem) return res.status(404).json({ message: 'Task item not found' });
        res.json({ message: 'Task item deleted' });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

module.exports = router;
