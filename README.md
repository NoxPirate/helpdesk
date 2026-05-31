# 🎫 Helpdesk — Ticket Management System

A full-stack, lightweight ticket management platform designed with an elegant, modern dark glassmorphic interface. It enables users to submit requests and support teams to track, categorize, and manage issues in real-time with internal note history.

**🔗 Live Demo:** [helpdesk-zeta-nine.vercel.app](https://helpdesk-zeta-nine.vercel.app)

---

## ⚡ Features

- 🎯 **Simple Ticket Lifecycle** — Submit issues instantly; track progress from *Open* to *Closed*.
- 💬 **Timeline & Notes** — Add internal notes and view a chronological history of status changes.
- 🔍 **Smart Search & Filters** — Debounced keyword search across names/descriptions and status filtering.
- 🎨 **Glassmorphic UI** — High-performance React app with a premium, fully responsive frosted dark aesthetic.

---

## 🛠️ Technology Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS
- **Backend:** FastAPI (Python), SQLite
- **Deployment:** Vercel (Frontend) + Railway (Backend)

---

## 🚀 Quick Start

### 1. Clone the repository
```bash
git clone https://github.com/NoxPirate/helpdesk.git
cd helpdesk
```

### 2. Run the Backend
```bash
cd backend
pip install -r requirements.txt
python -m uvicorn main:app
```
*API runs at `http://localhost:8000` with interactive docs at `/docs`*

### 3. Run the Frontend
```bash
cd ../frontend
npm install
npm run dev
```
*App runs at `http://localhost:5173`*

---

## 🌐 Production Deployment

- **Backend:** Deployed on **Railway** (running FastAPI + SQLite in WAL mode)
- **Frontend:** Hosted on **Vercel** (Vite SPA with `VITE_API_URL` environment variable pointing to the backend API)
