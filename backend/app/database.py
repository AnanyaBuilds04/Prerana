import json
import sqlite3
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

from app.config import PROJECT_ROOT, settings
from app.schemas import Opportunity, StudentProfile

try:
    from supabase import Client, create_client
except Exception:
    Client = Any  # type: ignore
    create_client = None  # type: ignore


DEFAULT_DEMO_EMAILS = {
    "demo-ananya": "ananya.rao@example.edu",
    "alternate-rohan": "rohan.sharma@example.edu",
    "alternate-priya": "priya.sundaram@example.edu",
}


def compute_dates_from_offsets(
    deadline_days_offset: int, posted_at_days_offset: int
) -> tuple[str, str]:
    today = date.today()
    deadline = (today + timedelta(days=deadline_days_offset)).isoformat()
    posted_at = (today + timedelta(days=posted_at_days_offset)).isoformat()
    return deadline, posted_at


def compute_offset_from_deadline(deadline_str: Optional[str], fallback_offset: int) -> int:
    if not deadline_str:
        return fallback_offset
    try:
        d = date.fromisoformat(str(deadline_str)[:10])
        return (d - date.today()).days
    except ValueError:
        return fallback_offset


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

    source_name = row.get("source_name") or "curated_seed"
    raw_offset = int(row.get("deadline_days_offset", 14))
    posted_offset = int(row.get("posted_at_days_offset", 0))

    # For seeded opportunities, keep live offsets relative to today like the original app;
    # for externally collected opportunities with a real fixed deadline date, compute dynamic offset.
    if source_name == "curated_seed" or not row.get("deadline"):
        deadline_str, posted_str = compute_dates_from_offsets(raw_offset, posted_offset)
        days_offset = raw_offset
    else:
        deadline_str = str(row["deadline"])[:10]
        days_offset = compute_offset_from_deadline(deadline_str, raw_offset)
        posted_str = str(row.get("posted_at") or date.today().isoformat())[:10]

    return Opportunity(
        id=row["id"],
        title=row["title"],
        organization=row["organization"],
        type=row["type"],
        mode=row["mode"],
        location=row["location"],
        deadlineDaysOffset=days_offset,
        deadline=deadline_str,
        postedAtDaysOffset=posted_offset,
        postedAt=posted_str,
        description=row["description"],
        benefits=parse_json(row.get("benefits"), []),
        applyUrl=row["apply_url"],
        skillsRequired=parse_json(row.get("skills_required"), []),
        interestsTags=parse_json(row.get("interests_tags"), []),
        eligibility=parse_json(row.get("eligibility"), {}),
        stipendOrPrize=row.get("stipend_or_prize"),
        sourceName=source_name,
        sourceUrl=row.get("source_url"),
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
                    deadline_days_offset INTEGER NOT NULL DEFAULT 14,
                    deadline TEXT,
                    posted_at_days_offset INTEGER NOT NULL DEFAULT 0,
                    posted_at TEXT,
                    description TEXT NOT NULL,
                    benefits TEXT NOT NULL DEFAULT '[]',
                    apply_url TEXT NOT NULL,
                    skills_required TEXT NOT NULL DEFAULT '[]',
                    interests_tags TEXT NOT NULL DEFAULT '[]',
                    eligibility TEXT NOT NULL DEFAULT '{}',
                    stipend_or_prize TEXT,
                    source_name TEXT NOT NULL DEFAULT 'curated_seed',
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

    def _ensure_seeded_sqlite(self) -> None:
        with self._get_sqlite_conn() as conn:
            opp_count = conn.execute("SELECT COUNT(*) FROM opportunities").fetchone()[0]
            student_count = conn.execute("SELECT COUNT(*) FROM students").fetchone()[0]
            if opp_count > 0 and student_count > 0:
                return

            students, opps = _load_seed_json()

            for idx, s in enumerate(students):
                is_default = s["id"] == "demo-ananya" or (idx == 0 and student_count == 0)
                conn.execute(
                    """
                    INSERT OR IGNORE INTO students (
                        id, name, email, branch, degree, year, cgpa, cgpa_scale,
                        location, open_to_remote, skills, interests, career_goal,
                        preferred_types, experience_level, is_current, is_demo
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        s["id"],
                        s["name"],
                        s.get("email") or DEFAULT_DEMO_EMAILS.get(s["id"]),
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
                        1 if is_default else 0,
                        1,
                    ),
                )

            for o in opps:
                deadline_str, posted_str = compute_dates_from_offsets(
                    o["deadlineDaysOffset"], o.get("postedAtDaysOffset", 0)
                )
                conn.execute(
                    """
                    INSERT OR IGNORE INTO opportunities (
                        id, title, organization, type, mode, location,
                        deadline_days_offset, deadline, posted_at_days_offset, posted_at,
                        description, benefits, apply_url, skills_required, interests_tags,
                        eligibility, stipend_or_prize, source_name, source_url, approval_status
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        o["id"],
                        o["title"],
                        o["organization"],
                        o["type"],
                        o["mode"],
                        o["location"],
                        o["deadlineDaysOffset"],
                        deadline_str,
                        o.get("postedAtDaysOffset", 0),
                        posted_str,
                        o["description"],
                        json.dumps(o.get("benefits", [])),
                        o["applyUrl"],
                        json.dumps(o.get("skillsRequired", [])),
                        json.dumps(o.get("interestsTags", [])),
                        json.dumps(o.get("eligibility", {})),
                        o.get("stipendOrPrize"),
                        "curated_seed",
                        None,
                        "approved",
                    ),
                )

            # Default flagship saved item for demo student
            conn.execute(
                """
                INSERT OR IGNORE INTO saved_items (student_id, opportunity_id)
                VALUES (?, ?)
                """,
                ("demo-ananya", "opp-flagship-aiml"),
            )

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
                is_default = s["id"] == "demo-ananya" or idx == 0
                student_rows.append(
                    {
                        "id": s["id"],
                        "name": s["name"],
                        "email": s.get("email") or DEFAULT_DEMO_EMAILS.get(s["id"]),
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
                        "is_current": is_default,
                        "is_demo": True,
                    }
                )
            self.supabase.table("students").upsert(student_rows).execute()

        if not res_opps.data:
            opp_rows = []
            for o in opps:
                deadline_str, posted_str = compute_dates_from_offsets(
                    o["deadlineDaysOffset"], o.get("postedAtDaysOffset", 0)
                )
                opp_rows.append(
                    {
                        "id": o["id"],
                        "title": o["title"],
                        "organization": o["organization"],
                        "type": o["type"],
                        "mode": o["mode"],
                        "location": o["location"],
                        "deadline_days_offset": o["deadlineDaysOffset"],
                        "deadline": deadline_str,
                        "posted_at_days_offset": o.get("postedAtDaysOffset", 0),
                        "posted_at": posted_str,
                        "description": o["description"],
                        "benefits": o.get("benefits", []),
                        "apply_url": o["applyUrl"],
                        "skills_required": o.get("skillsRequired", []),
                        "interests_tags": o.get("interestsTags", []),
                        "eligibility": o.get("eligibility", {}),
                        "stipend_or_prize": o.get("stipendOrPrize"),
                        "source_name": "curated_seed",
                        "source_url": None,
                        "approval_status": "approved",
                    }
                )
            self.supabase.table("opportunities").upsert(opp_rows).execute()

        self.supabase.table("saved_items").upsert(
            {"student_id": "demo-ananya", "opportunity_id": "opp-flagship-aiml"},
            on_conflict="student_id,opportunity_id",
        ).execute()

    # ------------------------------------------------------------------
    # Student Operations (Single Current Student, No Login)
    # ------------------------------------------------------------------
    def get_current_student(self) -> Optional[StudentProfile]:
        if self.supabase:
            res = (
                self.supabase.table("students")
                .select("*")
                .eq("is_current", True)
                .limit(1)
                .execute()
            )
            if not res.data:
                return None
            return _row_to_student(res.data[0])

        with self._get_sqlite_conn() as conn:
            row = conn.execute(
                "SELECT * FROM students WHERE is_current = 1 LIMIT 1"
            ).fetchone()
            return _row_to_student(dict(row)) if row else None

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

    def upsert_current_student(self, profile: StudentProfile) -> StudentProfile:
        now_iso = datetime.now(timezone.utc).isoformat()
        if self.supabase:
            self.supabase.table("students").update({"is_current": False}).eq(
                "is_current", True
            ).execute()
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
                "is_current": True,
                "updated_at": now_iso,
            }
            res = self.supabase.table("students").upsert(payload).execute()
            return _row_to_student(res.data[0])

        with self._get_sqlite_conn() as conn:
            conn.execute("UPDATE students SET is_current = 0")
            conn.execute(
                """
                INSERT INTO students (
                    id, name, email, branch, degree, year, cgpa, cgpa_scale,
                    location, open_to_remote, skills, interests, career_goal,
                    preferred_types, experience_level, is_current, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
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
                    is_current = 1,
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
                    now_iso,
                ),
            )
            conn.commit()
            row = conn.execute(
                "SELECT * FROM students WHERE id = ?", (profile.id,)
            ).fetchone()
            return _row_to_student(dict(row)) if row else profile

    def activate_demo_student(self, persona_id: str) -> Optional[StudentProfile]:
        target = self.get_student_by_id(persona_id)
        if not target:
            target = self.get_student_by_id("demo-ananya")
        if not target:
            return None

        if self.supabase:
            self.supabase.table("students").update({"is_current": False}).eq(
                "is_current", True
            ).execute()
            self.supabase.table("students").update({"is_current": True}).eq(
                "id", target.id
            ).execute()
            return target

        with self._get_sqlite_conn() as conn:
            conn.execute("UPDATE students SET is_current = 0")
            conn.execute("UPDATE students SET is_current = 1 WHERE id = ?", (target.id,))
        return target

    def reset_current_student(self) -> None:
        current = self.get_current_student()
        if self.supabase:
            if current:
                self.supabase.table("saved_items").delete().eq(
                    "student_id", current.id
                ).execute()
                self.supabase.table("applications").delete().eq(
                    "student_id", current.id
                ).execute()
            self.supabase.table("students").update({"is_current": False}).eq(
                "is_current", True
            ).execute()
            return

        with self._get_sqlite_conn() as conn:
            if current:
                conn.execute("DELETE FROM saved_items WHERE student_id = ?", (current.id,))
                conn.execute("DELETE FROM applications WHERE student_id = ?", (current.id,))
            conn.execute("UPDATE students SET is_current = 0")

    def list_students_with_email(self) -> List[StudentProfile]:
        if self.supabase:
            res = self.supabase.table("students").select("*").execute()
            return [
                _row_to_student(r)
                for r in (res.data or [])
                if r.get("email") and str(r.get("email")).strip()
            ]
        with self._get_sqlite_conn() as conn:
            rows = conn.execute(
                "SELECT * FROM students WHERE email IS NOT NULL AND TRIM(email) != ''"
            ).fetchall()
            return [_row_to_student(dict(r)) for r in rows]

    # ------------------------------------------------------------------
    # Opportunities Operations
    # ------------------------------------------------------------------
    def list_opportunities(
        self, approval_status: str = "approved"
    ) -> List[Opportunity]:
        if self.supabase:
            res = (
                self.supabase.table("opportunities")
                .select("*")
                .eq("approval_status", approval_status)
                .execute()
            )
            return [_row_to_opportunity(r) for r in (res.data or [])]

        with self._get_sqlite_conn() as conn:
            rows = conn.execute(
                "SELECT * FROM opportunities WHERE approval_status = ?",
                (approval_status,),
            ).fetchall()
            return [_row_to_opportunity(dict(r)) for r in rows]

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
        if self.supabase:
            payload = {
                "id": opp.id,
                "title": opp.title,
                "organization": opp.organization,
                "type": opp.type,
                "mode": opp.mode,
                "location": opp.location,
                "deadline_days_offset": opp.deadlineDaysOffset,
                "deadline": opp.deadline,
                "posted_at_days_offset": opp.postedAtDaysOffset,
                "posted_at": opp.postedAt,
                "description": opp.description,
                "benefits": opp.benefits,
                "apply_url": opp.applyUrl,
                "skills_required": opp.skillsRequired,
                "interests_tags": opp.interestsTags,
                "eligibility": opp.eligibility.model_dump(),
                "stipend_or_prize": opp.stipendOrPrize,
                "source_name": opp.sourceName or "external_api",
                "source_url": opp.sourceUrl or opp.applyUrl,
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
                    description, benefits, apply_url, skills_required, interests_tags,
                    eligibility, stipend_or_prize, source_name, source_url, external_id, approval_status
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
                """,
                (
                    opp.id,
                    opp.title,
                    opp.organization,
                    opp.type,
                    opp.mode,
                    opp.location,
                    opp.deadlineDaysOffset,
                    opp.deadline,
                    opp.postedAtDaysOffset,
                    opp.postedAt,
                    opp.description,
                    json.dumps(opp.benefits),
                    opp.applyUrl,
                    json.dumps(opp.skillsRequired),
                    json.dumps(opp.interestsTags),
                    json.dumps(opp.eligibility.model_dump()),
                    opp.stipendOrPrize,
                    opp.sourceName or "external_api",
                    opp.sourceUrl or opp.applyUrl,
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

    def list_reminder_logs(self, limit: int = 50) -> List[Dict[str, Any]]:
        if self.supabase:
            res = (
                self.supabase.table("deadline_reminder_logs")
                .select("*")
                .order("sent_at", desc=True)
                .limit(limit)
                .execute()
            )
            return res.data or []

        with self._get_sqlite_conn() as conn:
            rows = conn.execute(
                "SELECT * FROM deadline_reminder_logs ORDER BY sent_at DESC LIMIT ?",
                (limit,),
            ).fetchall()
            return [dict(r) for r in rows]


db = DatabaseRepository()
