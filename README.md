# 💰 BudgetIQ — MERN Budget Tracker

A full-stack personal finance tracker built with MongoDB, Express, React, and Node.js. Track income and expenses, view category breakdowns, and monitor monthly trends through interactive charts.

## Features

- User authentication with JWT (register, login, profile management)
- Add, edit, and delete income/expense transactions
- Filter transactions by type, category, and date range
- Auto-seeded default categories on registration
- Dashboard with monthly summary, balance, and recent activity
- Analytics page with income vs. expense trends, category breakdowns, and balance trend charts
- Customizable currency and monthly budget per user

## Tech Stack

| Layer    | Technology |
|----------|-----------|
| Frontend | React 18, Vite, React Router v6, Recharts, Axios, react-hot-toast, date-fns |
| Backend  | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth     | JWT (jsonwebtoken), bcryptjs |
| Styling  | Vanilla CSS |

## Project Structure

```
budget-tracker/
├── server/
│   ├── index.js
│   ├── .env.example
│   ├── models/        (User, Transaction, Category)
│   ├── controllers/    (auth, transaction, category)
│   ├── routes/         (auth, transactions, categories)
│   └── middleware/      (auth)
│
└── client/
    ├── index.html
    ├── vite.config.js
    ├── .env.example
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── context/    (AuthContext, TransactionContext)
        ├── utils/api.js
        ├── components/
        │   ├── Layout/AppLayout.jsx
        │   └── Transactions/TransactionModal.jsx
        └── pages/      (Login, Register, Dashboard, Transactions, Analytics, Settings)
```

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB running locally, or a MongoDB Atlas connection string

### 1. Backend Setup

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env` and set:
- `MONGO_URI` — your MongoDB connection string
- `JWT_SECRET` — any long random string
- `PORT` — defaults to `5000`

Start the server:
```bash
npm run dev
```
The API runs at `http://localhost:5000`.

### 2. Frontend Setup

```bash
cd client
npm install
cp .env.example .env
npm run dev
```
The app runs at `http://localhost:3000`.

> Both the backend and frontend need to run simultaneously in separate terminals for the app to work.

### 3. Using the App

Open `http://localhost:3000`, register a new account, and start tracking your transactions. Default categories are seeded automatically when you sign up.

## API Reference

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/auth/register | Register a new user |
| POST | /api/auth/login | Log in |
| GET  | /api/auth/me | Get current user profile |
| PUT  | /api/auth/profile | Update profile settings |

### Transactions
| Method | Route | Description |
|--------|-------|-------------|
| GET    | /api/transactions | Get all transactions (supports filters & pagination) |
| POST   | /api/transactions | Create a transaction |
| PUT    | /api/transactions/:id | Update a transaction |
| DELETE | /api/transactions/:id | Delete a transaction |
| GET    | /api/transactions/summary | Get monthly summary and trend data |

### Categories
| Method | Route | Description |
|--------|-------|-------------|
| GET    | /api/categories | Get all categories |
| POST   | /api/categories | Create a category |
| DELETE | /api/categories/:id | Delete a category |

## License

This project is open source and free to use.