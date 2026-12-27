"""
Generate backend/sql/seed.sql from frontend/src/data/*.json and optionally seed the active DB.
Keeps ml model/opportunities.csv separate as required.
"""

import json
import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent
PROJECT_ROOT = BACKEND_DIR.parent
sys.path.insert(0, str(BACKEND_DIR))

from app.database import DEFAULT_DEMO_EMAILS, db  # noqa: E402
from app.services.date_utils import get_today_ist  # noqa: E402


def sql_str(val: str | None) -> str:
    if val is None:
        return "NULL"
    escaped = val.replace("'", "''")
    return f"'{escaped}'"


def sql_jsonb(val: object) -> str:
    raw = json.dumps(val, ensure_ascii=False).replace("'", "''")
    return f"'{raw}'::jsonb"


def generate_seed_sql() -> Path:
    students_path = PROJECT_ROOT / "frontend" / "src" / "data" / "studentProfiles.json"
    opps_path = PROJECT_ROOT / "frontend" / "src" / "data" / "opportunities.json"
    out_path = BACKEND_DIR / "sql" / "seed.sql"

    with open(students_path, "r", encoding="utf-8") as f:
        students = json.load(f)
    with open(opps_path, "r", encoding="utf-8") as f:
        opportunities = json.load(f)

    lines = [
        "-- PRERANA Seed SQL generated from frontend/src/data/studentProfiles.json and frontend/src/data/opportunities.json",
        "-- Note: ml model/opportunities.csv is intentionally kept separate.",
        "",
        "-- Seed Students",
    ]

    for idx, s in enumerate(students):
        is_current = "FALSE"
        email = s.get("email") or DEFAULT_DEMO_EMAILS.get(s["id"])
        open_remote = "TRUE" if s.get("openToRemote", True) else "FALSE"
        lines.append(
            f"""INSERT INTO public.students (
    id, name, email, branch, degree, year, cgpa, cgpa_scale, location,
    open_to_remote, skills, interests, career_goal, preferred_types,
    experience_level, is_current, is_demo
) VALUES (
    {sql_str(s['id'])}, {sql_str(s['name'])}, {sql_str(email)}, {sql_str(s['branch'])},
    {sql_str(s['degree'])}, {int(s['year'])}, {float(s['cgpa'])}, {sql_str(s.get('cgpaScale', '10'))},
    {sql_str(s['location'])}, {open_remote}, {sql_jsonb(s.get('skills', []))},
    {sql_jsonb(s.get('interests', []))}, {sql_str(s.get('careerGoal', ''))},
    {sql_jsonb(s.get('preferredTypes', []))}, {sql_str(s.get('experienceLevel', 'Beginner'))},
    {is_current}, TRUE
)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    email = COALESCE(public.students.email, EXCLUDED.email),
    branch = EXCLUDED.branch,
    degree = EXCLUDED.degree,
    year = EXCLUDED.year,
    cgpa = EXCLUDED.cgpa,
    cgpa_scale = EXCLUDED.cgpa_scale,
    location = EXCLUDED.location,
    open_to_remote = EXCLUDED.open_to_remote,
    skills = EXCLUDED.skills,
    interests = EXCLUDED.interests,
    career_goal = EXCLUDED.career_goal,
    preferred_types = EXCLUDED.preferred_types,
    experience_level = EXCLUDED.experience_level;
"""
        )

    lines.append("-- Seed Opportunities")
    today = get_today_ist().isoformat()
    for o in opportunities:
        raw_deadline = o.get("deadline")
        deadline_sql = (
            f"{sql_str(raw_deadline[:10])}::date"
            if raw_deadline and str(raw_deadline).strip().lower() != "not specified"
            else "NULL"
        )
        date_checked = o.get("dateChecked") or today
        posted_at = o.get("postedAt") or date_checked
        official_url = o.get("officialUrl") or o["applyUrl"]
        elig = dict(o.get("eligibility", {}))
        elig["dateChecked"] = date_checked
        lines.append(
            f"""INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, source_url, approval_status
) VALUES (
    {sql_str(o['id'])}, {sql_str(o['title'])}, {sql_str(o['organization'])},
    {sql_str(o['type'])}, {sql_str(o['mode'])}, {sql_str(o['location'])},
    0, {deadline_sql},
    0, {sql_str(posted_at)}::date,
    {sql_str(o['description'])}, {sql_jsonb(o.get('benefits', []))},
    {sql_str(official_url)}, {sql_jsonb(o.get('skillsRequired', []))},
    {sql_jsonb(o.get('interestsTags', []))}, {sql_jsonb(elig)},
    {sql_str(o.get('stipendOrPrize') or 'Not specified')}, {sql_str(o.get('sourceName') or 'official_verified')},
    {sql_str(official_url)}, 'approved'
)
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    organization = EXCLUDED.organization,
    type = EXCLUDED.type,
    mode = EXCLUDED.mode,
    location = EXCLUDED.location,
    deadline_days_offset = EXCLUDED.deadline_days_offset,
    deadline = EXCLUDED.deadline,
    posted_at_days_offset = EXCLUDED.posted_at_days_offset,
    posted_at = EXCLUDED.posted_at,
    description = EXCLUDED.description,
    benefits = EXCLUDED.benefits,
    apply_url = EXCLUDED.apply_url,
    skills_required = EXCLUDED.skills_required,
    interests_tags = EXCLUDED.interests_tags,
    eligibility = EXCLUDED.eligibility,
    stipend_or_prize = EXCLUDED.stipend_or_prize,
    source_name = EXCLUDED.source_name,
    source_url = EXCLUDED.source_url;
"""
        )

    lines.append("-- Demo profiles stay inactive until explicitly selected by a visitor.")

    out_path.write_text("\n".join(lines), encoding="utf-8")
    return out_path


if __name__ == "__main__":
    sql_file = generate_seed_sql()
    db.init()
    print(f"Generated {sql_file}")
    print(f"Active database initialized & seeded in mode: {db.backend_mode}")
