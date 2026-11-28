# Fullstack E-Commerce Project (`hackathon-fullstack`)

Monorepo full-stack E-Commerce project with a **React + Vite** frontend and a **Node.js + Express + MongoDB** backend.

## Project Structure

```text
hackathon-fullstack/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── validations/
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   └── vercel.json
│
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js** v18+ (tested with v24.15.0)
- **npm**
- **MongoDB** (local instance or MongoDB Atlas connection string)

---

## 1. Backend Setup (`backend/`)

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure `backend/.env` (see `backend/.env.example`):
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/hackathon_db
   JWT_SECRET=your_super_secret_key
   CLIENT_URL=http://localhost:5173
   ```
4. Start the backend server:
   ```bash
   # Development mode (with nodemon)
   npm run dev

   # Production mode
   npm start
   ```
   - API base URL: `http://localhost:5000`
   - Health check: `http://localhost:5000/api/health`
   - Swagger docs: `http://localhost:5000/api-docs`

---

## 2. Frontend Setup (`frontend/`)

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure `frontend/.env` (see `frontend/.env.example`):
   ```env
   VITE_API_URL=http://localhost:5000
   ```
4. Start the Vite development server:
   ```bash
   npm run dev
   ```
   - Frontend URL: `http://localhost:5173`

---

## Notes on API Communication

- The frontend uses **Axios** (`frontend/src/services/api.js`) configured with `import.meta.env.VITE_API_URL`.
- CORS is enabled in `backend/server.js` using `CLIENT_URL` from `backend/.env`.
