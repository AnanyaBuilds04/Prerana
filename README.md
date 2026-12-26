# PRERANA — Student Opportunity Intelligence Platform

**Right Opportunity. Right Student. Right Time.**

PRERANA brings student opportunities (internships, scholarships, hackathons, research fellowships, competitions) into one place, scores them using a trained Machine Learning model (`scikit-learn==1.6.1`), explains rule-based eligibility (year, branch, CGPA, skills, location, experience), highlights urgent deadlines, and sends daily deadline reminder emails.

---

## Project Structure

```text
Prerna/
├── frontend/               # React + TypeScript + Vite UI (VITE_USE_MOCK=false)
├── backend/                # FastAPI REST API, ML scoring, eligibility, NLP, reminders, collector
│   ├── app/
│   │   ├── main.py         # FastAPI entry point, CORS, startup ML load, daily scheduler
│   │   ├── config.py       # Settings loaded from backend/.env
│   │   ├── database.py     # Supabase (PostgreSQL) repository + local SQLite fallback
│   │   ├── schemas.py      # Pydantic models matching frontend/src/types/index.ts
│   │   ├── routers/        # /api/students, /api/opportunities, /api/matches, /api/saved, /api/reminders, /api/ingestion
│   │   └── services/       # ml_service, eligibility_service, nlp_service, reminder_service, collector_service
│   ├── sql/
│   │   ├── schema.sql      # PostgreSQL / Supabase table definitions
│   │   └── seed.sql        # SQL seed generated from frontend/src/data/*.json
│   ├── scripts/seed_db.py  # Script to regenerate seed.sql & seed the database
│   └── tests/test_api.py   # Automated backend test suite
└── ml model/
    ├── prerna_model.pkl    # Pre-trained LogisticRegression model (loaded once at startup)
    ├── PRERNA_train_model.ipynb
    └── opportunities.csv   # Kept separate from database seeding
```

---

## 1. Supabase (PostgreSQL) Setup (Beginner Guide)

1. Go to [https://supabase.com](https://supabase.com) and sign in / create a free account.
2. Click **New Project**, choose a name (e.g. `prerna-db`), set a database password, and click **Create new project**.
3. Wait ~1 minute for the project to finish provisioning.
4. Open **SQL Editor** in the left sidebar → click **New query**.
5. Copy the entire contents of [`backend/sql/schema.sql`](backend/sql/schema.sql), paste it into the editor, and click **Run**.
6. Next, open another **New query**, copy the entire contents of [`backend/sql/seed.sql`](backend/sql/seed.sql), paste it, and click **Run** to seed `students`, `opportunities`, and `saved_items` from `frontend/src/data/*.json`.
7. Go to **Project Settings → API** and copy:
   - **Project URL** → paste into `SUPABASE_URL` in `backend/.env`
   - **service_role (secret)** key → paste into `SUPABASE_SERVICE_ROLE_KEY` in `backend/.env`
   - **anon (public)** key → paste into `SUPABASE_ANON_KEY` in `backend/.env`

> **Security note:** Never put `SUPABASE_SERVICE_ROLE_KEY` or any `.env` secret inside `frontend/` or commit `.env` to GitHub. `backend/.gitignore` already ignores `.env`.
>
> **Local fallback:** If you haven't filled in Supabase keys yet (placeholders remain in `backend/.env`), the backend automatically uses a local SQLite database (`backend/prerna_local.db`) seeded with the exact same JSON data so you can run and test the entire app immediately.

---

## 2. Daily Deadline Email Setup (SMTP)

PRERANA checks saved opportunities closing within `REMINDER_WINDOW_DAYS` (default: 7 days) and sends daily email reminders to the student's `email` address. Duplicate emails on the same day are prevented using the `deadline_reminder_logs` table (`UNIQUE(student_id, opportunity_id, sent_date)`).

### Using Gmail (Recommended for Testing)
1. Go to your Google Account → **Security** → enable **2-Step Verification**.
2. Search for **App Passwords** in your Google Account settings.
3. Create an App Password named `PRERANA` and copy the 16-character password.
4. Update `backend/.env`:
   ```env
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your.real.email@gmail.com
   SMTP_PASSWORD=your-16-char-app-password
   SMTP_FROM_EMAIL=PRERANA Alerts <your.real.email@gmail.com>
   SMTP_USE_TLS=true
   ```

> **Dry-run mode:** While `SMTP_USER` / `SMTP_PASSWORD` still contain placeholders, PRERANA logs reminder emails to the backend console and records them in `deadline_reminder_logs` without crashing. You can also trigger reminders anytime via `POST http://localhost:8000/api/reminders/send-daily`.

---

## 3. Running Backend and Frontend

### Prerequisites
- Python 3.11+
- Node.js 20+ and npm

### Step 1: Start the Backend (FastAPI + ML)
Open a terminal in the project root (`Prerna`):

```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

*(If creating the virtual environment on a fresh machine: `python -m venv .venv`, then `.\.venv\Scripts\pip.exe install -r requirements.txt`)*

Verify the backend is running:
- Health check: [http://localhost:8000/api/health](http://localhost:8000/api/health)
- Interactive Swagger API Docs: [http://localhost:8000/docs](http://localhost:8000/docs)

### Step 2: Start the Frontend (React + Vite)
Open a second terminal in the project root (`Prerna`):

```powershell
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser. `frontend/.env` has `VITE_USE_MOCK=false` and `VITE_API_BASE_URL=http://localhost:8000`, so all profile, opportunity, ML match, saved, application, and notification calls go directly to FastAPI.

---

## 4. Key Features & Endpoints

- **ML Matching (`scikit-learn==1.6.1`)**: Loads `ml model/prerna_model.pkl` once at startup and uses the exact `make_features()` function from `PRERNA_train_model.ipynb`. Match score equals `round(predict_proba * 100)`.
- **NLP Term Matching**: Matches related skills and interests (e.g., `ML` ↔ `Machine Learning`, `AI` ↔ `Artificial Intelligence`, `NLP` ↔ `Natural Language Processing`, `JS` ↔ `JavaScript`, `k8s` ↔ `Kubernetes`).
- **Rule-Based Eligibility**: Checks `year`, `branch`, `cgpa`, `skills`, `location`, and `experience`, returning matched/missing criteria, mandatory ineligibility flags, and flexible CGPA advisories.
- **Permitted Opportunity Collection & Approval Queue**:
  - Uses the **Remotive Public API** (`https://remotive.com/api/remote-jobs?limit=15`) with proper User-Agent, source attribution, and original source links (`sourceUrl`, `applyUrl`).
  - Deduplicates by external ID, link, and title+organization.
  - Holds all newly collected items in `approval_status = 'pending'` until you approve them:
    - `POST /api/ingestion/collect` — fetch & queue new items
    - `GET /api/ingestion/pending` — review pending items
    - `POST /api/ingestion/{id}/approve` — publish to student feed
    - `POST /api/ingestion/{id}/reject` — reject item

---

## 5. Testing

Run the backend test suite:
```powershell
backend\.venv\Scripts\python.exe -m pytest backend\tests\test_api.py -v
```
