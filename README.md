# 🛡️ MatriShield — AI Fake Matrimonial Profile Detector

An AI-powered full-stack web application to detect fake and fraudulent matrimonial profiles using NLP, pattern analysis, and machine learning.

---

## 📁 Project Structure

```
matrimonial-detector/
├── frontend/                  # React.js + Tailwind CSS
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── ResultCard.jsx
│   │   │   └── Chatbot.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Analyzer.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   └── AuthPage.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── App.jsx
│   │   ├── index.js
│   │   └── index.css
│   ├── package.json
│   ├── tailwind.config.js
│   └── .env.example
│
├── backend/                   # FastAPI (Python)
│   ├── routes/
│   │   ├── auth.py            # Login / Signup endpoints
│   │   ├── analyze.py         # POST /api/analyze
│   │   └── history.py         # GET /api/history, /api/stats
│   ├── main.py                # FastAPI app entry
│   ├── database.py            # MongoDB connection
│   ├── auth.py                # JWT utilities
│   ├── requirements.txt
│   └── .env.example
│
├── models/
│   └── fake_detector.py       # Core NLP/AI detection logic
│
├── render.yaml                # Render deployment config
├── vercel.json                # Vercel deployment config
└── README.md
```

---

## 🚀 Quick Start — Run Locally

### Prerequisites
- **Node.js** v18+ and npm
- **Python** 3.9+
- **MongoDB** (local or MongoDB Atlas)

---

### 1️⃣ Clone & Setup

```bash
git clone <your-repo-url>
cd matrimonial-detector
```

---

### 2️⃣ Backend Setup (FastAPI)

```bash
# Navigate to project root
cd matrimonial-detector

# Create virtual environment
python -m venv venv

# Activate (Linux/Mac)
source venv/bin/activate

# Activate (Windows)
venv\Scripts\activate

# Install dependencies
pip install -r backend/requirements.txt

# Create environment file
cp backend/.env.example backend/.env
# Edit backend/.env and set MONGODB_URL
```

**Start the backend server:**
```bash
cd matrimonial-detector
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

Backend runs at: **http://localhost:8000**
API Docs (Swagger): **http://localhost:8000/docs**

---

### 3️⃣ Frontend Setup (React)

```bash
# Open a new terminal
cd matrimonial-detector/frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
# Edit .env: set REACT_APP_API_URL=http://localhost:8000

# Start React development server
npm start
```

Frontend runs at: **http://localhost:3000**

---

### 4️⃣ MongoDB Setup

**Option A — Local MongoDB:**
```bash
# Install MongoDB Community Edition
# https://www.mongodb.com/docs/manual/installation/

# Start MongoDB
mongod --dbpath /data/db

# Set in backend/.env:
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=matrimonial_detector
```

**Option B — MongoDB Atlas (Cloud, Free Tier):**
1. Go to https://cloud.mongodb.com
2. Create a free cluster
3. Get your connection string
4. Set in backend/.env:
```
MONGODB_URL=mongodb+srv://username:password@cluster.mongodb.net/
```

> **Note:** The app runs in **demo mode** (in-memory storage) if MongoDB is unavailable, so you can test without a database.

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/signup` | Register new user |
| POST | `/auth/login` | Login, get JWT token |
| GET | `/auth/me` | Get current user info |
| POST | `/api/analyze` | Analyze a profile |
| POST | `/api/analyze/image` | Analyze profile image |
| POST | `/api/report/{id}` | Report a profile |
| GET | `/api/history` | Fetch scan history |
| GET | `/api/history/{id}` | Get specific scan |
| GET | `/api/stats` | Get user statistics |
| GET | `/health` | Health check |

---

## 🧠 AI Detection Logic

The `FakeProfileDetector` in `models/fake_detector.py` performs:

### 1. Keyword Analysis (up to 60 points)
Detects 6 categories of suspicious keywords:
- **Financial Fraud**: money transfer, bitcoin, western union
- **Urgency Tactics**: urgent, asap, act now, hurry
- **Romance Scam**: oil rig, military deployed, UN mission
- **Suspicious Contact**: WhatsApp only, avoid family, keep secret
- **Unrealistic Claims**: billionaire, royal family, private jet
- **Identity Evasion**: camera broken, can't video call, always traveling

### 2. Pattern Analysis (up to 30 points)
- Excessive capital letters (SCAM INDICATORS)
- Multiple exclamation marks (!!)
- Phone numbers embedded in bio
- External URLs/links in bio
- Special character abuse

### 3. Profile Completeness (up to 35 points)
- Very short or excessively long bio
- Age outside normal range
- Income inconsistent with occupation
- Suspicious contact preferences

### 4. Legitimacy Signals (up to -20 deduction)
- Family-oriented language
- Traditional values mentioned
- Willingness to meet in person
- Horoscope/caste matching references

### Risk Levels
| Score | Level | Action |
|-------|-------|--------|
| 0–34% | 🟢 Low | Standard precautions |
| 35–64% | 🟡 Medium | Verify carefully |
| 65–100% | 🔴 High | Do NOT proceed |

---

## 🌐 Deployment

### Deploy Frontend to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy from frontend directory
cd frontend
vercel --prod

# Set environment variable in Vercel dashboard:
# REACT_APP_API_URL = https://your-backend.onrender.com
```

### Deploy Backend to Render

1. Push code to GitHub
2. Go to https://render.com → New Web Service
3. Connect your repository
4. Configure:
   - **Build Command:** `pip install -r backend/requirements.txt`
   - **Start Command:** `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`
5. Add environment variables:
   - `MONGODB_URL` — your MongoDB Atlas URL
   - `SECRET_KEY` — a random secret string
   - `DATABASE_NAME` — `matrimonial_detector`

Or use the included `render.yaml` for automatic configuration.

---

## ✨ Features

- 🔍 **NLP Profile Analysis** — 50+ red flag signals
- 📊 **Fake Score (0–100%)** — with color-coded risk levels
- 🛡️ **Trust Score Meter** — multi-dimensional breakdown
- 🖼️ **Image Analysis** — stock photo detection
- 📋 **Explainable Results** — clear reasons for every flag
- 🚩 **Report System** — community-driven fraud reporting
- 📈 **Dashboard** — history and analytics
- 🤖 **AI Chatbot** — assistant for FAQs
- 🔐 **JWT Authentication** — secure login/signup
- 💾 **MongoDB Storage** — persistent scan history
- 📱 **Responsive Design** — works on mobile

---

## 🔧 Troubleshooting

**Backend not connecting:**
```bash
# Check if port 8000 is free
lsof -i :8000

# Run with explicit host
uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```

**MongoDB connection failed:**
- App automatically falls back to in-memory/demo mode
- Check MongoDB is running: `sudo systemctl status mongod`
- Verify connection string in `.env`

**Frontend can't reach backend:**
- Ensure `REACT_APP_API_URL` in `frontend/.env` points to backend
- Check CORS is not blocking (it's open by default in dev)

**npm install fails:**
```bash
# Clear cache and retry
npm cache clean --force
rm -rf node_modules
npm install
```

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/your-feature`
3. Commit changes: `git commit -m 'Add your feature'`
4. Push: `git push origin feature/your-feature`
5. Open a Pull Request

---

## 📄 License

MIT License — free to use, modify, and distribute.

---

## ⚠️ Disclaimer

MatriShield is an AI-powered tool to assist in detecting potentially fake profiles. It is not 100% accurate and should be used as one of many precautions. Always verify identities through video calls, involve family members, and meet in public places before making any matrimonial decisions. Never send money to someone you haven't met in person.
