globalThis.crypto = globalThis.crypto || require('crypto').webcrypto;

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const fs = require('fs');
const path = require('path');

const User = require('./dbmodels/User');
const Subject = require('./dbmodels/Subject');
const Task = require('./dbmodels/Task');
const TaskItem = require('./dbmodels/TaskItem');

async function run() {
  const envPath = path.join(__dirname, '.env');
  const envContents = fs.readFileSync(envPath, 'utf8');
  const mongoUriLine = envContents
    .split(/\r?\n/)
    .find((line) => line.trim().startsWith('MONGODB_URI='));
  const mongoUri = process.env.MONGODB_URI || (mongoUriLine ? mongoUriLine.slice('MONGODB_URI='.length).trim() : '');

  if (!mongoUri) {
    throw new Error('MONGODB_URI is not configured.');
  }

  await mongoose.connect(mongoUri);

  const email = 'student.demo@example.com';
  const password = 'StudyPlan123!';
  const hashedPassword = await bcrypt.hash(password, 10);

  await TaskItem.deleteMany({ note: /Seeded sample/i });
  await Task.deleteMany({ description: /Seeded sample/i });
  await Subject.deleteMany({ description: /Seeded sample/i });
  await User.deleteMany({ email });

  const user = await User.create({
    email,
    username: 'student_demo',
    password: hashedPassword
  });

  const math = await Subject.create({
    userId: user._id,
    name: 'Mathematics',
    description: 'Seeded sample subject for algebra and calculus.',
    image: 'https://images.unsplash.com/photo-1509228468518-180dd4864904',
    color: '#2563eb'
  });

  const web = await Subject.create({
    userId: user._id,
    name: 'Web Engineering',
    description: 'Seeded sample subject for frontend and backend work.',
    image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085',
    color: '#f97316'
  });

  const task = await Task.create({
    userId: user._id,
    subjectId: web._id,
    title: 'Build dashboard task flow',
    description: 'Seeded sample task for testing subject, task, and task-item endpoints.',
    images: [],
    dueDate: new Date('2026-05-25T16:00:00.000Z'),
    priority: 'high',
    completed: false
  });

  const taskItems = await TaskItem.insertMany([
    {
      userId: user._id,
      taskId: task._id,
      subjectId: web._id,
      date: new Date('2026-05-18T08:00:00.000Z'),
      plannedMinutes: 45,
      actualMinutes: 0,
      completed: false,
      note: 'Seeded sample: create the dashboard layout.'
    },
    {
      userId: user._id,
      taskId: task._id,
      subjectId: web._id,
      date: new Date('2026-05-19T08:00:00.000Z'),
      plannedMinutes: 60,
      actualMinutes: 0,
      completed: false,
      note: 'Seeded sample: connect the task API to the UI.'
    },
    {
      userId: user._id,
      taskId: task._id,
      subjectId: web._id,
      date: new Date('2026-05-20T08:00:00.000Z'),
      plannedMinutes: 30,
      actualMinutes: 0,
      completed: false,
      note: 'Seeded sample: test multiple task items on the dashboard.'
    }
  ]);

  console.log('Sample records created successfully.');
  console.log(JSON.stringify({
    login: {
      email,
      password
    },
    userId: user._id,
    subjectIds: {
      mathematics: math._id,
      webEngineering: web._id
    },
    taskId: task._id,
    taskItemIds: taskItems.map((item) => item._id)
  }, null, 2));
}

run()
  .catch((error) => {
    console.error('Failed to seed sample data:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
