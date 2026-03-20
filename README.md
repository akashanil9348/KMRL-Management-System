# KMRL AI Induction System

A full-stack student project for managing and prioritizing train induction decisions for Kochi Metro Rail Limited (KMRL).

The project combines:
- A `React + Vite` frontend dashboard
- A `FastAPI` backend API
- A relational database layer using `SQLAlchemy`
- Basic auth, train records, conflict handling, and export support

## What This Project Shows

This repo is a portfolio-style academic project focused on:
- Full-stack application structure
- Dashboard-based UI design
- REST API development with FastAPI
- Database modeling with SQLAlchemy
- Local development workflow across frontend and backend

## Project Structure

```text
kmrl/
  kmrl-app/       # React frontend
  kmrl-backend/   # FastAPI backend
```

## Features

- Train data management
- Conflict tracking and resolution flow
- User registration and login API
- Excel export endpoint for train records
- Dashboard UI for operations-style monitoring
- Simulation and analytics screens for demo presentation

## Current Status

This project is presentable on GitHub as a student project, but it should be understood as a demo/portfolio build rather than a production-ready system.

Current limitations:
- Some dashboard sections still use mock data in the frontend for presentation purposes
- Authentication is basic and intended for learning/demo use
- No automated test suite has been added yet
- Deployment configuration is not included yet

## Tech Stack

- Frontend: React, Vite, Axios, Recharts, Tailwind CSS
- Backend: FastAPI, SQLAlchemy, Pydantic, Uvicorn
- Database: PostgreSQL via environment variable, with SQLite fallback for local demo use

## How To Run

### Backend

1. Go to `kmrl-backend`
2. Create or activate a Python virtual environment
3. Install dependencies:

```bash
pip install -r requirements.txt
```

4. Create a `.env` file using `.env.example`
5. Start the server:

```bash
uvicorn main:app --reload
```

The backend runs at `http://127.0.0.1:8000`.

### Frontend

1. Go to `kmrl-app`
2. Install dependencies:

```bash
npm install
```

3. Start the frontend:

```bash
npm run dev
```

The frontend runs at `http://127.0.0.1:5173`.

## Environment Variables

Frontend:
- `VITE_API_BASE_URL` optional, defaults to `http://127.0.0.1:8000`

Backend:
- `DATABASE_URL`
- `SECRET_KEY`
- `ALGORITHM`
- `ACCESS_TOKEN_EXPIRE_MINUTES`

## Suggested Next Improvements

- Replace remaining mock dashboard data with API-driven state
- Add tests for backend routes
- Add screenshots to this README
- Add deployment instructions
- Improve role-based access control and validation

## Author Note

This project was built as a learning-focused third-year engineering portfolio project to demonstrate full-stack development skills, UI design, and backend API integration.
