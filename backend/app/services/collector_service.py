import re
from datetime import date, timedelta
from typing import Any, Dict, List

import httpx
from bs4 import BeautifulSoup

from app.config import settings
from app.database import db
from app.schemas import EligibilityRules, IngestionCollectResponse, MandatoryFlags, Opportunity

KNOWN_SKILLS = [
    "Python",
    "Machine Learning",
    "SQL",
    "React",
    "TypeScript",
    "JavaScript",
    "Docker",
    "Kubernetes",
    "AWS Cloud",
    "PyTorch",
    "TensorFlow",
    "Go",
    "C++",
    "Rust",
    "Linux",
    "Financial Modeling",
    "Data Science",
    "Natural Language Processing",
]


def _clean_html_text(raw_html: str) -> str:
    soup = BeautifulSoup(raw_html or "", "html.parser")
    text = re.sub(r"\s+", " ", soup.get_text(" ", strip=True)).strip()
    return text[:600] + ("..." if len(text) > 600 else "")


def _extract_skills(title: str, tags: List[str], description: str) -> List[str]:
    haystack = f"{title} {' '.join(tags)} {description}".lower()
    found: List[str] = []
    for skill in KNOWN_SKILLS:
        if skill.lower() in haystack:
            found.append(skill)
    for tag in tags:
        clean_tag = tag.strip()
        if clean_tag and clean_tag not in found and len(found) < 5:
            found.append(clean_tag[:30])
    return found[:5] or ["Python", "Communication"]


def _infer_type_and_interests(title: str, category: str) -> tuple[str, List[str]]:
    lower = f"{title} {category}".lower()
    opp_type = "Internship" if "intern" in lower or "junior" in lower else "Fellowship"
    interests: List[str] = []
    if any(k in lower for k in ["ai", "ml", "machine learning", "data"]):
        interests.extend(["AI", "Data Science"])
    if any(k in lower for k in ["web", "frontend", "react", "software", "full stack"]):
        interests.append("Product Engineering")
    if any(k in lower for k in ["devops", "cloud", "sre"]):
        interests.append("Cloud")
    if any(k in lower for k in ["finance", "fintech"]):
        interests.append("Fintech")
    if not interests:
        interests.append("Open Source")
    return opp_type, list(dict.fromkeys(interests))


async def collect_from_remotive_api() -> IngestionCollectResponse:
    """
    Collects student-friendly remote opportunities from the Remotive Public API.
    Follows Remotive's public API terms: preserves original source attribution & links,
    deduplicates against existing records, and saves new items with approval_status='pending'.
    """
    source_name = "remotive_public_api"
    source_url = settings.COLLECTOR_SOURCE_URL

    headers = {
        "User-Agent": "PRERANA-Student-Opportunity-Aggregator/1.0 (+https://github.com/prerna-app)",
        "Accept": "application/json",
    }

    async with httpx.AsyncClient(timeout=settings.COLLECTOR_TIMEOUT_SECONDS) as client:
        resp = await client.get(source_url, headers=headers)
        resp.raise_for_status()
        payload: Dict[str, Any] = resp.json()

    jobs: List[Dict[str, Any]] = payload.get("jobs", [])
    inserted: List[Opportunity] = []
    skipped = 0

    for idx, job in enumerate(jobs):
        ext_id = str(job.get("id") or "")
        title = str(job.get("title") or "").strip()
        company = str(job.get("company_name") or "Partner Organization").strip()
        apply_url = str(job.get("url") or "").strip()
        if not title or not apply_url:
            continue

        # Deduplicate by external_id, apply_url, or (title, organization)
        if db.find_existing_external_or_link(
            source_name=source_name,
            external_id=ext_id or None,
            apply_url=apply_url,
            title=title,
            organization=company,
        ):
            skipped += 1
            continue

        raw_desc = _clean_html_text(str(job.get("description") or ""))
        tags = [str(t) for t in (job.get("tags") or [])]
        category = str(job.get("category") or "")
        opp_type, interests = _infer_type_and_interests(title, category)
        skills = _extract_skills(title, tags, raw_desc)

        location = str(job.get("candidate_required_location") or "Remote (Global)").strip()
        salary = str(job.get("salary") or "").strip() or None
        deadline_offset = 14 + (idx % 16)
        deadline_date = (date.today() + timedelta(days=deadline_offset)).isoformat()
        posted_date = date.today().isoformat()

        opp = Opportunity(
            id=f"opp-remotive-{ext_id or idx}",
            title=title,
            organization=company,
            type=opp_type,  # type: ignore
            mode="Remote",
            location=location,
            deadlineDaysOffset=deadline_offset,
            deadline=deadline_date,
            postedAtDaysOffset=0,
            postedAt=posted_date,
            description=raw_desc or f"Remote opportunity via Remotive at {company}.",
            benefits=[
                f"Source: Remotive Public API ({apply_url})",
                salary if salary else "Remote flexibility",
            ],
            applyUrl=apply_url,
            skillsRequired=skills,
            interestsTags=interests,
            eligibility=EligibilityRules(
                years=[2, 3, 4],
                branches=["Computer Science", "AI & Data Science", "Information Technology", "Any Engineering"],
                minCgpa=7.0,
                mandatoryFlags=MandatoryFlags(
                    years=False,
                    branches=False,
                    minCgpa=False,
                    skills=False,
                    location=False,
                    experience=False,
                ),
                countries=["Global", "India"],
                experience="Beginner" if opp_type == "Internship" else "Intermediate",
            ),
            stipendOrPrize=salary,
            sourceName=source_name,
            sourceUrl=apply_url,
            approvalStatus="pending",
        )

        saved_opp = db.insert_pending_opportunity(opp, external_id=ext_id or None)
        inserted.append(saved_opp)

    return IngestionCollectResponse(
        sourceName=source_name,
        sourceUrl=source_url,
        fetchedCount=len(jobs),
        insertedPendingCount=len(inserted),
        skippedDuplicatesCount=skipped,
        pendingItems=inserted,
    )
