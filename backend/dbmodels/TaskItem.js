const mongoose = require('mongoose');

const taskItemSchema = new mongoose.Schema({
  userId:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  taskId:          { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true },
  subjectId:       { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', default: null },
  date:            { type: Date, required: true },
  plannedMinutes:  { type: Number, default: 0 },
  actualMinutes:   { type: Number, default: 0 },
  completed:       { type: Boolean, default: false },
  completedAt:     { type: Date, default: null },
  note:            { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('TaskItem', taskItemSchema);



