import os
from pathlib import Path
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parent.parent
PROJECT_ROOT = BASE_DIR.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(BASE_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    APP_NAME: str = "PRERANA API"
    APP_ENV: str = "development"
    HOST: str = "0.0.0.0"
    PORT: int = 8000

    # CORS
    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173"

    # Supabase / PostgreSQL (placeholders allowed; falls back to local SQLite if not configured)
    SUPABASE_URL: str = "https://your-project-ref.supabase.co"
    SUPABASE_SERVICE_ROLE_KEY: str = "your-supabase-service-role-key"
    SUPABASE_ANON_KEY: str = "your-supabase-anon-key"
    DATABASE_URL: str = ""

    # Local fallback SQLite path when Supabase credentials are placeholders
    LOCAL_DB_PATH: str = str(BASE_DIR / "prerna_local.db")

    # ML Model path
    ML_MODEL_PATH: str = str(PROJECT_ROOT / "ml model" / "prerna_model.pkl")

    # Built React frontend directory (served by FastAPI in production)
    FRONTEND_DIST_DIR: str = str(PROJECT_ROOT / "frontend" / "dist")

    # Public base URL for email links (e.g. unsubscribe links)
    PUBLIC_BASE_URL: str = "https://prerana-wy22.onrender.com"
    UNSUBSCRIBE_SECRET: str = ""

    # Daily Deadline Reminder Email (SMTP)
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USER: str = "your-email@gmail.com"
    SMTP_PASSWORD: str = "your-app-password"
    SMTP_FROM_EMAIL: str = "PRERANA Alerts <your-email@gmail.com>"
    SMTP_USE_TLS: bool = True
    REMINDER_WINDOW_DAYS: int = 7
    REMINDER_CRON_HOUR: int = 9
    REMINDER_CRON_MINUTE: int = 0
    ENABLE_SCHEDULER: bool = True

    # Permitted External Opportunity Collector (Remotive Public API)
    COLLECTOR_SOURCE_URL: str = "https://remotive.com/api/remote-jobs?limit=15"
    COLLECTOR_TIMEOUT_SECONDS: int = 15

    @property
    def public_base_url(self) -> str:
        raw = (
            os.getenv("PUBLIC_BASE_URL")
            or os.getenv("RENDER_EXTERNAL_URL")
            or self.PUBLIC_BASE_URL
        )
        return raw.strip().rstrip("/")

    @property
    def unsubscribe_signing_key(self) -> str:
        return (
            self.UNSUBSCRIBE_SECRET.strip()
            or self.SUPABASE_SERVICE_ROLE_KEY.strip()
            or f"{self.APP_NAME}-prerana-unsubscribe"
        )

    @property
    def cors_origins_list(self) -> List[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]

    @property
    def is_supabase_configured(self) -> bool:
        has_db_url = bool(
            self.DATABASE_URL
            and "your-" not in self.DATABASE_URL
            and "placeholder" not in self.DATABASE_URL.lower()
        )
        has_rest = bool(
            self.SUPABASE_URL
            and self.SUPABASE_SERVICE_ROLE_KEY
            and "your-project-ref" not in self.SUPABASE_URL
            and "your-supabase" not in self.SUPABASE_SERVICE_ROLE_KEY
        )
        return has_db_url or has_rest

    @property
    def is_smtp_configured(self) -> bool:
        return bool(
            self.SMTP_HOST
            and self.SMTP_USER
            and self.SMTP_PASSWORD
            and "your-email" not in self.SMTP_USER
            and "your-app-password" not in self.SMTP_PASSWORD
        )


settings = Settings()
