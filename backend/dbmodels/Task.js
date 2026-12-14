const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
    userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    subjectId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Subject' },
    title:       { type: String, required: true },
    description: { type: String },
    images:      [{ type: String }],
    dueDate:     { type: Date },
    priority:    { type: String, enum: ['low', 'medium', 'high'] },
    completed:   { type: Boolean, default: false },
    completedAt: { type: Date },
    createdAt:   { type: Date, default: Date.now }
});

module.exports = mongoose.model('Task', taskSchema, 'tasks');