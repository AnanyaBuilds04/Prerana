import sys
from pathlib import Path
from unittest.mock import AsyncMock, patch

import pandas as pd
import pytest
from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from app.main import app  # noqa: E402
from app.services.ml_service import make_features, ml_service  # noqa: E402
from app.services.nlp_service import canonicalize_terms_for_ml, terms_match  # noqa: E402


@pytest.fixture(scope="module")
def client(tmp_path_factory):
    test_db = tmp_path_factory.mktemp("data") / "test_prerna.db"
    from app.config import settings
    from app.database import db

    orig_url = settings.SUPABASE_URL
    orig_key = settings.SUPABASE_SERVICE_ROLE_KEY
    settings.SUPABASE_URL = "https://your-project-ref.supabase.co"
    settings.SUPABASE_SERVICE_ROLE_KEY = "your-supabase-service-role-key"
    db.sqlite_path = test_db
    db.backend_mode = "local_sqlite"
    db.supabase = None
    try:
        with TestClient(app) as c:
            yield c
    finally:
        settings.SUPABASE_URL = orig_url
        settings.SUPABASE_SERVICE_ROLE_KEY = orig_key


def test_health_and_ml_loaded(client: TestClient):
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "ok"
    assert data["mlModelLoaded"] is True
    assert ml_service.is_loaded is True


def test_make_features_matches_notebook_columns():
    df = pd.DataFrame(
        [
            {
                "student_skills": "python;machine learning",
                "student_interests": "ai;data",
                "opp_skills": "python;machine learning;sql",
                "opp_topics": "ai;research",
            }
        ]
    )
    feats = make_features(df)
    assert list(feats.columns) == [
        "skills_matched",
        "skill_fraction",
        "topics_matched",
        "topic_fraction",
        "skills_missing",
    ]
    assert feats.iloc[0]["skills_matched"] == 2
    assert feats.iloc[0]["skills_missing"] == 1
    assert feats.iloc[0]["topics_matched"] == 1


def test_nlp_related_terms_matching():
    assert terms_match("ML", "Machine Learning")
    assert terms_match("AI", "Artificial Intelligence")
    assert terms_match("NLP", "Natural Language Processing")
    assert terms_match("JS", "JavaScript")
    assert terms_match("k8s", "Kubernetes")
    assert not terms_match("Python", "Civil Engineering")

    # Canonicalized ML strings align "ML" and "Machine Learning"
    assert canonicalize_terms_for_ml(["ML", "Py"]) == canonicalize_terms_for_ml(
        ["Machine Learning", "Python"]
    )


def test_new_visitor_has_no_profile_and_browsers_are_isolated(client: TestClient):
    # Without profile ID or with a brand-new browser profile ID, /me must be null
    assert client.get("/api/students/me").json() is None
    browser_a = {"X-Profile-Id": "browser-test-a"}
    browser_b = {"X-Profile-Id": "browser-test-b"}
    assert client.get("/api/students/me", headers=browser_a).json() is None
    assert client.get("/api/saved", headers=browser_a).json() == []
    assert client.get("/api/applications", headers=browser_a).json() == []

    # Browser A clicks "Try Demo Profile"
    demo_res = client.post("/api/students/demo/demo-ananya", headers=browser_a)
    assert demo_res.status_code == 200
    assert demo_res.json()["id"] == "browser-test-a"
    client.post("/api/saved/opp-jncasr-srfp-2027", headers=browser_a)

    # Browser B must still have NO profile and NO saved items
    assert client.get("/api/students/me", headers=browser_b).json() is None
    assert client.get("/api/saved", headers=browser_b).json() == []

    # Browser B creates its own custom profile
    custom_b = dict(demo_res.json())
    custom_b["id"] = "browser-test-b"
    custom_b["name"] = "Browser B Student"
    put_b = client.put("/api/students/me", json=custom_b, headers=browser_b)
    assert put_b.status_code == 200
    assert put_b.json()["id"] == "browser-test-b"

    # Browser A still sees Ananya Rao and its saved item; Browser B sees Browser B Student and empty saved
    assert client.get("/api/students/me", headers=browser_a).json()["name"] == "Ananya Rao"
    assert client.get("/api/saved", headers=browser_a).json() == ["opp-jncasr-srfp-2027"]
    assert client.get("/api/students/me", headers=browser_b).json()["name"] == "Browser B Student"
    assert client.get("/api/saved", headers=browser_b).json() == []

    # Resetting Browser A clears Browser A only
    client.post("/api/students/reset", headers=browser_a)
    assert client.get("/api/students/me", headers=browser_a).json() is None
    assert client.get("/api/saved", headers=browser_a).json() == []
    assert client.get("/api/students/me", headers=browser_b).json()["name"] == "Browser B Student"


def test_student_lifecycle_and_email_field(client: TestClient):
    headers = {"X-Profile-Id": "browser-lifecycle"}
    res = client.post("/api/students/demo/demo-ananya", headers=headers)
    assert res.status_code == 200
    student = res.json()
    assert student["id"] == "browser-lifecycle"

    # Update email & skill with abbreviation "ML"
    updated = dict(student)
    updated["email"] = "student.test@example.edu"
    updated["skills"] = ["Python", "ML", "SQL", "React"]
    put_res = client.put("/api/students/me", json=updated, headers=headers)
    assert put_res.status_code == 200
    assert put_res.json()["email"] == "student.test@example.edu"

    me_res = client.get("/api/students/me", headers=headers)
    assert me_res.status_code == 200
    assert me_res.json()["email"] == "student.test@example.edu"


def test_ml_probability_score_and_eligibility_rules(client: TestClient):
    headers = {"X-Profile-Id": "browser-ml-test"}
    client.post("/api/students/demo/demo-ananya", headers=headers)

    # Check matches endpoint
    res = client.get("/api/matches", headers=headers)
    assert res.status_code == 200
    matches = res.json()
    assert len(matches) >= 20

    srfp = next(m for m in matches if m["opportunityId"] == "opp-jncasr-srfp-2027")
    assert srfp["mlProbability"] is not None
    assert srfp["score"] == round(srfp["mlProbability"] * 100)
    assert "Python" in srfp["matchedSkills"]
    assert "Machine Learning" in srfp["matchedSkills"]

    # Check criteria breakdown covers year, branch, cgpa, skills, location, experience
    crit_ids = {c["id"] for c in srfp["criteria"]}
    assert crit_ids == {
        "crit-year",
        "crit-branch",
        "crit-cgpa",
        "crit-skills",
        "crit-location",
        "crit-experience",
    }
    assert srfp["isLikelyIneligible"] is False

    # Missing CGPA ("Not specified") on Amgen Scholars must NOT count against eligibility
    amgen = next(m for m in matches if m["opportunityId"] == "opp-iiith-amgen-2027")
    cgpa_crit = next(c for c in amgen["criteria"] if c["id"] == "crit-cgpa")
    assert cgpa_crit["status"] == "met"
    assert cgpa_crit["mandatory"] is False
    assert "Not specified" in cgpa_crit["label"]

    # Single match endpoint
    single = client.get("/api/matches/opp-jncasr-srfp-2027", headers=headers)
    assert single.status_code == 200
    assert single.json()["score"] == srfp["score"]


def test_opportunities_filters_real_dates_and_expired_hidden(client: TestClient):
    headers = {"X-Profile-Id": "browser-opp-filter"}
    client.post("/api/students/demo/demo-ananya", headers=headers)
    res = client.get(
        "/api/opportunities?skills=ML&type=Research",
        headers=headers,
    )
    assert res.status_code == 200
    opps = res.json()
    assert any(o["id"] == "opp-jncasr-srfp-2027" for o in opps)
    for o in opps:
        assert "deadlineDaysOffset" not in o
        assert o["officialUrl"].startswith("https://")
        assert o["dateChecked"] == "2026-12-27"

    detail = client.get("/api/opportunities/opp-jncasr-srfp-2027")
    assert detail.status_code == 200
    assert detail.json()["deadline"] == "2027-01-15"

    # Insert an expired opportunity directly into SQLite and ensure it is hidden
    from app.database import db
    with db._get_sqlite_conn() as conn:
        conn.execute(
            """
            INSERT OR REPLACE INTO opportunities (
                id, title, organization, type, mode, location,
                deadline, posted_at, date_checked, description, benefits,
                apply_url, official_url, skills_required, interests_tags,
                eligibility, stipend_or_prize, source_name, source_url, approval_status
            ) VALUES (
                'opp-expired-test', 'Expired Test Opp', 'Test Org', 'Internship', 'Remote', 'India',
                '2025-01-01', '2024-12-01', '2026-12-27', 'Expired test', '[]',
                'https://example.com', 'https://example.com', '["Python"]', '["AI"]',
                '{}', 'Not specified', 'official_verified', 'https://example.com', 'approved'
            )
            """
        )
        conn.commit()
    all_ids = {o["id"] for o in client.get("/api/opportunities").json()}
    assert "opp-expired-test" not in all_ids
    assert client.get("/api/opportunities/opp-expired-test").status_code == 404


def test_saved_applications_and_notifications(client: TestClient):
    headers = {"X-Profile-Id": "browser-saved-test"}
    client.post("/api/students/demo/demo-ananya", headers=headers)

    saved = client.post("/api/saved/opp-aicte-pragati-2026", headers=headers)
    assert saved.status_code == 200
    assert "opp-aicte-pragati-2026" in saved.json()

    applied = client.post("/api/applications/opp-aicte-pragati-2026", headers=headers)
    assert applied.status_code == 200
    assert "opp-aicte-pragati-2026" in applied.json()

    notifs = client.get("/api/notifications", headers=headers)
    assert notifs.status_code == 200
    assert any(n["type"] == "deadline" for n in notifs.json())

    unsaved = client.delete("/api/saved/opp-aicte-pragati-2026", headers=headers)
    assert unsaved.status_code == 200
    assert "opp-aicte-pragati-2026" not in unsaved.json()


def test_daily_reminders_deduplication(client: TestClient):
    headers = {"X-Profile-Id": "browser-reminder-test"}
    demo = client.post("/api/students/demo/demo-ananya", headers=headers).json()
    demo["email"] = "real.student@gmail.com"
    client.put("/api/students/me", json=demo, headers=headers)
    client.post("/api/saved/opp-aicte-pragati-2026", headers=headers)

    first = client.post("/api/reminders/send-daily")
    assert first.status_code == 200
    first_data = first.json()
    assert first_data["sentCount"] >= 0

    # Calling a second time on the same day must skip duplicates and send 0 for the same items
    second = client.post("/api/reminders/send-daily")
    assert second.status_code == 200
    second_data = second.json()
    assert second_data["sentCount"] == 0
    assert second_data["skippedDuplicates"] >= 1


def test_ingestion_collect_dedup_and_approval_flow(client: TestClient):
    mock_payload = {
        "jobs": [
            {
                "id": 999001,
                "title": "ML Research Intern (External Test)",
                "company_name": "OpenTest Labs",
                "category": "Data",
                "tags": ["Python", "Machine Learning"],
                "candidate_required_location": "Worldwide",
                "salary": "$2,000/mo",
                "url": "https://remotive.com/remote-jobs/test-999001",
                "description": "<p>Work on Python and ML evaluation benchmarks.</p>",
            }
        ]
    }

    class FakeResp:
        def raise_for_status(self):
            return None

        def json(self):
            return mock_payload

    with patch("httpx.AsyncClient.get", new=AsyncMock(return_value=FakeResp())):
        res1 = client.post("/api/ingestion/collect")
        assert res1.status_code == 200
        d1 = res1.json()
        assert d1["insertedPendingCount"] in (0, 1)

        # Running again must deduplicate
        res2 = client.post("/api/ingestion/collect")
        assert res2.status_code == 200
        assert res2.json()["insertedPendingCount"] == 0
        assert res2.json()["skippedDuplicatesCount"] >= 1

    pending = client.get("/api/ingestion/pending").json()
    matching_pending = [p for p in pending if p["id"] == "opp-remotive-999001"]
    if matching_pending:
        # Must NOT appear in public feed before approval
        public_ids = {o["id"] for o in client.get("/api/opportunities").json()}
        assert "opp-remotive-999001" not in public_ids

        # Approve and verify it appears with source link preserved
        approved = client.post("/api/ingestion/opp-remotive-999001/approve")
        assert approved.status_code == 200
        assert approved.json()["sourceUrl"] == "https://remotive.com/remote-jobs/test-999001"

        public_ids_after = {o["id"] for o in client.get("/api/opportunities").json()}
        assert "opp-remotive-999001" in public_ids_after


def test_spa_serving_and_api_404(client: TestClient, tmp_path: Path, monkeypatch):
    import app.main as main_module

    dist_dir = tmp_path / "dist"
    assets_dir = dist_dir / "assets"
    assets_dir.mkdir(parents=True)
    index_file = dist_dir / "index.html"
    index_file.write_text("<html><body><div id='root'>PRERANA</div></body></html>", encoding="utf-8")
    (dist_dir / "favicon.svg").write_text("<svg></svg>", encoding="utf-8")

    monkeypatch.setattr(main_module, "FRONTEND_DIST_DIR", dist_dir.resolve())
    monkeypatch.setattr(main_module, "FRONTEND_INDEX_FILE", index_file)

    # Root and nested React Router paths return index.html
    for spa_path in ["/", "/dashboard", "/opportunities/opp-jncasr-srfp-2027", "/saved"]:
        res = client.get(spa_path)
        assert res.status_code == 200
        assert "text/html" in res.headers["content-type"]
        assert "PRERANA" in res.text

    # Root static file in dist is served directly
    fav = client.get("/favicon.svg")
    assert fav.status_code == 200
    assert "<svg>" in fav.text

    # Unknown /api routes must return 404 JSON, not index.html
    missing_api = client.get("/api/does-not-exist")
    assert missing_api.status_code == 404
    assert missing_api.json()["detail"] == "Not Found"
