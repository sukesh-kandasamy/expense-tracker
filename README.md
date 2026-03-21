# 💸 Trackr — Expense Tracker

A modern, full-stack personal finance app to track expenses, manage budgets, and gain spending insights — with AI chat, email budget alerts, and real-time notifications.

Built with **React 18 + Vite**, **FastAPI**, and **MongoDB**.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔐 **Authentication** | JWT-based signup & login with bcrypt password hashing |
| 📊 **Dashboard** | Monthly trend bar chart, category breakdown pie chart, top spending summaries |
| ➕ **Add Expense** | Log expenses with amount, category, date, description, and payment method |
| 📋 **Transactions** | Paginated, sortable, filterable transaction table with inline edit & **bulk delete** |
| 🏷️ **Categories** | Pre-built + custom categories with emoji icons and color labels |
| 💰 **Budgets** | Set monthly/category budgets with visual progress bars and automated alerts |
| 🗑️ **Recycle Bin** | Soft-delete with restore and permanent-delete support |
| 🤖 **AI Chatbot** | Built-in Trackr Assistant powered by Gemini for spending Q&A |
| 📧 **Budget Alerts** | Automated email notifications via Gmail SMTP when budgets are exceeded |
| 🌐 **Currency Settings** | Per-user currency preference (USD, INR, EUR) applied across the entire app and emails |

---

## 🖼️ Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Add Expense
![Add Expense](screenshots/add_expense.png)

### Transactions
![Transactions](screenshots/transactions.png)

### Bulk Delete Transactions
![Bulk Delete](screenshots/transactions_bulk_delete.png)

### Categories
![Categories](screenshots/categories.png)

### Budgets
![Budgets](screenshots/budgets_with_data.png)

### Set Budget Modal
![Set Budget Modal](screenshots/set_budget_modal.png)

### Settings
![Settings](screenshots/settings.png)

### Recycle Bin
![Recycle Bin](screenshots/recycle_bin.png)

### AI Chatbot
![Chatbot](screenshots/chatbot.png)

### Budget Alert Email
![Budget Alert Email](screenshots/budget_alert_email.png)

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite, Tailwind CSS, Chart.js, Lucide Icons |
| **Backend** | Python 3.10+, FastAPI, Uvicorn |
| **Database** | MongoDB (Motor async driver) |
| **Auth** | JWT (`python-jose`) + bcrypt password hashing |
| **AI** | Google Gemini API (via LangChain) |
| **Email** | Python `smtplib` with Gmail SMTP |
| **Charts** | Chart.js via `react-chartjs-2` |

---

## 🚀 Getting Started

### Prerequisites

- **Python** 3.10+
- **Node.js** 18+
- **MongoDB** running locally on `localhost:27017`
- A **Gmail account** with an App Password (for email alerts)
- A **Gemini API key** (for the AI chatbot)

---

### 1. Clone the Repository

```bash
git clone https://github.com/sukesh-kandasamy/expense-tracker.git
cd expense-tracker
```

---

### 2. Backend Setup

```bash
cd backend
pip install -r requirements.txt
```

Create a `.env` file in the `backend/` directory:

```env
GEMINI_API_KEY=your_gemini_api_key_here
EMAIL_ADDRESS=your_gmail@gmail.com
EMAIL_PASSWORD=your_gmail_app_password
```

> **Note:** Use a [Gmail App Password](https://myaccount.google.com/apppasswords) — not your regular account password. You must have 2-Step Verification enabled.

Start the backend server:

```bash
python main.py
```

Or with uvicorn directly:

```bash
uvicorn main:app --reload
```

API docs: `http://localhost:8000/docs`

---

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 📁 Project Structure

```
expense-tracker/
├── backend/
│   ├── main.py                  # FastAPI app entry point
│   ├── requirements.txt
│   ├── config/
│   │   └── settings.py          # Environment variable loader
│   ├── database/
│   │   └── connection.py        # MongoDB async connection
│   ├── models/                  # Database query functions
│   │   ├── user_model.py
│   │   ├── expense_model.py
│   │   ├── budget_model.py
│   │   └── category_model.py
│   ├── schemas/                 # Pydantic request/response schemas
│   ├── controllers/             # Business logic
│   │   ├── auth_controller.py
│   │   ├── expense_controller.py
│   │   ├── budget_controller.py # Includes email alert sending
│   │   └── ...
│   ├── routers/                 # FastAPI route definitions
│   ├── middleware/
│   │   └── auth_middleware.py   # JWT verification
│   └── templates/
│       └── email/
│           └── budget.html      # HTML email template
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js        # Axios instance
│   │   ├── components/          # Reusable UI components
│   │   ├── context/
│   │   │   └── AuthContext.jsx  # Auth state management
│   │   ├── pages/               # Route-level page components
│   │   └── utils/
│   │       └── formatters.js    # Currency & date helpers
│   └── index.html
├── screenshots/                 # App screenshots for README
└── README.md
```

---

## 🔑 Environment Variables

| Variable | Description |
|---|---|
| `GEMINI_API_KEY` | Google Gemini API key for the AI chatbot |
| `EMAIL_ADDRESS` | Gmail address used to send budget alert emails |
| `EMAIL_PASSWORD` | Gmail App Password (not your account password) |

---

## 📬 Budget Alerts

When a user's spending exceeds their configured budget for a category, the system:

1. **Automatically detects** the overage when an expense is added
2. **Sends an HTML email** via Gmail SMTP using `smtplib`
3. The email uses the user's **currency setting** (USD/INR/EUR) from the database
4. Email is dispatched in a **background thread** so it doesn't block the API response

---

## 💡 Key Highlights

- **Bulk Delete**: Select multiple transactions with checkboxes and delete them all at once
- **Soft Delete / Recycle Bin**: Deleted expenses are moved to a recycle bin and can be restored
- **Currency-aware**: All amounts throughout the app adapt to the user's selected currency
- **Responsive Design**: Works seamlessly on desktop and mobile
- **AI Assistant**: Ask the chatbot natural language questions about your spending

---

## 📄 License

MIT License — feel free to use, modify, and distribute.
