# ⚡ Load Balancer Simulator

A web-based simulator that demonstrates how load balancing works across multiple backend servers, with real-time visualization and algorithm comparison.

---

## ✨ Features

- **Two algorithms**: Round Robin and Least Connections
- **Configurable simulation**: Request rate (1–20/s), server count (2–8), max capacity (5–30)
- **Real-time metrics**: Active connections, total requests, avg response time, queue length
- **Overload detection**: Servers highlight red when capacity is exceeded, with queue fallback
- **4 live charts**: Requests per server, active connections, load over time, response times
- **Fairness scoring**: Std-deviation-based distribution quality score (0–100%)
- **Response time simulation**: Load-proportional delay (heavier servers respond slower)

---

## 🗂 Project Structure

```
load-balancer-simulator/
├── backend/
│   ├── server.js              # Express server entry point
│   ├── loadBalancer.js        # Core load balancer orchestrator
│   ├── serverPool.js          # Server pool manager (singleton)
│   ├── algorithms/
│   │   ├── roundRobin.js      # Round Robin algorithm
│   │   └── leastConnections.js# Least Connections algorithm
│   ├── routes/
│   │   └── simulate.js        # REST API routes
│   ├── models/
│   │   └── Server.js          # Server model class
│   ├── utils/
│   │   └── metrics.js         # Fairness & overload helpers
│   └── package.json
│
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── package.json
    └── src/
        ├── main.jsx
        ├── App.jsx             # Root component + polling logic
        ├── components/
        │   ├── Dashboard.jsx   # Server cards grid + aggregate stats
        │   ├── ServerCard.jsx  # Individual server card
        │   ├── Controls.jsx    # Simulation controls panel
        │   └── Charts.jsx      # All Recharts visualizations
        ├── services/
        │   └── api.js          # API wrapper
        └── styles/
            └── index.css       # Tailwind + custom CSS
```

---

## 🚀 Running Locally

### Prerequisites
- Node.js 18+
- npm 9+

### 1. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev        # starts on http://localhost:4000
```

### 2. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev        # starts on http://localhost:5173
```

Open **http://localhost:5173** in your browser.

---

## 🌐 Deployment

### Backend → Render

1. Push the `backend/` folder to GitHub
2. Create a new **Web Service** on [Render](https://render.com)
3. Set:
   - **Build command**: `npm install`
   - **Start command**: `npm start`
   - **Environment variable**: `FRONTEND_URL=https://your-netlify-site.netlify.app`

### Frontend → Netlify

1. Push the `frontend/` folder to GitHub
2. Create a new site on [Netlify](https://netlify.com)
3. Set:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
   - **Environment variable**: `VITE_API_URL=https://your-render-backend.onrender.com`

---

## 📡 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/start-simulation` | Start simulation with config |
| POST | `/api/stop-simulation` | Stop running simulation |
| GET | `/api/status` | Current state + server list |
| GET | `/api/metrics` | Full metrics + charts data |

### POST `/api/start-simulation` Body

```json
{
  "algorithm": "round-robin",
  "requestRate": 5,
  "serverCount": 4,
  "maxCapacity": 10
}
```

---

## 🔬 Algorithm Comparison

| Property | Round Robin | Least Connections |
|----------|------------|-------------------|
| Distribution | Strictly cyclic, even count | Dynamic, based on load |
| Best for | Uniform request processing times | Variable/long-lived connections |
| Fairness | Equal counts, uneven load | Equal load, uneven counts |
| Overload risk | Higher under slow requests | Lower, naturally avoids busy servers |

---

## 🧪 Tips for Interesting Results

- **High rate + low capacity** → trigger overloads and observe queuing behavior
- **Compare algorithms**: run Round Robin at high load, note uneven response times; switch to Least Connections and observe self-balancing
- **Few servers + high rate** → compare fairness scores between algorithms
