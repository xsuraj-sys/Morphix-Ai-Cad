# MORPHIX — AI-Assisted CAD Modeling Platform

An AI-powered full-stack platform for generating 3D CAD models from text prompts, built with **Next.js** (frontend) and **FastAPI + Celery** (backend).

---

## Prerequisites

- **Python 3.12+**
- **Node.js 18+** and **npm**
- **Redis** (required for Celery task queue)

---

## 🔧 Running the Backend

The backend is a FastAPI application located in the `backend/` directory.

### 1. Navigate to the backend directory

```bash
cd backend
```

### 2. Create and activate a virtual environment

```bash
python -m venv venv
source venv/bin/activate        # macOS / Linux
# venv\Scripts\activate         # Windows
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Set up environment variables

Create a `.env` file in the `backend/` directory with the required keys:

```env
GROQ_API_KEY=your_groq_api_key_here
```

### 5. Start Redis (required for Celery)

```bash
redis-server
```

### 6. Start the Celery worker (in a separate terminal)

```bash
cd backend
source venv/bin/activate
celery -A app.core.celery_app worker --loglevel=info
```

### 7. Start the FastAPI server

```bash
uvicorn app.main:app --reload --port 8000
```

The API will be available at **http://localhost:8000**  
API docs (Swagger UI) at **http://localhost:8000/docs**

---

## 🖥️ Running the Frontend

The frontend is a Next.js application located in the `frontend/` directory.

### 1. Navigate to the frontend directory

```bash
cd frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

The app will be available at **http://localhost:3000**

---

## 🚀 Quick Start (Run Everything)

Open **4 separate terminal windows** and run:

| Terminal | Command | Directory |
|----------|---------|-----------|
| 1 | `redis-server` | any |
| 2 | `source venv/bin/activate && celery -A app.core.celery_app worker --loglevel=info` | `backend/` |
| 3 | `source venv/bin/activate && uvicorn app.main:app --reload --port 8000` | `backend/` |
| 4 | `npm run dev` | `frontend/` |

---

## 📁 Project Structure

```
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI entry point
│   │   ├── core/                # Config, DB, Redis, Celery
│   │   ├── routers/             # API routes (generate, jobs, models, auth)
│   │   └── models/              # SQLAlchemy models
│   ├── models/                  # Generated 3D model files
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── app/                     # Next.js app directory
│   ├── package.json
│   └── ...
```

---

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [FastAPI Documentation](https://fastapi.tiangolo.com)
- [Celery Documentation](https://docs.celeryq.dev)
