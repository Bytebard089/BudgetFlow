# BudgetFlow

A full-stack personal finance management app with expense tracking and forecasting.

## Features

The app looks and works like a khata, the red cloth account book Indian shops keep: money in on the left page, money out on the right.

- **One-line entry**: type `chai 60` and it is written down, with the category guessed from the words
- **Edit and cross out**: a crossed-out entry is deleted, and stays on the page with a "Put back" button until you leave
- **A spread for each month**: both totals, where the money went, and what is left
- **All entries**: search, filter by type or category, sort, 20 to a spread
- **Usual month**: average spending over the last three calendar months
- **Accounts**: passwords hashed with bcrypt, sessions with JWT

## Tech Stack

**Frontend:** React, Vite, TailwindCSS, React Router  
**Backend:** Node.js, Express, Prisma ORM  
**Database:** PostgreSQL (Neon)  
**Deployment:** Vercel (frontend), Render (backend)

## Installation

### Prerequisites

- Node.js v16+
- PostgreSQL database

### Backend

```bash
cd backend
npm install
```

Create `.env` file:

```env
DATABASE_URL="your-postgresql-connection-string"
JWT_SECRET="your-secret-key"
PORT=5000
```

Run database setup:

```bash
npx prisma migrate dev --name init
npx prisma generate
npm run dev
```

### Frontend

```bash
cd frontend
npm install
```

Create `.env` file:

```env
VITE_API_URL=http://localhost:5000
```

Start the app:

```bash
npm run dev
```

### Tests

```bash
cd backend && npm test
cd frontend && npm test
```

## API Endpoints

### Auth
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user

### Transactions (Protected)
- `GET /api/transactions` - Get transactions (supports filters)
- `POST /api/transactions` - Create transaction
- `PUT /api/transactions/:id` - Update transaction
- `DELETE /api/transactions/:id` - Delete transaction

### Reports (Protected)
- `GET /api/reports/sma-forecast` - Average spending over three calendar months, each month's total, and the all-time balance

### Query Parameters

| Parameter | Description |
|-----------|-------------|
| type | `Income` or `Expense` |
| startDate | Start date (YYYY-MM-DD) |
| endDate | End date (YYYY-MM-DD) |
| category | Exact category name |
| search | Search in description |
| sortBy | `date` or `amount` |
| sortOrder | `asc` or `desc` |
| page | Page number |
| limit | Items per page |

## Project Structure

```
BudgetFlow/
├── backend/
│   ├── middleware/auth.js
│   ├── prisma/schema.prisma
│   ├── routes/
│   │   ├── auth.js
│   │   ├── transactions.js
│   │   └── reports.js
│   ├── utils/forecast.js
│   └── server.js
├── frontend/
│   └── src/
│       ├── book/         # cover, pages, rows, entry line
│       ├── components/
│       ├── context/
│       ├── pages/
│       └── utils/
└── README.md
```

## Deployment

### Backend (Render)
1. Create Web Service, connect GitHub
2. Build: `npm install && npx prisma generate`
3. Start: `npm start`
4. Add env variables: `DATABASE_URL`, `JWT_SECRET`

### Frontend (Vercel)
1. Import repo, select Vite preset
2. Add `VITE_API_URL` env variable

### Database (Neon)
1. Create project on [neon.tech](https://neon.tech)
2. Copy connection string to backend `DATABASE_URL`

## License

MIT
