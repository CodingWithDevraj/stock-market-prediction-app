# Stock Market Prediction and Options Analytics Platform

A full-stack AI-powered financial analytics platform that delivers real-time stock market insights, quantitative option pricing, volatility forecasting, and Monte Carlo simulations through an interactive and modern dashboard.

## Live Demo

Frontend: [Stock Market Prediction Frontend](https://stock-market-prediction-app-nine.vercel.app/)

Backend API: [Stock Market Prediction Backend](https://stock-market-prediction-app-eqio.onrender.com)

---

## Overview

This project combines quantitative finance models, machine learning techniques, and modern web technologies to build a professional stock analytics platform capable of:

* Real-time stock tracking
* Black-Scholes option pricing
* Greeks calculation
* GARCH-based volatility forecasting
* Monte Carlo simulations
* Interactive financial visualizations
* Multi-stock watchlist management

The application is designed with scalable frontend-backend architecture using React and FastAPI.

---

## Features

### Real-Time Stock Analytics

* Live stock price tracking using Yahoo Finance API
* Dynamic watchlist management
* Real-time ticker updates
* Interactive candlestick visualizations

### Quantitative Finance Models

* Black-Scholes option pricing model
* Call and put option valuation
* Greeks calculation:

  * Delta
  * Gamma
  * Vega
  * Theta

### Volatility Forecasting

* GARCH(1,1) volatility prediction
* Historical volatility analysis
* Volatility trend visualization
* Market regime analysis

### Monte Carlo Simulation Engine

* Option pricing using stochastic simulations
* Simulation path visualization
* Distribution analysis
* Confidence interval estimation
* Convergence tracking

### Modern UI/UX

* Responsive dashboard
* Glassmorphism-based design
* Real-time analytics panels
* Interactive charts and controls
* Smooth user experience

---

## Tech Stack

### Frontend

* React.js
* Vite
* Axios
* React Router
* Recharts

### Backend

* FastAPI
* Python
* Uvicorn

### Financial & ML Libraries

* NumPy
* Pandas
* SciPy
* ARCH
* yFinance

### Deployment

* Frontend: [Vercel](https://stock-market-prediction-app-nine.vercel.app/)
* Backend: [Render](https://stock-market-prediction-app-eqio.onrender.com)

---

## System Architecture

```text
React Frontend (Vercel)
        ↓
FastAPI Backend (Render)
        ↓
Financial Models + ML Engine
        ↓
Yahoo Finance Market Data
```

---

## API Endpoints

| Endpoint      | Description                        |
| ------------- | ---------------------------------- |
| `/stock`      | Fetch stock details and chart data |
| `/live_price` | Get real-time stock price          |
| `/price`      | Black-Scholes option pricing       |
| `/volatility` | GARCH volatility forecasting       |
| `/montecarlo` | Monte Carlo option simulation      |

---

## Project Structure

```text
Stock-Market-Prediction-App/
│
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── ...
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│
└── README.md
```

---

## Installation and Setup

### Clone Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd Stock-Market-Prediction-App
```

---

## Backend Setup

### Navigate to Backend

```bash
cd backend
```

### Create Virtual Environment

```bash
python -m venv venv
```

### Activate Virtual Environment

#### Windows

```bash
venv\Scripts\activate
```

#### Linux/Mac

```bash
source venv/bin/activate
```

### Install Dependencies

```bash
pip install -r requirements.txt
```

### Start Backend Server

```bash
uvicorn main:app --reload --port 8000
```

Backend runs on:

```text
http://127.0.0.1:8000
```

---

## Frontend Setup

### Navigate to Frontend

```bash
cd frontend
```

### Install Dependencies

```bash
npm install
```

### Create Environment File

Create `.env` inside frontend folder:

```env
VITE_API_URL=http://127.0.0.1:8000
```

### Start Frontend

```bash
npm run dev
```

Frontend runs on:

```text
http://localhost:5173
```

---

## Mathematical Models Used

### Black-Scholes Model

Used for European option pricing based on:

* Stock price
* Strike price
* Time to maturity
* Risk-free rate
* Volatility

### GARCH(1,1)

Used for:

* Volatility clustering analysis
* Time-series volatility forecasting
* Financial risk estimation

### Monte Carlo Simulation

Used for:

* Stochastic stock path generation
* Probabilistic option pricing
* Confidence interval analysis

---

## Performance Optimizations

* Parallel API requests using `Promise.allSettled`
* Optimized state management
* Polling-based real-time updates
* Efficient chart rendering
* Modular React component architecture

---

## Deployment

### Frontend Deployment

Deployed on:
[Vercel](https://stock-market-prediction-app-nine.vercel.app/)

### Backend Deployment

Deployed on:
[Render](https://stock-market-prediction-app-eqio.onrender.com)

---

## Future Improvements

* Portfolio management system
* Authentication and authorization
* AI-based stock trend prediction
* News sentiment analysis
* Real-time WebSocket streaming
* Crypto market support
* Advanced risk analytics
* Docker containerization
* CI/CD pipeline integration

---

## Author

Devraj Choudhary

LinkedIn:
[Devraj Choudhary LinkedIn](www.linkedin.com/in/devraj-choudhary-3889412bb)

GitHub:
[CodingWithDevraj GitHub](https://github.com/CodingWithDevraj)

---

## License

This project is developed for educational, research, and portfolio purposes.
