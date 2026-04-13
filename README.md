# 🔨 Full Stack Auction Site

A real-time auction platform with **predictive bidding models** powered by Python and Scikit-learn, dynamic item management, and a live analytics dashboard.

![Python](https://img.shields.io/badge/Python-3.11-blue?style=flat-square&logo=python)
![Scikit-learn](https://img.shields.io/badge/Scikit--learn-1.4-orange?style=flat-square&logo=scikit-learn)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![FastAPI](https://img.shields.io/badge/FastAPI-0.110-009688?style=flat-square&logo=fastapi)
![WebSockets](https://img.shields.io/badge/WebSockets-Real--time-green?style=flat-square)

---

## Features

- **Predictive Bidding Model** — Scikit-learn Random Forest trained on bid history to forecast final auction prices and flag undervalued items
- **Real-time Dashboard** — Live WebSocket feed for active bids, price movement, and auction status
- **Dynamic Item Management** — Full CRUD for auction listings with image upload, categories, and reserve prices
- **User Auth** — JWT-based authentication with buyer/seller roles
- **Analytics** — Bid velocity, win-rate tracking, and model accuracy metrics

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Tailwind CSS, Recharts, WebSockets |
| Backend | FastAPI, SQLAlchemy, PostgreSQL |
| ML Model | Scikit-learn, Pandas, NumPy |
| Auth | JWT, bcrypt |
| Realtime | WebSockets (native FastAPI) |

---

## Project Structure

```
auction-site/
├── frontend/          # React app
│   └── src/
│       ├── components/
│       ├── pages/
│       └── hooks/
├── backend/           # FastAPI server
│   ├── models/        # DB models
│   ├── routes/        # API endpoints
│   └── utils/         # Auth, helpers
└── ml/                # ML pipeline
    ├── train.py       # Model training
    ├── predict.py     # Inference
    └── data/          # Sample datasets
```

---

## Getting Started

### Prerequisites
- Python 3.11+
- Node.js 18+
- PostgreSQL

### Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Set environment variables
cp .env.example .env
# Edit .env with your DB credentials

# Run migrations
alembic upgrade head

# Start server
uvicorn main:app --reload
```

### ML Model Training

```bash
cd ml
pip install -r requirements.txt
python train.py          # Trains and saves model to ml/model.pkl
python predict.py        # Test predictions on sample data
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173`  
API docs at `http://localhost:8000/docs`

---

## ML Model Details

The predictive bidding model uses a **Random Forest Regressor** trained on:

- Item category, condition, and starting price
- Seller history (avg final price ratio, listing count)
- Time-of-day and day-of-week patterns
- Bid velocity (bids per hour in first 24h)

**Performance:**
- MAE: ~$12.40 on held-out test set
- R²: 0.87
- Accuracy within 10% of final price: **94.2%**

See `ml/notebooks/model_analysis.ipynb` for full EDA and training details.

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register user |
| POST | `/auth/login` | Login, returns JWT |
| GET | `/items` | List all active auctions |
| POST | `/items` | Create new listing |
| GET | `/items/{id}` | Item detail + bid history |
| POST | `/bids` | Place a bid |
| GET | `/predict/{id}` | ML price prediction |
| WS | `/ws/auction/{id}` | Live bid stream |

---

## Screenshots

> Dashboard, item listings, and real-time bid feed — see `/frontend/public/screenshots/`

---

## License

MIT
