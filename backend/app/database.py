import json
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional
from uuid import uuid4

from app.config import PROJECT_ROOT, settings
from app.schemas import Opportunity, StudentProfile
from app.services.date_utils import (
    get_days_left,
    get_today_ist,
    is_opportunity_expired,
    normalize_deadline_for_db,
)

try:
    from supabase import Client, create_client
except Exception:
    Client = Any  # type: ignore
    create_client = None  # type: ignore


DEMO_STUDENT_IDS = {"demo-ananya", "alternate-rohan", "alternate-priya"}
PLACEHOLDER_EMAIL_DOMAINS = (
    "example.com",
    "example.edu",
    "example.org",
    "example.net",
    "test.com",
    "invalid",
    "localhost",
    "localhost.localdomain",
)


def is_placeholder_email(email: Optional[str]) -> bool:
    if not email:
        return True
    cleaned = str(email).strip().lower()
    if not cleaned or "@" not in cleaned or any(ch.isspace() for ch in cleaned):
        return True
    domain = cleaned.rsplit("@", 1)[-1]
    if not domain or "." not in domain:
        return True
    return domain in PLACEHOLDER_EMAIL_DOMAINS or any(
        domain.endswith(f".{d}") for d in PLACEHOLDER_EMAIL_DOMAINS
    )


# Re-export shared IST date helpers for callers
get_days_until_deadline = get_days_left


def _load_seed_json() -> tuple[List[Dict[str, Any]], List[Dict[str, Any]]]:
    students_path = PROJECT_ROOT / "frontend" / "src" / "data" / "studentProfiles.json"
    opps_path = PROJECT_ROOT / "frontend" / "src" / "data" / "opportunities.json"

    with open(students_path, "r", encoding="utf-8") as f:
        students = json.load(f)
    with open(opps_path, "r", encoding="utf-8") as f:
        opps = json.load(f)
    return students, opps


def _row_to_student(row: Dict[str, Any]) -> StudentProfile:
    def parse_json(val: Any, default: Any) -> Any:
        if isinstance(val, str):
            return json.loads(val)
        return val if val is not None else default

    return StudentProfile(
        id=row["id"],
        name=row["name"],
        email=row.get("email"),
        branch=row["branch"],
        degree=row["degree"],
        year=int(row["year"]),
        cgpa=float(row["cgpa"]),
        cgpaScale=row.get("cgpa_scale", "10"),
        location=row["location"],
        openToRemote=bool(row.get("open_to_remote", True)),
        skills=parse_json(row.get("skills"), []),
        interests=parse_json(row.get("interests"), []),
        careerGoal=row.get("career_goal", "") or "",
        preferredTypes=parse_json(row.get("preferred_types"), []),
        experienceLevel=row.get("experience_level", "Beginner"),
    )


def _row_to_opportunity(row: Dict[str, Any]) -> Opportunity:
    def parse_json(val: Any, default: Any) -> Any:
        if isinstance(val, str):
            return json.loads(val)
        return val if val is not None else default

    source_name = row.get("source_name") or "official_verified"
    elig_dict = parse_json(row.get("eligibility"), {})
    raw_deadline = row.get("deadline")
    if raw_deadline and str(raw_deadline).strip().lower() != "not specified":
        deadline_str = str(raw_deadline)[:10]
    else:
        deadline_str = "Not specified"

    date_checked_raw = row.get("date_checked") or elig_dict.get("dateChecked")
    date_checked = str(date_checked_raw)[:10] if date_checked_raw else get_today_ist().isoformat()
    posted_str = str(row["posted_at"])[:10] if row.get("posted_at") else date_checked
    official_url = row.get("official_url") or row.get("source_url") or row.get("apply_url")

    return Opportunity(
        id=row["id"],
        title=row["title"],
        organization=row["organization"],
        type=row["type"],
        mode=row["mode"],
        location=row["location"],
        deadline=deadline_str,
        postedAt=posted_str,
        dateChecked=date_checked,
        description=row["description"],
        benefits=parse_json(row.get("benefits"), []),
        applyUrl=official_url,
        officialUrl=official_url,
        skillsRequired=parse_json(row.get("skills_required"), []),
        interestsTags=parse_json(row.get("interests_tags"), []),
        eligibility=elig_dict,
        stipendOrPrize=row.get("stipend_or_prize") or "Not specified",
        sourceName=source_name,
        sourceUrl=row.get("source_url") or official_url,
        approvalStatus=row.get("approval_status", "approved"),
    )


class DatabaseRepository:
    """
    Unified data repository supporting Supabase (PostgreSQL via PostgREST)
    with a transparent local SQLite fallback when Supabase credentials are placeholders.
    """

    def __init__(self) -> None:
        self.backend_mode: str = "local_sqlite"
        self.supabase: Optional[Client] = None
        self.sqlite_path: Path = Path(settings.LOCAL_DB_PATH)

    def init(self) -> None:
        if settings.is_supabase_configured and create_client is not None:
            try:
                self.supabase = create_client(
                    settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY
                )
                # Verify table access
                self.supabase.table("opportunities").select("id").limit(1).execute()
                self.backend_mode = "supabase"
                self._ensure_seeded_supabase()
                return
            except Exception as exc:
                print(f"[DB] Supabase connection failed ({exc}); falling back to local SQLite.")
                self.supabase = None

        self.backend_mode = "local_sqlite"
        self._init_sqlite()
        self._ensure_seeded_sqlite()

    # ------------------------------------------------------------------
    # SQLite Setup & Seeding
    # ------------------------------------------------------------------
    def _get_sqlite_conn(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.sqlite_path)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON")
        return conn

    def _init_sqlite(self) -> None:
        with self._get_sqlite_conn() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS students (
                    id TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    email TEXT,
                    branch TEXT NOT NULL,
                    degree TEXT NOT NULL,
                    year INTEGER NOT NULL,
                    cgpa REAL NOT NULL DEFAULT 7.5,
                    cgpa_scale TEXT NOT NULL DEFAULT '10',
                    location TEXT NOT NULL,
                    open_to_remote INTEGER NOT NULL DEFAULT 1,
                    skills TEXT NOT NULL DEFAULT '[]',
                    interests TEXT NOT NULL DEFAULT '[]',
                    career_goal TEXT NOT NULL DEFAULT '',
                    preferred_types TEXT NOT NULL DEFAULT '[]',
                    experience_level TEXT NOT NULL DEFAULT 'Beginner',
                    is_current INTEGER NOT NULL DEFAULT 0,
                    is_demo INTEGER NOT NULL DEFAULT 0,
                    email_unsubscribed INTEGER NOT NULL DEFAULT 0,
                    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
                );

                CREATE TABLE IF NOT EXISTS opportunities (
                    id TEXT PRIMARY KEY,
                    title TEXT NOT NULL,
                    organization TEXT NOT NULL,
                    type TEXT NOT NULL,
                    mode TEXT NOT NULL,
                    location TEXT NOT NULL,
                    deadline_days_offset INTEGER NOT NULL DEFAULT 0,
                    deadline TEXT,
                    posted_at_days_offset INTEGER NOT NULL DEFAULT 0,
                    posted_at TEXT,
                    date_checked TEXT,
                    description TEXT NOT NULL,
                    benefits TEXT NOT NULL DEFAULT '[]',
                    apply_url TEXT NOT NULL,
                    official_url TEXT,
                    skills_required TEXT NOT NULL DEFAULT '[]',
                    interests_tags TEXT NOT NULL DEFAULT '[]',
                    eligibility TEXT NOT NULL DEFAULT '{}',
                    stipend_or_prize TEXT,
                    source_name TEXT NOT NULL DEFAULT 'official_verified',
                    source_url TEXT,
                    external_id TEXT,
                    approval_status TEXT NOT NULL DEFAULT 'approved',
                    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
                );

                CREATE UNIQUE INDEX IF NOT EXISTS idx_sqlite_opp_source_ext
                    ON opportunities(source_name, external_id)
                    WHERE external_id IS NOT NULL;

                CREATE TABLE IF NOT EXISTS saved_items (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
                    opportunity_id TEXT NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
                    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    UNIQUE(student_id, opportunity_id)
                );

                CREATE TABLE IF NOT EXISTS applications (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
                    opportunity_id TEXT NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
                    status TEXT NOT NULL DEFAULT 'applied',
                    applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    UNIQUE(student_id, opportunity_id)
                );

                CREATE TABLE IF NOT EXISTS deadline_reminder_logs (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
                    opportunity_id TEXT NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
                    sent_date TEXT NOT NULL,
                    recipient_email TEXT NOT NULL,
                    status TEXT NOT NULL DEFAULT 'sent',
                    sent_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    UNIQUE(student_id, opportunity_id, sent_date)
                );
                """
            )
            if "email_unsubscribed" not in {
                r["name"]
                for r in conn.execute("PRAGMA table_info(students)").fetchall()
            }:
                conn.execute(
                    "ALTER TABLE students ADD COLUMN email_unsubscribed INTEGER NOT NULL DEFAULT 0"
                )
            existing_cols = {
                r[1] for r in conn.execute("PRAGMA table_info(opportunities)").fetchall()
            }
            if "date_checked" not in existing_cols:
                conn.execute("ALTER TABLE opportunities ADD COLUMN date_checked TEXT")
            if "official_url" not in existing_cols:
                conn.execute("ALTER TABLE opportunities ADD COLUMN official_url TEXT")

    def _ensure_seeded_sqlite(self) -> None:
        with self._get_sqlite_conn() as conn:
            opp_count = conn.execute("SELECT COUNT(*) FROM opportunities").fetchone()[0]
            student_count = conn.execute("SELECT COUNT(*) FROM students").fetchone()[0]
            if opp_count > 0 and student_count > 0:
                return

            students, opps = _load_seed_json()

            for idx, s in enumerate(students):
                conn.execute(
                    """
                    INSERT OR IGNORE INTO students (
                        id, name, email, branch, degree, year, cgpa, cgpa_scale,
                        location, open_to_remote, skills, interests, career_goal,
                        preferred_types, experience_level, is_current, is_demo
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 1)
                    """,
                    (
                        s["id"],
                        s["name"],
                        None,
                        s["branch"],
                        s["degree"],
                        s["year"],
                        s["cgpa"],
                        s.get("cgpaScale", "10"),
                        s["location"],
                        1 if s.get("openToRemote", True) else 0,
                        json.dumps(s.get("skills", [])),
                        json.dumps(s.get("interests", [])),
                        s.get("careerGoal", ""),
                        json.dumps(s.get("preferredTypes", [])),
                        s.get("experienceLevel", "Beginner"),
                    ),
                )

            for o in opps:
                deadline_db = normalize_deadline_for_db(o.get("deadline"))
                date_checked = o.get("dateChecked") or get_today_ist().isoformat()
                posted_str = o.get("postedAt") or date_checked
                official_url = o.get("officialUrl") or o["applyUrl"]
                elig = dict(o.get("eligibility", {}))
                elig["dateChecked"] = date_checked
                conn.execute(
                    """
                    INSERT OR IGNORE INTO opportunities (
                        id, title, organization, type, mode, location,
                        deadline_days_offset, deadline, posted_at_days_offset, posted_at,
                        date_checked, description, benefits, apply_url, official_url,
                        skills_required, interests_tags, eligibility, stipend_or_prize,
                        source_name, source_url, approval_status
                    ) VALUES (?, ?, ?, ?, ?, ?, 0, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        o["id"],
                        o["title"],
                        o["organization"],
                        o["type"],
                        o["mode"],
                        o["location"],
                        deadline_db,
                        posted_str,
                        date_checked,
                        o["description"],
                        json.dumps(o.get("benefits", [])),
                        official_url,
                        official_url,
                        json.dumps(o.get("skillsRequired", [])),
                        json.dumps(o.get("interestsTags", [])),
                        json.dumps(elig),
                        o.get("stipendOrPrize") or "Not specified",
                        o.get("sourceName") or "official_verified",
                        official_url,
                        "approved",
                    ),
                )

            # Note: Demo students are kept as templates (is_current=0) and are
            # only cloned into a visitor's browser profile ID on explicit demo click.

    def _ensure_seeded_supabase(self) -> None:
        if not self.supabase:
            return
        res_opps = self.supabase.table("opportunities").select("id").limit(1).execute()
        res_studs = self.supabase.table("students").select("id").limit(1).execute()
        if res_opps.data and res_studs.data:
            return

        students, opps = _load_seed_json()
        if not res_studs.data:
            student_rows = []
            for idx, s in enumerate(students):
                student_rows.append(
                    {
                        "id": s["id"],
                        "name": s["name"],
                        "email": None,
                        "branch": s["branch"],
                        "degree": s["degree"],
                        "year": s["year"],
                        "cgpa": s["cgpa"],
                        "cgpa_scale": s.get("cgpaScale", "10"),
                        "location": s["location"],
                        "open_to_remote": s.get("openToRemote", True),
                        "skills": s.get("skills", []),
                        "interests": s.get("interests", []),
                        "career_goal": s.get("careerGoal", ""),
                        "preferred_types": s.get("preferredTypes", []),
                        "experience_level": s.get("experienceLevel", "Beginner"),
                        "is_current": False,
                        "is_demo": True,
                    }
                )
            self.supabase.table("students").upsert(student_rows).execute()

        if not res_opps.data:
            opp_rows = []
            for o in opps:
                deadline_db = normalize_deadline_for_db(o.get("deadline"))
                date_checked = o.get("dateChecked") or get_today_ist().isoformat()
                posted_str = o.get("postedAt") or date_checked
                official_url = o.get("officialUrl") or o["applyUrl"]
                elig = dict(o.get("eligibility", {}))
                elig["dateChecked"] = date_checked
                opp_rows.append(
                    {
                        "id": o["id"],
                        "title": o["title"],
                        "organization": o["organization"],
                        "type": o["type"],
                        "mode": o["mode"],
                        "location": o["location"],
                        "deadline_days_offset": 0,
                        "deadline": deadline_db,
                        "posted_at_days_offset": 0,
                        "posted_at": posted_str,
                        "description": o["description"],
                        "benefits": o.get("benefits", []),
                        "apply_url": official_url,
                        "skills_required": o.get("skillsRequired", []),
                        "interests_tags": o.get("interestsTags", []),
                        "eligibility": elig,
                        "stipend_or_prize": o.get("stipendOrPrize") or "Not specified",
                        "source_name": o.get("sourceName") or "official_verified",
                        "source_url": official_url,
                        "approval_status": "approved",
                    }
                )
            self.supabase.table("opportunities").upsert(opp_rows).execute()

        # Demo students stay inactive until explicitly requested by a visitor.

    # ------------------------------------------------------------------
    # Student Operations (Per-Browser Profile ID, No Global Auto-Demo)
    # ------------------------------------------------------------------
    def get_current_student(self, profile_id: Optional[str] = None) -> Optional[StudentProfile]:
        """Return the student for the given per-browser profile_id, or None if not created yet."""
        if not profile_id:
            return None
        return self.get_student_by_id(profile_id)

    def get_student_by_id(self, student_id: str) -> Optional[StudentProfile]:
        if self.supabase:
            res = (
                self.supabase.table("students")
                .select("*")
                .eq("id", student_id)
                .limit(1)
                .execute()
            )
            return _row_to_student(res.data[0]) if res.data else None

        with self._get_sqlite_conn() as conn:
            row = conn.execute(
                "SELECT * FROM students WHERE id = ?", (student_id,)
            ).fetchone()
            return _row_to_student(dict(row)) if row else None

    def upsert_current_student(
        self, profile: StudentProfile, is_demo: bool = False
    ) -> StudentProfile:
        now_iso = datetime.now(timezone.utc).isoformat()
        if self.supabase:
            payload = {
                "id": profile.id,
                "name": profile.name,
                "email": profile.email,
                "branch": profile.branch,
                "degree": profile.degree,
                "year": profile.year,
                "cgpa": profile.cgpa,
                "cgpa_scale": profile.cgpaScale,
                "location": profile.location,
                "open_to_remote": profile.openToRemote,
                "skills": profile.skills,
                "interests": profile.interests,
                "career_goal": profile.careerGoal,
                "preferred_types": profile.preferredTypes,
                "experience_level": profile.experienceLevel,
                "is_current": False,
                "is_demo": is_demo,
                "updated_at": now_iso,
            }
            res = self.supabase.table("students").upsert(payload).execute()
            return _row_to_student(res.data[0])

        with self._get_sqlite_conn() as conn:
            conn.execute(
                """
                INSERT INTO students (
                    id, name, email, branch, degree, year, cgpa, cgpa_scale,
                    location, open_to_remote, skills, interests, career_goal,
                    preferred_types, experience_level, is_current, is_demo, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
                ON CONFLICT(id) DO UPDATE SET
                    name = excluded.name,
                    email = excluded.email,
                    branch = excluded.branch,
                    degree = excluded.degree,
                    year = excluded.year,
                    cgpa = excluded.cgpa,
                    cgpa_scale = excluded.cgpa_scale,
                    location = excluded.location,
                    open_to_remote = excluded.open_to_remote,
                    skills = excluded.skills,
                    interests = excluded.interests,
                    career_goal = excluded.career_goal,
                    preferred_types = excluded.preferred_types,
                    experience_level = excluded.experience_level,
                    is_current = 0,
                    is_demo = excluded.is_demo,
                    updated_at = excluded.updated_at
                """,
                (
                    profile.id,
                    profile.name,
                    profile.email,
                    profile.branch,
                    profile.degree,
                    profile.year,
                    profile.cgpa,
                    profile.cgpaScale,
                    profile.location,
                    1 if profile.openToRemote else 0,
                    json.dumps(profile.skills),
                    json.dumps(profile.interests),
                    profile.careerGoal,
                    json.dumps(profile.preferredTypes),
                    profile.experienceLevel,
                    1 if is_demo else 0,
                    now_iso,
                ),
            )
            conn.commit()
            row = conn.execute(
                "SELECT * FROM students WHERE id = ?", (profile.id,)
            ).fetchone()
            return _row_to_student(dict(row)) if row else profile

    def get_demo_persona(self, persona_id: str) -> Optional[StudentProfile]:
        """Return a read-only demo persona template without reading or writing DB user rows."""
        students, _ = _load_seed_json()
        raw_persona = next((s for s in students if s["id"] == persona_id), None)
        if not raw_persona:
            return None
        return StudentProfile(
            id=raw_persona["id"],
            name=raw_persona["name"],
            email=None,
            branch=raw_persona["branch"],
            degree=raw_persona["degree"],
            year=int(raw_persona["year"]),
            cgpa=float(raw_persona["cgpa"]),
            cgpaScale=raw_persona.get("cgpaScale", "10"),
            location=raw_persona["location"],
            openToRemote=bool(raw_persona.get("openToRemote", True)),
            skills=list(raw_persona.get("skills", [])),
            interests=list(raw_persona.get("interests", [])),
            careerGoal=raw_persona.get("careerGoal", ""),
            preferredTypes=list(raw_persona.get("preferredTypes", [])),
            experienceLevel=raw_persona.get("experienceLevel", "Beginner"),
        )

    def activate_demo_student(
        self, persona_id: str, browser_profile_id: Optional[str] = None
    ) -> Optional[StudentProfile]:
        """Clone a demo persona template into the visitor's own browser_profile_id."""
        students, _ = _load_seed_json()
        raw_persona = next((s for s in students if s["id"] == persona_id), None)
        if not raw_persona:
            raw_persona = next((s for s in students if s["id"] == "demo-ananya"), None)
        if not raw_persona:
            return None

        target_id = (browser_profile_id or "").strip() or f"stu-{uuid4().hex}"
        cloned = StudentProfile(
            id=target_id,
            name=raw_persona["name"],
            email=None,
            branch=raw_persona["branch"],
            degree=raw_persona["degree"],
            year=int(raw_persona["year"]),
            cgpa=float(raw_persona["cgpa"]),
            cgpaScale=raw_persona.get("cgpaScale", "10"),
            location=raw_persona["location"],
            openToRemote=bool(raw_persona.get("openToRemote", True)),
            skills=list(raw_persona.get("skills", [])),
            interests=list(raw_persona.get("interests", [])),
            careerGoal=raw_persona.get("careerGoal", ""),
            preferredTypes=list(raw_persona.get("preferredTypes", [])),
            experienceLevel=raw_persona.get("experienceLevel", "Beginner"),
        )
        return self.upsert_current_student(cloned, is_demo=True)

    def reset_current_student(self, profile_id: Optional[str] = None) -> None:
        if not profile_id:
            return
        template_ids = {"demo-ananya", "alternate-rohan", "alternate-priya"}
        if self.supabase:
            self.supabase.table("saved_items").delete().eq(
                "student_id", profile_id
            ).execute()
            self.supabase.table("applications").delete().eq(
                "student_id", profile_id
            ).execute()
            self.supabase.table("deadline_reminder_logs").delete().eq(
                "student_id", profile_id
            ).execute()
            if profile_id not in template_ids:
                self.supabase.table("students").delete().eq(
                    "id", profile_id
                ).execute()
            return

        with self._get_sqlite_conn() as conn:
            conn.execute("DELETE FROM saved_items WHERE student_id = ?", (profile_id,))
            conn.execute("DELETE FROM applications WHERE student_id = ?", (profile_id,))
            conn.execute(
                "DELETE FROM deadline_reminder_logs WHERE student_id = ?", (profile_id,)
            )
            if profile_id not in template_ids:
                conn.execute("DELETE FROM students WHERE id = ?", (profile_id,))

    def is_demo_student(self, student_id: str) -> bool:
        """Return True if student_id is a demo persona/row or does not exist."""
        cleaned = (student_id or "").strip()
        if (
            not cleaned
            or cleaned in DEMO_STUDENT_IDS
            or cleaned.startswith("demo-")
            or cleaned.startswith("alternate-")
        ):
            return True

        if self.supabase:
            res = (
                self.supabase.table("students")
                .select("id, is_demo")
                .eq("id", cleaned)
                .limit(1)
                .execute()
            )
            if not res.data:
                return True
            return bool(res.data[0].get("is_demo", False))

        with self._get_sqlite_conn() as conn:
            row = conn.execute(
                "SELECT is_demo FROM students WHERE id = ?", (cleaned,)
            ).fetchone()
            if not row:
                return True
            return bool(row["is_demo"])

    def is_student_unsubscribed(self, student_id: str) -> bool:
        cleaned = (student_id or "").strip()
        if not cleaned:
            return True

        if self.supabase:
            try:
                res = (
                    self.supabase.table("students")
                    .select("email_unsubscribed")
                    .eq("id", cleaned)
                    .limit(1)
                    .execute()
                )
                if res.data and res.data[0].get("email_unsubscribed"):
                    return True
            except Exception:
                pass
            return False

        with self._get_sqlite_conn() as conn:
            row = conn.execute(
                "SELECT email_unsubscribed FROM students WHERE id = ?", (cleaned,)
            ).fetchone()
            return bool(row and row["email_unsubscribed"])

    def set_student_unsubscribed(self, student_id: str, unsubscribed: bool = True) -> bool:
        cleaned = (student_id or "").strip()
        if not cleaned or self.is_demo_student(cleaned):
            return False

        if self.supabase:
            try:
                user_resp = self.supabase.auth.admin.get_user_by_id(cleaned)
                existing_meta = dict(
                    getattr(getattr(user_resp, "user", None), "user_metadata", None) or {}
                )
                existing_meta["email_reminders_unsubscribed"] = bool(unsubscribed)
                self.supabase.auth.admin.update_user_by_id(
                    cleaned,
                    {"user_metadata": existing_meta},
                )
            except Exception as exc:
                print(f"[UNSUBSCRIBE] Auth metadata update warning for {cleaned}: {exc}")

            try:
                self.supabase.table("students").update(
                    {"email_unsubscribed": bool(unsubscribed)}
                ).eq("id", cleaned).execute()
            except Exception:
                pass
            return True

        with self._get_sqlite_conn() as conn:
            conn.execute(
                "UPDATE students SET email_unsubscribed = ? WHERE id = ?",
                (1 if unsubscribed else 0, cleaned),
            )
            conn.commit()
        return True

    def list_students_with_email(self) -> List[StudentProfile]:
        if self.supabase:
            res = self.supabase.table("students").select("*").execute()
            return [
                _row_to_student(r)
                for r in (res.data or [])
                if not r.get("is_demo")
                and not r.get("email_unsubscribed")
                and r.get("id") not in DEMO_STUDENT_IDS
                and not str(r.get("id") or "").startswith(("demo-", "alternate-"))
                and not is_placeholder_email(r.get("email"))
            ]
        with self._get_sqlite_conn() as conn:
            rows = conn.execute(
                """
                SELECT * FROM students
                WHERE is_demo = 0
                  AND COALESCE(email_unsubscribed, 0) = 0
                  AND email IS NOT NULL
                  AND TRIM(email) != ''
                """
            ).fetchall()
            return [
                _row_to_student(dict(r))
                for r in rows
                if r["id"] not in DEMO_STUDENT_IDS
                and not str(r["id"]).startswith(("demo-", "alternate-"))
                and not is_placeholder_email(r["email"])
            ]

    # ------------------------------------------------------------------
    # Opportunities Operations
    # ------------------------------------------------------------------
    def list_opportunities(
        self, approval_status: str = "approved", include_expired: bool = False
    ) -> List[Opportunity]:
        if self.supabase:
            res = (
                self.supabase.table("opportunities")
                .select("*")
                .eq("approval_status", approval_status)
                .execute()
            )
            items = [_row_to_opportunity(r) for r in (res.data or [])]
        else:
            with self._get_sqlite_conn() as conn:
                rows = conn.execute(
                    "SELECT * FROM opportunities WHERE approval_status = ?",
                    (approval_status,),
                ).fetchall()
                items = [_row_to_opportunity(dict(r)) for r in rows]

        if not include_expired:
            items = [o for o in items if not is_opportunity_expired(o.deadline)]
        return items

    def get_opportunity_by_id(self, opp_id: str) -> Optional[Opportunity]:
        if self.supabase:
            res = (
                self.supabase.table("opportunities")
                .select("*")
                .eq("id", opp_id)
                .limit(1)
                .execute()
            )
            return _row_to_opportunity(res.data[0]) if res.data else None

        with self._get_sqlite_conn() as conn:
            row = conn.execute(
                "SELECT * FROM opportunities WHERE id = ?", (opp_id,)
            ).fetchone()
            return _row_to_opportunity(dict(row)) if row else None

    def find_existing_external_or_link(
        self, source_name: str, external_id: Optional[str], apply_url: str, title: str, organization: str
    ) -> bool:
        if self.supabase:
            if external_id:
                r1 = (
                    self.supabase.table("opportunities")
                    .select("id")
                    .eq("source_name", source_name)
                    .eq("external_id", external_id)
                    .limit(1)
                    .execute()
                )
                if r1.data:
                    return True
            r2 = (
                self.supabase.table("opportunities")
                .select("id")
                .eq("apply_url", apply_url)
                .limit(1)
                .execute()
            )
            if r2.data:
                return True
            r3 = (
                self.supabase.table("opportunities")
                .select("id")
                .ilike("title", title)
                .ilike("organization", organization)
                .limit(1)
                .execute()
            )
            return bool(r3.data)

        with self._get_sqlite_conn() as conn:
            if external_id:
                r1 = conn.execute(
                    "SELECT id FROM opportunities WHERE source_name = ? AND external_id = ? LIMIT 1",
                    (source_name, external_id),
                ).fetchone()
                if r1:
                    return True
            r2 = conn.execute(
                "SELECT id FROM opportunities WHERE apply_url = ? LIMIT 1",
                (apply_url,),
            ).fetchone()
            if r2:
                return True
            r3 = conn.execute(
                "SELECT id FROM opportunities WHERE LOWER(title) = LOWER(?) AND LOWER(organization) = LOWER(?) LIMIT 1",
                (title, organization),
            ).fetchone()
            return bool(r3)

    def insert_pending_opportunity(
        self, opp: Opportunity, external_id: Optional[str] = None
    ) -> Opportunity:
        deadline_db = normalize_deadline_for_db(opp.deadline)
        date_checked = opp.dateChecked or get_today_ist().isoformat()
        official_url = opp.officialUrl or opp.applyUrl
        elig_dict = opp.eligibility.model_dump()
        elig_dict["dateChecked"] = date_checked

        if self.supabase:
            payload = {
                "id": opp.id,
                "title": opp.title,
                "organization": opp.organization,
                "type": opp.type,
                "mode": opp.mode,
                "location": opp.location,
                "deadline_days_offset": 0,
                "deadline": deadline_db,
                "posted_at_days_offset": 0,
                "posted_at": opp.postedAt or date_checked,
                "description": opp.description,
                "benefits": opp.benefits,
                "apply_url": official_url,
                "skills_required": opp.skillsRequired,
                "interests_tags": opp.interestsTags,
                "eligibility": elig_dict,
                "stipend_or_prize": opp.stipendOrPrize or "Not specified",
                "source_name": opp.sourceName or "external_api",
                "source_url": opp.sourceUrl or official_url,
                "external_id": external_id,
                "approval_status": "pending",
            }
            res = self.supabase.table("opportunities").insert(payload).execute()
            return _row_to_opportunity(res.data[0])

        with self._get_sqlite_conn() as conn:
            conn.execute(
                """
                INSERT INTO opportunities (
                    id, title, organization, type, mode, location,
                    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
                    date_checked, description, benefits, apply_url, official_url,
                    skills_required, interests_tags, eligibility, stipend_or_prize,
                    source_name, source_url, external_id, approval_status
                ) VALUES (?, ?, ?, ?, ?, ?, 0, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
                """,
                (
                    opp.id,
                    opp.title,
                    opp.organization,
                    opp.type,
                    opp.mode,
                    opp.location,
                    deadline_db,
                    opp.postedAt or date_checked,
                    date_checked,
                    opp.description,
                    json.dumps(opp.benefits),
                    official_url,
                    official_url,
                    json.dumps(opp.skillsRequired),
                    json.dumps(opp.interestsTags),
                    json.dumps(elig_dict),
                    opp.stipendOrPrize or "Not specified",
                    opp.sourceName or "external_api",
                    opp.sourceUrl or official_url,
                    external_id,
                ),
            )
            conn.commit()
            row = conn.execute(
                "SELECT * FROM opportunities WHERE id = ?", (opp.id,)
            ).fetchone()
            return _row_to_opportunity(dict(row)) if row else opp

    def update_opportunity_approval(
        self, opp_id: str, status: str
    ) -> Optional[Opportunity]:
        now_iso = datetime.now(timezone.utc).isoformat()
        if self.supabase:
            res = (
                self.supabase.table("opportunities")
                .update({"approval_status": status, "updated_at": now_iso})
                .eq("id", opp_id)
                .execute()
            )
            return _row_to_opportunity(res.data[0]) if res.data else None

        with self._get_sqlite_conn() as conn:
            conn.execute(
                "UPDATE opportunities SET approval_status = ?, updated_at = ? WHERE id = ?",
                (status, now_iso, opp_id),
            )
            conn.commit()
            row = conn.execute(
                "SELECT * FROM opportunities WHERE id = ?", (opp_id,)
            ).fetchone()
            return _row_to_opportunity(dict(row)) if row else None

    # ------------------------------------------------------------------
    # Saved Items & Applications
    # ------------------------------------------------------------------
    def get_saved_ids(self, student_id: str) -> List[str]:
        if self.supabase:
            res = (
                self.supabase.table("saved_items")
                .select("opportunity_id")
                .eq("student_id", student_id)
                .order("created_at")
                .execute()
            )
            return [r["opportunity_id"] for r in (res.data or [])]

        with self._get_sqlite_conn() as conn:
            rows = conn.execute(
                "SELECT opportunity_id FROM saved_items WHERE student_id = ? ORDER BY created_at",
                (student_id,),
            ).fetchall()
            return [r["opportunity_id"] for r in rows]

    def save_opportunity(self, student_id: str, opportunity_id: str) -> List[str]:
        if self.supabase:
            self.supabase.table("saved_items").upsert(
                {"student_id": student_id, "opportunity_id": opportunity_id},
                on_conflict="student_id,opportunity_id",
            ).execute()
            return self.get_saved_ids(student_id)

        with self._get_sqlite_conn() as conn:
            conn.execute(
                "INSERT OR IGNORE INTO saved_items (student_id, opportunity_id) VALUES (?, ?)",
                (student_id, opportunity_id),
            )
        return self.get_saved_ids(student_id)

    def unsave_opportunity(self, student_id: str, opportunity_id: str) -> List[str]:
        if self.supabase:
            (
                self.supabase.table("saved_items")
                .delete()
                .eq("student_id", student_id)
                .eq("opportunity_id", opportunity_id)
                .execute()
            )
            return self.get_saved_ids(student_id)

        with self._get_sqlite_conn() as conn:
            conn.execute(
                "DELETE FROM saved_items WHERE student_id = ? AND opportunity_id = ?",
                (student_id, opportunity_id),
            )
        return self.get_saved_ids(student_id)

    def get_applied_ids(self, student_id: str) -> List[str]:
        if self.supabase:
            res = (
                self.supabase.table("applications")
                .select("opportunity_id")
                .eq("student_id", student_id)
                .order("applied_at")
                .execute()
            )
            return [r["opportunity_id"] for r in (res.data or [])]

        with self._get_sqlite_conn() as conn:
            rows = conn.execute(
                "SELECT opportunity_id FROM applications WHERE student_id = ? ORDER BY applied_at",
                (student_id,),
            ).fetchall()
            return [r["opportunity_id"] for r in rows]

    def apply_opportunity(self, student_id: str, opportunity_id: str) -> List[str]:
        if self.supabase:
            self.supabase.table("applications").upsert(
                {
                    "student_id": student_id,
                    "opportunity_id": opportunity_id,
                    "status": "applied",
                },
                on_conflict="student_id,opportunity_id",
            ).execute()
            return self.get_applied_ids(student_id)

        with self._get_sqlite_conn() as conn:
            conn.execute(
                "INSERT OR IGNORE INTO applications (student_id, opportunity_id, status) VALUES (?, ?, 'applied')",
                (student_id, opportunity_id),
            )
        return self.get_applied_ids(student_id)

    # ------------------------------------------------------------------
    # Deadline Reminder Logs (Duplicate Prevention)
    # ------------------------------------------------------------------
    def was_reminder_sent_today(
        self, student_id: str, opportunity_id: str, sent_date: str
    ) -> bool:
        if self.supabase:
            res = (
                self.supabase.table("deadline_reminder_logs")
                .select("id")
                .eq("student_id", student_id)
                .eq("opportunity_id", opportunity_id)
                .eq("sent_date", sent_date)
                .limit(1)
                .execute()
            )
            return bool(res.data)

        with self._get_sqlite_conn() as conn:
            row = conn.execute(
                """
                SELECT id FROM deadline_reminder_logs
                WHERE student_id = ? AND opportunity_id = ? AND sent_date = ?
                LIMIT 1
                """,
                (student_id, opportunity_id, sent_date),
            ).fetchone()
            return bool(row)

    def log_reminder_sent(
        self,
        student_id: str,
        opportunity_id: str,
        sent_date: str,
        recipient_email: str,
        status: str = "sent",
    ) -> None:
        if self.supabase:
            self.supabase.table("deadline_reminder_logs").upsert(
                {
                    "student_id": student_id,
                    "opportunity_id": opportunity_id,
                    "sent_date": sent_date,
                    "recipient_email": recipient_email,
                    "status": status,
                },
                on_conflict="student_id,opportunity_id,sent_date",
            ).execute()
            return

        with self._get_sqlite_conn() as conn:
            conn.execute(
                """
                INSERT OR IGNORE INTO deadline_reminder_logs (
                    student_id, opportunity_id, sent_date, recipient_email, status
                ) VALUES (?, ?, ?, ?, ?)
                """,
                (student_id, opportunity_id, sent_date, recipient_email, status),
            )

    def list_reminder_logs(
        self, limit: int = 50, student_id: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        if self.supabase:
            query = self.supabase.table("deadline_reminder_logs").select("*")
            if student_id:
                query = query.eq("student_id", student_id)
            res = query.order("sent_at", desc=True).limit(limit).execute()
            return res.data or []

        with self._get_sqlite_conn() as conn:
            if student_id:
                rows = conn.execute(
                    "SELECT * FROM deadline_reminder_logs WHERE student_id = ? ORDER BY sent_at DESC LIMIT ?",
                    (student_id, limit),
                ).fetchall()
            else:
                rows = conn.execute(
                    "SELECT * FROM deadline_reminder_logs ORDER BY sent_at DESC LIMIT ?",
                    (limit,),
                ).fetchall()
            return [dict(r) for r in rows]


db = DatabaseRepository()
