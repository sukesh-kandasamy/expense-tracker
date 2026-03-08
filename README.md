# Expense Tracker

A full-stack expense tracking application built with **React**, **FastAPI**, and **MongoDB**.

## Features

- **User Authentication** — Signup & login with JWT tokens
- **Dashboard** — Total/monthly expenses, category breakdown (pie chart), monthly trends (bar chart), budget alerts
- **Add Expense** — Amount, category, date, description, payment method
- **Transaction History** — Paginated, sortable, filterable list of all expenses
- **Categories** — Pre-defined + custom categories with emoji icons and colors
- **Budget Management** — Monthly/category budgets with progress tracking and alerts

## Tech Stack

| Layer    | Technology                      |
|----------|---------------------------------|
| Frontend | React 18 (Vite)                 |
| Backend  | Python / FastAPI                |
| Database | MongoDB (Motor async driver)    |
| Auth     | JWT (python-jose + bcrypt)      |
| Charts   | Chart.js via react-chartjs-2    |

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+
- MongoDB running on `localhost:27017`

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

API docs available at `http://localhost:8000/docs`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Project Structure

```
expense-tracker/
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── config/
│   ├── database/
│   ├── models/
│   ├── schemas/
│   ├── controllers/
│   ├── routers/
│   └── middleware/
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── utils/
│   └── index.html
└── README.md
```
