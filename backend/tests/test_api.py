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
    from app.database import db
    db.sqlite_path = test_db
    db.backend_mode = "local_sqlite"
    db.supabase = None
    with TestClient(app) as c:
        yield c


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


def test_student_lifecycle_and_email_field(client: TestClient):
    res = client.post("/api/students/demo/demo-ananya")
    assert res.status_code == 200
    student = res.json()
    assert student["id"] == "demo-ananya"
    assert student["email"]

    # Update email & skill with abbreviation "ML"
    updated = dict(student)
    updated["email"] = "student.test@example.edu"
    updated["skills"] = ["Python", "ML", "SQL", "React"]
    put_res = client.put("/api/students/me", json=updated)
    assert put_res.status_code == 200
    assert put_res.json()["email"] == "student.test@example.edu"

    me_res = client.get("/api/students/me")
    assert me_res.status_code == 200
    assert me_res.json()["email"] == "student.test@example.edu"


def test_ml_probability_score_and_eligibility_rules(client: TestClient):
    client.post("/api/students/demo/demo-ananya")

    # Check matches endpoint
    res = client.get("/api/matches")
    assert res.status_code == 200
    matches = res.json()
    assert len(matches) >= 24

    flagship = next(m for m in matches if m["opportunityId"] == "opp-flagship-aiml")
    assert flagship["mlProbability"] is not None
    assert flagship["score"] == round(flagship["mlProbability"] * 100)
    assert "Python" in flagship["matchedSkills"]
    assert "Machine Learning" in flagship["matchedSkills"]

    # Check criteria breakdown covers year, branch, cgpa, skills, location, experience
    crit_ids = {c["id"] for c in flagship["criteria"]}
    assert crit_ids == {
        "crit-year",
        "crit-branch",
        "crit-cgpa",
        "crit-skills",
        "crit-location",
        "crit-experience",
    }
    assert flagship["hasOnlyNonMandatoryCgpaFail"] is True
    assert flagship["isLikelyIneligible"] is False

    # Single match endpoint
    single = client.get("/api/matches/opp-flagship-aiml")
    assert single.status_code == 200
    assert single.json()["score"] == flagship["score"]


def test_opportunities_filters_and_nlp_skill_query(client: TestClient):
    client.post("/api/students/demo/demo-ananya")
    res = client.get("/api/opportunities?skills=ML&type=Internship&deadline_within=7")
    assert res.status_code == 200
    opps = res.json()
    assert any(o["id"] == "opp-flagship-aiml" for o in opps)

    detail = client.get("/api/opportunities/opp-flagship-aiml")
    assert detail.status_code == 200
    assert detail.json()["title"] == "AI/ML Summer Internship"


def test_saved_applications_and_notifications(client: TestClient):
    client.post("/api/students/demo/demo-ananya")

    saved = client.post("/api/saved/opp-hack-buildai")
    assert saved.status_code == 200
    assert "opp-hack-buildai" in saved.json()

    applied = client.post("/api/applications/opp-hack-buildai")
    assert applied.status_code == 200
    assert "opp-hack-buildai" in applied.json()

    notifs = client.get("/api/notifications")
    assert notifs.status_code == 200
    assert any(n["type"] == "deadline" for n in notifs.json())

    unsaved = client.delete("/api/saved/opp-hack-buildai")
    assert unsaved.status_code == 200
    assert "opp-hack-buildai" not in unsaved.json()


def test_daily_reminders_deduplication(client: TestClient):
    client.post("/api/students/demo/demo-ananya")
    client.post("/api/saved/opp-flagship-aiml")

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
    for spa_path in ["/", "/dashboard", "/opportunities/opp-flagship-aiml", "/saved"]:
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
