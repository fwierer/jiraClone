require('dotenv').config();
if (!globalThis.crypto) {
  globalThis.crypto = require('node:crypto').webcrypto;
}

const express    = require('express');
const mongoose   = require('mongoose');
const cors       = require('cors');
const session    = require('express-session');
const MongoStore = require('connect-mongo');
const path       = require('path');
const { requireAuthPage } = require('./middleware/auth');

const app = express();

app.use(express.json());

app.use(cors({
  origin: [
    'http://127.0.0.1:5500',
    'http://localhost:5500',
    'http://localhost:3000',
    'http://127.0.0.1:3000'
  ],
  credentials: true
}));

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB Atlas');

    app.use(session({
      secret: process.env.SESSION_SECRET || 'dev_secret',
      resave: false,
      saveUninitialized: false,
      store: MongoStore.create({
        client: mongoose.connection.getClient()
      }),
      cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: false
      }
    }));

    const protectedPages = new Set([
      '/dashboard',
      '/dashboard.html',
      '/dashboardtest.html',
      '/homepage.html',
      '/subject.html',
      '/task',
      '/task.html',
      '/user-index.html'
    ]);

    app.use((req, res, next) => {
      if (protectedPages.has(req.path)) {
        return requireAuthPage(req, res, next);
      }

      next();
    });

    app.get('/', (req, res) => {
      res.sendFile(path.join(__dirname, '../frontend/login.html'));
    });

    app.get('/dashboard', (req, res) => {
      res.sendFile(path.join(__dirname, '../frontend/dashboard.html'));
    });

    app.get('/task', (req, res) => {
      res.sendFile(path.join(__dirname, '../frontend/task.html'));
    });

    app.use(express.static(path.join(__dirname, '../frontend')));

    app.use('/api/users',     require('./routes/users'));
    app.use('/api/logout',    require('./routes/logout'));
    app.use('/api/subjects',  require('./routes/subjects'));
    app.use('/api/tasks',     require('./routes/tasks'));
    app.use('/api/taskitems', require('./routes/taskItem'));

    app.listen(3000, () => console.log('Server running on port 3000'));
  } catch (err) {
    console.error('Connection error:', err);
    process.exit(1);
  }
}

startServer();
