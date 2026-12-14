# 📚 Study Planner (`jiraClone`)

A lightweight study and task planner built with **Node.js**, **Express**, **MongoDB**, and **Bootstrap 5**.

> **Disclaimer:** This README was AI-generated.

## 🖥️ App Demo

![Weekly Study Dashboard](docs/screenshots/dashboard.png)

| Task Detail Modal | Color-Coded Subjects |
| :---: | :---: |
| ![Task Detail Modal](docs/screenshots/task-modal.png) | ![Subjects View](docs/screenshots/subjects.png) |

## ✨ What It Can Do

- **Weekly Study Board** – View scheduled study sessions across a **Monday–Friday** board with Jira-style detail modals.
- **Color-Coded Subjects** – Organize coursework into subjects with custom accent colors.
- **Task Management** – Create tasks with due dates and priorities (`Low`, `Medium`, `High`), and filter by subject, status, or priority.
- **Time & Progress Tracking** – Schedule dated study sessions (*Task Items*), log actual vs. planned minutes, and track progress bars.
- **User Authentication** – Register, log in/out, and update account details with `bcrypt` hashing and MongoDB-backed sessions.

## 🚀 Quick Start

1. Copy `backend/.env.example` to `backend/.env` and set your MongoDB URI:
   ```bash
   cp backend/.env.example backend/.env
   ```
2. Install dependencies, seed sample data, and start the server:
   ```bash
   cd backend
   npm install
   node seedSampleData.js
   node index.js
   ```
3. Open **http://localhost:3000** and log in with the demo account:
   - **Email:** `student.demo@example.com`
   - **Password:** `StudyPlan123!`
