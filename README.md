# AI Knowledge DNA – Academic Genome & Digital Learning Twin Platform

> **"Every Student Has a Unique Academic Genome."**
>
> A state-of-the-art startup-level MVP and final year Computer Science engineering mega-project (2026–2030) that creates digital twins of students, diagnoses topic knowledge gaps, schedules adaptive study plans, and forecasts career profiles using machine learning.

---

## 🚀 Key Modules
1. **Academic Genome Generator**: Evaluates and visualizes student cognitive capacity across 8 core genes (Logic, Coding, Memory, Math, Communication, Creativity, Consistency, and Problem Solving) on an interactive spider radar chart.
2. **Knowledge Gap Diagnostic Analyzer**: Maps subject dependencies and recursively traces prerequisite failures to find the root cause of weak topics (e.g. DBMS Normalization issues caused by low Math/Logic mappings).
3. **Digital Learning Twin Simulator**: Runs predictive regression loops charting a student's grade curve relative to daily study hours.
4. **Exam Prediction Engine**: Combines study habits, attendance, and quiz averages in a Random Forest ML model to forecast final exam grades.
5. **Knowledge Decay Predictor**: Implements the Ebbinghaus Forgetting Curve mathematical equation ($R = e^{-t/S}$) to compute retention degradation and schedule timely reviews.
6. **AI Tutor Chatbot**: Interactive bot guiding students step-by-step through weak normal forms (1NF, 2NF, 3NF) using conversational triggers.
7. **Adaptive Study Planner**: Auto-generates checkbox calendars prioritizing weak subjects.
8. **AI Resume & Career Genome**: Analyzes gene statistics to classify best-fit corporate roles (AI Engineer, Cybersecurity, UI/UX, etc.).
9. **Teacher Analytics Dashboard**: Aggregates class genome averages, flags high-risk students (low attendance/grades), and triggers an AI Question generator.
10. **Parent & Admin Dashboards**: Offers remote performance tracking and department-level branch analytical metrics.

---

## 🏗️ Architecture

```text
       ┌─────────────────────────────────────────────────────────┐
       │              React + TypeScript Frontend               │
       │                   (Port 3000 / 5173)                    │
       └────────────────────────────┬────────────────────────────┘
                                    │
                               REST requests
                                    │
       ┌────────────────────────────▼────────────────────────────┐
       │              Node.js Express API Gateway                │
       │                       (Port 5000)                       │
       └──────────────┬────────────────────────────┬─────────────┘
                      │                            │
                  Mongoose                     HTTP / JSON
                      │                            │
       ┌──────────────▼─────────────┐   ┌──────────▼─────────────┐
       │     MongoDB Database       │   │    Python FastAPI      │
       │       (Port 27017)         │   │      (Port 8000)       │
       └────────────────────────────┘   │   (Scikit-Learn ML)    │
                                        └────────────────────────┘
```

---

## 🔑 Demo Access Credentials
Use these pre-seeded users directly on the login card to explore different views instantly:
- **Student View**: `student@dna.com` / `password123`
- **Teacher View**: `teacher@dna.com` / `password123`
- **Parent View**: `parent@dna.com` / `password123`
- **Admin View**: `admin@dna.com` / `password123`

---

## 🛠️ Installation & Setup

### Option A: Local Dev Run (Recommended for testing)

#### 1. Setup & Launch AI Microservice
Make sure Python 3.10+ is installed:
```bash
# Navigate to AI folder
cd ai

# Create virtual environment
python -m venv venv
# Activate virtual environment (Windows)
.\venv\Scripts\activate
# Activate virtual environment (macOS/Linux)
source venv/bin/activate

# Install requirements
pip install -r requirements.txt

# Start FastAPI server
uvicorn main:app --reload --port 8000
```

#### 2. Setup & Launch Node.js Backend Gateway
Make sure MongoDB is running locally on port 27017:
```bash
# Navigate to backend folder
cd backend

# Install dependencies
npm install

# Start Express server (with automatic database seeding)
npm run dev
```

#### 3. Setup & Launch React Frontend
```bash
# Navigate to frontend folder
cd frontend

# Install dependencies
npm install --legacy-peer-deps

# Start Vite server
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

### Option B: Docker Compose Run (One-Command Deployment)
If you have Docker and Docker Compose installed:
```bash
# Build and start all services (MongoDB, Neo4j, Python AI, Node Backend, React Frontend)
docker-compose up --build
```
- Frontend: [http://localhost:3000](http://localhost:3000)
- Node Backend: [http://localhost:5000](http://localhost:5000)
- Python AI Service: [http://localhost:8000](http://localhost:8000)
- Neo4j Browser: [http://localhost:7474](http://localhost:7474) (User: `neo4j`, Password: `password123`)
