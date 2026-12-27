from contextlib import asynccontextmanager
from pathlib import Path

from apscheduler.schedulers.background import BackgroundScheduler
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.database import db
from app.routers import ingestion, matches, opportunities, reminders, saved, students
from app.services.ml_service import ml_service
from app.services.reminder_service import send_daily_deadline_reminders

scheduler = BackgroundScheduler()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # 1. Load prerna_model.pkl once at startup
    ml_service.load_once()
    # 2. Initialize Supabase or local SQLite fallback and ensure seeded
    db.init()
    # 3. Start daily deadline email reminder scheduler
    if settings.ENABLE_SCHEDULER and not scheduler.running:
        scheduler.add_job(
            send_daily_deadline_reminders,
            trigger="cron",
            hour=settings.REMINDER_CRON_HOUR,
            minute=settings.REMINDER_CRON_MINUTE,
            id="daily_deadline_reminders",
            replace_existing=True,
        )
        scheduler.start()

    yield

    if scheduler.running:
        scheduler.shutdown(wait=False)


app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description="PRERANA Student Opportunity Aggregation, ML Matching, Eligibility & Deadline Reminder API",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(students.router)
app.include_router(opportunities.router)
app.include_router(matches.router)
app.include_router(saved.router)
app.include_router(reminders.router)
app.include_router(ingestion.router)


@app.get("/api/health")
def health_check() -> dict:
    return {
        "status": "ok",
        "databaseMode": db.backend_mode,
        "mlModelLoaded": ml_service.is_loaded,
        "smtpConfigured": settings.is_smtp_configured,
    }


FRONTEND_DIST_DIR = Path(settings.FRONTEND_DIST_DIR).resolve()
FRONTEND_ASSETS_DIR = FRONTEND_DIST_DIR / "assets"
FRONTEND_INDEX_FILE = FRONTEND_DIST_DIR / "index.html"

if FRONTEND_ASSETS_DIR.is_dir():
    app.mount(
        "/assets",
        StaticFiles(directory=str(FRONTEND_ASSETS_DIR)),
        name="frontend-assets",
    )


@app.get("/{full_path:path}", include_in_schema=False)
def serve_spa(full_path: str):
    """
    Serve built frontend static files and fall back to index.html for React Router paths,
    while preserving 404 responses for unknown /api routes.
    """
    if full_path == "api" or full_path.startswith("api/"):
        raise HTTPException(status_code=404, detail="Not Found")

    if full_path:
        candidate = (FRONTEND_DIST_DIR / full_path).resolve()
        if candidate.is_relative_to(FRONTEND_DIST_DIR) and candidate.is_file():
            return FileResponse(candidate)

    if FRONTEND_INDEX_FILE.is_file():
        return FileResponse(
            FRONTEND_INDEX_FILE,
            headers={"Cache-Control": "no-cache, no-store, must-revalidate"},
        )

    raise HTTPException(
        status_code=404,
        detail="Frontend build not found. Run 'npm run build' in frontend/.",
    )
